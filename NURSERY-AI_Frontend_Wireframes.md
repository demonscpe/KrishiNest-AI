# NURSERY-AI — Frontend Requirements and Wireframes

**Project:** Intelligent Cloud–Mobile Precision Agriculture with AI-Based Nursery Management and IoT Crop Protection

**Companion specification:** `NURSERY-AI_Backend_Requirements.md`

## 1. Scope and architecture

Build one responsive website, not a native Android application. Use Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui, Lucide, TanStack Query, React Hook Form and Zod. Use Recharts for analytics, Leaflet/OpenStreetMap for maps, Three.js/React Three Fiber for 3D, ZXing for QR scanning, Firebase JS SDK for authentication and FCM. Optional PWA and browser speech APIs with text fallback. FastAPI `/api/v1` owns business logic; Firebase Firestore is the complete database; Supabase Storage is object storage only. Never expose service-role keys. Verify Firebase ID tokens on backend requests. Use authorized signed URLs for private media. Do not introduce PostgreSQL or Supabase Auth.

## 2. Design system

Proposed visual defaults (adjust to existing brand): primary #0A5030, accent #DCEBDD, background #F7F9F6, surface #FFFFFF, text #17251D, muted #52645A, error #B42318. Geist or Inter with Telugu/Hindi font fallbacks (Noto Sans Telugu/Devanagari). 8px spacing rhythm, 12px card radius, subtle borders, 44px minimum touch targets. Desktop sidebar 248px; mobile bottom navigation with More drawer. Responsive breakpoints 640/768/1024/1280px. Accessible labels, visible focus, keyboard navigation, contrast WCAG AA, reduced motion. Never rely on color alone for status.

## 3. Navigation and role access

| Role | Primary navigation |
|---|---|
| Farmer | Home, My Farms, Plant Scan, QR Check, Marketplace, AI Assistant, Crop Protection, Orders |
| Nursery owner | Overview, Nursery, Seeds, Seedlings, Growth Timeline, Quality, QR Passports, Inventory, Orders, Digital Twin, IoT, Finance, Reports |
| Worker | Assigned tasks, Seedlings, Growth Updates, Irrigation, Device Alerts |
| Agriculture expert | Review queue, Plant Assessments, Recommendations, Knowledge Documents |
| Admin | Overview, Users, Nursery Verification, Listings, Devices, Audit, Settings |

Navigation is filtered by permissions, not merely hidden CSS. Backend must independently authorize every operation. Public routes: landing, login, register, marketplace catalogue and limited QR passport view. No private farmer details on public pages.

## 4. Global desktop and mobile wireframes

```text
DESKTOP
+----------------+-------------------------------------------------------+
| NURSERY-AI     | Search             Language   Alerts   Profile        |
| Role / Nursery +-------------------------------------------------------+
| Overview       | Breadcrumb / Page title               Primary action |
| Seedlings      | Filters / date range / selected nursery               |
| Growth         | +-----------+ +-----------+ +-----------+             |
| QR Check       | | KPI       | | KPI       | | KPI       |             |
| Marketplace    | +-----------+ +-----------+ +-----------+             |
| AI Assistant   | Main content / charts / table                         |
| IoT / Reports  | Contextual detail panel / recent activity             |
+----------------+-------------------------------------------------------+
MOBILE
+------------------------------+
| Logo    Language  Alerts     |
| Page title       Action      |
| KPI cards (stack or scroll)  |
| Main content                 |
| Responsive list / detail     |
| Home | Scan | AI | More      |
+------------------------------+
```

All wireframes below are low-fidelity text specifications, not rendered designs. Each page must support loading, empty, error/retry, permission denied and success states. Lists use server pagination, filters and search; forms validate client and server; destructive actions require confirmation. Mobile tables become cards or accessible horizontal scroll. All values must come from actual APIs; fixtures are labelled demo data.

## 5. Page-wise wireframes and integration

Routes below are proposed frontend routes. API resource names are indicative; inspect actual backend OpenAPI before connecting. Do not fabricate endpoints or silently fall back to mock data.

### 5.1 Landing

**Route:** `/`  
**Access:** Public

```text
+------------------------------------------------------------+
| Logo | Features | Marketplace | Login
+------------------------------------------------------------+
| Hero: From Seed to Harvest | Farmer / Nursery entry cards
+------------------------------------------------------------+
| Feature overview | Contact | Privacy
+------------------------------------------------------------+
```

