# 04 — Activity Diagrams (One per Use Case)

> **Coverage:** Complete activity flows for all 10 BorrowIT use cases (`UC-01` through `UC-10`), including decision branches, validation paths, error handling, and database state updates.

---

## UC-01 — Register, Login & KTM Identity Verification

```mermaid
flowchart TD
    Start(["Start"])

    subgraph Student["Student / Guest"]
        Choose{"Has account?"}
        FillReg["Fill Register Form (Name, Email, Password, WhatsApp)"]
        FillLogin["Fill Login Form (Email, Password)"]
        GoVerify["Open Profile Verification Tab"]
        UploadID["Enter NIM, Faculty and Upload KTM Photo (No Official UMY DB)"]
        SubmitID["Submit Verification Request"]
        InstantDemo["Click Demo: Instant Verify (Optional Shortcut)"]
    end

    subgraph System["BorrowIT System"]
        ValReg{"Valid and unique email?"}
        HashCreate["Hash Password (bcryptjs) and Create USER"]
        CheckCreds{"Credentials valid?"}
        IssueJWT["Issue HTTP-only JWT Session Cookie"]
        Watermark["Apply Watermark 'Khusus Verifikasi BorrowIT' and Store in Blob"]
        SetPending["Set verification_status = PENDING"]
        VerifyChoice{"Admin Review or Demo Shortcut?"}
        SetVerified["Set verification_status = VERIFIED"]
        ShowErr["Display Validation Error Message"]
    end

    End(["End"])

    Start --> Choose
    Choose -->|"No"| FillReg --> ValReg
    ValReg -->|"No"| ShowErr --> FillReg
    ValReg -->|"Yes"| HashCreate --> IssueJWT

    Choose -->|"Yes"| FillLogin --> CheckCreds
    CheckCreds -->|"No"| ShowErr
    CheckCreds -->|"Yes"| IssueJWT

    IssueJWT --> GoVerify
    GoVerify -->|"Verify Now"| UploadID --> SubmitID --> Watermark --> SetPending --> VerifyChoice
    VerifyChoice -->|"Demo Mode"| InstantDemo --> SetVerified --> End
    VerifyChoice -->|"Admin Queue (UC-10)"| End
    GoVerify -->|"Later (Browse Only)"| End
```

---

## UC-02 — Browse, Search & Filter Equipment Catalog

```mermaid
flowchart TD
    Start(["Start"])

    subgraph User["Guest / Renter"]
        OpenCatalog["Open Home / Catalog Page"]
        EnterQuery["Enter Search Keyword (Optional)"]
        ApplyFilter["Select Category Chip, Price Range, Tier, or Availability"]
        ClearFilter["Reset Filters"]
        ClickItem["Select Equipment Card"]
    end

    subgraph System["BorrowIT System"]
        FetchDefault["Query Active Available Listings (Default Sort)"]
        RunSearch["Execute Filtered Prisma Query with Pagination"]
        CheckResults{"Any results found?"}
        RenderGrid["Render Responsive Grid (Desktop 3-4 Col / Mobile 2 Col)"]
        ShowEmpty["Show Empty State with Reset Filter Prompt"]
    end

    End(["End"])

    Start --> OpenCatalog --> FetchDefault --> RenderGrid
    RenderGrid --> EnterQuery --> RunSearch
    RenderGrid --> ApplyFilter --> RunSearch
    RunSearch --> CheckResults
    CheckResults -->|"Yes"| RenderGrid
    CheckResults -->|"No"| ShowEmpty --> ClearFilter --> FetchDefault
    RenderGrid --> ClickItem --> End
```

---

## UC-03 — View Equipment Detail, Availability & Wishlist

```mermaid
flowchart TD
    Start(["Start"])

    subgraph User["Guest / Renter"]
        OpenDetail["Open Equipment Detail Page"]
        BrowsePhotos["Swipe / Click Photo Carousel"]
        InspectMeta["Review Price, Condition, Location, Tier Badge and Deposit"]
        ToggleWish["Click Wishlist Heart Button"]
        ClickRent["Click Rent Now Button"]
    end

    subgraph System["BorrowIT System"]
        LoadDetail["Fetch Equipment, Photos, Category and Owner Badge"]
        CheckActive{"Listing active?"}
        ShowNotFound["Render Not Found / Unavailable Notice"]
        CheckAuth{"User logged in?"}
        RedirectLogin["Redirect to Login Page"]
        SaveWish["Toggle WISHLIST Record in Database"]
        RouteBooking["Navigate to Rental Request Form (UC-05)"]
    end

    End(["End"])

    Start --> OpenDetail --> LoadDetail --> CheckActive
    CheckActive -->|"No"| ShowNotFound --> End
    CheckActive -->|"Yes"| BrowsePhotos --> InspectMeta

    InspectMeta --> ToggleWish --> CheckAuth
    CheckAuth -->|"No"| RedirectLogin --> End
    CheckAuth -->|"Yes"| SaveWish --> End

    InspectMeta --> ClickRent --> RouteBooking --> End
```

