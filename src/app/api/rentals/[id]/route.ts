import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { buildRentalAgreementTerms } from "@/lib/constants";

const actionSchema = z.object({
  action: z.enum([
    "ACCEPT",
    "DEMO_ACCEPT",
    "REJECT",
    "CANCEL",
    "COMPLETE",
    "DEMO_COMPLETE",
  ]),
  rejectionReason: z.string().trim().max(400).optional(),
});

async function loadFullRental(id: string) {
  return prisma.rentalRequest.findUnique({
    where: { id },
    include: {
      equipment: {
        include: {
          category: true,
          photos: { orderBy: { sortOrder: "asc" } },
        },
      },
      renter: {
        select: {
          id: true,
          fullName: true,
          faculty: true,
          nim: true,
          verificationStatus: true,
          whatsappNumber: true,
          emergencyContact: true,
        },
      },
      owner: {
        select: {
          id: true,
          fullName: true,
          faculty: true,
          nim: true,
          verificationStatus: true,
          whatsappNumber: true,
        },
      },
      agreement: true,
      evidences: {
        orderBy: { createdAt: "asc" },
        include: {
          uploadedBy: {
            select: { id: true, fullName: true },
          },
        },
      },
      disputes: {
        orderBy: { createdAt: "desc" },
      },
    },
  });
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rental = await loadFullRental(id);
    if (!rental) {
      return NextResponse.json({ error: "Rental not found." }, { status: 404 });
    }

    const isParticipant =
      rental.renterId === user.id ||
      rental.ownerId === user.id ||
      user.role === "ADMIN";
    if (!isParticipant) {
      return NextResponse.json(
        { error: "You do not have access to this rental order." },
        { status: 403 }
      );
    }

    const allowContact = !["PENDING", "REJECTED", "CANCELLED"].includes(
      rental.status
    );

    return NextResponse.json({
      rental: {
        ...rental,
        owner: {
          ...rental.owner,
          whatsappNumber: allowContact ? rental.owner.whatsappNumber : null,
        },
        renter: {
          ...rental.renter,
          whatsappNumber: allowContact ? rental.renter.whatsappNumber : null,
        },
      },
    });
  } catch (err) {
    console.error("Rental detail error:", err);
    return NextResponse.json(
      { error: "Failed to load rental order." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rental = await loadFullRental(id);
    if (!rental) {
      return NextResponse.json({ error: "Rental not found." }, { status: 404 });
    }

    const isRenter = rental.renterId === user.id;
    const isOwner = rental.ownerId === user.id;
    const isAdmin = user.role === "ADMIN";
    if (!isRenter && !isOwner && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = actionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid rental action." },
        { status: 400 }
      );
    }

    const { action, rejectionReason } = parsed.data;

    if (action === "ACCEPT" || action === "DEMO_ACCEPT") {
      if (action === "ACCEPT" && !isOwner && !isAdmin) {
        return NextResponse.json(
          { error: "Only the equipment owner can accept this request." },
          { status: 403 }
        );
      }
      if (rental.status !== "PENDING") {
        return NextResponse.json(
          { error: "Only pending requests can be accepted." },
          { status: 409 }
        );
      }

      const terms = buildRentalAgreementTerms({
        requestCode: rental.requestCode,
        equipmentName: rental.equipment.name,
        serialNumber: rental.equipment.serialNumber,
        renterName: rental.renter.fullName,
        ownerName: rental.owner.fullName,
        startDate: rental.startDate,
        endDate: rental.endDate,
        totalDays: rental.totalDays,
        dailyPrice: rental.dailyPriceSnapshot,
        depositAmount: rental.depositAmount,
      });

      await prisma.$transaction(async (tx) => {
        await tx.rentalRequest.update({
          where: { id },
          data: { status: "ACCEPTED" },
        });
        await tx.rentalAgreement.upsert({
          where: { rentalRequestId: id },
          update: {},
          create: {
            rentalRequestId: id,
            agreementVersion: "1.0",
            termsSummary: terms.termsSummary,
            lateFeePerDay: terms.lateFeePerDay,
            damagePolicy: terms.damagePolicy,
            ownerAcceptedAt: action === "DEMO_ACCEPT" ? new Date() : null,
          },
        });
      });
    } else if (action === "REJECT") {
      if (!isOwner && !isAdmin) {
        return NextResponse.json(
          { error: "Only the equipment owner can reject this request." },
          { status: 403 }
        );
      }
      if (rental.status !== "PENDING") {
        return NextResponse.json(
          { error: "Only pending requests can be rejected." },
          { status: 409 }
        );
      }
      if (!rejectionReason || rejectionReason.trim().length < 3) {
        return NextResponse.json(
          { error: "Please provide a brief rejection reason." },
          { status: 400 }
        );
      }
      await prisma.rentalRequest.update({
        where: { id },
        data: { status: "REJECTED", rejectionReason: rejectionReason.trim() },
      });
    } else if (action === "CANCEL") {
      if (!["PENDING", "ACCEPTED"].includes(rental.status)) {
        return NextResponse.json(
          { error: "This rental can no longer be cancelled." },
          { status: 409 }
        );
      }
      await prisma.rentalRequest.update({
        where: { id },
        data: {
          status: "CANCELLED",
          paymentStatus:
            rental.paymentStatus === "PAID_DEMO"
              ? "REFUNDED_DEMO"
              : rental.paymentStatus,
        },
      });
    } else if (action === "COMPLETE" || action === "DEMO_COMPLETE") {
      if (action === "COMPLETE" && !isOwner && !isAdmin) {
        return NextResponse.json(
          { error: "Only the equipment owner can confirm completion." },
          { status: 403 }
        );
      }
      if (rental.status !== "RETURNED") {
        return NextResponse.json(
          {
            error:
              "Upload return condition evidence before confirming completion.",
          },
          { status: 409 }
        );
      }
      await prisma.$transaction(async (tx) => {
        await tx.rentalRequest.update({
          where: { id },
          data: { status: "COMPLETED", completedAt: new Date() },
        });
        await tx.equipment.update({
          where: { id: rental.equipmentId },
          data: { availabilityStatus: "AVAILABLE" },
        });
      });
    }

    const updated = await loadFullRental(id);
    return NextResponse.json({ rental: updated });
  } catch (err) {
    console.error("Rental action error:", err);
    return NextResponse.json(
      { error: "Failed to update rental status." },
      { status: 500 }
    );
  }
}