- Primary workflow: Explore nurseries or register.
- Backend resources: public catalogue.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.2 Login and registration

**Route:** `/login, /register`  
**Access:** Public

```text
+------------------------------------------------------------+
| Logo | Language
+------------------------------------------------------------+
| Email/password | Role request | consent
+------------------------------------------------------------+
| Reset password | validation errors
+------------------------------------------------------------+
```

- Primary workflow: Authenticate with Firebase; privileged roles require approval.
- Backend resources: auth, users.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.3 Farmer dashboard

**Route:** `/farmer`  
**Access:** Farmer

```text
+------------------------------------------------------------+
| Farm selector | Weather | Alerts
+------------------------------------------------------------+
| Farm summary | Plant scan | QR check | Recommended seedlings
+------------------------------------------------------------+
| Recent alerts | Orders | AI assistant
+------------------------------------------------------------+
```

- Primary workflow: Open farm or scan plant.
- Backend resources: lands, weather, orders, notifications.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.4 Nursery dashboard

**Route:** `/nursery`  
**Access:** Owner

```text
+------------------------------------------------------------+
| Nursery selector | Date range
+------------------------------------------------------------+
| Stock | Germination | Mortality | Sales KPIs
+------------------------------------------------------------+
| Growth chart | Low stock | Tasks | Alerts
+------------------------------------------------------------+
```

- Primary workflow: Create batch.
- Backend resources: nurseries, seedlings, reports.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.5 Worker dashboard

**Route:** `/worker`  
**Access:** Worker

```text
+------------------------------------------------------------+
| Assigned nursery | Today
+------------------------------------------------------------+
| Task cards | Due time | status
+------------------------------------------------------------+
| Recent growth entries | alerts
+------------------------------------------------------------+
```

- Primary workflow: Complete assigned task.
- Backend resources: nursery members, growth records, irrigation.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.6 Expert dashboard

**Route:** `/expert`  
**Access:** Expert

```text
+------------------------------------------------------------+
| Review filters | Status
+------------------------------------------------------------+
| Assessment review queue | Evidence
+------------------------------------------------------------+
| Source references | review history
+------------------------------------------------------------+
```

- Primary workflow: Approve or correct recommendation.
- Backend resources: quality assessments, disease scans.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.7 Admin dashboard

**Route:** `/admin`  
**Access:** Admin

```text
+------------------------------------------------------------+
| Date filter | System status
+------------------------------------------------------------+
| Users | Nursery approvals | Device status
+------------------------------------------------------------+
| Moderation queue | Audit logs
+------------------------------------------------------------+
```

- Primary workflow: Review pending approvals.
- Backend resources: admin, audit logs.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.8 Nursery management

**Route:** `/nurseries`  
**Access:** Owner, Admin

```text
+------------------------------------------------------------+
| Search | Add nursery
+------------------------------------------------------------+
| Nursery cards | map | verification badge
+------------------------------------------------------------+
| Capacity | sections | worker assignments
+------------------------------------------------------------+
```

- Primary workflow: Create/edit nursery and sections.
- Backend resources: nurseries, nursery sections, members.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.9 Seed management

**Route:** `/seeds`  
**Access:** Owner, Worker

```text
+------------------------------------------------------------+
| Search | Add seed | supplier filter
+------------------------------------------------------------+
| Seed table: variety, quantity, expiry, supplier
+------------------------------------------------------------+
| Purchase history | low-stock alerts
+------------------------------------------------------------+
```

- Primary workflow: Record purchase or stock adjustment.
- Backend resources: seeds, suppliers, purchases.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.10 Seedling batches

**Route:** `/seedlings`  
**Access:** Owner, Worker

```text
+------------------------------------------------------------+
| Search | New batch | stage filter
+------------------------------------------------------------+
| Batch cards: sown, germinated, available, lost
+------------------------------------------------------------+
| Batch details | lifecycle stage | stock movements
+------------------------------------------------------------+
```

- Primary workflow: Create batch or record germination.
- Backend resources: seedling batches, germination, mortality.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.11 Seedling Growth Timeline

**Route:** `/seedlings/[id]/timeline`  
**Access:** Owner, Worker, authorized Farmer

```text
+------------------------------------------------------------+
| Batch identity | date filter | Add record
+------------------------------------------------------------+
| Vertical timeline: dated photo, height, leaf count, notes
+------------------------------------------------------------+
| Growth chart | irrigation/fertilizer history | prediction
+------------------------------------------------------------+
```

