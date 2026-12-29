import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [items, incomingRequestsCount] = await Promise.all([
      prisma.equipment.findMany({
        where: { ownerId: user.id, isActive: true },
        orderBy: { createdAt: "desc" },
        include: {
          category: true,
          photos: { orderBy: { sortOrder: "asc" } },
          _count: {
            select: { rentalRequests: true },
          },
        },
      }),
      prisma.rentalRequest.count({
        where: { ownerId: user.id, status: "PENDING" },
      }),
    ]);

    const availableCount = items.filter(
      (i) => i.availabilityStatus === "AVAILABLE"
    ).length;

    return NextResponse.json({
      items,
      stats: {
        totalEquipment: items.length,
        availableCount,
        incomingRequestsCount,
      },
    });
  } catch (err) {
    console.error("My equipment error:", err);
    return NextResponse.json(
      { error: "Failed to load your equipment." },
      { status: 500 }
    );
  }
}
