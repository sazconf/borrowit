import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { OrderDetailClient } from "@/components/OrderDetailClient";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/orders/${id}`);

  const rental = await prisma.rentalRequest.findUnique({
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
          uploadedBy: { select: { id: true, fullName: true } },
        },
      },
      disputes: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!rental) notFound();

  const isAllowed =
    rental.renterId === user.id ||
    rental.ownerId === user.id ||
    user.role === "ADMIN";
  if (!isAllowed) redirect("/orders");

  const allowContact = !["PENDING", "REJECTED", "CANCELLED"].includes(
    rental.status
  );

  const serialized = {
    ...rental,
    startDate: rental.startDate.toISOString(),
    endDate: rental.endDate.toISOString(),
    paidAt: rental.paidAt?.toISOString() ?? null,
    handoverAt: rental.handoverAt?.toISOString() ?? null,
    returnedAt: rental.returnedAt?.toISOString() ?? null,
    completedAt: rental.completedAt?.toISOString() ?? null,
    renter: {
      ...rental.renter,
      whatsappNumber: allowContact ? rental.renter.whatsappNumber : null,
    },
    owner: {
      ...rental.owner,
      whatsappNumber: allowContact ? rental.owner.whatsappNumber : null,
    },
    agreement: rental.agreement
      ? {
          ...rental.agreement,
          renterAcceptedAt:
            rental.agreement.renterAcceptedAt?.toISOString() ?? null,
          ownerAcceptedAt:
            rental.agreement.ownerAcceptedAt?.toISOString() ?? null,
        }
      : null,
    evidences: rental.evidences.map((ev) => ({
      ...ev,
      createdAt: ev.createdAt.toISOString(),
    })),
  };

  return (
    <OrderDetailClient
      initialRental={serialized}
      currentUserId={user.id}
      currentUserRole={user.role}
    />
  );
}
