# 03 — Use Case Specification

> **System:** BorrowIT — Marketplace Penyewaan Peralatan Mahasiswa  
> **Note:** A single verified student account can act as both **Renter** and **Owner** (dual-role marketplace participant).

---

## 1. Actors

| Actor | Description | Primary Goals |
|---|---|---|
| **Guest** | Unauthenticated visitor / UMY student browsing the public web app. | Explore available campus equipment, search, filter, and check pricing before signing up. |
| **Student (Renter)** | Registered student (KTM-verified for booking) seeking temporary equipment. | Find reliable gear nearby, understand total costs & rules, request rentals, sign agreements, check condition, and report issues if needed. |
| **Student (Owner)** | Registered student (KTM-verified for listing) renting out idle equipment. | List items cleanly, control availability, review renter requests, sign agreements, verify returns, and earn side income safely. |
| **Admin** | BorrowIT operations team member (`role = ADMIN`). | Verify KTM/KTP submissions, moderate listings, monitor KPIs, handle 3-stage disputes, and manage Dana Bantu Perbaikan requests. |

---

## 2. Use Case Diagram

```mermaid
flowchart LR
    Guest(["Guest"])
    Renter(["Student (Renter)"])
    Owner(["Student (Owner)"])
    Admin(["Admin"])

    subgraph BorrowIT["BorrowIT Platform Boundary"]
        UC01(["UC-01: Register, Login and KTM Verification"])
        UC02(["UC-02: Browse, Search and Filter Catalog"])
        UC03(["UC-03: View Equipment Detail and Wishlist"])
        UC04(["UC-04: Create and Manage Equipment Listing"])
        UC05(["UC-05: Submit Rental Request"])
        UC06(["UC-06: Review and Respond to Request"])
        UC07(["UC-07: Sign Digital Agreement and Simulated QRIS Payment"])
        UC08(["UC-08: Handover and Return Condition Check"])
        UC09(["UC-09: Report Issue and Request Repair Aid"])
        UC10(["UC-10: Admin Verification, Moderation and Disputes"])
    end

    Guest --> UC01
    Guest --> UC02
    Guest --> UC03

    Renter --> UC01
    Renter --> UC02
    Renter --> UC03
    Renter --> UC05
    Renter --> UC07
    Renter --> UC08
    Renter --> UC09

    Owner --> UC01
    Owner --> UC04
    Owner --> UC06
    Owner --> UC07
    Owner --> UC08
    Owner --> UC09

    Admin --> UC10

    UC05 -.->|"include"| UC01
    UC04 -.->|"include"| UC01
    UC06 -.->|"include"| UC07
    UC09 -.->|"extend"| UC08
    UC10 -.->|"extend"| UC09
```

> **Relationship Key**
> - `include`: `UC-05` and `UC-04` require authenticated/verified identity (`UC-01`). Accepting a request in `UC-06` generates the digital agreement (`UC-07`).
> - `extend`: Issues during handover/return (`UC-08`) may trigger dispute reporting (`UC-09`), which may escalate into admin resolution (`UC-10`).

---

## 3. Detailed Use Case Specifications