---

## UC-04 — Create & Manage Equipment Listing

```mermaid
flowchart TD
    Start(["Start"])

    subgraph Owner["Student (Owner)"]
        OpenDash["Open Owner Dashboard -> My Equipment"]
        ChooseAction{"Action?"}
        FillForm["Fill Name, Category, Desc, Condition, Serial, Daily Price, Est. Value, Location"]
        UploadPhotos["Upload 1-4 Equipment Photos"]
        SubmitNew["Click Add Equipment"]
        EditItem["Edit Details or Toggle Availability Status"]
        DeleteItem["Click Delete Listing"]
    end

    subgraph System["BorrowIT System"]
        CheckVer{"Owner KTM VERIFIED?"}
        PromptVer["Prompt to Complete KTM Verification (UC-01)"]
        ValidateListing{"Valid fields and >= 1 photo?"}
        CalcTier["Auto-Calculate protection_tier and deposit_amount from Est. Value"]
        SavePhotos["Upload Photos to Vercel Blob"]
        PersistCreate["Insert EQUIPMENT and EQUIPMENT_PHOTO Records"]
        CheckOwner{"Caller owns listing?"}
        UpdateRecord["Update Listing / Availability in Database"]
        SoftDelete["Set is_active = false (Soft Delete)"]
        ShowErr["Display Inline Form Error"]
    end

    End(["End"])

    Start --> OpenDash --> CheckVer
    CheckVer -->|"No"| PromptVer --> End
    CheckVer -->|"Yes"| ChooseAction

    ChooseAction -->|"Create"| FillForm --> UploadPhotos --> SubmitNew --> ValidateListing
    ValidateListing -->|"No"| ShowErr --> FillForm
    ValidateListing -->|"Yes"| CalcTier --> SavePhotos --> PersistCreate --> End

    ChooseAction -->|"Edit / Toggle"| EditItem --> CheckOwner
    CheckOwner -->|"Yes"| UpdateRecord --> End
    CheckOwner -->|"No"| ShowErr --> End

    ChooseAction -->|"Delete"| DeleteItem --> CheckOwner
    CheckOwner -->|"Yes (Delete)"| SoftDelete --> End
```

---

## UC-05 — Submit Rental Request

```mermaid
flowchart TD
    Start(["Start"])

    subgraph Renter["Student (Renter)"]
        ClickRent["Click Rent Now on Equipment Detail"]
        PickDates["Select Start Date and End Date"]
        AddNotes["Enter Purpose / Meetup Notes (Optional)"]
        FillTier3{"Tier 3 and no emergency contact?"}
        AddEmerg["Enter Active Emergency Contact"]
        ReviewCost["Review Cost Summary (Subtotal, 10% Commission Info, Rp2.000 Protection, Deposit)"]
        ConfirmSubmit["Click Submit Rental Request"]
    end

    subgraph System["BorrowIT System"]
        CheckLoginVer{"Logged in and KTM VERIFIED?"}
        RedirectAuth["Redirect to Login or Verification (UC-01)"]
        CheckNotOwner{"Renter != Owner?"}
        BlockSelf["Show Error: Cannot Rent Own Item"]
        CheckAvail{"Equipment AVAILABLE and Dates Valid?"}
        ShowUnavail["Show Date / Availability Error"]
        CalcFees["Compute total_days, subtotal, 10% commission, Rp2.000 fee, deposit"]
        CreateReq["Generate request_code and Insert RENTAL_REQUEST (PENDING)"]
        ShowSuccess["Display Confirmation and Redirect to Orders"]
    end

    End(["End"])

    Start --> ClickRent --> CheckLoginVer
    CheckLoginVer -->|"No"| RedirectAuth --> End
    CheckLoginVer -->|"Yes"| CheckNotOwner
    CheckNotOwner -->|"No"| BlockSelf --> End
    CheckNotOwner -->|"Yes"| PickDates --> CheckAvail
    CheckAvail -->|"No"| ShowUnavail --> PickDates
    CheckAvail -->|"Yes"| AddNotes --> FillTier3
    FillTier3 -->|"Yes"| AddEmerg --> CalcFees
    FillTier3 -->|"No"| CalcFees
    CalcFees --> ReviewCost --> ConfirmSubmit --> CreateReq --> ShowSuccess --> End
```

---

## UC-06 — Review & Respond to Rental Request

