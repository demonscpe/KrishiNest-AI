# Nursery Management Implementation Guide

This guide describes the nursery functionality implemented in the current KrishiNest-AI workspace. It is an implementation guide, not a claim that every item in the project roadmap is complete.

## What is available

| Page | Purpose |
| --- | --- |
| `/nursery` | Nursery-owner dashboard with date, crop, shed, and batch filters; plant, seed, capacity, occupancy, germination, pending-order, and open-issue summaries. |
| `/nursery-management` | Create and manage growing spaces and batches, inspect batch history, import growing spaces and batches from CSV, and record manual orders and logistics issues. |
| `/nursery-profile` | Maintain nursery business, contact, location, production, service, and photo details. |
| `/seedlings` | Owner batch workspace for polyhouses, sheds, sections, batches, tray details, batch history, and QR-label links. Non-owner users see the separate demo lifecycle view. |
| `/seeds` | Manage seed lots, stock status, recorded tests and internal grades; import seed lots from CSV; review sowing activity and reference crop suggestions. |
| `/digital-twin` | Save a schematic nursery map with a boundary and named structures, search saved structures by name, and explore modeled growing-space interiors, batches, and trays. |
| `/irrigation` | Draw and save a manual irrigation plan per growing space, view it in 2D or 3D, and calculate estimated water use from entered equipment values. |
| `/reports` | Download current nursery records as CSV, including a combined nursery export. Exports are for viewing, not database backup or re-import. |
| `/marketplace` and `/orders` | Publish active batch listings and manage farmer requests through the marketplace order flow. |
| `/assistant` | Ask nursery questions in English, Telugu, or Hindi using a snapshot of the owner's saved nursery records. |

These pages require an authenticated `nursery_owner` account unless noted otherwise. Farmers can browse published marketplace listings and request orders. Nursery staff sharing and multi-user nursery membership are not implemented.

## Main workflows

### 1. Create a nursery profile

Nursery owners can provide the nursery and owner names, registration/license number, years in operation, address, phone and optional WhatsApp number, nursery type, plant categories, specialties, production capacity, delivery availability, facilities, operating hours, team contacts, and optional coordinates. The browser can request the current location, or the owner can enter coordinates.

Up to five nursery photos can be uploaded and attached to the profile. The profile form accepts JPEG, PNG, and WebP files up to 10 MB each. A submitted registration/license number is stored as profile information; it is not automatically verified.

### 2. Add growing spaces and batches

A growing space is a shed, polyhouse, or shade-net structure with a positive plant capacity and one or more uniquely named sections. Photos are optional. A batch belongs to one growing space and one of its sections.

Batch records include crop, variety, sowing date, seed quantity, germinated count, current plant count, growth stage, and active/closed status. Planting date, expected ready date, seasonal suitability, tray count, plants per tray, notes, and photos are optional.

The API validates that:

- Germinated seeds do not exceed seeds sown.
- Current plants do not exceed the germinated count or, when tray capacity is provided, the total tray capacity.
- Tray count and plants-per-tray are either both present or both absent.
- The selected section belongs to the selected growing space.
- An active batch fits the growing space's available capacity.

Creating, editing, moving, archiving, and fulfilling orders update occupancy in Firestore transactions. Batch changes are written to batch history. Archiving closes a batch while keeping its history; deletion is restricted when orders or excessive history would be affected. A growing space with batches requires an explicit reviewed deletion of those batches, and spaces with batches linked to orders cannot be deleted.

The combined growing-space/batch CSV importer accepts files up to 2 MB and 100 data rows. It can create new spaces, but batches for an existing space must use one of that space's existing sections. CSV processing calls the API row by row: if a later row fails, earlier records may already have been saved. Review the import report before retrying to avoid duplicate records.

### 3. Track seed inventory

Seed lots record crop, variety, category, supplier, lot number, quantity and unit, optional low-stock threshold, expiry date, notes, and optional germination and purity test results. Units are either whole seed counts or kilograms. A lot's unit cannot be changed after creation.

Available, low-stock, out-of-stock, and expired labels are derived from quantity, threshold, and expiry date. Internal grades (A, B, or C) are manually entered and require an inspection date and notes; they are not certification or an automatic quality assessment.

Seed-lot updates use a revision number to reject stale edits. Deletion is soft-deletion, and changes are retained in seed-lot history. The seed CSV importer accepts up to 100 lots from a CSV no larger than 2 MB. Each row creates a new lot; it does not update or deduplicate existing lots. Import API failures can leave earlier rows saved.

Seed inventory is separate from batch production: saving a batch does not automatically deduct seeds from a seed lot. Owners maintain seed quantities manually. The crop catalogue on the Seeds page provides suggestions only; it is not recorded stock.

### 4. Review the dashboard

The dashboard's batch filters apply to active, non-sample batches. It calculates:

- Seeds sown, germinated seeds, and current plants by summing the filtered active batches.
- Germination rate as total germinated seeds divided by total seeds sown.
- Occupancy from selected growing spaces and their recorded active-batch occupancy.
- Pending orders and open logistics issues as nursery-wide counts.

Example/sample records are excluded from owner dashboard totals. These metrics reflect saved records, not live sensors or independently verified measurements.

### 5. Map the nursery and plan irrigation

The digital twin stores a map center, zoom, optional boundary, and named structures with coordinates, dimensions, rotation, and optional outline corners. Owners can search by a saved structure's name to center and highlight it. Map tiles provide satellite and street-map views when an internet connection is available.

