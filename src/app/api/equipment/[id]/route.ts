import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  AVAILABILITY_STATUSES,
  calculateProtectionTier,
  EQUIPMENT_CONDITIONS,
} from "@/lib/constants";
import { isValidImageReference } from "@/lib/storage";

const updateEquipmentSchema = z.object({
  name: z.string().trim().min(3).max(120).optional(),
  categoryId: z.string().min(1).optional(),
  description: z.string().trim().min(10).max(2000).optional(),
  condition: z.enum(EQUIPMENT_CONDITIONS).optional(),
  serialNumber: z.string().trim().max(80).optional().or(z.literal("")),
  dailyPrice: z.coerce.number().int().min(5000).max(10_000_000).optional(),
  estimatedValue: z.coerce.number().int().min(50000).max(200_000_000).optional(),
  pickupLocation: z.string().trim().min(3).max(120).optional(),
  availabilityStatus: z.enum(AVAILABILITY_STATUSES).optional(),
  photos: z.array(z.string().min(1)).min(1).max(4).optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const equipment = await prisma.equipment.findFirst({
      where: { id, isActive: true },
      include: {
        category: true,
        photos: { orderBy: { sortOrder: "asc" } },
        owner: {
          select: {
            id: true,
            fullName: true,
            faculty: true,
            verificationStatus: true,
            createdAt: true,
          },
        },
      },
    });

    if (!equipment) {
      return NextResponse.json(
        { error: "Equipment not found." },
        { status: 404 }
      );
    }

    const user = await getCurrentUser();
    let isWishlisted = false;
    if (user) {
      const saved = await prisma.wishlist.findUnique({
        where: {
          userId_equipmentId: {
            userId: user.id,
            equipmentId: equipment.id,
          },
        },
      });
      isWishlisted = Boolean(saved);
    }

    return NextResponse.json({ equipment, isWishlisted });
  } catch (err) {
    console.error("Equipment detail error:", err);
    return NextResponse.json(
      { error: "Failed to load equipment detail." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const existing = await prisma.equipment.findFirst({
      where: { id, isActive: true },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Equipment not found." },
        { status: 404 }
      );
    }

    if (existing.ownerId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "You do not have permission to edit this listing." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = updateEquipmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid update payload" },
        { status: 400 }
      );
    }

    if (parsed.data.photos) {
      for (const p of parsed.data.photos) {
        const check = isValidImageReference(p);
        if (!check.valid) {
          return NextResponse.json({ error: check.error }, { status: 400 });
        }
      }
    }

    const data: Record<string, unknown> = {};
    if (parsed.data.name !== undefined) data.name = parsed.data.name;
    if (parsed.data.categoryId !== undefined)
      data.categoryId = parsed.data.categoryId;
    if (parsed.data.description !== undefined)
      data.description = parsed.data.description;
    if (parsed.data.condition !== undefined)
      data.condition = parsed.data.condition;
    if (parsed.data.serialNumber !== undefined)
      data.serialNumber = parsed.data.serialNumber || null;
    if (parsed.data.dailyPrice !== undefined)
      data.dailyPrice = parsed.data.dailyPrice;
    if (parsed.data.pickupLocation !== undefined)
      data.pickupLocation = parsed.data.pickupLocation;
    if (parsed.data.availabilityStatus !== undefined)
      data.availabilityStatus = parsed.data.availabilityStatus;
    if (parsed.data.estimatedValue !== undefined) {
      const tierInfo = calculateProtectionTier(parsed.data.estimatedValue);
      data.estimatedValue = parsed.data.estimatedValue;
      data.protectionTier = tierInfo.tier;
      data.depositAmount = tierInfo.depositAmount;
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (parsed.data.photos) {
        await tx.equipmentPhoto.deleteMany({ where: { equipmentId: id } });
        await tx.equipmentPhoto.createMany({
          data: parsed.data.photos.map((url, idx) => ({
            equipmentId: id,
            url,
            isPrimary: idx === 0,
            sortOrder: idx,
          })),
        });
      }

      return tx.equipment.update({
        where: { id },
        data,
        include: {
          category: true,
          photos: { orderBy: { sortOrder: "asc" } },
        },
      });
    });

    return NextResponse.json({ equipment: updated });
  } catch (err) {
    console.error("Update equipment error:", err);
    return NextResponse.json(
      { error: "Failed to update equipment listing." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const existing = await prisma.equipment.findFirst({
      where: { id, isActive: true },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Equipment not found." },
        { status: 404 }
      );
    }

    if (existing.ownerId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "You do not have permission to delete this listing." },
        { status: 403 }
      );
    }

    await prisma.equipment.update({
      where: { id },
      data: {
        isActive: false,
        availabilityStatus: "UNAVAILABLE",
      },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete equipment error:", err);
    return NextResponse.json(
      { error: "Failed to delete equipment listing." },
      { status: 500 }
    );
  }
}
