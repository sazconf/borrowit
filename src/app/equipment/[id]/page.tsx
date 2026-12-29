import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { EquipmentDetailClient } from "@/components/EquipmentDetailClient";

export const dynamic = "force-dynamic";

export default async function EquipmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const equipment = await prisma.equipment.findFirst({
    where: { id, isActive: true },
    include: {
      category: true,
      photos: { orderBy: { sortOrder: "asc" } },
      owner: {
        select: {
          id: true,
          fullName: true,
          faculty: true,
          verificationStatus: true,
        },
      },
    },
  });

  if (!equipment) {
    notFound();
  }

  const user = await getCurrentUser();
  let isWishlisted = false;
  if (user) {
    const saved = await prisma.wishlist.findUnique({
      where: {
        userId_equipmentId: {
          userId: user.id,
          equipmentId: equipment.id,
        },
      },
    });
    isWishlisted = Boolean(saved);
  }

  return (
    <EquipmentDetailClient
      equipment={equipment}
      initialWishlisted={isWishlisted}
    />
  );
}
