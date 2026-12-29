import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { DISPUTE_CATEGORIES, MAX_REPAIR_AID_IDR } from "@/lib/constants";

const disputeSchema = z.object({
  category: z.enum(DISPUTE_CATEGORIES),
  description: z
    .string()
    .trim()
    .min(10, "Please describe the issue in at least 10 characters.")
    .max(1500),
  repairAidRequested: z.boolean().optional().default(false),
  repairAidAmount: z.coerce
    .number()
    .int()
    .min(0)
    .max(MAX_REPAIR_AID_IDR, `Maximum Dana Bantu Perbaikan is Rp300.000.`)
    .optional()
    .nullable(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rental = await prisma.rentalRequest.findUnique({ where: { id } });
    if (!rental) {
      return NextResponse.json({ error: "Rental not found." }, { status: 404 });
    }

    const isParticipant =
      rental.renterId === user.id ||
      rental.ownerId === user.id ||
      user.role === "ADMIN";
    if (!isParticipant) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (!["ACTIVE_RENTAL", "RETURNED", "DISPUTED"].includes(rental.status)) {
      return NextResponse.json(
        {
          error:
            "Disputes can only be filed for active or returned rental orders.",
        },
        { status: 409 }
      );
    }

    const body = await req.json();
    const parsed = disputeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid dispute report." },
        { status: 400 }
      );
    }

    const dispute = await prisma.$transaction(async (tx) => {
      const created = await tx.disputeReport.create({
        data: {
          rentalRequestId: id,
          reporterId: user.id,
          category: parsed.data.category,
          escalationStage: "STAGE_1_INTERNAL",
          description: parsed.data.description,
          repairAidRequested: parsed.data.repairAidRequested,
          repairAidAmount: parsed.data.repairAidRequested
            ? (parsed.data.repairAidAmount ?? 0)
            : null,
          status: "OPEN",
        },
      });
      await tx.rentalRequest.update({
        where: { id },
        data: { status: "DISPUTED" },
      });
      return created;
    });

    return NextResponse.json({ dispute }, { status: 201 });
  } catch (err) {
    console.error("Create dispute error:", err);
    return NextResponse.json(
      { error: "Failed to submit dispute report." },
      { status: 500 }
    );
  }
}
