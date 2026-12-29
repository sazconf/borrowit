# BorrowIT Documentation

**BorrowIT — Marketplace Penyewaan Peralatan Mahasiswa**  
An independent peer-to-peer equipment rental web application for the Universitas Muhammadiyah Yogyakarta (UMY) student community *(not an official service or affiliation of UMY)*.

> **Tagline:** *"Temukan yang Anda Butuhkan. Sewakan yang Anda Miliki."*

---

## Documentation Index

| # | Document | Description |
|---|---|---|
| 01 | [System Architecture](./01-system-architecture.md) | Single-repo Next.js App Router architecture on Vercel, diagram, tech stack, security & UU PDP compliance, and Windows/mobile responsive strategy. |
| 02 | [ERD & Database Schema](./02-erd.md) | Complete 9-entity Mermaid ERD, PostgreSQL/Prisma data dictionary, tiered protection rules, commission/protection fee rules, and rental state machine. |
| 03 | [Use Case Specification](./03-use-case.md) | Actors, Mermaid Use Case diagram (`UC-01`–`UC-10`), `include`/`extend` relationships, and detailed specification table. |
| 04 | [Activity Diagrams](./04-activity-diagrams.md) | 10 swimlane activity diagrams — one for every use case (`UC-01` through `UC-10`) — covering happy paths, validations, and error branches. |
| 05 | [4-Milestone Execution Roadmap](./05-roadmap.md) | Sequential 4-milestone plan with deliverables, acceptance criteria, Conventional Commits convention, and Vercel deployment checklist. |

**Source Proposal:** [Week12_Revisi Proposal_B6_B.pdf](../Week12_Revisi%20Proposal_B6_B.pdf)

---

## Scope Summary (MVP vs. Phase 2)

| Included in Demo MVP (Milestones 1–4) | Deferred to Production Phase 2 (Post-BEP / >300 tx/mo) |
|---|---|
| Student Registration, Login & **1-Click Demo Role Login** | Official UMY SSO / student database API integration |
| **Photo-based KTM/KTP Verification** (watermarked + Demo Instant Verify) | Automated KTM OCR verification |
| Equipment Catalog, Search, Filters, Wishlist & Sample Photo Picker | Real-time in-app chat |
| Owner Listing CRUD & Availability Control | User ratings & written reviews |
| Rental Request, Cost Breakdown & Owner Accept/Reject | Integrated courier / delivery logistics |
| Digital Rental Agreement (Pasal 1320/1548 KUHPerdata) | Live production QRIS payment gateway & settlement |
| **Simulated QRIS Payment Modal** (dummy QR + Check Payment -> `PAID_DEMO`) | OJK Micro-Insurance API (PasarPolis / Igloo / Qoala) |
| Handover/Return Photo & Video Condition Evidence | Formal commercial entity & tax automation |
| WhatsApp Deep-Link (`wa.me`) + Copy Message Preview | |
| Admin Verification, Moderation, 3-Stage Disputes (Printable Somasi) & KPIs | |

---

## Key Proposal Parameters

- **Simulated Commission:** `10%` of gross rental value (average assumption `Rp100.000` -> `Rp10.000`/rental).
- **Operational BEP (Simulation):** `69` completed rentals/month (fixed cost `Rp551.000`/mo, variable cost `Rp2.000`/rental).
- **Pass-Through Protection Fee:** `Rp2.000`/transaction into separate **Dana Bantu Perbaikan** reserve (max `Rp300.000` aid/incident).
- **No Vehicle-Document Collateral:** Tiered deposits (`Rp0` / `Rp50.000` / `Rp150.000–Rp250.000`) + KTM/KTP verification + condition evidence.
- **Pilot Targets (Closed Beta):** `50` verified accounts, `20–30` active listings, `30` requests/mo, `20` completed rentals/mo, `>= 80%` satisfaction, `>= 95%` uptime.

---

## Team Roles (Proposal Section 10.1 — Initial Allocation)

| Member | NIM | Proposed Role |
|---|---|---|
| Rafi'i Arif Nugroho | 20240140007 | Coordination / Business |
| Rayhan Fatih Ramadhani | 20240140097 | Backend / Database |
| Azizah Aulia R Hamid | 20240140103 | UI / UX |
| Md. Sazzad Hossain Sohag | 20240140253 | Infrastructure / Deployment |
| Chintya Nuryaman | 20240140195 | Documentation / Administration |
| Haidar Yahya Mudhofar | 20240140093 | Frontend |
| Bima Eka Setiawan | 20240140089 | QA / Testing |
| Aseel Abdulfattah Ahmed Abdul | 20250140195 | Marketing / Communication |
