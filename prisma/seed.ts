import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding BorrowIT categories and demo accounts...");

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

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, icon: cat.icon, description: cat.description },
      create: cat,
    });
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

  for (const user of demoUsers) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        fullName: user.fullName,
        faculty: user.faculty,
        role: user.role,
        verificationStatus: user.verificationStatus,
      },
      create: user,
    });
  }

  console.log(
    `Seed complete: ${categories.length} categories and ${demoUsers.length} demo accounts.`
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
