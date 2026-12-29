# 05 — 4-Milestone Execution Roadmap

> **Strategy:** Build and ship **one milestone at a time** locally with clean Conventional Commits after every completed feature. **No Vercel deployments for earlier builds** — full production deployment to **Vercel** happens once after **Milestone 4** is complete.  
> **Target Compatibility:** Windows desktop browsers & mobile phone browsers (responsive PWA-ready web app).

---

## 1. Milestone Flow

```mermaid
flowchart LR
    M1["Milestone 1: Foundation, Design System, Auth and Vercel Deploy"]
    M2["Milestone 2: Catalog, Search, Detail and Owner Listings"]
    M3["Milestone 3: Rental Lifecycle, Digital Agreement and Evidence"]
    M4["Milestone 4: Admin Ops, Disputes, Beta Seed and Launch"]

    M1 --> M2 --> M3 --> M4
```

---

## 2. Milestone Breakdown

### Milestone 1 — Foundation, Responsive Design System & Student Auth + KTM Verification
**Goal:** Establish the single-repo Next.js + Prisma codebase (Vercel-ready configuration, local SQLite for Milestones 1–3), deliver a polished cross-device UI shell (Windows desktop top-nav + mobile bottom-nav), and ship working student auth + watermarked KTM verification. *(No deployment yet — final Vercel deploy after Milestone 4.)*

- **Key Deliverables:**
  - Next.js (App Router) + TypeScript + Tailwind CSS + Prisma + PostgreSQL setup (`schema.prisma` aligned with [02-erd.md](./02-erd.md)).
  - Design tokens, typography, accessible color palette, Web App Manifest, and responsive layout shell:
    - Windows Desktop: sticky top navbar, centered container, clean footer.
    - Mobile Browser: compact header + fixed bottom tab bar (`Home`, `Orders`, `+`, `My Items`, `Profile`) matching `Lampiran F`.
  - Auth API & UI: Register, Login, Logout using `bcryptjs` + HTTP-only JWT cookies + `middleware.ts` route protection + **1-Click Demo Login** buttons (`Demo Renter`, `Demo Owner`, `Demo Admin`).
  - Profile page & **photo-based KTM/KTP verification upload** (no official UMY database needed) with automatic `"Khusus Verifikasi BorrowIT"` watermarking, `verification_status` badge, **"Use Sample KTM"** option, and **"Demo: Instant Verify"** shortcut for reviewers.
  - Media storage adapter using **Vercel Blob** with graceful compressed data-URL fallback when `BLOB_READ_WRITE_TOKEN` is unset.
  - Skeleton legal routes (`/terms`, `/privacy`) linked in footer.
  - Vercel-ready config (`next.config.ts`, `.env.example`, storage adapter) — **deployed after Milestone 4**.
- **Acceptance Criteria:**
  - User can register, log in, stay signed in across refreshes, and log out on both Windows desktop and mobile browsers.
  - Unauthenticated access to `/my-items`, `/orders`, `/profile`, and `/admin` redirects cleanly.
  - Uploading a KTM photo stores a watermarked asset and updates status to `PENDING`, and **"Demo: Instant Verify"** transitions it to `VERIFIED`.
  - `npm run build` passes cleanly locally.
- **Planned Git Commits:**
  - `chore(m1): scaffold Next.js App Router, Tailwind CSS, and Prisma schema`
  - `feat(m1): build responsive desktop/mobile navigation shell and design system`
  - `feat(m1): implement JWT cookie auth and middleware route protection`
  - `feat(m1): add profile page and watermarked KTM/KTP verification upload`
  - `chore(m1): add Vercel deployment config, env example, and PWA manifest`

---

### Milestone 2 — Equipment Catalog, Search, Detail & Owner Listing Management
**Goal:** Deliver the complete discovery experience for guests/renters and the full listing management workflow for student owners.

