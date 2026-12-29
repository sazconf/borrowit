import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { COMMISSION_RATE, PROTECTION_FEE_IDR } from "@/lib/constants";

const createRentalSchema = z.object({
  equipmentId: z.string().min(1, "Equipment ID is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  renterNotes: z.string().trim().max(500).optional().or(z.literal("")),
  emergencyContact: z.string().trim().max(120).optional().or(z.literal("")),
});

function generateRequestCode(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `BRW-${year}-${suffix}`;
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const commonInclude = {
      equipment: {
        include: {
          category: true,
          photos: { orderBy: { sortOrder: "asc" as const }, take: 1 },
        },
      },
      agreement: {
        select: {
          id: true,
          renterAcceptedAt: true,
          ownerAcceptedAt: true,
        },
      },
      _count: {
        select: { evidences: true, disputes: true },
      },
      renter: {
        select: {
          id: true,
          fullName: true,
          faculty: true,
          verificationStatus: true,
          whatsappNumber: true,
        },
      },
      owner: {
        select: {
          id: true,
          fullName: true,
          faculty: true,
          verificationStatus: true,
          whatsappNumber: true,
        },
      },
    };

    const [asRenterRaw, asOwnerRaw] = await Promise.all([
      prisma.rentalRequest.findMany({
        where: { renterId: user.id },
        orderBy: { createdAt: "desc" },
        include: commonInclude,
      }),
      prisma.rentalRequest.findMany({
        where: { ownerId: user.id },
        orderBy: { createdAt: "desc" },
        include: commonInclude,
      }),
    ]);

    const redactContacts = (rows: typeof asRenterRaw) =>
      rows.map((r) => {
        const allowContact = ![
          "PENDING",
          "REJECTED",
          "CANCELLED",
        ].includes(r.status);
        return {
          ...r,
          owner: {
            ...r.owner,
            whatsappNumber: allowContact ? r.owner.whatsappNumber : null,
          },
          renter: {
            ...r.renter,
            whatsappNumber: allowContact ? r.renter.whatsappNumber : null,
          },
        };
      });

    return NextResponse.json({
      asRenter: redactContacts(asRenterRaw),
      asOwner: redactContacts(asOwnerRaw),
    });
  } catch (err) {
    console.error("List rentals error:", err);
    return NextResponse.json(
      { error: "Failed to load rental orders." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (user.verificationStatus !== "VERIFIED") {
      return NextResponse.json(
        {
          error:
            "KTM verification is required before renting equipment. Complete verification in your Profile.",
        },
        { status: 403 }
      );
    }

    if (user.accountStatus === "FROZEN" || user.accountStatus === "BANNED") {
      return NextResponse.json(
        { error: "Your account is currently restricted from making rentals." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = createRentalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid rental request" },
        { status: 400 }
      );
    }

    const equipment = await prisma.equipment.findFirst({
      where: { id: parsed.data.equipmentId, isActive: true },
    });
    if (!equipment) {
      return NextResponse.json(
        { error: "Equipment not found." },
        { status: 404 }
      );
    }

    if (equipment.ownerId === user.id) {
      return NextResponse.json(
        { error: "You cannot rent your own equipment." },
        { status: 400 }
      );
    }

    if (equipment.availabilityStatus !== "AVAILABLE") {
      return NextResponse.json(
        { error: "This equipment is currently unavailable for booking." },
        { status: 409 }
      );
    }

    const startDate = new Date(`${parsed.data.startDate}T09:00:00.000Z`);
    const endDate = new Date(`${parsed.data.endDate}T18:00:00.000Z`);
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      return NextResponse.json(
        { error: "Please select valid start and end dates." },
        { status: 400 }
      );
    }

    const diffMs =
      new Date(parsed.data.endDate).getTime() -
      new Date(parsed.data.startDate).getTime();
    if (diffMs < 0) {
      return NextResponse.json(
        { error: "End date cannot be earlier than start date." },
        { status: 400 }
      );
    }

    const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
    if (totalDays < 1 || totalDays > 30) {
      return NextResponse.json(
        { error: "Rental duration must be between 1 and 30 days." },
        { status: 400 }
      );
    }

    // Tier 3 requires an active emergency contact
    if (equipment.protectionTier === "TIER_3") {
      const contact =
        parsed.data.emergencyContact?.trim() || user.emergencyContact?.trim();
      if (!contact) {
        return NextResponse.json(
          {
            error:
              "Tier 3 high-value items require an active emergency contact.",
          },
          { status: 400 }
        );
      }
      if (
        parsed.data.emergencyContact?.trim() &&
        parsed.data.emergencyContact.trim() !== user.emergencyContact
      ) {
        await prisma.user.update({
          where: { id: user.id },
          data: { emergencyContact: parsed.data.emergencyContact.trim() },
        });
      }
    }

    const subtotalPrice = totalDays * equipment.dailyPrice;
    const commissionAmount = Math.round(subtotalPrice * COMMISSION_RATE);
    const protectionFee = PROTECTION_FEE_IDR;
    const depositAmount = equipment.depositAmount;

    let requestCode = generateRequestCode();
    const existingCode = await prisma.rentalRequest.findUnique({
      where: { requestCode },
    });
    if (existingCode) {
      requestCode = `BRW-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`;
    }

    const rental = await prisma.rentalRequest.create({
      data: {
        requestCode,
        equipmentId: equipment.id,
        renterId: user.id,
        ownerId: equipment.ownerId,
        startDate,
        endDate,
        totalDays,
        dailyPriceSnapshot: equipment.dailyPrice,
        subtotalPrice,
        commissionAmount,
        protectionFee,
        depositAmount,
        paymentStatus: "UNPAID",
        paymentMethod: "QRIS_DEMO",
        status: "PENDING",
        renterNotes: parsed.data.renterNotes || null,
      },
      include: {
        equipment: {
          include: {
            category: true,
            photos: { orderBy: { sortOrder: "asc" }, take: 1 },
          },
        },
      },
    });

    return NextResponse.json({ rental }, { status: 201 });
  } catch (err) {
    console.error("Create rental error:", err);
    return NextResponse.json(
      { error: "Failed to submit rental request." },
      { status: 500 }
    );
  }
}
