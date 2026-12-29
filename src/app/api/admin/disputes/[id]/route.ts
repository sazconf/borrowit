import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  DISPUTE_STATUSES,
  ESCALATION_STAGES,
  MAX_REPAIR_AID_IDR,
} from "@/lib/constants";

const updateDisputeSchema = z.object({
  escalationStage: z.enum(ESCALATION_STAGES).optional(),
  status: z.enum(DISPUTE_STATUSES).optional(),
  repairAidAmount: z.coerce
    .number()
    .int()
    .min(0)
    .max(MAX_REPAIR_AID_IDR)
    .optional()
    .nullable(),
  resolutionNotes: z.string().trim().max(1000).optional(),
  renterAccountAction: z
    .enum(["NONE", "FREEZE", "BAN", "RESTORE"])
    .optional()
    .default("NONE"),
  resolveRental: z.boolean().optional().default(false),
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
    const parsed = updateDisputeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid dispute update" },
        { status: 400 }
      );
    }

    const existing = await prisma.disputeReport.findUnique({
      where: { id },
      include: { rentalRequest: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Dispute not found." }, { status: 404 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.disputeReport.update({
        where: { id },
        data: {
          ...(parsed.data.escalationStage
            ? { escalationStage: parsed.data.escalationStage }
            : {}),
          ...(parsed.data.status ? { status: parsed.data.status } : {}),
          ...(parsed.data.repairAidAmount !== undefined
            ? { repairAidAmount: parsed.data.repairAidAmount }
            : {}),
          ...(parsed.data.resolutionNotes !== undefined
            ? { resolutionNotes: parsed.data.resolutionNotes }
            : {}),
        },
      });

      if (parsed.data.renterAccountAction !== "NONE") {
        const nextAcc =
          parsed.data.renterAccountAction === "FREEZE"
            ? "FROZEN"
            : parsed.data.renterAccountAction === "BAN"
              ? "BANNED"
              : "ACTIVE";
        await tx.user.update({
          where: { id: existing.rentalRequest.renterId },
          data: { accountStatus: nextAcc },
        });
      }

      if (parsed.data.resolveRental || parsed.data.status === "RESOLVED") {
        await tx.rentalRequest.update({
          where: { id: existing.rentalRequestId },
          data: { status: "COMPLETED", completedAt: new Date() },
        });
        await tx.equipment.update({
          where: { id: existing.rentalRequest.equipmentId },
          data: { availabilityStatus: "AVAILABLE" },
        });
      }

      return updated;
    });

    return NextResponse.json({ dispute: result });
  } catch (err) {
    console.error("Admin dispute update error:", err);
    return NextResponse.json(
      { error: "Failed to update dispute." },
      { status: 500 }
    );
  }
}