- **Key Deliverables:**
  - Public **Home / Catalog** page with search bar, category chips (`Camera`, `Tripod`, `Audio`, `Projector`, `Laptop`, `Accessories`), price range filter, protection tier filter, availability toggle, and pagination.
  - **Equipment Detail** page with multi-photo carousel, specs, serial summary, pickup area around UMY, verified owner badge, auto-assigned **Protection Tier (`TIER_1` / `TIER_2` / `TIER_3`) & deposit** callout, and `Rent Now` CTA.
  - **Wishlist** toggle API & saved items tab.
  - **Owner Dashboard (`My Equipment`)**:
    - Summary KPI cards (matching `Lampiran F`).
    - `Add Equipment` form with multi-photo upload (Vercel Blob + fallback), **"Use Sample Photo"** quick-picker for demos, condition selector, serial number, daily price, estimated value (auto-calculates tier & deposit), and pickup location.
    - Edit listing, toggle `AVAILABLE`/`UNAVAILABLE`, and soft-delete (`is_active = false`).
- **Acceptance Criteria:**
  - Guests can browse, search, filter, and view equipment details smoothly on both desktop (3–4 col grid) and mobile (2 col grid).
  - Only `VERIFIED` students can publish equipment listings (unverified users see a clear verification prompt).
  - Owners cannot edit or delete another user's listings (enforced server-side).
  - Uploaded equipment images render cleanly via Vercel Blob across deployed previews.
- **Planned Git Commits:**
  - `feat(m2): add category seed, equipment APIs, and auto tier calculator`
  - `feat(m2): build responsive catalog, search, and multi-filter UI`
  - `feat(m2): implement equipment detail gallery and wishlist toggle`
  - `feat(m2): create Owner Dashboard and Add/Edit/Delete equipment CRUD`

---

### Milestone 3 — Rental Request Lifecycle, Digital Agreement & Handover/Return Evidence
**Goal:** Complete the end-to-end renter–owner transaction lifecycle, including transparent fee breakdown, dual-party digital agreement, WhatsApp coordination, and photo/video condition verification.

- **Key Deliverables:**
  - **Submit Rental Request** flow (`UC-05`): date range picker, live cost breakdown (`subtotal_price`, `10%` simulated commission note, `Rp2.000` pass-through protection fee, tier deposit), Tier 3 emergency contact prompt, and `request_code` generation (`BRW-YYYY-XXXX`).
  - **Owner Request Review** (`UC-06`): incoming requests tab, renter verification status, `Accept` (transactional creation of `RENTAL_AGREEMENT`) and `Reject` (with required reason).
  - **Digital Rental Agreement** (`UC-07`): **Kesepakatan Sewa Digital** summary (Pasal 1320 & 1548 KUHPerdata) with dual-party consent timestamps (`renter_accepted_at`, `owner_accepted_at`) plus a subtle single-device **Demo Mode helper** so one reviewer can test both sides easily.
  - **Simulated QRIS Payment Modal** (`UC-07`): displays a realistic dummy BorrowIT QRIS code, order code, and full breakdown (`subtotal`, `Rp2.000` protection fee, tier deposit). Clicking **"Check Payment"** runs a short verification animation and marks `payment_status = PAID_DEMO` (`paid_at` recorded).
  - **WhatsApp Deep-Link** (`wa.me`) + **Copy Message Preview** fallback generated once accepted/signed so renter and owner coordinate meetup directly near UMY (works cleanly even on Windows desktops without WhatsApp Web).
  - **Handover & Return Condition Check** (`UC-08`): photo/video evidence upload for `HANDOVER` (`ACTIVE_RENTAL`) and `RETURN` (`RETURNED`), plus side-by-side comparison and owner `Confirm Complete` (`COMPLETED`, restoring item availability).
  - **Orders View** for both Renter and Owner with clear status timeline badges.
- **Acceptance Criteria:**
  - State transitions strictly follow the state machine in [02-erd.md](./02-erd.md) (invalid transitions return HTTP `400`/`409`).
  - Renters cannot request their own equipment or book unavailable items.
  - Both renter and owner can inspect the signed digital agreement and uploaded handover/return evidence.
  - Completing a rental flips equipment availability back to `AVAILABLE`.
- **Planned Git Commits:**
  - `feat(m3): implement rental request API with fee snapshots and state machine`
  - `feat(m3): build Rent Now flow and Orders timeline UI`
  - `feat(m3): add owner Accept/Reject workflow and Digital Rental Agreement`
  - `feat(m3): add simulated QRIS payment modal and Check Payment demo flow`
  - `feat(m3): integrate WhatsApp deep-links, copy preview, and evidence uploads`

---

### Milestone 4 — Admin Operations, Dispute & Protection Fund, Beta Seeding & Production Launch
**Goal:** Ship full operational readiness, dispute & legal compliance tooling, Closed Beta catalog seed (20–30 items), cross-device QA, and final production launch on Vercel.

