# BorrowIT — Student Equipment Rental Marketplace

> *"Temukan yang Anda Butuhkan. Sewakan yang Anda Miliki."*

An independent peer-to-peer equipment rental web application built for the Universitas Muhammadiyah Yogyakarta (UMY) student community *(not an official service or affiliation of UMY)*. Designed to work seamlessly across **Windows desktop browsers** and **mobile phone browsers** in a single Next.js repository ready for **Vercel** deployment.

---

## Documentation Suite

All design, architecture, UML, and roadmap docs live inside [`docs/`](./docs/README.md):
- [01 — System Architecture](./docs/01-system-architecture.md)
- [02 — ERD & Database Schema](./docs/02-erd.md)
- [03 — Use Case Specification](./docs/03-use-case.md)
- [04 — Activity Diagrams (UC-01 – UC-10)](./docs/04-activity-diagrams.md)
- [05 — 4-Milestone Execution Roadmap](./docs/05-roadmap.md)

---

## Tech Stack
- **Frontend & Backend:** Next.js 15 (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 (responsive desktop top-nav + mobile bottom tab bar)
- **Database & ORM:** Prisma 6 (SQLite locally for dev; PostgreSQL via Neon/Supabase for Vercel)
- **Auth & Security:** HTTP-only JWT cookies (`jose`), `bcryptjs`, Edge Middleware RBAC, client Canvas KTM watermarking (`"Khusus Verifikasi BorrowIT"`)

---

## Quick Start (Local Development)

```bash
npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

Open `http://localhost:3000`.

### 1-Click Demo Accounts (Password: `password123`)

| Role | Email | Status | Use Case |
|---|---|---|---|
| **Demo Renter** | `renter@demo.borrowit.id` | `VERIFIED` | Browse, request gear, sign agreement, Demo QRIS payment |
| **Demo Owner** | `owner@demo.borrowit.id` | `VERIFIED` | List/edit gear, accept/reject requests, confirm returns |
| **Demo Admin** | `admin@demo.borrowit.id` | `VERIFIED` (`ADMIN`) | KTM queue, 3-stage disputes, Printable Somasi, KPIs |
| **Unverified Student** | `newstudent@demo.borrowit.id` | `UNVERIFIED` | Test KTM photo watermark & **Demo: Instant Verify** |
| **Pending Student** | `pendingstudent@demo.borrowit.id` | `PENDING` | Pre-queued in Admin KTM Verification Queue |

---

## Demo-Mode Simulations for Reviewers
- **Photo-based KTM Verification** — No official UMY database needed. Upload any KTM image (or click **Use Sample KTM**), auto-watermarked `"Khusus Verifikasi BorrowIT"`, and approve in Admin or click **Demo: Instant Verify**.
- **Simulated QRIS Payment** — After both parties sign the Digital Rental Agreement, a dummy BorrowIT QRIS modal displays the full breakdown. Click **Check Payment** to simulate confirmation (`PAID_DEMO`).
- **Single-Device Helpers** — `Demo: Simulate Owner Accept`, `Demo: Sign Both Parties`, `Use Sample Handover/Return Photo`, and `Demo: Complete Order` allow one reviewer to walk the full lifecycle effortlessly.
- **Printable Legal Summaries** — Admin Disputes generates print-ready **Surat Somasi (Pasal 1243 KUHPerdata)** and **Police Evidence Summary (Pasal 486/487 KUHP Baru)**.

---

## Deploying to Vercel (Production)

1. Push this repository to GitHub.
2. Create a PostgreSQL database on **Neon** or **Supabase** and copy the pooled `DATABASE_URL` (and `DIRECT_URL` if required).
3. In `prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`.
4. Import the repo into **Vercel** and configure environment variables:
   - `DATABASE_URL`
   - `JWT_SECRET` (strong 32+ char random string)
   - `NEXT_PUBLIC_APP_URL` (your Vercel URL)
   - `BLOB_READ_WRITE_TOKEN` (optional — enables Vercel Blob storage)
5. Run `npx prisma db push` and `npx tsx prisma/seed.ts` against the production database.
