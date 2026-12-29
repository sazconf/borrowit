# 01 — System Architecture

> **Project:** BorrowIT — Marketplace Penyewaan Peralatan Mahasiswa  
> **Scope:** Independent peer-to-peer student equipment rental marketplace for the Universitas Muhammadiyah Yogyakarta (UMY) campus community (not an official UMY service or affiliation).  
> **Source Proposal:** `Week12_Revisi Proposal_B6_B.pdf`

---

## 1. Architecture Overview

BorrowIT is built as a **single-repository, full-stack Next.js (App Router) web application** optimized for rapid deployment on **Vercel**. Both the frontend UI and backend API Route Handlers live inside the same TypeScript codebase, sharing validation schemas, domain types, and Prisma database models.

The application is designed to work seamlessly on both:
- **Windows desktop browsers** (Chrome, Edge, Firefox) with a top navigation bar, multi-column catalog grids, and split-pane dashboards.
- **Mobile phone browsers** (Android Chrome, iOS Safari) with a mobile-first bottom tab bar (`Home`, `Orders`, `+`, `My Items`, `Profile`) aligned with the proposal's wireframe prototype (`Lampiran F`).

This monorepo design eliminates CORS overhead, simplifies environment management, keeps deployment fast on Vercel, and allows end-to-end type safety from PostgreSQL to React components.

---

## 2. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Client Layer (Cross-Device Web App)"]
        Desktop["Windows Desktop Browser (Top Nav, Multi-Column Grid, Split Dashboard)"]
        Mobile["Mobile Phone Browser (Bottom Tab Bar: Home, Orders, +, My Items, Profile)"]
    end

    subgraph Edge["Edge and Presentation Layer (Vercel)"]
        MW["Next.js Middleware (Route Protection and JWT Cookie Verification)"]
        RSC["Next.js App Router (Server Components and SSR Pages)"]
        CC["React Client Components (Interactive Forms, Filters, Galleries, PWA UI)"]
    end

    subgraph API["Application and API Layer (Next.js Route Handlers)"]
        AuthSvc["Auth and KTM Verification Service (/api/auth, /api/profile)"]
        CatalogSvc["Catalog and Search Service (/api/equipment, /api/categories)"]
        ListingSvc["Listing Management Service (/api/my-equipment, /api/wishlist)"]
        RentalSvc["Rental and Digital Agreement Service (/api/rentals, /api/agreements)"]
        EvidenceSvc["Handover Evidence and Dispute Service (/api/evidence, /api/disputes)"]
        AdminSvc["Admin Operations and KPI Service (/api/admin)"]
    end

    subgraph Data["Data and Storage Layer"]
        ORM["Prisma ORM (Type-Safe Queries and Migrations)"]
        DB["PostgreSQL Database (Neon or Supabase)"]
        Blob["Object Storage (Vercel Blob: Equipment Photos, Evidence, Watermarked KTM/KTP)"]
    end

    subgraph External["External and Demo Integrations"]
        WA["WhatsApp Deep-Link (wa.me + Copy Preview)"]
        QRISDemo["Simulated QRIS Payment UI (Dummy QR + Check Payment)"]
        P2Ins["Phase 2 Placeholder: OJK Micro-Insurance API"]
    end

    Desktop -->|"HTTPS"| MW
    Mobile -->|"HTTPS"| MW
    MW --> RSC
    MW --> API
    RSC --> CC
    CC -->|"JSON REST / FormData"| API

    AuthSvc --> ORM
    CatalogSvc --> ORM
    ListingSvc --> ORM
    RentalSvc --> ORM
    EvidenceSvc --> ORM
    AdminSvc --> ORM

    AuthSvc -->|"Watermarked ID Upload"| Blob
    ListingSvc -->|"Equipment Photos"| Blob
    EvidenceSvc -->|"Handover and Return Media"| Blob

    ORM --> DB

    RentalSvc -->|"Coordination Link"| WA
    RentalSvc -->|"Dummy QR Verification"| QRISDemo
    EvidenceSvc -.->|"Planned >300 tx/mo"| P2Ins