- **Key Deliverables:**
  - **Report Issue / Dispute** flow (`UC-09`): dispute submission for `ACTIVE_RENTAL` or `RETURNED` orders with category selection and **Dana Bantu Perbaikan** request (capped at `Rp300.000`).
  - **Admin Operations Dashboard** (`UC-10`, strictly `role = ADMIN`):
    - **KTM/KTP Verification Queue**: inspect watermarked IDs, approve/reject with reason.
    - **Listing Moderation**: hide/restore flagged listings.
    - **3-Stage Dispute Escalation Manager**: Stage 1 (Day 1–3 mediation, optional `FROZEN` account), Stage 2 (Day 4–7 printable **Somasi Pasal 1243 KUHPerdata** summary modal), Stage 3 (Day 7+ `BANNED` account + printable **Police Evidence Package**), and repair aid approval tracking.
    - **KPI Dashboard** (aligned with proposal Section 12): verified accounts (target 50), active listings (target 20–30), rental requests (target 30), completed rentals (pilot 20 -> BEP 69), simulated gross value, 10% commission, and separate **Dana Bantu Perbaikan** pass-through pool.
  - Subtle dismissible **Demo Mode banner / badge** explaining simulated QRIS and KTM verification to reviewers.
  - Complete **Terms & Conditions** (platform boundary, Pasal 1550 KUHPerdata, tiered deposit rules) and **Privacy Policy** (UU No. 27 Tahun 2022 data minimization, watermarking, deletion rights).
  - **Closed Beta Seed Script**: 20–30 realistic UMY student equipment listings across categories + sample admin/student demo accounts.
  - **Cross-Device QA & Launch**: verify layout and workflows on Windows Chrome/Edge and Android/iOS mobile viewports, Lighthouse/accessibility pass, and final production deploy on Vercel.
- **Acceptance Criteria:**
  - Non-admin users receive `403` on all `/api/admin/**` routes.
  - Disputes can progress cleanly through Stage 1 -> Stage 2 -> Stage 3 with audit notes and account status enforcement.
  - Fresh database seeds cleanly with 20–30 ready-to-browse Closed Beta items.
  - Production Vercel deployment passes end-to-end smoke testing on desktop and mobile.
- **Planned Git Commits:**
  - `feat(m4): implement dispute reporting and Dana Bantu Perbaikan request flow`
  - `feat(m4): build Admin dashboard for verification, moderation, disputes, and KPIs`
  - `docs(m4): finalize Terms, Privacy Policy (UU PDP), and legal disclaimers`
  - `chore(m4): add Closed Beta seed script with 20-30 UMY equipment listings`
  - `fix(m4): polish responsive QA across Windows desktop and mobile browsers`

---

## 3. Git Commit Convention

All commits follow **Conventional Commits** for clear version tracking across milestones:

| Prefix | Usage |
|---|---|
| `feat(mX):` | New feature within milestone `X` (`m1`–`m4`) |
| `fix(mX):` | Bug fix or visual polish |
| `chore:` / `chore(mX):` | Setup, dependencies, configs, seed scripts |
| `docs:` | Documentation, diagrams, legal copy |
| `refactor:` | Code restructuring without behavior change |

Recommended release tags after each milestone:
- `v0.1.0-m1` — Foundation & Auth live on Vercel
- `v0.2.0-m2` — Catalog & Owner Listings complete
- `v0.3.0-m3` — Rental Lifecycle & Digital Agreement complete
- `v1.0.0-mvp` — Admin Ops, Disputes, Closed Beta seed & launch ready

---

## 4. Vercel Deployment Checklist

1. Connect Git repository (`main` branch) to Vercel project.
2. Provision PostgreSQL database (Neon or Supabase) and configure `DATABASE_URL` + `DIRECT_URL`.
3. Enable Vercel Blob store and confirm `BLOB_READ_WRITE_TOKEN` is populated.
4. Generate and set a strong `JWT_SECRET` (32+ random bytes).
5. Set `NEXT_PUBLIC_APP_URL` to the production Vercel domain.
6. Run `prisma migrate deploy` and initial category/admin seed before opening Closed Beta.
7. Smoke test on both Windows desktop browser and a mobile phone browser (register, browse, upload image, submit request).