The map is a manually arranged schematic, not a surveyed site plan. Dimensions, boundary area, structure placement, and modeled interior/tray positions are estimates. Tray buttons identify trays within a batch; the system does not record individual-tray plant counts.

The irrigation planner saves line geometry and schedules per growing space. A line can be associated with an active batch and includes emitter count, flow, cycle duration, start time, and cycles per day. Its L/day figure is calculated from those entered values. This is a planning estimate only: no pump, sensor, automatic watering, or live water-use measurement is connected.

### 6. Record orders and logistics

Nursery management supports manual internal orders and logistics issues:

- An internal order records a customer, active non-sample batch, quantity, and optional notes. It starts as pending.
- Creating an internal order does not reserve stock. Stock and occupancy are rechecked when it is fulfilled; fulfillment deducts plants once and records batch history.
- Logistics issues are manually recorded with a title, responsible person, optional order and notes, and open/resolved status.

Marketplace listings are separate from internal orders. An owner can publish or hide a listing for an active, non-sample batch and set plant/tray prices, minimum quantity, and contact details. Public listings expose selected batch and listing details, not the owner's private profile.

Farmers can request pickup or delivery of listed plants or trays. The marketplace validates the listing, current batch stock, tray settings, minimum quantity, and price. Orders progress through requested, confirmed, ready, and delivered states, with rejection/cancellation options. Stock is deducted when the order is marked delivered, not when it is requested. Payment processing, courier booking, and live delivery tracking are not connected.

### 7. Use reports and the nursery assistant

Nursery reports can export the current profile, spaces, batches, seed lots, listings, orders, issues, map, and irrigation plans. CSV exports do not include uploaded photo files, soft-deleted lots, or historical audit records. Some exports contain personal contact data and should be kept private.

The nursery assistant is read-only: it receives a limited snapshot of the signed-in owner's live records and does not update them. Sample records and private notes/supplier details are excluded from its prompt; large collections are capped and marked as truncated. The question, recent conversation, and record snapshot are sent to the configured OpenRouter model provider. Assistant replies can be inaccurate and should be checked against records and local expertise. Browser speech is used where available; cloud speech requires provider configuration.

## API reference

All endpoints below are under `/api/v1`. Nursery management endpoints require a valid bearer token for a nursery-owner account.

| Area | Endpoints |
| --- | --- |
| Profile | `GET`, `POST`, `PATCH /users/me` |
| Growing spaces | `GET`, `POST /nursery/sheds`; `PUT`, `DELETE /nursery/sheds/{shed_id}` |
| Batches | `GET`, `POST /nursery/batches`; `PUT`, `DELETE /nursery/batches/{batch_id}`; `GET /nursery/batches/{batch_id}/history` |
| Seed lots | `GET`, `POST /nursery/seeds`; `PUT`, `DELETE /nursery/seeds/{lot_id}` |
| Digital twin | `GET`, `PUT /nursery/layout` |
| Irrigation plan | `GET`, `PUT /nursery/sheds/{shed_id}/irrigation` |
| Internal orders | `GET`, `POST /nursery/orders`; `POST /nursery/orders/{order_id}/fulfill` |
| Logistics issues | `GET`, `POST /nursery/issues`; `PUT /nursery/issues/{issue_id}` |
| Marketplace listings | `GET /marketplace/listings`; owner-only `GET /marketplace/my-listings`, `PUT /marketplace/my-listings`, `PATCH` or `DELETE /marketplace/my-listings/{batch_id}` |
| Marketplace orders | Farmer-only `POST /marketplace/orders`; owner/farmer `GET /marketplace/orders` and `PATCH /marketplace/orders/{order_id}` subject to order ownership and valid status transitions |
| Nursery assistant | Owner-only `POST /nursery-assistant` and `POST /nursery-assistant/speech` |

## Persistence, access, and setup

- Firebase Authentication supplies the user identity and role. Nursery profile and operational records are scoped to the authenticated user's Firestore document.
- Growing spaces, batches, seed lots, internal orders, and issues are stored under `users/{uid}`. Batch and seed-lot histories are subcollections. The map is saved separately under the owner's nursery data; irrigation plans are saved per growing-space ID.
- Marketplace listings and marketplace orders use dedicated Firestore collections, with owner/farmer IDs used for access control.
- Nursery and batch photos use the existing private upload flow. The API checks that attached files are available, belong to the authenticated owner, and use an allowed image bucket/type.
- Firestore writes are blocked unless a Firestore emulator is configured or `ALLOW_PRODUCTION_WRITES=true` is explicitly enabled. Production setup and credential requirements are in [Backend/README.md](./Backend/README.md).

For local development, start the frontend from `frontend` with `npm run dev`. Configure the backend and its Firebase/Firestore settings using [Backend/README.md](./Backend/README.md). Never commit service-account credentials or expose server-only storage keys in the browser.

## Focused tests

The nursery backend behavior is covered by the focused suite below; it checks owner scoping, validation, capacity and batch history, deletion constraints, order fulfillment, seed-lot revision handling, map validation, assistant privacy, and irrigation schedules.

```powershell
cd Backend
python -m pytest tests/test_nursery_management.py tests/test_nursery_layout.py tests/test_nursery_assistant.py tests/test_irrigation_plan.py
```

The focused backend suite was run while preparing this guide: **20 tests passed**.
