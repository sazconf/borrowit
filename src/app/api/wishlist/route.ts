import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const toggleSchema = z.object({
  equipmentId: z.string().min(1),
});

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rows = await prisma.wishlist.findMany({
      where: {
        userId: user.id,
        equipment: { isActive: true },
      },
      orderBy: { createdAt: "desc" },
      include: {
        equipment: {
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
        },
      },
    });

    return NextResponse.json({
      items: rows.map((r) => r.equipment),
    });
  } catch (err) {
    console.error("Wishlist fetch error:", err);
    return NextResponse.json(
      { error: "Failed to load wishlist." },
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

    const body = await req.json();
    const parsed = toggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid equipmentId" },
        { status: 400 }
      );
    }

    const equipment = await prisma.equipment.findFirst({
      where: { id: parsed.data.equipmentId, isActive: true },
    });
    if (!equipment) {
      return NextResponse.json(
        { error: "Equipment not found." },
        { status: 404 }
      );
    }

    const existing = await prisma.wishlist.findUnique({
      where: {
        userId_equipmentId: {
          userId: user.id,
          equipmentId: parsed.data.equipmentId,
        },
      },
    });

    if (existing) {
      await prisma.wishlist.delete({ where: { id: existing.id } });
      return NextResponse.json({ wishlisted: false });
    }

    await prisma.wishlist.create({
      data: {
        userId: user.id,
        equipmentId: parsed.data.equipmentId,
      },
    });

    return NextResponse.json({ wishlisted: true });
  } catch (err) {
    console.error("Wishlist toggle error:", err);
    return NextResponse.json(
      { error: "Failed to update wishlist." },
      { status: 500 }
    );
  }
}