- Primary workflow: Upload photo and measurements; compare dates.
- Backend resources: growth records, growth predictions, storage.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.12 Digital Plant QR Checking

**Route:** `/qr-check, /passport/[token]`  
**Access:** Public limited view, authorized users

```text
+------------------------------------------------------------+
| Scan QR | Enter code | Upload QR image
+------------------------------------------------------------+
| Camera scanner or passport: plant, variety, nursery, age
+------------------------------------------------------------+
| Quality grade | public timeline | verification status
+------------------------------------------------------------+
```

- Primary workflow: Scan or manually enter token; owner generates/revokes QR.
- Backend resources: plant passports, QR codes, scan logs.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.13 AI plant scan

**Route:** `/ai/plant-scan`  
**Access:** Farmer, Owner

```text
+------------------------------------------------------------+
| Scan type: plant/disease/pest
+------------------------------------------------------------+
| Camera or upload | preview | analyse button
+------------------------------------------------------------+
| Result: supported label, uncertainty, evidence, guidance, history
+------------------------------------------------------------+
```

- Primary workflow: Submit image and review result.
- Backend resources: plant scans, disease scans, storage.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.14 Seedling quality

**Route:** `/ai/quality`  
**Access:** Owner, Expert

```text
+------------------------------------------------------------+
| Batch selector | New assessment
+------------------------------------------------------------+
| Image upload | measured height/leaf count | criteria
+------------------------------------------------------------+
| Grade | health score | evidence | review status
+------------------------------------------------------------+
```

- Primary workflow: Assess and request expert review.
- Backend resources: quality assessments.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.15 Growth prediction

**Route:** `/ai/growth`  
**Access:** Owner

```text
+------------------------------------------------------------+
| Batch | model status | horizon
+------------------------------------------------------------+
| Observed vs predicted growth chart | germination estimate
+------------------------------------------------------------+
| Risk factors | uncertainty | data sufficiency
+------------------------------------------------------------+
```

- Primary workflow: Run prediction if model/data available.
- Backend resources: growth, germination, mortality predictions.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.16 Land management

**Route:** `/farms`  
**Access:** Farmer

```text
+------------------------------------------------------------+
| Add land | Search
+------------------------------------------------------------+
| Map boundary editor | land cards
+------------------------------------------------------------+
| Area | water source | soil history
+------------------------------------------------------------+
```

- Primary workflow: Draw/edit boundary and save.
- Backend resources: lands.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.17 Soil management

**Route:** `/soil`  
**Access:** Farmer, Owner

```text
+------------------------------------------------------------+
| Select land | Add test
+------------------------------------------------------------+
| Lab values: NPK, pH, units | report upload
+------------------------------------------------------------+
| Soil suitability | recommendations | test date
+------------------------------------------------------------+
```

- Primary workflow: Record measured soil values.
- Backend resources: soil records, soil reports, storage.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.18 Crop recommendation

**Route:** `/crops/recommend`  
**Access:** Farmer

```text
+------------------------------------------------------------+
| Land | Season | water availability
+------------------------------------------------------------+
| Input summary | Recommend | ranked crop cards
+------------------------------------------------------------+
| Reasons | limitations | matching nursery seedlings
+------------------------------------------------------------+
```

- Primary workflow: Generate recommendation.
- Backend resources: crop recommendations.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.19 Fertilizer management

**Route:** `/fertilizers`  
**Access:** Farmer, Owner

```text
+------------------------------------------------------------+
| Search | Add product | Scan label
+------------------------------------------------------------+
| Product catalogue | soil/crop inputs | dosage guidance
+------------------------------------------------------------+
| Stock | application history | source references
+------------------------------------------------------------+
```

- Primary workflow: Record application or request recommendation.
- Backend resources: fertilizers, fertilizer usage, inventory.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.20 Smart irrigation

**Route:** `/irrigation`  
**Access:** Farmer, Owner, Worker

```text
+------------------------------------------------------------+
| Land/zone | mode | device status
+------------------------------------------------------------+
| Moisture chart | schedule calendar | water estimate
+------------------------------------------------------------+
| Manual override | command acknowledgement | history
+------------------------------------------------------------+
```

- Primary workflow: Create schedule or authorized pump command.
- Backend resources: irrigation schedules, records, device commands.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.21 Weather intelligence

**Route:** `/weather`  
**Access:** Farmer, Owner

