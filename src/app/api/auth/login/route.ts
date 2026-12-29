import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  verifyPassword,
  setSessionCookie,
  SAFE_USER_SELECT,
} from "@/lib/auth";

const DEMO_EMAIL_MAP: Record<string, string> = {
  RENTER: "renter@demo.borrowit.id",
  OWNER: "owner@demo.borrowit.id",
  ADMIN: "admin@demo.borrowit.id",
  UNVERIFIED: "newstudent@demo.borrowit.id",
};

const loginSchema = z.union([
  z.object({
    demoRole: z.enum(["RENTER", "OWNER", "ADMIN", "UNVERIFIED"]),
  }),
  z.object({
    email: z.string().trim().toLowerCase().email("Please enter a valid email"),
    password: z.string().min(1, "Password is required"),
  }),
]);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid login request" },
        { status: 400 }
      );
    }

    if ("demoRole" in parsed.data) {
      const email = DEMO_EMAIL_MAP[parsed.data.demoRole];
      const user = await prisma.user.findUnique({
        where: { email },
        select: SAFE_USER_SELECT,
      });

      if (!user) {
        return NextResponse.json(
          { error: "Demo account not seeded yet. Please run database seed." },
          { status: 404 }
        );
      }

      await setSessionCookie({
        sub: user.id,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
      });

      return NextResponse.json({ user, demoMode: true });
    }

    const { email, password } = parsed.data;
    const record = await prisma.user.findUnique({ where: { email } });

    if (!record) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, record.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (record.accountStatus === "BANNED") {
      return NextResponse.json(
        { error: "This account has been suspended due to policy violations." },
        { status: 403 }
      );
    }

    await setSessionCookie({
      sub: record.id,
      email: record.email,
      role: record.role,
      fullName: record.fullName,
    });

    const user = await prisma.user.findUnique({
      where: { id: record.id },
      select: SAFE_USER_SELECT,
    });

    return NextResponse.json({ user });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Unable to log in right now. Please try again." },
      { status: 500 }
    );
  }
}
