import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const verifyDecisionSchema = z.object({
  action: z.enum(["APPROVE", "REJECT"]),
  note: z.string().trim().max(300).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ userId: string }> }
) {
  try {
    const admin = await getCurrentUser();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (admin.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { userId } = await context.params;
    const body = await req.json();
    const parsed = verifyDecisionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid verification action." },
        { status: 400 }
      );
    }

    const target = await prisma.user.findUnique({ where: { id: userId } });
    if (!target) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        verificationStatus:
          parsed.data.action === "APPROVE" ? "VERIFIED" : "REJECTED",
        verificationNote:
          parsed.data.note ||
          (parsed.data.action === "APPROVE"
            ? `Approved by ${admin.fullName}.`
            : "Please upload a clearer KTM photo."),
      },
      select: {
        id: true,
        fullName: true,
        verificationStatus: true,
        verificationNote: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("Admin verify decision error:", err);
    return NextResponse.json(
      { error: "Failed to update verification status." },
      { status: 500 }
    );
  }
}
