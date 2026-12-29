import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [users, equipments, rentals, disputes] = await Promise.all([
      prisma.user.findMany({
        orderBy: [{ verificationStatus: "asc" }, { createdAt: "desc" }],
        select: {
          id: true,
          fullName: true,
          email: true,
          nim: true,
          faculty: true,
          whatsappNumber: true,
          ktmPhotoUrl: true,
          ktpPhotoUrl: true,
          verificationStatus: true,
          verificationNote: true,
          role: true,
          accountStatus: true,
          createdAt: true,
        },
      }),
      prisma.equipment.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          category: { select: { name: true } },
          owner: { select: { id: true, fullName: true, email: true } },
          photos: { orderBy: { sortOrder: "asc" }, take: 1 },
        },
      }),
      prisma.rentalRequest.findMany({
        select: {
          id: true,
          status: true,
          paymentStatus: true,
          subtotalPrice: true,
          commissionAmount: true,
          protectionFee: true,
        },
      }),
      prisma.disputeReport.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          reporter: { select: { id: true, fullName: true, email: true } },
          rentalRequest: {
            include: {
              equipment: {
                select: {
                  id: true,
                  name: true,
                  serialNumber: true,
                  dailyPrice: true,
                  estimatedValue: true,
                },
              },
              renter: {
                select: {
                  id: true,
                  fullName: true,
                  email: true,
                  nim: true,
                  faculty: true,
                  whatsappNumber: true,
                  accountStatus: true,
                },
              },
              owner: {
                select: {
                  id: true,
                  fullName: true,
                  email: true,
                  nim: true,
                  faculty: true,
                  whatsappNumber: true,
                },
              },
              evidences: {
                orderBy: { createdAt: "asc" },
                select: {
                  id: true,
                  stage: true,
                  mediaUrl: true,
                  notes: true,
                  createdAt: true,
                },
              },
            },
          },
        },
      }),
    ]);

    const verifiedUsers = users.filter(
      (u) => u.verificationStatus === "VERIFIED"
    ).length;
    const pendingVerifications = users.filter(
      (u) => u.verificationStatus === "PENDING"
    ).length;
    const activeListings = equipments.filter((e) => e.isActive).length;
    const totalRequests = rentals.length;
    const completedRentals = rentals.filter(
      (r) => r.status === "COMPLETED"
    ).length;
    const paidRentals = rentals.filter((r) => r.paymentStatus === "PAID_DEMO");
    const grossRentalValue = paidRentals.reduce(
      (acc, r) => acc + r.subtotalPrice,
      0
    );
    const simulatedCommission10Pct = paidRentals.reduce(
      (acc, r) => acc + r.commissionAmount,
      0
    );
    const protectionFundIn = paidRentals.reduce(
      (acc, r) => acc + r.protectionFee,
      0
    );
    const protectionAidOut = disputes
      .filter((d) => d.status === "RESOLVED" && d.repairAidAmount)
      .reduce((acc, d) => acc + (d.repairAidAmount ?? 0), 0);
    const openDisputes = disputes.filter((d) => d.status !== "RESOLVED").length;

    return NextResponse.json({
      kpis: {
        verifiedUsers,
        pendingVerifications,
        activeListings,
        totalRequests,
        completedRentals,
        openDisputes,
        grossRentalValue,
        simulatedCommission10Pct,
        protectionFundIn,
        protectionAidOut,
        protectionFundBalance: protectionFundIn - protectionAidOut,
      },
      users,
      equipments,
      disputes,
    });
  } catch (err) {
    console.error("Admin overview error:", err);
    return NextResponse.json(
      { error: "Failed to load admin overview." },
      { status: 500 }
    );
  }
}
