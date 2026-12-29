import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  calculateProtectionTier,
  EQUIPMENT_CONDITIONS,
  PROTECTION_TIERS,
} from "@/lib/constants";
import { isValidImageReference } from "@/lib/storage";

const createEquipmentSchema = z.object({
  name: z.string().trim().min(3, "Equipment name must be at least 3 characters").max(120),
  categoryId: z.string().min(1, "Please select a category"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(2000),
  condition: z.enum(EQUIPMENT_CONDITIONS),
  serialNumber: z.string().trim().max(80).optional().or(z.literal("")),
  dailyPrice: z.coerce
    .number()
    .int()
    .min(5000, "Minimum daily price is Rp5.000")
    .max(10_000_000),
  estimatedValue: z.coerce
    .number()
    .int()
    .min(50000, "Estimated value must be at least Rp50.000")
    .max(200_000_000),
  pickupLocation: z
    .string()
    .trim()
    .min(3, "Pickup location is required")
    .max(120),
  photos: z
    .array(z.string().min(1))
    .min(1, "Please attach at least 1 photo (or pick a Sample Photo)")
    .max(4, "Maximum 4 photos per listing"),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim();
    const categorySlug = (searchParams.get("category") || "").trim();
    const tier = (searchParams.get("tier") || "").trim();
    const minPriceParam = searchParams.get("minPrice");
    const maxPriceParam = searchParams.get("maxPrice");
    const availableOnly = searchParams.get("availableOnly") === "true";
    const savedOnly = searchParams.get("savedOnly") === "true";
    const sort = searchParams.get("sort") || "newest";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(
      40,
      Math.max(1, parseInt(searchParams.get("limit") || "12", 10) || 12)
    );

    const user = await getCurrentUser();
    let wishlistedIds: string[] = [];
    if (user) {
      const saved = await prisma.wishlist.findMany({
        where: { userId: user.id },
        select: { equipmentId: true },
      });
      wishlistedIds = saved.map((w) => w.equipmentId);
    }

    const where: Prisma.EquipmentWhereInput = { isActive: true };

    if (q) {
      where.OR = [
        { name: { contains: q } },
        { description: { contains: q } },
        { pickupLocation: { contains: q } },
      ];
    }

    if (categorySlug && categorySlug !== "all") {
      where.category = { slug: categorySlug };
    }

    if (tier && (PROTECTION_TIERS as readonly string[]).includes(tier)) {
      where.protectionTier = tier;
    }

    const minPrice = minPriceParam ? parseInt(minPriceParam, 10) : NaN;
    const maxPrice = maxPriceParam ? parseInt(maxPriceParam, 10) : NaN;
    if (!Number.isNaN(minPrice) || !Number.isNaN(maxPrice)) {
      where.dailyPrice = {
        ...(!Number.isNaN(minPrice) ? { gte: minPrice } : {}),
        ...(!Number.isNaN(maxPrice) ? { lte: maxPrice } : {}),
      };
    }

    if (availableOnly) {
      where.availabilityStatus = "AVAILABLE";
    }

    if (savedOnly) {
      if (!user) {
        return NextResponse.json({
          items: [],
          total: 0,
          page,
          totalPages: 0,
          wishlistedIds: [],
        });
      }
      where.id = { in: wishlistedIds };
    }

    let orderBy: Prisma.EquipmentOrderByWithRelationInput = { createdAt: "desc" };
    if (sort === "price_asc") orderBy = { dailyPrice: "asc" };
    else if (sort === "price_desc") orderBy = { dailyPrice: "desc" };

    const [total, items] = await Promise.all([
      prisma.equipment.count({ where }),
      prisma.equipment.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: true,
          photos: { orderBy: { sortOrder: "asc" } },
          owner: {
            select: {
              id: true,
              fullName: true,
              faculty: true,
              verificationStatus: true,
            },
          },
        },
      }),
    ]);

    return NextResponse.json({
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      wishlistedIds,
    });
  } catch (err) {
    console.error("Equipment list error:", err);
    return NextResponse.json(
      { error: "Failed to fetch equipment catalog." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (user.verificationStatus !== "VERIFIED") {
      return NextResponse.json(
        {
          error:
            "KTM verification is required before listing equipment. Complete verification in your Profile.",
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = createEquipmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid listing data" },
        { status: 400 }
      );
    }

    const category = await prisma.category.findUnique({
      where: { id: parsed.data.categoryId },
    });
    if (!category) {
      return NextResponse.json(
        { error: "Selected category was not found." },
        { status: 400 }
      );
    }

    for (const photo of parsed.data.photos) {
      const check = isValidImageReference(photo);
      if (!check.valid) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
    }

    const tierInfo = calculateProtectionTier(parsed.data.estimatedValue);

    const equipment = await prisma.equipment.create({
      data: {
        ownerId: user.id,
        categoryId: parsed.data.categoryId,
        name: parsed.data.name,
        description: parsed.data.description,
        condition: parsed.data.condition,
        serialNumber: parsed.data.serialNumber || null,
        dailyPrice: parsed.data.dailyPrice,
        estimatedValue: parsed.data.estimatedValue,
        protectionTier: tierInfo.tier,
        depositAmount: tierInfo.depositAmount,
        pickupLocation: parsed.data.pickupLocation,
        availabilityStatus: "AVAILABLE",
        isActive: true,
        photos: {
          create: parsed.data.photos.map((url, idx) => ({
            url,
            isPrimary: idx === 0,
            sortOrder: idx,
          })),
        },
      },
      include: {
        category: true,
        photos: { orderBy: { sortOrder: "asc" } },
      },
    });

    return NextResponse.json({ equipment }, { status: 201 });
  } catch (err) {
    console.error("Create equipment error:", err);
    return NextResponse.json(
      { error: "Failed to create equipment listing." },
      { status: 500 }
    );
  }
}
