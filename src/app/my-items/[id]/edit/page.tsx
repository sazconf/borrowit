import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { EquipmentForm } from "@/components/EquipmentForm";

export const dynamic = "force-dynamic";

export default async function EditEquipmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/my-items/${id}/edit`);

  const [equipment, categories] = await Promise.all([
    prisma.equipment.findFirst({
      where: { id, isActive: true },
      include: { photos: { orderBy: { sortOrder: "asc" } } },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    }),
  ]);

  if (!equipment) {
    notFound();
  }

  if (equipment.ownerId !== user.id && user.role !== "ADMIN") {
    redirect("/my-items");
  }

  return (
    <EquipmentForm
      mode="edit"
      categories={categories}
      initialData={equipment}
    />
  );
}
