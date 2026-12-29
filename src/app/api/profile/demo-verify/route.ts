import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, SAFE_USER_SELECT } from "@/lib/auth";

// Demo-mode helper: approves a student's uploaded KTM photo immediately
// without requiring an official UMY student database API or admin switching.
export async function POST() {
  try {
    const current = await getCurrentUser();
    if (!current) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!current.ktmPhotoUrl) {
      return NextResponse.json(
        { error: "Please upload a KTM photo (or use Sample KTM) first." },
        { status: 400 }
      );
    }

    const user = await prisma.user.update({
      where: { id: current.id },
      data: {
        verificationStatus: "VERIFIED",
        verificationNote: "Approved via Demo Mode Instant Verify (no official UMY DB check).",
      },
      select: SAFE_USER_SELECT,
    });

    return NextResponse.json({ user, demoVerified: true });
  } catch (err) {
    console.error("Demo verify error:", err);
    return NextResponse.json(
      { error: "Failed to run demo verification." },
      { status: 500 }
    );
  }
}
