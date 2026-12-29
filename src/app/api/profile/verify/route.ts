import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, SAFE_USER_SELECT } from "@/lib/auth";
import { isValidImageReference } from "@/lib/storage";

const verifySchema = z.object({
  nim: z.string().trim().min(5, "Please enter a valid NIM").max(30),
  faculty: z.string().trim().min(2, "Please select your faculty").max(100),
  ktmPhotoUrl: z.string().min(1, "Please upload your KTM photo"),
  ktpPhotoUrl: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  try {
    const current = await getCurrentUser();
    if (!current) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid verification data" },
        { status: 400 }
      );
    }

    const ktmCheck = isValidImageReference(parsed.data.ktmPhotoUrl);
    if (!ktmCheck.valid) {
      return NextResponse.json({ error: ktmCheck.error }, { status: 400 });
    }

    if (parsed.data.ktpPhotoUrl) {
      const ktpCheck = isValidImageReference(parsed.data.ktpPhotoUrl);
      if (!ktpCheck.valid) {
        return NextResponse.json({ error: ktpCheck.error }, { status: 400 });
      }
    }

    if (parsed.data.nim !== current.nim) {
      const conflict = await prisma.user.findUnique({
        where: { nim: parsed.data.nim },
      });
      if (conflict && conflict.id !== current.id) {
        return NextResponse.json(
          { error: "This NIM is already registered with another account." },
          { status: 409 }
        );
      }
    }

    const user = await prisma.user.update({
      where: { id: current.id },
      data: {
        nim: parsed.data.nim,
        faculty: parsed.data.faculty,
        ktmPhotoUrl: parsed.data.ktmPhotoUrl,
        ktpPhotoUrl: parsed.data.ktpPhotoUrl ?? current.ktpPhotoUrl,
        verificationStatus: "PENDING",
        verificationNote:
          "Photo watermarked with 'Khusus Verifikasi BorrowIT'. Awaiting review or Demo Instant Verify.",
      },
      select: SAFE_USER_SELECT,
    });

    return NextResponse.json({ user });
  } catch (err) {
    console.error("Verification submit error:", err);
    return NextResponse.json(
      { error: "Failed to submit KTM verification." },
      { status: 500 }
    );
  }
}
