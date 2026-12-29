# 02 — Entity Relationship Diagram (ERD) & Schema Specification

> **Database Engine:** PostgreSQL (Neon or Supabase)  
> **ORM:** Prisma ORM  
> **Scope:** Complete relational data model supporting BorrowIT MVP, Digital Rental Agreements, Handover Evidence, Tiered Protection, and 3-Stage Dispute Escalation.

---

## 1. Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ EQUIPMENT : "owns"
    USER ||--o{ WISHLIST : "saves"
    USER ||--o{ RENTAL_REQUEST : "requests_as_renter"
    USER ||--o{ RENTAL_REQUEST : "receives_as_owner"
    USER ||--o{ HANDOVER_EVIDENCE : "uploads"
    USER ||--o{ DISPUTE_REPORT : "files"

    CATEGORY ||--o{ EQUIPMENT : "classifies"

    EQUIPMENT ||--o{ EQUIPMENT_PHOTO : "has"
    EQUIPMENT ||--o{ WISHLIST : "saved_in"
    EQUIPMENT ||--o{ RENTAL_REQUEST : "booked_for"

    RENTAL_REQUEST ||--o| RENTAL_AGREEMENT : "formalized_by"
    RENTAL_REQUEST ||--o{ HANDOVER_EVIDENCE : "documented_by"
    RENTAL_REQUEST ||--o{ DISPUTE_REPORT : "escalated_in"

    USER {
        string id PK
        string full_name
        string email UK
        string password_hash
        string nim UK
        string faculty
        string whatsapp_number
        string ktm_photo_url
        string ktp_photo_url
        enum verification_status
        string emergency_contact
        enum role
        enum account_status
        datetime created_at
        datetime updated_at
    }

    CATEGORY {
        string id PK
        string name UK
        string slug UK
        string icon
        string description
    }

    EQUIPMENT {
        string id PK
        string owner_id FK
        string category_id FK
        string name
        string description
        enum condition
        string serial_number
        int daily_price
        int estimated_value
        enum protection_tier
        int deposit_amount
        string pickup_location
        enum availability_status
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    EQUIPMENT_PHOTO {
        string id PK
        string equipment_id FK
        string url
        boolean is_primary
        int sort_order
    }

    WISHLIST {
        string id PK
        string user_id FK
        string equipment_id FK
        datetime created_at
    }

    RENTAL_REQUEST {
        string id PK
        string request_code UK
        string equipment_id FK
        string renter_id FK
        string owner_id FK
        datetime start_date
        datetime end_date
        int total_days
        int daily_price_snapshot
        int subtotal_price
        int commission_amount
        int protection_fee
        int deposit_amount
        enum payment_status
        enum payment_method
        datetime paid_at
        enum status
        string renter_notes
        string rejection_reason
        datetime handover_at
        datetime returned_at
        datetime completed_at
        datetime created_at
        datetime updated_at
    }

    RENTAL_AGREEMENT {
        string id PK
        string rental_request_id FK
        string agreement_version
        string terms_summary
        int late_fee_per_day
        string damage_policy
        datetime renter_accepted_at
        datetime owner_accepted_at
        datetime created_at
    }

    HANDOVER_EVIDENCE {
        string id PK
        string rental_request_id FK
        string uploaded_by_id FK
        enum stage
        string media_url
        enum media_type
        string notes
        datetime created_at
    }

    DISPUTE_REPORT {
        string id PK
        string rental_request_id FK
        string reporter_id FK
        enum category
        enum escalation_stage
        string description
        boolean repair_aid_requested
        int repair_aid_amount
        string resolution_notes
        enum status
        datetime created_at
        datetime updated_at
    }
```

---

## 2. Data Dictionary

### 2.1 `USER`
Represents a registered UMY student (capable of acting as **both Renter and Owner**) or an operations **Admin**.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID / CUID | PK | Unique user identifier |
| `full_name` | VARCHAR(120) | NOT NULL | Full student name matching KTM |
| `email` | VARCHAR(180) | UNIQUE, NOT NULL | Email address (login identifier) |
| `password_hash` | VARCHAR(255) | NOT NULL | `bcryptjs` password hash |
| `nim` | VARCHAR(30) | UNIQUE, NULLABLE | UMY Student ID Number (required for verification) |
| `faculty` | VARCHAR(100) | NULLABLE | Student faculty / study program |
| `whatsapp_number` | VARCHAR(25) | NOT NULL | Number used for direct `wa.me` coordination |
| `ktm_photo_url` | TEXT | NULLABLE | Watermarked KTM photo (`"Khusus Verifikasi BorrowIT"`) |
| `ktp_photo_url` | TEXT | NULLABLE | Watermarked KTP photo (required for Tier 2/3 rentals) |
| `verification_status` | ENUM | DEFAULT `UNVERIFIED` | `UNVERIFIED`, `PENDING`, `VERIFIED`, `REJECTED` |
| `emergency_contact` | VARCHAR(120) | NULLABLE | Required for Tier 3 (`> Rp3.000.000`) equipment rentals |
| `role` | ENUM | DEFAULT `STUDENT` | `STUDENT`, `ADMIN` |
| `account_status` | ENUM | DEFAULT `ACTIVE` | `ACTIVE`, `FROZEN` (dispute Stage 1), `BANNED` (Stage 3) |
| `created_at` | TIMESTAMP | DEFAULT NOW | Creation timestamp |
| `updated_at` | TIMESTAMP | AUTO | Last update timestamp |

### 2.2 `CATEGORY`
Standardized equipment categories (e.g., Camera, Tripod, Audio/Microphone, Projector, Laptop, Accessories/Cables, Outdoor/Event).

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID / CUID | PK | Unique category ID |
| `name` | VARCHAR(60) | UNIQUE, NOT NULL | Display name (e.g., `Camera`) |
| `slug` | VARCHAR(60) | UNIQUE, NOT NULL | URL-safe slug (e.g., `camera`) |
| `icon` | VARCHAR(40) | NOT NULL | Lucide icon identifier |
| `description` | VARCHAR(200) | NULLABLE | Short description for catalog tooltips |

### 2.3 `EQUIPMENT`
An item listed by a verified student owner for temporary campus rental.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID / CUID | PK | Unique equipment ID |
| `owner_id` | FK (`USER.id`) | NOT NULL | Student who owns the item |
| `category_id` | FK (`CATEGORY.id`) | NOT NULL | Equipment category |
| `name` | VARCHAR(120) | NOT NULL | Listing title (e.g., `Canon EOS M50 Kit`) |
| `description` | TEXT | NOT NULL | Specs, included accessories, usage rules |
| `condition` | ENUM | NOT NULL | `LIKE_NEW`, `GOOD`, `FAIR` |
| `serial_number` | VARCHAR(80) | NULLABLE | Serial/identifying code included in digital agreement |
| `daily_price` | INT | NOT NULL | Rental fee per day in Rupiah (IDR) |
| `estimated_value` | INT | NOT NULL | Estimated item value in IDR (determines protection tier) |
| `protection_tier` | ENUM | NOT NULL | `TIER_1`, `TIER_2`, `TIER_3` (computed from `estimated_value`) |
| `deposit_amount` | INT | NOT NULL | Tiered security deposit in IDR |
| `pickup_location` | VARCHAR(120) | NOT NULL | Campus zone / kos area around UMY |
| `availability_status` | ENUM | DEFAULT `AVAILABLE` | `AVAILABLE`, `RENTED`, `UNAVAILABLE` |
| `is_active` | BOOLEAN | DEFAULT `true` | Soft-delete / admin moderation flag |
| `created_at` | TIMESTAMP | DEFAULT NOW | Creation timestamp |
| `updated_at` | TIMESTAMP | AUTO | Last update timestamp |

### 2.4 `EQUIPMENT_PHOTO`
Supports up to 4+ images per listing (matching `Lampiran F` carousel).

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID / CUID | PK | Unique photo ID |
| `equipment_id` | FK (`EQUIPMENT.id`) | NOT NULL | Parent listing (cascade delete) |
| `url` | TEXT | NOT NULL | Public CDN / Blob URL |
| `is_primary` | BOOLEAN | DEFAULT `false` | Cover photo used in catalog cards |
| `sort_order` | INT | DEFAULT `0` | Display order in gallery carousel |

### 2.5 `WISHLIST`
Saves favorite equipment items for quick access. Enforces unique `(user_id, equipment_id)`.

### 2.6 `RENTAL_REQUEST`
Tracks the entire booking lifecycle and financial snapshots (immutable once created so future price edits never corrupt historical records).

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID / CUID | PK | Unique request ID |
| `request_code` | VARCHAR(20) | UNIQUE, NOT NULL | Human-readable code (e.g., `BRW-2026-0001`) |
| `equipment_id` | FK (`EQUIPMENT.id`) | NOT NULL | Requested equipment |
| `renter_id` | FK (`USER.id`) | NOT NULL | Requesting student |
| `owner_id` | FK (`USER.id`) | NOT NULL | Item owner (denormalized for fast owner queries) |
| `start_date` | TIMESTAMP | NOT NULL | Rental start date |
| `end_date` | TIMESTAMP | NOT NULL | Rental return deadline |
| `total_days` | INT | NOT NULL | Inclusive duration in days (`>= 1`) |
| `daily_price_snapshot` | INT | NOT NULL | Price per day at booking time (IDR) |
| `subtotal_price` | INT | NOT NULL | `total_days * daily_price_snapshot` |
| `commission_amount` | INT | NOT NULL | 10% simulated platform commission (`round(subtotal_price * 0.10)`) |
| `protection_fee` | INT | NOT NULL | Pass-through `Rp2.000` community repair fund fee |
| `deposit_amount` | INT | NOT NULL | Snapshot of tiered deposit required at handover |
| `payment_status` | ENUM | DEFAULT `UNPAID` | `UNPAID`, `PAID_DEMO`, `REFUNDED_DEMO` (simulated QRIS demo tracking) |
| `payment_method` | ENUM | DEFAULT `QRIS_DEMO` | `QRIS_DEMO`, `DIRECT_CASH` |
| `paid_at` | TIMESTAMP | NULLABLE | Timestamp when simulated QRIS Check Payment succeeded |
| `status` | ENUM | DEFAULT `PENDING` | See State Machine below |
| `renter_notes` | TEXT | NULLABLE | Purpose / preferred meetup time |
| `rejection_reason` | TEXT | NULLABLE | Reason provided by owner when rejecting |
| `handover_at` | TIMESTAMP | NULLABLE | Timestamp when handover check was confirmed |
| `returned_at` | TIMESTAMP | NULLABLE | Timestamp when equipment was returned |
| `completed_at` | TIMESTAMP | NULLABLE | Timestamp when rental closed cleanly |
| `created_at` | TIMESTAMP | DEFAULT NOW | Submission timestamp |
| `updated_at` | TIMESTAMP | AUTO | Last update timestamp |

### 2.7 `RENTAL_AGREEMENT`
Digital rental agreement (**Kesepakatan Sewa Digital**) enforcing **Pasal 1320** (valid contract) and **Pasal 1548/1550 KUHPerdata** (rental rights & duties). One-to-one with `RENTAL_REQUEST`.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID / CUID | PK | Unique agreement ID |
| `rental_request_id` | FK (`RENTAL_REQUEST.id`) | UNIQUE, NOT NULL | Linked rental transaction |
| `agreement_version` | VARCHAR(10) | DEFAULT `1.0` | Template version accepted |
| `terms_summary` | TEXT | NOT NULL | Snapshot of item, serial, duration, deposit, and parties |
| `late_fee_per_day` | INT | NOT NULL | Agreed late return penalty (IDR/day) |
| `damage_policy` | TEXT | NOT NULL | Compensation rules & Dana Bantu Perbaikan eligibility |
| `renter_accepted_at` | TIMESTAMP | NULLABLE | Timestamp renter clicked Agree |
| `owner_accepted_at` | TIMESTAMP | NULLABLE | Timestamp owner clicked Agree |
| `created_at` | TIMESTAMP | DEFAULT NOW | Generated when owner accepts request |

### 2.8 `HANDOVER_EVIDENCE`
Timestamped photo/video proof of equipment condition at handover and return.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID / CUID | PK | Unique evidence ID |
| `rental_request_id` | FK (`RENTAL_REQUEST.id`) | NOT NULL | Linked rental transaction |
| `uploaded_by_id` | FK (`USER.id`) | NOT NULL | Renter or owner who uploaded |
| `stage` | ENUM | NOT NULL | `HANDOVER`, `RETURN` |
| `media_url` | TEXT | NOT NULL | Blob URL for photo/video |
| `media_type` | ENUM | NOT NULL | `IMAGE`, `VIDEO` |
| `notes` | TEXT | NULLABLE | Condition checklist notes (scratches, accessories) |
| `created_at` | TIMESTAMP | DEFAULT NOW | Upload timestamp |

### 2.9 `DISPUTE_REPORT`
Tracks late returns, damages, losses, and **Dana Bantu Perbaikan** claims across the 3-stage escalation protocol (Section 8.2 of proposal).

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID / CUID | PK | Unique dispute ID |
| `rental_request_id` | FK (`RENTAL_REQUEST.id`) | NOT NULL | Linked rental transaction |
| `reporter_id` | FK (`USER.id`) | NOT NULL | User submitting the report |
| `category` | ENUM | NOT NULL | `LATE_RETURN`, `DAMAGE`, `LOST_ITEM`, `MISREPRESENTATION`, `OTHER` |
| `escalation_stage` | ENUM | DEFAULT `STAGE_1_INTERNAL` | `STAGE_1_INTERNAL`, `STAGE_2_SOMASI`, `STAGE_3_POLICE` |
| `description` | TEXT | NOT NULL | Detailed chronology of issue |
| `repair_aid_requested` | BOOLEAN | DEFAULT `false` | Whether Dana Bantu Perbaikan is requested |
| `repair_aid_amount` | INT | NULLABLE | Approved amount (max `Rp300.000` per incident) |
| `resolution_notes` | TEXT | NULLABLE | Admin mediation outcome |
| `status` | ENUM | DEFAULT `OPEN` | `OPEN`, `UNDER_REVIEW`, `RESOLVED`, `ESCALATED` |
| `created_at` | TIMESTAMP | DEFAULT NOW | Report creation timestamp |
| `updated_at` | TIMESTAMP | AUTO | Last update timestamp |

---

## 3. Core Business Rules

### 3.1 Protection Tiers (Bab 10.2 — Skema Perlindungan 2 Tahap, Tahap 1 MVP)

BorrowIT avoids holding vehicle documents (STNK/BPKB/motor) by enforcing tiered deposits and verification matched to the item's `estimated_value`:

| Enum | Estimated Value | Renter Requirements | Deposit (`deposit_amount`) | Mandatory Evidence |
|---|---|---|---|---|
| `TIER_1` | `< Rp500.000` | Verified KTM UMY + Digital Agreement | `Rp0` | Standard handover/return photos |
| `TIER_2` | `Rp500.000 – Rp3.000.000` | Verified KTM + show KTP on meetup + Digital Agreement | `Rp50.000` | Photo **and** function-check video + eligible for Dana Bantu Perbaikan |
| `TIER_3` | `> Rp3.000.000` | Verified KTM + KTP + active emergency contact + Digital Agreement | `Rp150.000 – Rp250.000` | Joint function-check video with owner + eligible for Dana Bantu Perbaikan |

### 3.2 Commission & Pass-Through Protection Fee (Bab 7.1)
- **Platform Commission:** `10%` of `subtotal_price` (recorded in `commission_amount` for reporting, KPI tracking, and future automated billing). On MVP, payment happens directly between renter and owner.
- **Protection Fee (Iuran Perlindungan):** Flat **`Rp2.000`** per completed transaction, recorded in `protection_fee`. Treated strictly as a **pass-through** reserve for **Dana Bantu Perbaikan** (separate from BorrowIT operating revenue).
- **Repair Aid Cap:** Maximum **`Rp300.000`** per accidental minor-damage incident, requiring valid `HANDOVER` and `RETURN` evidence.
- **Demo QRIS Payment Flow:** To let reviewers experience checkout without a real payment gateway, every accepted rental offers a **Simulated QRIS Payment** modal showing a dummy QRIS code and full payable breakdown (`subtotal_price` + `Rp2.000` protection fee + `deposit_amount`). Clicking **"Check Payment"** runs a short simulated check and updates `payment_status` from `UNPAID` to `PAID_DEMO` with `paid_at = NOW()`. In production (Phase 2), this hook connects to a live QRIS gateway.

### 3.3 Rental Request State Machine

```mermaid
stateDiagram-v2
    [*] --> PENDING : Renter submits request
    PENDING --> ACCEPTED : Owner accepts (creates Agreement)
    PENDING --> REJECTED : Owner rejects (with reason)
    PENDING --> CANCELLED : Renter cancels before decision

    ACCEPTED --> ACTIVE_RENTAL : Both accept Agreement + Handover evidence uploaded
    ACCEPTED --> CANCELLED : Cancelled before handover

    ACTIVE_RENTAL --> RETURNED : Return evidence uploaded
    ACTIVE_RENTAL --> DISPUTED : Late return / damage / loss reported

    RETURNED --> COMPLETED : Owner confirms good condition
    RETURNED --> DISPUTED : Damage or missing accessories found

    DISPUTED --> COMPLETED : Resolved via mediation or Dana Bantu Perbaikan

    REJECTED --> [*]
    CANCELLED --> [*]
    COMPLETED --> [*]
```
