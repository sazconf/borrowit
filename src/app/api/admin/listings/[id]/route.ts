import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const modSchema = z.object({
  isActive: z.boolean(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getCurrentUser();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (admin.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const parsed = modSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const updated = await prisma.equipment.update({
      where: { id },
      data: {
        isActive: parsed.data.isActive,
        availabilityStatus: parsed.data.isActive ? "AVAILABLE" : "UNAVAILABLE",
      },
      select: { id: true, name: true, isActive: true, availabilityStatus: true },
    });

    return NextResponse.json({ equipment: updated });
  } catch (err) {
    console.error("Admin listing moderation error:", err);
    return NextResponse.json(
      { error: "Failed to moderate listing." },
      { status: 500 }
    );
  }
}