```text
+------------------------------------------------------------+
| Location | last updated
+------------------------------------------------------------+
| Current conditions | hourly/daily forecast
+------------------------------------------------------------+
| Rainfall | heat stress alerts | irrigation guidance
+------------------------------------------------------------+
```

- Primary workflow: Change farm/location.
- Backend resources: weather records, alerts.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.22 Digital Nursery Twin

**Route:** `/digital-twin`  
**Access:** Owner

```text
+------------------------------------------------------------+
| Layout selector | 2D/3D toggle | Save
+------------------------------------------------------------+
| Object palette | map/3D canvas | properties inspector
+------------------------------------------------------------+
| Capacity | dimensions | cost | version history
+------------------------------------------------------------+
```

- Primary workflow: Add beds, greenhouse, pipes; save/export layout.
- Backend resources: nursery layouts, layout versions, storage.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.23 IoT devices

**Route:** `/iot/devices`  
**Access:** Owner, Farmer, Admin

```text
+------------------------------------------------------------+
| Add device | site | live/simulation badge
+------------------------------------------------------------+
| Device cards | online status | last heartbeat
+------------------------------------------------------------+
| Telemetry chart | command history | reconnect status
+------------------------------------------------------------+
```

- Primary workflow: Register/assign device or send permitted command.
- Backend resources: iot devices, sensor readings, device commands.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.24 Crop protection

**Route:** `/iot/protection`  
**Access:** Farmer, Owner

```text
+------------------------------------------------------------+
| Camera selector | monitoring status
+------------------------------------------------------------+
| Latest frame | detected animal | event severity
+------------------------------------------------------------+
| Event timeline | evidence | safe alert controls | heatmap
+------------------------------------------------------------+
```

- Primary workflow: Review intrusion and acknowledge alert.
- Backend resources: animal detections, intrusion events, storage.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.25 Nursery automation

**Route:** `/iot/automation`  
**Access:** Owner, Farmer

```text
+------------------------------------------------------------+
| Zone selector | manual/automatic mode
+------------------------------------------------------------+
| Sensor cards | threshold rule builder
+------------------------------------------------------------+
| Execution log | safety limits | manual override
+------------------------------------------------------------+
```

- Primary workflow: Create rule or disable automation.
- Backend resources: automation rules, events.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.26 Notifications

**Route:** `/notifications`  
**Access:** Authenticated

```text
+------------------------------------------------------------+
| Unread | type filter | preferences
+------------------------------------------------------------+
| Alert list: source, time, severity, read status
+------------------------------------------------------------+
| FCM permission | WhatsApp consent | delivery status
+------------------------------------------------------------+
```

- Primary workflow: Mark read or update preferences.
- Backend resources: notifications, preferences.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.27 Marketplace

**Route:** `/marketplace`  
**Access:** Public, Farmer

```text
+------------------------------------------------------------+
| Search | location | crop | price filters
+------------------------------------------------------------+
| Nursery/product cards with image, price, stock
+------------------------------------------------------------+
| Map/list switch | pagination
+------------------------------------------------------------+
```

- Primary workflow: View product or nursery.
- Backend resources: marketplace products, nurseries.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.28 Product and checkout

**Route:** `/marketplace/[id], /cart, /checkout`  
**Access:** Farmer

```text
+------------------------------------------------------------+
| Product title | nursery | QR link
+------------------------------------------------------------+
| Gallery | quality | quantity | cart summary
+------------------------------------------------------------+
| Delivery/pickup | total | confirmation
+------------------------------------------------------------+
```

- Primary workflow: Reserve stock and place order; optional test payment.
- Backend resources: products, carts, orders, payments.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.29 Order management

**Route:** `/orders`  
**Access:** Farmer, Owner

```text
+------------------------------------------------------------+
| Status filter | search
+------------------------------------------------------------+
| Order cards | quantity | total | status
+------------------------------------------------------------+
| Status timeline | cancellation rules | receipt
+------------------------------------------------------------+
```

- Primary workflow: View order or permitted status transition.
- Backend resources: orders, payments, reviews.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.30 Demand forecasting

**Route:** `/forecasting`  
**Access:** Owner

```text
+------------------------------------------------------------+
| Season | crop | model status
+------------------------------------------------------------+
| Historical sales vs forecast chart
+------------------------------------------------------------+
| Suggested production | shortage risk | uncertainty
+------------------------------------------------------------+
```

- Primary workflow: Generate forecast or save production plan.
- Backend resources: demand predictions, production plans.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.31 Multilingual AI Agriculture Assistant

