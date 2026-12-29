import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  setSessionCookie,
  SAFE_USER_SELECT,
} from "@/lib/auth";

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(120),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
  whatsappNumber: z
    .string()
    .trim()
    .min(8, "Please enter a valid WhatsApp number")
    .max(25)
    .regex(/^[0-9+\-\s]+$/, "WhatsApp number can only contain digits, +, -"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const { fullName, email, password, whatsappNumber } = parsed.data;
    const normalizedWa = whatsappNumber.replace(/[^0-9]/g, "");

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        fullName,
        email,
        passwordHash,
        whatsappNumber: normalizedWa.startsWith("0")
          ? `62${normalizedWa.slice(1)}`
          : normalizedWa,
        role: "STUDENT",
        verificationStatus: "UNVERIFIED",
        accountStatus: "ACTIVE",
      },
      select: SAFE_USER_SELECT,
    });

    await setSessionCookie({
      sub: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Failed to create account. Please try again." },
      { status: 500 }
    );
  }
}
