import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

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

    const rental = await prisma.rentalRequest.findUnique({
      where: { id },
      include: { agreement: true },
    });
    if (!rental) {
      return NextResponse.json({ error: "Rental not found." }, { status: 404 });
    }

    const isRenter = rental.renterId === user.id;
    const isOwner = rental.ownerId === user.id;
    const isAdmin = user.role === "ADMIN";
    if (!isRenter && !isOwner && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (!rental.agreement) {
      return NextResponse.json(
        { error: "Agreement is generated once the owner accepts the request." },
        { status: 409 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const demoSignBoth = Boolean(body?.demoSignBoth);
    const now = new Date();

    const data: { renterAcceptedAt?: Date; ownerAcceptedAt?: Date } = {};
    if (demoSignBoth) {
      if (!rental.agreement.renterAcceptedAt) data.renterAcceptedAt = now;
      if (!rental.agreement.ownerAcceptedAt) data.ownerAcceptedAt = now;
    } else {
      if (isRenter) data.renterAcceptedAt = now;
      if (isOwner) data.ownerAcceptedAt = now;
      if (isAdmin && !isRenter && !isOwner) {
        data.renterAcceptedAt = rental.agreement.renterAcceptedAt ?? now;
        data.ownerAcceptedAt = rental.agreement.ownerAcceptedAt ?? now;
      }
    }

    const agreement = await prisma.rentalAgreement.update({
      where: { id: rental.agreement.id },
      data,
    });

    return NextResponse.json({ agreement });
  } catch (err) {
    console.error("Sign agreement error:", err);
    return NextResponse.json(
      { error: "Failed to record digital agreement signature." },
      { status: 500 }
    );
  }
}