**Route:** `/assistant`  
**Access:** Authenticated

```text
+------------------------------------------------------------+
| Language | New chat | history
+------------------------------------------------------------+
| Conversation | cited answers | image attachments
+------------------------------------------------------------+
| Text input | microphone | send | read aloud
+------------------------------------------------------------+
```

- Primary workflow: Ask in English, Telugu or Hindi; stop generation.
- Backend resources: conversations, messages, RAG retrieval.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.32 Government schemes

**Route:** `/schemes`  
**Access:** Farmer, Owner

```text
+------------------------------------------------------------+
| State | category | search
+------------------------------------------------------------+
| Scheme cards | eligibility | last verified
+------------------------------------------------------------+
| Required documents | official source | application link
+------------------------------------------------------------+
```

- Primary workflow: Check published eligibility.
- Backend resources: government schemes.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.33 Finance

**Route:** `/finance`  
**Access:** Owner

```text
+------------------------------------------------------------+
| Date range | Add expense
+------------------------------------------------------------+
| Revenue | expenses | profit KPIs | chart
+------------------------------------------------------------+
| Transaction table | cost per seedling
+------------------------------------------------------------+
```

- Primary workflow: Record expense or export report.
- Backend resources: expenses, revenues, financial records.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.34 Reports

**Route:** `/reports`  
**Access:** Owner, Farmer, Admin

```text
+------------------------------------------------------------+
| Report type | date range | Generate
+------------------------------------------------------------+
| Preview | filters | generation status
+------------------------------------------------------------+
| Download PDF/CSV | previous reports
+------------------------------------------------------------+
```

- Primary workflow: Generate and download authorized report.
- Backend resources: reports, storage.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.35 Administration

**Route:** `/admin/users, /admin/nurseries, /admin/audit`  
**Access:** Admin

```text
+------------------------------------------------------------+
| Search | status | role filters
+------------------------------------------------------------+
| Users / approvals / listings / devices / audit tables
+------------------------------------------------------------+
| Detail drawer | reason | confirmation
+------------------------------------------------------------+
```

- Primary workflow: Approve, suspend or moderate with audit trail.
- Backend resources: admin, users, audit logs.
- On mobile: stack panels vertically, retain primary action and accessible labels.

### 5.36 Profile and settings

**Route:** `/settings`  
**Access:** Authenticated

```text
+------------------------------------------------------------+
| Profile | Language | Privacy
+------------------------------------------------------------+
| Profile fields | notification preferences | account settings
+------------------------------------------------------------+
| Save | sign out | password reset
+------------------------------------------------------------+
```

- Primary workflow: Update authorized profile fields.
- Backend resources: users, settings, notification preferences.
- On mobile: stack panels vertically, retain primary action and accessible labels.

## 6. Shared components and frontend integration

- AppShell, RoleSidebar, MobileNav, LanguageSwitcher, NotificationBell, Breadcrumb, PageHeader, StatCard, DataTable, FilterBar, StatusBadge, EmptyState, ErrorState, Skeleton, ConfirmDialog, FileUploader, SignedImage, MapPicker, Timeline, QRScanner, ChartCard, AIResultCard, DeviceStatus, CommandStatus and CitationCard.
- Central typed API client: obtain Firebase ID token, attach Bearer header, refresh once on 401, handle 403/404/409/422/429/5xx, cancel obsolete queries, invalidate relevant query caches after writes. Never retry non-idempotent writes blindly. Use idempotency keys where backend supports them.
- Upload through authorized FastAPI flow; validate file type/size; show progress and retry. Store only object paths/metadata in Firestore through backend. Refresh expired signed URLs. Do not persist private signed URLs in logs.
- Real-time data: authorized Firestore listeners or backend WebSocket, depending on implemented API; unsubscribe on logout/unmount. Show last update and disconnected/stale states. No direct client writes bypassing business logic.
- QR: camera permission, manual code fallback, invalid/revoked states, no arbitrary URL redirects. Public passport exposes only approved fields.
- AI: show model/source, uncertainty, unsupported classes, insufficient-data state; distinguish measured values from estimates. No exact soil NPK from image. Do not claim official quality certification.
- IoT: clearly distinguish live and simulated data; pending/acknowledged/failed/timed-out commands; never display pump ON without actual confirmation. No unsafe deterrent or unattended pump controls without safeguards.
- Chat: citations, language selection, accessible text fallback for speech, streaming if backend supports it; sanitize rendered markdown and attachments.
- Marketplace: server-calculated price/stock, reservation conflicts, verified payment status; optional payment integration only after approval.