| ID | Use Case Name | Primary Actor | Preconditions | Main Flow Summary | Postconditions |
|---|---|---|---|---|---|
| **UC-01** | Register, Login & KTM Identity Verification | Guest / Student | Valid email and active internet connection (or 1-click Demo Login). | 1. Register with name, email, password, WhatsApp number (or log in via credentials / **1-Click Demo Login**). 2. Upload a **photo of their KTM** (plus optional KTP / emergency contact for Tier 2/3)—**no official UMY database verification is needed**. 3. System stamps `"Khusus Verifikasi BorrowIT"` watermark and sets status to `PENDING`. 4. Approved via Admin Panel or **"Demo: Instant Verify"** helper. | Authenticated HTTP-only JWT session created; verification badge set to `VERIFIED` after approval/demo check. |
| **UC-02** | Browse, Search & Filter Equipment Catalog | Guest / Renter | None (public route). | 1. Open home/catalog page. 2. Enter keyword, select category chip, filter by price range, protection tier, or availability. 3. System returns paginated active listings sorted by relevance/price/recency. | Matching equipment cards displayed across desktop grid or mobile 2-column layout. |
| **UC-03** | View Equipment Detail, Availability & Wishlist | Guest / Renter | Equipment listing exists and is active. | 1. Open equipment detail page. 2. Browse photo gallery, specs, serial summary, pickup area, owner badge, protection tier, deposit, and availability. 3. Logged-in user toggles Wishlist heart icon. | Full listing context viewed; wishlist state persisted if authenticated. |
| **UC-04** | Create & Manage Equipment Listing | Student (Owner) | Logged in; KTM verified (`VERIFIED`). | 1. Open Owner Dashboard -> `Add Equipment`. 2. Fill name, category, description, condition, serial number, daily price, estimated value, pickup area, and upload photos. 3. System auto-assigns `protection_tier` and `deposit_amount`. 4. Edit, toggle availability (`AVAILABLE`/`UNAVAILABLE`), or soft-delete existing listings. | Listing persisted and immediately visible in catalog when active & available. |
| **UC-05** | Submit Rental Request | Student (Renter) | Logged in; KTM verified; target item is `AVAILABLE`; renter is not the item owner. | 1. Click `Rent Now` on detail page. 2. Choose start/end dates and optional notes. 3. Review live cost breakdown (subtotal, 10% commission info, `Rp2.000` protection fee, tier deposit). 4. Submit request. | `RENTAL_REQUEST` created with `request_code`, immutable cost snapshots, and status `PENDING`. |
| **UC-06** | Review & Respond to Rental Request | Student (Owner) | Logged in as equipment owner; request status is `PENDING`. | 1. Open Owner Dashboard -> `Rental Requests`. 2. Inspect renter profile verification badge, rental dates, duration, and notes. 3. Click `Accept` (auto-generates `RENTAL_AGREEMENT`) or `Reject` (requires reason). | Status transitions to `ACCEPTED` (with linked agreement) or `REJECTED`; renter sees update and WhatsApp link on `ACCEPTED`. |
| **UC-07** | Sign Digital Rental Agreement & Simulated QRIS Payment | Renter & Owner | Request status is `ACCEPTED` and `RENTAL_AGREEMENT` record exists. | 1. Both parties review agreement summary (parties, item/serial, dates, deposit, late fee, damage policy under Pasal 1320/1548 KUHPerdata) and click `Agree & Sign` (records `renter_accepted_at` and `owner_accepted_at`). 2. Once signed, Renter opens the **Simulated QRIS Payment** modal showing a dummy QRIS code, order code, and full breakdown (`subtotal` + `Rp2.000` protection fee + deposit). 3. Renter clicks **"Check Payment"**; system simulates verification and marks `payment_status = PAID_DEMO`. | Dual-party electronic consent and simulated payment recorded; WhatsApp coordination (with message copy preview) and handover check unlocked. |
| **UC-08** | Handover & Return Condition Check | Renter & Owner | Digital agreement accepted by both parties. | 1. **Handover:** Meet near UMY; check item (plus KTP & video check for Tier 2/3); upload `HANDOVER` photo/video evidence -> status becomes `ACTIVE_RENTAL`. 2. **Return:** Inspect item on return date; upload `RETURN` photo/video evidence -> status becomes `RETURNED`. 3. Owner confirms clean return -> `COMPLETED`. | Complete visual audit trail stored; equipment availability restored to `AVAILABLE`. |
| **UC-09** | Report Issue / Dispute & Request Repair Aid | Renter or Owner | Rental is `ACTIVE_RENTAL` or `RETURNED`. | 1. Open rental order -> `Report Issue`. 2. Choose category (`LATE_RETURN`, `DAMAGE`, `LOST_ITEM`, `MISREPRESENTATION`, `OTHER`), describe chronology, optionally request **Dana Bantu Perbaikan** (max `Rp300.000`). 3. Submit report. | `DISPUTE_REPORT` created at `STAGE_1_INTERNAL`; rental status transitions to `DISPUTED` for admin review. |
| **UC-10** | Admin Verification, Moderation & Dispute Resolution | Admin | Logged in with `role = ADMIN`. | 1. Review `PENDING` KTM/KTP queue and approve/reject with reason. 2. Moderate reported or non-compliant listings. 3. Manage disputes across Stage 1 (Day 1–3 mediation + optional account freeze), Stage 2 (Day 4–7 somasi data export), Stage 3 (Day 7+ permanent ban + police report data support), and approve repair aid. 4. Monitor KPI dashboard. | Verification statuses, moderation flags, dispute outcomes, and platform KPIs updated cleanly. |
