import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, SAFE_USER_SELECT } from "@/lib/auth";

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  nim: z.string().trim().min(5).max(30).optional().or(z.literal("")),
  faculty: z.string().trim().max(100).optional().or(z.literal("")),
  whatsappNumber: z
    .string()
    .trim()
    .min(8)
    .max(25)
    .regex(/^[0-9+\-\s]+$/, "Invalid phone format")
    .optional(),
  emergencyContact: z.string().trim().max(120).optional().or(z.literal("")),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ user });
}

export async function PATCH(req: Request) {
  try {
    const current = await getCurrentUser();
    if (!current) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile data" },
        { status: 400 }
      );
    }

    const data: Record<string, string | null> = {};
    if (parsed.data.fullName !== undefined) data.fullName = parsed.data.fullName;
    if (parsed.data.faculty !== undefined)
      data.faculty = parsed.data.faculty || null;
    if (parsed.data.emergencyContact !== undefined)
      data.emergencyContact = parsed.data.emergencyContact || null;
    if (parsed.data.whatsappNumber !== undefined) {
      const cleaned = parsed.data.whatsappNumber.replace(/[^0-9]/g, "");
      data.whatsappNumber = cleaned.startsWith("0")
        ? `62${cleaned.slice(1)}`
        : cleaned;
    }
    if (parsed.data.nim !== undefined) {
      const nimVal = parsed.data.nim || null;
      if (nimVal && nimVal !== current.nim) {
        const conflict = await prisma.user.findUnique({
          where: { nim: nimVal },
        });
        if (conflict && conflict.id !== current.id) {
          return NextResponse.json(
            { error: "This NIM is already linked to another account." },
            { status: 409 }
          );
        }
      }
      data.nim = nimVal;
    }

    const updated = await prisma.user.update({
      where: { id: current.id },
      data,
      select: SAFE_USER_SELECT,
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}
