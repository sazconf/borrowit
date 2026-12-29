import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { calculateProtectionTier } from "../src/lib/constants";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding BorrowIT categories, demo accounts, and equipment...");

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
      id: "seed-eq-boya-mic",
      ownerId,
      categorySlug: "audio",
      name: "Boya BY-WM4 Pro Wireless Lavalier Mic",
      description:
        "Dual-channel wireless clip-on microphone set for interviews, podcasts, and outdoor video tasks. Works with phones (TRRS/Type-C adapter included) and DSLR.",
      condition: "GOOD",
      serialNumber: "BY-WM4-772",
      dailyPrice: 35000,
      estimatedValue: 1150000,
      pickupLocation: "Area Kampus Terpadu UMY",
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

  console.log(
    `Seed complete: ${categories.length} categories, ${demoUsers.length} demo accounts, and ${sampleEquipments.length} equipment listings.`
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
