import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { EquipmentForm } from "@/components/EquipmentForm";

export const dynamic = "force-dynamic";

export default async function NewEquipmentPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/my-items/new");

  if (user.verificationStatus !== "VERIFIED") {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-amber-700" />
        <h1 className="mt-3 text-xl font-bold text-amber-950">
          Verify your KTM first
        </h1>
        <p className="mt-2 text-sm text-amber-900/80">
          To keep BorrowIT trustworthy, only KTM-verified students can publish
          equipment listings. Upload a KTM photo (or use{" "}
          <strong>Demo: Instant Verify</strong>) in your Profile.
        </p>
        <Link
          href="/profile"
          className="mt-5 inline-flex rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-amber-700"
        >
          Go to Verification
        </Link>
      </div>
    );
  }

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true },
  });

  return <EquipmentForm mode="create" categories={categories} />;
}