## 7. Suggested folder structure

```text
frontend/
  app/
    (public)/
    (auth)/
    (dashboard)/
    passport/[token]/
    layout.tsx
  components/
    ui/ layout/ charts/ maps/ forms/ qr/ ai/ iot/
  features/
    auth/ nurseries/ seeds/ seedlings/ timeline/ passport/
    plant-scan/ quality/ predictions/ farms/ soil/ crops/
    fertilizers/ irrigation/ weather/ digital-twin/ iot/
    notifications/ marketplace/ orders/ forecasting/
    assistant/ schemes/ finance/ reports/ admin/
  lib/
    api-client.ts firebase.ts permissions.ts query-client.ts
  hooks/
  types/
  messages/ en.json te.json hi.json
  tests/
  public/
  .env.example
```

Public environment variables: `NEXT_PUBLIC_API_BASE_URL`, Firebase web configuration fields and optional FCM public VAPID key. No Firebase Admin credentials, Supabase service key, OpenRouter key or Twilio secret in frontend.

## 8. Implementation sequence aligned to backend modules

| Stage | Backend modules | Frontend deliverables |
|---|---|---|
| 1 | 1–4 | Shell, design tokens, auth, role guards, API client, uploads |
| 2 | 5–9 | Nursery, seeds, batches, timeline, QR checking |
| 3 | 10–12 | Plant scan, quality and prediction screens |
| 4 | 13–17 | Land, soil, crop, fertilizer, irrigation, weather |
| 5 | 18 | Digital twin editor |
| 6 | 19–22 | Devices, crop protection, automation, notifications |
| 7 | 23–24 | Marketplace, checkout, orders, forecasts |
| 8 | 25–26 | Multilingual AI assistant and schemes |
| 9 | 27–29 | Finance, reports, admin |
| 10 | 30 | End-to-end integration, accessibility, deployment |

## 9. Acceptance and testing checklist

- [ ] Build, type-check, lint and unit tests pass.
- [ ] Verify Firebase login, token expiry, logout and role isolation.
- [ ] Verify mobile layouts at 360/390px and desktop at 1280/1440px.
- [ ] Test nursery creation, seed inventory, batch creation and growth photo upload.
- [ ] Test QR generation, scanning, manual entry, revoked QR and public privacy.
- [ ] Test plant scan, unsupported image, AI uncertainty and missing model.
- [ ] Test land mapping, soil units, irrigation scheduling and command timeout.
- [ ] Test digital twin save/reload and mobile fallback.
- [ ] Test simulated vs live IoT status, duplicate alerts and disconnected devices.
- [ ] Test marketplace stock conflicts, order lifecycle and payment sandbox if enabled.
- [ ] Test assistant English/Telugu/Hindi, citations, voice fallback and history isolation.
- [ ] Test finance calculations, report downloads and admin audit actions.
- [ ] Test keyboard navigation, screen reader labels, contrast and reduced motion.
- [ ] Verify no secrets in browser bundle, no unauthorized private media access.
- [ ] Maintain route-to-API integration matrix and report missing backend capabilities.

## 10. Codex implementation prompt

Read this file and `NURSERY-AI_Backend_Requirements.md`. Inspect the existing frontend and backend OpenAPI before changing files. Preserve working code and existing design conventions. Implement Stage 1 first using Next.js, TypeScript, Tailwind and shadcn/ui. Establish Firebase Authentication, role-aware navigation, responsive shell and typed FastAPI integration. Use Firestore as the sole application database and Supabase only for object storage through authorized backend flows. Implement the remaining stages sequentially after each backend module is available and tested. Use labelled fixtures only in explicit demo mode. Do not fabricate successful AI results, hardware acknowledgements or payments. Do not deploy publicly or enable paid services without approval. Run build, lint, type-check and relevant tests after each stage; document changed files, actual test results, missing endpoints and blockers. Prioritize Digital Plant QR Checking, Seedling Growth Timeline and Multilingual AI Agriculture Assistant as key project demonstrations.

## 11. Scope and limitations

This is a proposed frontend specification, not an implemented website or tested visual prototype. Wireframes are editable ASCII layouts. Route names, visual tokens and component choices are proposed defaults. Actual backend contracts, model availability, camera permissions, IoT hardware and cloud quotas must be verified during implementation.
