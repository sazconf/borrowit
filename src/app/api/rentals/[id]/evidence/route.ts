import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isValidImageReference } from "@/lib/storage";

const evidenceSchema = z.object({
  stage: z.enum(["HANDOVER", "RETURN"]),
  mediaUrl: z.string().min(1, "Please upload a photo or pick a sample"),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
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

    const body = await req.json();
    const parsed = evidenceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid evidence payload" },
        { status: 400 }
      );
    }

    const imgCheck = isValidImageReference(parsed.data.mediaUrl);
    if (!imgCheck.valid) {
      return NextResponse.json({ error: imgCheck.error }, { status: 400 });
    }

    if (parsed.data.stage === "HANDOVER") {
      if (rental.status !== "ACCEPTED" && rental.status !== "ACTIVE_RENTAL") {
        return NextResponse.json(
          { error: "Handover evidence can only be uploaded after acceptance." },
          { status: 409 }
        );
      }
      if (rental.paymentStatus !== "PAID_DEMO") {
        return NextResponse.json(
          {
            error:
              "Please complete the simulated QRIS payment before handover.",
          },
          { status: 409 }
        );
      }

      const evidence = await prisma.$transaction(async (tx) => {
        const created = await tx.handoverEvidence.create({
          data: {
            rentalRequestId: id,
            uploadedById: user.id,
            stage: "HANDOVER",
            mediaUrl: parsed.data.mediaUrl,
            mediaType: "IMAGE",
            notes: parsed.data.notes || null,
          },
        });
        await tx.rentalRequest.update({
          where: { id },
          data: {
            status: "ACTIVE_RENTAL",
            handoverAt: rental.handoverAt ?? new Date(),
          },
        });
        await tx.equipment.update({
          where: { id: rental.equipmentId },
          data: { availabilityStatus: "RENTED" },
        });
        return created;
      });

      return NextResponse.json({ evidence }, { status: 201 });
    }

    // RETURN stage
    if (rental.status !== "ACTIVE_RENTAL" && rental.status !== "RETURNED") {
      return NextResponse.json(
        { error: "Return evidence is only valid during an active rental." },
        { status: 409 }
      );
    }

    const evidence = await prisma.$transaction(async (tx) => {
      const created = await tx.handoverEvidence.create({
        data: {
          rentalRequestId: id,
          uploadedById: user.id,
          stage: "RETURN",
          mediaUrl: parsed.data.mediaUrl,
          mediaType: "IMAGE",
          notes: parsed.data.notes || null,
        },
      });
      await tx.rentalRequest.update({
        where: { id },
        data: {
          status: "RETURNED",
          returnedAt: rental.returnedAt ?? new Date(),
        },
      });
      return created;
    });

    return NextResponse.json({ evidence }, { status: 201 });
  } catch (err) {
    console.error("Upload evidence error:", err);
    return NextResponse.json(
      { error: "Failed to save condition evidence." },
      { status: 500 }
    );
  }
}
