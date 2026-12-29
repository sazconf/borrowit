import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// Demo-mode simulated QRIS payment check endpoint.
// Marks the rental request PAID_DEMO after both parties sign the agreement.
export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rental = await prisma.rentalRequest.findUnique({
      where: { id },
      include: { agreement: true },
    });
    if (!rental) {
      return NextResponse.json({ error: "Rental not found." }, { status: 404 });
    }

    if (rental.renterId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only the renter can complete demo QRIS payment." },
        { status: 403 }
      );
    }

    if (rental.status !== "ACCEPTED") {
      return NextResponse.json(
        { error: "Payment is only available for accepted rental orders." },
        { status: 409 }
      );
    }

    if (
      !rental.agreement?.renterAcceptedAt ||
      !rental.agreement?.ownerAcceptedAt
    ) {
      return NextResponse.json(
        {
          error:
            "Both parties must sign the Digital Rental Agreement before payment.",
        },
        { status: 409 }
      );
    }

    const updated = await prisma.rentalRequest.update({
      where: { id },
      data: {
        paymentStatus: "PAID_DEMO",
        paymentMethod: "QRIS_DEMO",
        paidAt: new Date(),
      },
    });

    return NextResponse.json({
      paymentStatus: updated.paymentStatus,
      paidAt: updated.paidAt,
      demoMode: true,
    });
  } catch (err) {
    console.error("Demo QRIS payment error:", err);
    return NextResponse.json(
      { error: "Failed to verify demo QRIS payment." },
      { status: 500 }
    );
  }
}
