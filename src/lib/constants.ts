export const USER_ROLES = ["STUDENT", "ADMIN"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const VERIFICATION_STATUSES = [
  "UNVERIFIED",
  "PENDING",
  "VERIFIED",
  "REJECTED",
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const ACCOUNT_STATUSES = ["ACTIVE", "FROZEN", "BANNED"] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const PROTECTION_TIERS = ["TIER_1", "TIER_2", "TIER_3"] as const;
export type ProtectionTier = (typeof PROTECTION_TIERS)[number];

export const EQUIPMENT_CONDITIONS = ["LIKE_NEW", "GOOD", "FAIR"] as const;
export type EquipmentCondition = (typeof EQUIPMENT_CONDITIONS)[number];

export const CONDITION_LABEL_MAP: Record<string, string> = {
  LIKE_NEW: "Like New",
  GOOD: "Good",
  FAIR: "Fair (Minor Wear)",
};

export const AVAILABILITY_STATUSES = [
  "AVAILABLE",
  "RENTED",
  "UNAVAILABLE",
] as const;
export type AvailabilityStatus = (typeof AVAILABILITY_STATUSES)[number];

export const AVAILABILITY_BADGE_MAP: Record<
  string,
  { label: string; className: string }
> = {
  AVAILABLE: {
    label: "Available",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  RENTED: {
    label: "Currently Rented",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  UNAVAILABLE: {
    label: "Unavailable",
    className: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

export const TIER_SHORT_MAP: Record<
  string,
  { short: string; badgeClass: string }
> = {
  TIER_1: {
    short: "Tier 1 • Rp0 dep",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  TIER_2: {
    short: "Tier 2 • Rp50rb dep",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
  },
  TIER_3: {
    short: "Tier 3 • Rp200rb dep",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
};

export const UMY_PICKUP_PRESETS = [
  "Area Kampus Terpadu UMY",
  "Tamantirto / Kasihan",
  "Gamping / Ringroad Barat",
  "Brajan / Ngebel",
];

export const COMMISSION_RATE = 0.1;
export const PROTECTION_FEE_IDR = 2000;
export const MAX_REPAIR_AID_IDR = 300000;

export function calculateProtectionTier(estimatedValueIdr: number): {
  tier: ProtectionTier;
  depositAmount: number;
  label: string;
  requirements: string;
} {
  if (estimatedValueIdr < 500_000) {
    return {
      tier: "TIER_1",
      depositAmount: 0,
      label: "Tier 1 — Basic (< Rp500rb)",
      requirements: "Verified KTM + digital agreement. No cash deposit required.",
    };
  }
  if (estimatedValueIdr <= 3_000_000) {
    return {
      tier: "TIER_2",
      depositAmount: 50_000,
      label: "Tier 2 — Standard (Rp500rb–Rp3jt)",
      requirements:
        "Verified KTM + show KTP on meetup + Rp50.000 deposit + photo & video check.",
    };
  }
  return {
    tier: "TIER_3",
    depositAmount: 200_000,
    label: "Tier 3 — High Value (> Rp3jt)",
    requirements:
      "Verified KTM + KTP + active emergency contact + Rp150rb–Rp250rb deposit + joint video check.",
  };
}

export function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export const VERIFICATION_BADGE_MAP: Record<
  string,
  { label: string; className: string; description: string }
> = {
  UNVERIFIED: {
    label: "Unverified",
    className: "bg-slate-100 text-slate-700 border-slate-200",
    description: "Upload a photo of your KTM to unlock renting and listing.",
  },
  PENDING: {
    label: "Pending Review",
    className: "bg-amber-50 text-amber-800 border-amber-200",
    description: "KTM photo uploaded and awaiting review (or Demo Instant Verify).",
  },
  VERIFIED: {
    label: "KTM Verified",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
    description: "Verified UMY student account ready to rent and list gear.",
  },
  REJECTED: {
    label: "Needs Re-upload",
    className: "bg-rose-50 text-rose-800 border-rose-200",
    description: "Please re-upload a clearer KTM photo.",
  },
};

export const DEMO_ACCOUNTS = [
  {
    demoRole: "RENTER" as const,
    label: "Demo Renter",
    name: "Siti Rahma",
    email: "renter@demo.borrowit.id",
    detail: "Verified KTM • Browse & rent gear",
    accent: "bg-teal-50 text-teal-800 border-teal-200",
  },
  {
    demoRole: "OWNER" as const,
    label: "Demo Owner",
    name: "Budi Santoso",
    email: "owner@demo.borrowit.id",
    detail: "Verified KTM • List & manage gear",
    accent: "bg-sky-50 text-sky-800 border-sky-200",
  },
  {
    demoRole: "ADMIN" as const,
    label: "Demo Admin",
    name: "Admin BorrowIT",
    email: "admin@demo.borrowit.id",
    detail: "Operations • Approvals, disputes & KPIs",
    accent: "bg-amber-50 text-amber-800 border-amber-200",
  },
  {
    demoRole: "UNVERIFIED" as const,
    label: "Unverified Student",
    name: "Raka Pratama",
    email: "newstudent@demo.borrowit.id",
    detail: "Test KTM upload & Instant Verify",
    accent: "bg-slate-50 text-slate-700 border-slate-200",
  },
];

export const UMY_FACULTIES = [
  "Fakultas Teknik",
  "Fakultas Ekonomi dan Bisnis",
  "Fakultas Kedokteran dan Ilmu Kesehatan",
  "Fakultas Ilmu Sosial dan Ilmu Politik",
  "Fakultas Hukum",
  "Fakultas Agama Islam",
  "Fakultas Pertanian",
  "Fakultas Pendidikan Bahasa",
  "Program Vokasi",
];