```

---

## 3. Technology Stack & Rationale

| Layer | Technology | Rationale |
|---|---|---|
| **Framework (FE + BE)** | **Next.js (App Router)** with **TypeScript** | Single repo for frontend and backend API Route Handlers; fast SSR/RSC; first-class Vercel deployment; shared Zod/TypeScript types. |
| **Styling & UI** | **Tailwind CSS** + responsive component system | Rapid mobile-first and desktop layout authoring; small bundle size; clean, professional design tokens. |
| **Database** | **PostgreSQL** (Neon or Supabase free tier) | Relational integrity for rental transactions, agreements, and disputes; serverless-friendly connection pooling on Vercel. |
| **ORM** | **Prisma ORM** | Schema-driven migrations, type-safe queries, clear mapping to the ERD, and simple seed scripting for Closed Beta data. |
| **Authentication** | **HTTP-only JWT Cookie** (`jose`) + **`bcryptjs`** | Stateless session verification compatible with Vercel Edge Middleware; no server session store required; strong password hashing. |
| **Validation** | **Zod** | Single source of truth for client form validation and server API payload validation. |
| **Media Storage** | **Vercel Blob** (with local adapter fallback for dev) | Seamless cloud object storage on Vercel for equipment photos, handover/return evidence, and watermarked identity documents. |
| **Deployment & Hosting** | **Vercel** | Zero-config Git deployments, preview URLs per branch/PR, built-in HTTPS, fast CDN edge delivery across Indonesia. |
| **Responsive / PWA** | Web App Manifest + viewport-aware navigation | Installable feel on Android/iOS browsers without building native mobile apps (matches MVP scope). |

---

## 4. Security & UU PDP (UU No. 27 Tahun 2022) Compliance Architecture

BorrowIT handles student personal data and identity documents (KTM and KTP). The architecture enforces **data minimization**, **confidentiality**, and **access control** from day one:

1. **Password Security**
   - Passwords are salted and hashed with `bcryptjs` before persisting to `USER.password_hash`.
   - Plaintext passwords are never logged or returned in API responses.
2. **Session & Auth Hardening**
   - Sessions use signed JWT tokens stored in **HTTP-only, Secure (production), `SameSite=Lax`** cookies.
   - `middleware.ts` blocks unauthenticated requests to protected routes (`/my-items`, `/orders`, `/profile`, `/admin`) and checks `role === 'ADMIN'` for admin routes.
3. **Server-Side Ownership & Authorization Checks**
   - Every mutation endpoint validates resource ownership on the server:
     - Only the equipment `owner_id` may edit, delete, or toggle availability of an item.
     - Only the rental's `owner_id` may accept or reject a `PENDING` request.
     - Only the rental's `renter_id` or `owner_id` may view its digital agreement, upload handover/return evidence, or file a dispute.
     - Only `ADMIN` users may review KTM/KTP verification documents or resolve disputes.
4. **KTM / KTP Watermarking & Restricted Access**
   - Uploaded KTM and KTP verification photos are automatically stamped with the watermark text **`"Khusus Verifikasi BorrowIT"`** before storage (via server-side image processing or validated upload pipeline).
   - Identity document URLs are never exposed on public catalog or equipment detail pages.
   - Only the owning user and verified `ADMIN` reviewers can access identity assets, supporting retention cleanup for inactive accounts in line with UU No. 27 Tahun 2022.
5. **Input Validation & Transport Security**
   - All API inputs are validated with Zod schemas before reaching Prisma.
   - Parameterized queries via Prisma prevent SQL injection.
   - All traffic runs over HTTPS via Vercel.
6. **Legal & Platform Boundary Enforcement**
   - Before completing a rental, the system records explicit timestamped consent for the **Kesepakatan Sewa Digital** (Pasal 1320 & 1548 KUHPerdata) with equipment serial/condition notes and late/damage terms.
   - BorrowIT acts strictly as an intermediary platform, not an equipment owner or insurer (MVP uses tiered deposits and the community **Dana Bantu Perbaikan** reserve).

---

## 5. Responsive UI Strategy (Windows Desktop vs Mobile Browser)

BorrowIT uses a **single responsive design system** adapted cleanly to viewport width (`md` / `768px` breakpoint):

| Surface / Pattern | Windows Desktop Browser (`>= 768px`) | Mobile Phone Browser (`< 768px`) |
|---|---|---|
| **Primary Navigation** | Sticky top navigation bar (`BorrowIT` logo, Search bar, `Catalog`, `Orders`, `My Items`, `+ List Item` CTA, Profile menu) | Compact top header (brand + search/notifications) + **fixed bottom tab bar** (`Home`, `Orders`, `+`, `My Items`, `Profile`) |
| **Catalog Grid** | 3–4 column equipment card grid with left filter sidebar (category, price, tier, availability) | 2-column compact card grid with horizontal scrollable category chips and bottom-sheet filter drawer |
| **Equipment Detail** | Two-column layout: large image gallery on the left; sticky pricing, tier badge, availability, and `Rent Now` panel on the right | Full-width swipeable photo carousel, stacked info cards, and sticky bottom `Rent Now` action bar |
| **Owner Dashboard** | Split view with KPI summary cards, filterable tabbed table (`Rental Requests` / `My Equipment`), and inline review drawer | Stacked KPI cards (matching `Lampiran F`), segmented tab toggle, and full-screen request detail view |
| **Digital Agreement & Evidence** | Centered structured document card with side-by-side handover vs return photo comparison | Vertical accordion agreement summary with one-tap camera/gallery upload for handover/return checks |
| **Touch & Click Targets** | Crisp hover states, keyboard focus rings, dense readable typography | Minimum `44px` tap targets, safe-area inset padding (`env(safe-area-inset-bottom)`), thumb-friendly CTAs |

---

## 6. Deployment Topology (Vercel Single-Repo)

```text
GitHub / Git Repo (main branch)
        │
        ├── Push to main       ──▶ Vercel Production Build & Deploy
        └── Pull Request / dev ──▶ Vercel Preview Deployment URL
                                         │
                                         ├── Next.js SSR & API Routes
                                         ├── Prisma Client ──▶ PostgreSQL (Neon / Supabase)
                                         └── Vercel Blob   ──▶ Media & Watermarked IDs
