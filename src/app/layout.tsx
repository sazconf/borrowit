import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { AuthProvider } from "@/components/AuthProvider";
import { AppShell } from "@/components/AppShell";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "BorrowIT — Student Equipment Rental Marketplace",
  description:
    "Temukan yang Anda Butuhkan. Sewakan yang Anda Miliki. Independent peer-to-peer student equipment rental marketplace for the UMY campus community.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f766e",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  return (
    <html lang="en" className={`${plusJakarta.variable} ${inter.variable}`}>
      <body className="font-sans">
        <AuthProvider
          initialUser={
            user
              ? {
                  id: user.id,
                  fullName: user.fullName,
                  email: user.email,
                  nim: user.nim,
                  faculty: user.faculty,
                  whatsappNumber: user.whatsappNumber,
                  ktmPhotoUrl: user.ktmPhotoUrl,
                  ktpPhotoUrl: user.ktpPhotoUrl,
                  verificationStatus: user.verificationStatus,
                  verificationNote: user.verificationNote,
                  emergencyContact: user.emergencyContact,
                  role: user.role,
                  accountStatus: user.accountStatus,
                }
              : null
          }
        >
          <AppShell>{children}</AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}