```mermaid
flowchart TD
    Start(["Start"])

    subgraph Owner["Student (Owner)"]
        OpenReqs["Open Owner Dashboard -> Rental Requests"]
        SelectReq["Open Pending Request Detail"]
        InspectRenter["Review Renter Verification Badge, Dates, Duration and Notes"]
        Decide{"Accept or Reject?"}
        EnterReason["Enter Rejection Reason"]
        ConfirmReject["Confirm Reject"]
        ConfirmAccept["Confirm Accept"]
    end

    subgraph System["BorrowIT System"]
        LoadReqs["Load Incoming PENDING Requests for Owner"]
        VerifyPending{"Still PENDING and owned by caller?"}
        ShowStale["Display Stale / Unauthorized Notice"]
        UpdateRej["Set status = REJECTED and Save rejection_reason"]
        TxAccept["Update status = ACCEPTED and Create RENTAL_AGREEMENT (UC-07)"]
        UnlockWA["Display WhatsApp Coordination Deep-Link for Both Parties"]
    end

    End(["End"])

    Start --> OpenReqs --> LoadReqs --> SelectReq --> InspectRenter --> VerifyPending
    VerifyPending -->|"No"| ShowStale --> End
    VerifyPending -->|"Yes"| Decide

    Decide -->|"Reject"| EnterReason --> ConfirmReject --> UpdateRej --> End
    Decide -->|"Accept"| ConfirmAccept --> TxAccept --> UnlockWA --> End
```

---

## UC-07 — Sign Digital Rental Agreement & Simulated QRIS Payment

```mermaid
flowchart TD
    Start(["Start"])

    subgraph Parties["Renter and Owner"]
        OpenOrder["Open Accepted Rental Order Detail"]
        ReadTerms["Read Agreement Summary (Item, Serial, Dates, Deposit, Late Fee, Damage Rules)"]
        TickConsent["Confirm Pasal 1320 / 1548 KUHPerdata Digital Terms"]
        ClickSign["Click Agree and Sign"]
        OpenQRIS["Renter Clicks Pay with QRIS (Demo)"]
        ClickCheck["Renter Clicks Check Payment"]
    end

    subgraph System["BorrowIT System"]
        LoadAgr["Fetch RENTAL_AGREEMENT Linked to Order"]
        CheckRole{"Party role?"}
        SaveRenter["Record renter_accepted_at Timestamp"]
        SaveOwner["Record owner_accepted_at Timestamp"]
        CheckBoth{"Both parties signed?"}
        ShowWaiting["Show Status: Waiting for Other Party Signature"]
        ShowQRModal["Display Dummy BorrowIT QRIS Modal (Order Code + Total Breakdown)"]
        SimVerify["Simulate Payment Check Animation"]
        MarkPaid["Set payment_status = PAID_DEMO and paid_at = NOW"]
        UnlockHandover["Enable Handover Check (UC-08) and wa.me Link + Copy Preview"]
    end

    End(["End"])

    Start --> OpenOrder --> LoadAgr --> ReadTerms --> TickConsent --> ClickSign --> CheckRole
    CheckRole -->|"Renter"| SaveRenter --> CheckBoth
    CheckRole -->|"Owner"| SaveOwner --> CheckBoth
    CheckBoth -->|"No"| ShowWaiting --> End
    CheckBoth -->|"Yes"| OpenQRIS --> ShowQRModal --> ClickCheck --> SimVerify --> MarkPaid --> UnlockHandover --> End
```

---

## UC-08 — Handover & Return Condition Check

```mermaid
flowchart TD
    Start(["Start"])

    subgraph Meetup["Renter and Owner (UMY Campus Meetup)"]
        MeetHandover["Meet at Campus Location and Check Item + Tier Requirements (KTP/Deposit)"]
        UploadHandover["Upload HANDOVER Photo / Function-Check Video + Notes"]
        UseItem["Rental Period Active"]
        MeetReturn["Meet for Return and Inspect Equipment Condition"]
        UploadReturn["Upload RETURN Photo / Video + Notes"]
        CondCheck{"Item returned safely?"}
        OwnerConfirm["Owner Clicks Confirm Complete"]
        TriggerDispute["Click Report Issue (Proceed to UC-09)"]
    end

    subgraph System["BorrowIT System"]
        SaveHMedia["Store Media in Vercel Blob and Insert HANDOVER_EVIDENCE (HANDOVER)"]
        SetActive["Set status = ACTIVE_RENTAL, handover_at = NOW, Equipment = RENTED"]
        SaveRMedia["Store Media in Vercel Blob and Insert HANDOVER_EVIDENCE (RETURN)"]
        SetReturned["Set status = RETURNED and returned_at = NOW"]
        CompleteOrder["Set status = COMPLETED, completed_at = NOW, Equipment = AVAILABLE"]
    end

    End(["End"])

    Start --> MeetHandover --> UploadHandover --> SaveHMedia --> SetActive --> UseItem
    UseItem --> MeetReturn --> UploadReturn --> SaveRMedia --> SetReturned --> CondCheck
    CondCheck -->|"Yes"| OwnerConfirm --> CompleteOrder --> End
    CondCheck -->|"No (Damage / Missing)"| TriggerDispute --> End
```