```

Required environment variables on Vercel:
- `DATABASE_URL` — Pooled PostgreSQL connection string (Neon/Supabase)
- `DIRECT_URL` — Direct PostgreSQL connection string for Prisma migrations
- `JWT_SECRET` — Strong random secret for signing auth cookies
- `BLOB_READ_WRITE_TOKEN` — Vercel Blob storage token
- `NEXT_PUBLIC_APP_URL` — Deployed public URL for metadata and deep links

---

## 7. Demo-Mode & Creative Simulation Strategy

Because BorrowIT is a **demo web application** built for reviewers and lecturers (without live UMY SSO, official student database APIs, or production payment gateways), external dependencies are simulated cleanly and transparently so the entire end-to-end flow can be demonstrated live:

| Real-World Dependency | Demo-Mode Simulation | Reviewer Experience |
|---|---|---|
| **UMY Student Database / KTM Verification** | Photo upload of KTM (auto-watermarked `"Khusus Verifikasi BorrowIT"`) + NIM/Faculty stored as `PENDING`—no official UMY API needed. | Reviewer can approve it in the Admin Panel **or** click **"Demo: Instant Verify"** on the profile page to avoid blocking the walkthrough. |
| **Live QRIS Payment Gateway** | Realistic **Simulated QRIS Payment Modal** displaying a dummy QRIS code, order code, and full cost breakdown (`subtotal` + `Rp2.000` protection fee + tier deposit). | Clicking **"Check Payment"** runs a brief verification animation and transitions `payment_status` to `PAID_DEMO` with `paid_at` recorded. |
| **Cloud Media Storage** | Uses **Vercel Blob** when `BLOB_READ_WRITE_TOKEN` is configured; falls back gracefully to compressed data URLs in dev/demo environments. | Includes a **"Use Sample Photo"** quick-picker for KTM, equipment photos, and handover/return evidence during fast live demos. |
| **Multi-Role Account Switching** | **1-Click Demo Login** buttons on `/login` (`Demo Renter`, `Demo Owner`, `Demo Admin`) plus a subtle single-device helper on agreement/request views. | One reviewer can step through the entire Renter ↔ Owner ↔ Admin lifecycle without juggling three browsers or accounts. |
| **WhatsApp Coordination** | Generates real `wa.me` deep-links pre-filled with the order code, item, and campus meetup details. | Includes a **Copy Message Preview** button so it works seamlessly on Windows desktops without WhatsApp Web installed. |
| **Legal Somasi & Police Evidence Export** | Generates structured, printable **Somasi (Pasal 1243 KUHPerdata)** and **Police Evidence Package** previews from transaction & handover logs. | Demonstrates Stage 2 & Stage 3 dispute workflows concretely in the Admin panel. |

> **Transparency Note:** Simulated actions display clear subtle badges (e.g., `DEMO PAYMENT`, `SIMULATED VERIFICATION`) so reviewers always know which steps mimic future production integrations.
