import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  buildRentalAgreementTerms,
  calculateProtectionTier,
  COMMISSION_RATE,
  PROTECTION_FEE_IDR,
} from "../src/lib/constants";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding BorrowIT Closed Beta dataset (20 items, demo orders & dispute)...");

  const categories = [
    {
      name: "Camera",
      slug: "camera",
      icon: "Camera",
      description: "DSLR, mirrorless bodies, lenses, and action cameras",
    },
    {
      name: "Tripod",
      slug: "tripod",
      icon: "Aperture",
      description: "Camera tripods, phone gimbals, and studio stands",
    },
    {
      name: "Audio",
      slug: "audio",
      icon: "Mic",
      description: "Wireless mics, clip-ons, recorders, and headphones",
    },
    {
      name: "Projector",
      slug: "projector",
      icon: "Projector",
      description: "Portable projectors and presentation screens",
    },
    {
      name: "Laptop",
      slug: "laptop",
      icon: "Laptop",
      description: "Laptops, tablets, and graphic drawing pads",
    },
    {
      name: "Accessories",
      slug: "accessories",
      icon: "Cable",
      description: "HDMI cables, power banks, hubs, and chargers",
    },
    {
      name: "Outdoor & Event",
      slug: "outdoor-event",
      icon: "Tent",
      description: "Camping jackets, tents, lighting, and event tools",
    },
  ];

  const categoryBySlug = new Map<string, string>();
  for (const cat of categories) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, icon: cat.icon, description: cat.description },
      create: cat,
    });
    categoryBySlug.set(cat.slug, record.id);
  }

  const demoPasswordHash = await bcrypt.hash("password123", 10);

  const demoUsers = [
    {
      fullName: "Siti Rahma",
      email: "renter@demo.borrowit.id",
      passwordHash: demoPasswordHash,
      nim: "20240140111",
      faculty: "Fakultas Teknik",
      whatsappNumber: "6281234567001",
      verificationStatus: "VERIFIED",
      emergencyContact: "Ibu Rahma (6281234567901)",
      role: "STUDENT",
      accountStatus: "ACTIVE",
    },
    {
      fullName: "Budi Santoso",
      email: "owner@demo.borrowit.id",
      passwordHash: demoPasswordHash,
      nim: "20240140222",
      faculty: "Fakultas Teknik",
      whatsappNumber: "6281234567002",
      verificationStatus: "VERIFIED",
      emergencyContact: "Ayah Budi (6281234567902)",
      role: "STUDENT",
      accountStatus: "ACTIVE",
    },
    {
      fullName: "Admin BorrowIT",
      email: "admin@demo.borrowit.id",
      passwordHash: demoPasswordHash,
      nim: "ADMIN-001",
      faculty: "Tim Operasional BorrowIT",
      whatsappNumber: "6281234567000",
      verificationStatus: "VERIFIED",
      role: "ADMIN",
      accountStatus: "ACTIVE",
    },
    {
      fullName: "Raka Pratama",
      email: "newstudent@demo.borrowit.id",
      passwordHash: demoPasswordHash,
      nim: "20240140333",
      faculty: "Fakultas Ilmu Sosial dan Ilmu Politik",
      whatsappNumber: "6281234567003",
      verificationStatus: "UNVERIFIED",
      role: "STUDENT",
      accountStatus: "ACTIVE",
    },
    {
      fullName: "Alya Kusuma",
      email: "pendingstudent@demo.borrowit.id",
      passwordHash: demoPasswordHash,
      nim: "20240140444",
      faculty: "Fakultas Ekonomi dan Bisnis",
      whatsappNumber: "6281234567004",
      ktmPhotoUrl: "/sample-ktm-pending.svg",
      verificationStatus: "PENDING",
      verificationNote:
        "Uploaded watermarked KTM photo — waiting in Admin verification queue.",
      role: "STUDENT",
      accountStatus: "ACTIVE",
    },
  ];

  const userByEmail = new Map<string, string>();
  for (const user of demoUsers) {
    const record = await prisma.user.upsert({
      where: { email: user.email },
      update: {
        fullName: user.fullName,
        faculty: user.faculty,
        role: user.role,
        verificationStatus: user.verificationStatus,
        verificationNote: user.verificationNote ?? null,
        ktmPhotoUrl: user.ktmPhotoUrl ?? undefined,
        accountStatus: user.accountStatus,
      },
      create: user,
    });
    userByEmail.set(user.email, record.id);
  }

  const ownerId = userByEmail.get("owner@demo.borrowit.id")!;
  const renterId = userByEmail.get("renter@demo.borrowit.id")!;

  const sampleEquipments = [
    {
      id: "seed-eq-canon-m50",
      ownerId,
      categorySlug: "camera",
      name: "Canon EOS M50 Mark II Kit 15-45mm",
      description:
        "Mirrorless camera ideal for video assignments, campus event coverage, and YouTube vlogs. Includes 2 batteries, charger, 64GB SD card, and padded bag.",
      condition: "LIKE_NEW",
      serialNumber: "CN-M50-88412",
      dailyPrice: 85000,
      estimatedValue: 8500000,
      pickupLocation: "Area Kampus Terpadu UMY",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/camera.svg", "/sample-gear/accessories.svg"],
    },
    {
      id: "seed-eq-sony-a6000",
      ownerId: renterId,
      categorySlug: "camera",
      name: "Sony Alpha A6000 + Lens 50mm f/1.8",
      description:
        "Compact mirrorless body paired with a fast portrait prime lens. Great bokeh for graduation photos and organizational documentation.",
      condition: "GOOD",
      serialNumber: "SN-A6K-30119",
      dailyPrice: 75000,
      estimatedValue: 6200000,
      pickupLocation: "Tamantirto / Kasihan",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/camera.svg"],
    },
    {
      id: "seed-eq-gopro-hero11",
      ownerId,
      categorySlug: "camera",
      name: "GoPro Hero 11 Black Action Cam",
      description:
        "Waterproof 5.3K action camera great for field trips, KKN documentaries, and outdoor sports. Includes floating grip & 2 batteries.",
      condition: "LIKE_NEW",
      serialNumber: "GP-H11-2204",
      dailyPrice: 70000,
      estimatedValue: 4800000,
      pickupLocation: "Brajan / Ngebel",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/camera.svg"],
    },
    {
      id: "seed-eq-takara-tripod",
      ownerId,
      categorySlug: "tripod",
      name: "Takara Eco-196A Heavy Duty Tripod",
      description:
        "Stable 170cm aluminum tripod with fluid pan head, quick-release plate, and phone holder clip. Fits inside carry bag.",
      condition: "GOOD",
      serialNumber: "TK-196A-09",
      dailyPrice: 20000,
      estimatedValue: 320000,
      pickupLocation: "Area Kampus Terpadu UMY",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/tripod.svg"],
    },
    {
      id: "seed-eq-dji-gimbal",
      ownerId,
      categorySlug: "tripod",
      name: "DJI Osmo Mobile 6 Smartphone Gimbal",
      description:
        "3-axis stabilizer with built-in extension rod and magnetic phone clamp. Ideal for smooth TikTok/Reels campus promos.",
      condition: "LIKE_NEW",
      serialNumber: "DJI-OM6-4418",
      dailyPrice: 45000,
      estimatedValue: 2100000,
      pickupLocation: "Brajan / Ngebel",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/tripod.svg"],
    },
    {
      id: "seed-eq-ringlight",
      ownerId: renterId,
      categorySlug: "tripod",
      name: "Ring Light 26cm + 2m Light Stand",
      description:
        "Dimmable bi-color LED ring light with sturdy stand and USB remote shutter for studio interviews and product photos.",
      condition: "GOOD",
      serialNumber: "RL-26-501",
      dailyPrice: 18000,
      estimatedValue: 240000,
      pickupLocation: "Area Kampus Terpadu UMY",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/tripod.svg"],
    },
    {
      id: "seed-eq-boya-mic",
      ownerId,
      categorySlug: "audio",
      name: "Boya BY-WM4 Pro Wireless Lavalier Mic",
      description:
        "Dual-channel wireless clip-on microphone set for interviews, podcasts, and outdoor video tasks. Works with phones and DSLR.",
      condition: "GOOD",
      serialNumber: "BY-WM4-772",
      dailyPrice: 35000,
      estimatedValue: 1150000,
      pickupLocation: "Area Kampus Terpadu UMY",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/audio.svg"],
    },
    {
      id: "seed-eq-fifine-usb",
      ownerId,
      categorySlug: "audio",
      name: "Fifine K669B USB Condenser Podcast Mic",
      description:
        "Plug-and-play USB microphone with desk tripod for voice-overs, webinars, and recording group presentations.",
      condition: "LIKE_NEW",
      serialNumber: "FF-K669-11",
      dailyPrice: 25000,
      estimatedValue: 420000,
      pickupLocation: "Tamantirto / Kasihan",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/audio.svg"],
    },
    {
      id: "seed-eq-ath-m40x",
      ownerId,
      categorySlug: "audio",
      name: "Audio-Technica ATH-M40x Monitoring Headphones",
      description:
        "Flat-response closed-back studio headphones for audio editing and podcast mixing. Includes detachable cable.",
      condition: "GOOD",
      serialNumber: "AT-M40X-83",
      dailyPrice: 30000,
      estimatedValue: 1350000,
      pickupLocation: "Gamping / Ringroad Barat",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/audio.svg"],
    },
    {
      id: "seed-eq-epson-proj",
      ownerId,
      categorySlug: "projector",
      name: "Epson EB-X400 Portable Projector 3300 Lumens",
      description:
        "Bright XGA projector clear even in lit classrooms for thesis rehearsals, HMJ/UKM meetings, and movie nights. Includes HDMI + VGA cable.",
      condition: "GOOD",
      serialNumber: "EP-X400-519",
      dailyPrice: 65000,
      estimatedValue: 2900000,
      pickupLocation: "Gamping / Ringroad Barat",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/projector.svg", "/sample-gear/accessories.svg"],
    },
    {
      id: "seed-eq-mini-proj",
      ownerId: renterId,
      categorySlug: "projector",
      name: "Wanbo T2 Max Mini Full-HD Projector",
      description:
        "Compact smart projector for kos movie nights, study groups, and small presentations. Built-in speakers and HDMI port.",
      condition: "LIKE_NEW",
      serialNumber: "WB-T2M-904",
      dailyPrice: 45000,
      estimatedValue: 1850000,
      pickupLocation: "Brajan / Ngebel",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/projector.svg"],
    },
    {
      id: "seed-eq-macbook-air",
      ownerId,
      categorySlug: "laptop",
      name: "MacBook Air M1 8GB / 256GB",
      description:
        "Lightweight laptop for video editing, thesis presentations, and design sprints. Clean battery health (92%), includes USB-C charger & sleeve.",
      condition: "LIKE_NEW",
      serialNumber: "MBA-M1-2026A",
      dailyPrice: 120000,
      estimatedValue: 10500000,
      pickupLocation: "Tamantirto / Kasihan",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/laptop.svg"],
    },
    {
      id: "seed-eq-wacom-intuos",
      ownerId: renterId,
      categorySlug: "laptop",
      name: "Wacom Intuos S Bluetooth Pen Tablet",
      description:
        "Digital drawing pad ideal for architecture sketches, UI wireframes, and graphic design assignments.",
      condition: "GOOD",
      serialNumber: "WC-INT-308",
      dailyPrice: 28000,
      estimatedValue: 1100000,
      pickupLocation: "Area Kampus Terpadu UMY",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/laptop.svg"],
    },
    {
      id: "seed-eq-ipad-gen9",
      ownerId,
      categorySlug: "laptop",
      name: "iPad 9th Gen 64GB + Stylus Pencil",
      description:
        "Clean tablet with matte screen protector and stylus — perfect for note-taking, presentations, and live event registration desks.",
      condition: "LIKE_NEW",
      serialNumber: "IPAD-9-7712",
      dailyPrice: 80000,
      estimatedValue: 4200000,
      pickupLocation: "Area Kampus Terpadu UMY",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/laptop.svg"],
    },
    {
      id: "seed-eq-hdmi-hub",
      ownerId: renterId,
      categorySlug: "accessories",
      name: "Ugreen USB-C Hub + 3m HDMI 4K Cable Bundle",
      description:
        "Essential presentation bundle: 6-in-1 Type-C hub (HDMI, 3x USB 3.0, SD card reader, PD) plus a durable 3-meter HDMI cable.",
      condition: "LIKE_NEW",
      serialNumber: "UG-HUB-102",
      dailyPrice: 15000,
      estimatedValue: 280000,
      pickupLocation: "Area Kampus Terpadu UMY",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/accessories.svg"],
    },
    {
      id: "seed-eq-powerbank",
      ownerId,
      categorySlug: "accessories",
      name: "Baseus 20.000mAh 65W Laptop Power Bank",
      description:
        "Fast-charging power bank capable of powering phones and ultrabooks during full-day outdoor campus events. Includes 100W Type-C cable.",
      condition: "GOOD",
      serialNumber: "BS-20K-65W",
      dailyPrice: 20000,
      estimatedValue: 450000,
      pickupLocation: "Brajan / Ngebel",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/accessories.svg"],
    },
    {
      id: "seed-eq-presenter-clicker",
      ownerId,
      categorySlug: "accessories",
      name: "Logitech R400 Wireless Presenter Clicker",
      description:
        "Reliable red-laser slide clicker with USB dongle for thesis defenses, seminars, and lecturer guest talks.",
      condition: "LIKE_NEW",
      serialNumber: "LG-R400-55",
      dailyPrice: 10000,
      estimatedValue: 220000,
      pickupLocation: "Area Kampus Terpadu UMY",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/accessories.svg"],
    },
    {
      id: "seed-eq-tent-eiger",
      ownerId: renterId,
      categorySlug: "outdoor-event",
      name: "Consina Magnum 4-Person Camping Tent",
      description:
        "Waterproof double-layer dome tent complete with fiberglass poles, pegs, and rainfly. Great for KKN, makrab, or weekend hiking trips.",
      condition: "GOOD",
      serialNumber: "CS-MAG4-21",
      dailyPrice: 40000,
      estimatedValue: 950000,
      pickupLocation: "Gamping / Ringroad Barat",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/outdoor.svg"],
    },
    {
      id: "seed-eq-sleeping-bag",
      ownerId,
      categorySlug: "outdoor-event",
      name: "Eiger Polar Sleeping Bag + Matras Bundle",
      description:
        "Freshly laundered warm sleeping bag paired with a lightweight foil roll mat for mountain trips or student camps.",
      condition: "GOOD",
      serialNumber: "EG-SB-309",
      dailyPrice: 18000,
      estimatedValue: 350000,
      pickupLocation: "Tamantirto / Kasihan",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/outdoor.svg"],
    },
    {
      id: "seed-eq-ht-pair",
      ownerId,
      categorySlug: "outdoor-event",
      name: "Baofeng UV-5R Walkie Talkie (Pair of 2)",
      description:
        "Long-range dual-band HT radio set with earpiece & dual chargers for campus event committees and stage coordination.",
      condition: "GOOD",
      serialNumber: "BF-UV5R-P2",
      dailyPrice: 25000,
      estimatedValue: 480000,
      pickupLocation: "Area Kampus Terpadu UMY",
      availabilityStatus: "AVAILABLE",
      photos: ["/sample-gear/outdoor.svg"],
    },
  ];

  for (const item of sampleEquipments) {
    const categoryId = categoryBySlug.get(item.categorySlug);
    if (!categoryId) continue;
    const tierInfo = calculateProtectionTier(item.estimatedValue);

    await prisma.equipment.upsert({
      where: { id: item.id },
      update: {
        name: item.name,
        description: item.description,
        condition: item.condition,
        serialNumber: item.serialNumber,
        dailyPrice: item.dailyPrice,
        estimatedValue: item.estimatedValue,
        protectionTier: tierInfo.tier,
        depositAmount: tierInfo.depositAmount,
        pickupLocation: item.pickupLocation,
        availabilityStatus: item.availabilityStatus,
        isActive: true,
      },
      create: {
        id: item.id,
        ownerId: item.ownerId,
        categoryId,
        name: item.name,
        description: item.description,
        condition: item.condition,
        serialNumber: item.serialNumber,
        dailyPrice: item.dailyPrice,
        estimatedValue: item.estimatedValue,
        protectionTier: tierInfo.tier,
        depositAmount: tierInfo.depositAmount,
        pickupLocation: item.pickupLocation,
        availabilityStatus: item.availabilityStatus,
        isActive: true,
      },
    });

    const existingPhotos = await prisma.equipmentPhoto.count({
      where: { equipmentId: item.id },
    });
    if (existingPhotos === 0) {
      await prisma.equipmentPhoto.createMany({
        data: item.photos.map((url, idx) => ({
          equipmentId: item.id,
          url,
          isPrimary: idx === 0,
          sortOrder: idx,
        })),
      });
    }
  }

  // Sample completed rental order for KPI dashboard demo
  const completedId = "seed-rental-completed-1";
  const compStart = new Date("2026-12-20T09:00:00.000Z");
  const compEnd = new Date("2026-12-22T18:00:00.000Z");
  const compSubtotal = 3 * 65000;
  await prisma.rentalRequest.upsert({
    where: { id: completedId },
    update: {},
    create: {
      id: completedId,
      requestCode: "BRW-2026-1001",
      equipmentId: "seed-eq-epson-proj",
      renterId,
      ownerId,
      startDate: compStart,
      endDate: compEnd,
      totalDays: 3,
      dailyPriceSnapshot: 65000,
      subtotalPrice: compSubtotal,
      commissionAmount: Math.round(compSubtotal * COMMISSION_RATE),
      protectionFee: PROTECTION_FEE_IDR,
      depositAmount: 50000,
      paymentStatus: "PAID_DEMO",
      paymentMethod: "QRIS_DEMO",
      paidAt: new Date("2026-12-19T14:00:00.000Z"),
      status: "COMPLETED",
      handoverAt: compStart,
      returnedAt: compEnd,
      completedAt: new Date("2026-12-22T19:00:00.000Z"),
      renterNotes: "HMJ seminar rehearsal at Gedung E.",
    },
  });

  const compTerms = buildRentalAgreementTerms({
    requestCode: "BRW-2026-1001",
    equipmentName: "Epson EB-X400 Portable Projector 3300 Lumens",
    serialNumber: "EP-X400-519",
    renterName: "Siti Rahma",
    ownerName: "Budi Santoso",
    startDate: compStart,
    endDate: compEnd,
    totalDays: 3,
    dailyPrice: 65000,
    depositAmount: 50000,
  });

  await prisma.rentalAgreement.upsert({
    where: { rentalRequestId: completedId },
    update: {},
    create: {
      rentalRequestId: completedId,
      agreementVersion: "1.0",
      termsSummary: compTerms.termsSummary,
      lateFeePerDay: compTerms.lateFeePerDay,
      damagePolicy: compTerms.damagePolicy,
      renterAcceptedAt: new Date("2026-12-19T13:30:00.000Z"),
      ownerAcceptedAt: new Date("2026-12-19T13:35:00.000Z"),
    },
  });

  // Sample disputed rental order so Admin Disputes & Printable Somasi work immediately
  const disputeOrderId = "seed-rental-dispute-1";
  const dStart = new Date("2026-12-24T09:00:00.000Z");
  const dEnd = new Date("2026-12-26T18:00:00.000Z");
  const dSubtotal = 3 * 35000;
  await prisma.rentalRequest.upsert({
    where: { id: disputeOrderId },
    update: { status: "DISPUTED" },
    create: {
      id: disputeOrderId,
      requestCode: "BRW-2026-1002",
      equipmentId: "seed-eq-boya-mic",
      renterId,
      ownerId,
      startDate: dStart,
      endDate: dEnd,
      totalDays: 3,
      dailyPriceSnapshot: 35000,
      subtotalPrice: dSubtotal,
      commissionAmount: Math.round(dSubtotal * COMMISSION_RATE),
      protectionFee: PROTECTION_FEE_IDR,
      depositAmount: 50000,
      paymentStatus: "PAID_DEMO",
      paymentMethod: "QRIS_DEMO",
      paidAt: new Date("2026-12-23T11:00:00.000Z"),
      status: "DISPUTED",
      handoverAt: dStart,
      returnedAt: dEnd,
      renterNotes: "Campus documentary interview.",
    },
  });

  await prisma.disputeReport.upsert({
    where: { id: "seed-dispute-1" },
    update: {
      escalationStage: "STAGE_1_INTERNAL",
      status: "OPEN",
      repairAidAmount: 75000,
    },
    create: {
      id: "seed-dispute-1",
      rentalRequestId: disputeOrderId,
      reporterId: ownerId,
      category: "DAMAGE",
      escalationStage: "STAGE_1_INTERNAL",
      description:
        "Windscreen foam clip cracked during outdoor filming; mic transmitter works fine. Requesting Rp75.000 Dana Bantu Perbaikan estimate for replacement clip & cable.",
      repairAidRequested: true,
      repairAidAmount: 75000,
      status: "OPEN",
    },
  });

  console.log(
    `Seed complete: ${categories.length} categories, ${demoUsers.length} demo accounts (incl. 1 pending KYC), ${sampleEquipments.length} equipment listings, 2 sample orders, 1 open dispute.`
  );
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