---

## UC-09 — Report Issue / Dispute & Request Repair Aid

```mermaid
flowchart TD
    Start(["Start"])

    subgraph Reporter["Renter or Owner"]
        OpenOrder["Open Active or Returned Rental Order"]
        ClickReport["Click Report Issue / Dispute"]
        SelectCat["Select Category (Late Return, Damage, Lost Item, Misrepresentation, Other)"]
        WriteDesc["Describe Chronology and Impact"]
        AskAid{"Request Dana Bantu Perbaikan (Max Rp300.000)?"}
        EnterAidAmt["Enter Estimated Repair Cost (<= Rp300.000) and Evidence Check"]
        SubmitDispute["Submit Dispute Report"]
    end

    subgraph System["BorrowIT System"]
        ValidateReport{"Valid description and order eligible?"}
        ShowErr["Display Validation Error"]
        CreateDisp["Insert DISPUTE_REPORT (stage = STAGE_1_INTERNAL, status = OPEN)"]
        FlagRental["Update RENTAL_REQUEST status = DISPUTED"]
        NotifyAdmin["Show Ticket Reference and Queue in Admin Panel (UC-10)"]
    end

    End(["End"])

    Start --> OpenOrder --> ClickReport --> SelectCat --> WriteDesc --> AskAid
    AskAid -->|"Yes"| EnterAidAmt --> SubmitDispute
    AskAid -->|"No"| SubmitDispute
    SubmitDispute --> ValidateReport
    ValidateReport -->|"No"| ShowErr --> WriteDesc
    ValidateReport -->|"Yes"| CreateDisp --> FlagRental --> NotifyAdmin --> End
```

---

## UC-10 — Admin Verification, Moderation & Dispute Resolution

```mermaid
flowchart TD
    Start(["Start"])

    subgraph Admin["BorrowIT Admin"]
        OpenAdmin["Open Admin Operations Dashboard"]
        SelectTab{"Admin Module?"}
        ReviewID["Inspect Watermarked KTM / KTP and Student NIM"]
        DecideID{"Approve ID?"}
        ReviewList["Review Flagged / Reported Equipment Listing"]
        DecideMod{"Hide Listing?"}
        OpenDisp["Open Dispute Ticket and Handover vs Return Evidence"]
        CheckStage{"Dispute Resolution Stage?"}
        Stage1["Stage 1 (Day 1-3): Mediate, Warn, Optional Account Freeze, Review Repair Aid"]
        Stage2["Stage 2 (Day 4-7): Prepare Transaction History for Written Somasi"]
        Stage3["Stage 3 (Day 7+): Permanent Account Ban and Support Police Report Data Request"]
        ViewKPI["Review KPI Dashboard (Users, Active Listings, Completed Rentals, Protection Fund)"]
    end

    subgraph System["BorrowIT System"]
        CheckAdmin{"role == ADMIN?"}
        DenyAccess["Return 403 Forbidden / Redirect"]
        SetVerOK["Set verification_status = VERIFIED"]
        SetVerRej["Set verification_status = REJECTED with Reason"]
        HideListing["Set EQUIPMENT is_active = false"]
        KeepListing["Mark Moderation Review Complete"]
        UpdateDisp["Update DISPUTE_REPORT, repair_aid_amount, account_status and RENTAL_REQUEST"]
        RenderKPI["Aggregate Live Counts and Commission / Protection Reserve Totals"]
    end

    End(["End"])

    Start --> OpenAdmin --> CheckAdmin
    CheckAdmin -->|"No"| DenyAccess --> End
    CheckAdmin -->|"Yes"| SelectTab

    SelectTab -->|"ID Verification"| ReviewID --> DecideID
    DecideID -->|"Yes"| SetVerOK --> End
    DecideID -->|"No"| SetVerRej --> End

    SelectTab -->|"Listing Moderation"| ReviewList --> DecideMod
    DecideMod -->|"Yes"| HideListing --> End
    DecideMod -->|"No"| KeepListing --> End

    SelectTab -->|"Disputes"| OpenDisp --> CheckStage
    CheckStage -->|"Day 1-3"| Stage1 --> UpdateDisp --> End
    CheckStage -->|"Day 4-7"| Stage2 --> UpdateDisp --> End
    CheckStage -->|"Day 7+"| Stage3 --> UpdateDisp --> End

    SelectTab -->|"KPI Metrics"| ViewKPI --> RenderKPI --> End
```
