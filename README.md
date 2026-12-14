<div align="center">
  <img src="./frontend/public/logo.svg" alt="KrishiNest AI" width="260" />
  <h1>KrishiNest AI</h1>
  <p><strong>Intelligent Cloud–Mobile Precision Agriculture with AI-Based Nursery Management and IoT Crop Protection</strong></p>
  <p>A mobile-friendly agriculture platform bringing farm operations, nursery workflows, AI assistance, and digital plant traceability into one workspace.</p>
</div>

---

## About the project

KrishiNest AI is a cloud-backed web platform for farmers and nursery operators.
It combines agriculture-focused tools with nursery record management, AI-assisted
plant analysis, and QR-based plant passports. The responsive interface is designed
for desktop and mobile browsers.

The project is being developed toward intelligent, connected crop protection.
Physical IoT sensors, live telemetry, and automated equipment control are not yet
integrated; see [Current scope](#current-scope-and-limitations).

## Contents

- [Highlights](#highlights)
- [Architecture](#architecture)
- [Technology](#technology)
- [Repository layout](#repository-layout)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Firebase emulators and rules](#firebase-emulators-and-rules)
- [Quality checks](#quality-checks)
- [Security notes](#security-notes)
- [Current scope and limitations](#current-scope-and-limitations)
- [Documentation](#documentation)

## Highlights

### Farm workspace

- Farmer dashboard and tools for crops, land, seeds, seedlings, irrigation
  planning, weather, forecasting, schemes, and reports.
- Crop recommendations and agriculture-focused learning and advisory screens.
- Role-aware navigation with responsive mobile navigation and translated
  navigation labels.

### Nursery operations

- Nursery profiles, seedling batches, seed lots, shed/layout records, and
  nursery-wide operational summaries.
- Order and marketplace workflows, with stock checked again during fulfillment.
- Owner-scoped records and transaction-based batch and fulfillment updates.
- Optional nursery, shed, and batch photos using private storage workflows.

### AI and traceability

- Agriculture-focused assistant with nursery page guidance and owner-scoped
  nursery context.
- AI plant-photo screening for plant identification, visible disease symptoms,
  and pest signs. Results are advisory and include uncertainty.
- Digital plant passports, QR labels, and public verification views.
- Growth, quality, and digital-twin workspaces for tracking and exploring plant
  information.

## Architecture

```mermaid
flowchart LR
    Browser["Responsive Next.js web app"] -->|"REST API / bearer token"| API["FastAPI backend"]
    API --> Auth["Firebase Authentication"]
    API --> DB["Cloud Firestore"]
    Browser -->|"Signed upload/download URLs"| Storage["Private Supabase Storage"]
    API -->|"Server-side AI requests"| AI["OpenRouter"]
```

Firebase Authentication provides identity; the backend verifies ID tokens with
Firebase Admin and applies role-aware authorization. Firestore stores user and
nursery records. File bytes use signed Supabase Storage URLs, while AI requests
are made server-side so provider keys are not exposed in the browser.

## Technology

| Area | Technologies |
| --- | --- |
| Web application | Next.js 15, React 18, Tailwind CSS |
| API | Python 3.12, FastAPI, Pydantic |
| Identity and database | Firebase Authentication, Firebase Admin, Cloud Firestore |
| File storage | Supabase Storage with signed URLs |
| AI services | OpenRouter for assistant and image-analysis requests |
| Tests and checks | Pytest, Next.js build and lint |

## Repository layout

```text
Backend/
  app/                      FastAPI application and feature modules
  scripts/                  Firestore setup utilities
  tests/                    Backend tests
  firebase.json             Firebase emulator and Firestore configuration
  firestore.rules           Firestore security rules
  firestore.indexes.json    Firestore index definitions
  .env.example              Backend environment template
  README.md                 Backend setup and implementation notes

frontend/
  src/app/                  Next.js routes and layouts
  src/components/           Shared UI and navigation
  src/features/             Feature-specific frontend modules
  public/                   Public web assets and app icons
  .env.example              Frontend environment template
```

## Getting started

### Prerequisites

- Python 3.12
- Node.js 18.18 or newer and npm
- Firebase project credentials for cloud-backed authentication and data
- Supabase Storage and OpenRouter credentials for the related features

### 1. Start the backend

In PowerShell:

```powershell
cd Backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `Backend/.env` with the configuration described below, then start the API:

```powershell
python -m uvicorn app.main:app --reload
```

The API runs at `http://127.0.0.1:8000`. Interactive API documentation is
available at `http://127.0.0.1:8000/docs`.

### 2. Start the frontend

In a second PowerShell terminal:

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm.cmd run dev
```

The web app runs at `http://localhost:3000`. The frontend API base URL defaults
to `http://127.0.0.1:8000`; change `NEXT_PUBLIC_API_BASE_URL` in
`frontend/.env.local` if the backend runs elsewhere.

## Configuration

Environment templates are provided in `Backend/.env.example` and
`frontend/.env.example`. Keep real credentials in local, ignored environment
files and never commit service-account JSON or secret keys.

| Setting | Purpose |
| --- | --- |
| `FIREBASE_PROJECT_ID` | Firebase project used by the backend |
| `FIREBASE_WEB_API_KEY` | Firebase email/password REST authentication |
| `GOOGLE_APPLICATION_CREDENTIALS` | Local path to a Firebase service-account JSON file; store it outside the repository |
| `FIRESTORE_EMULATOR_HOST` | Firestore emulator address, such as `127.0.0.1:8080` |
| `FIREBASE_AUTH_EMULATOR_HOST` | Firebase Auth emulator address, such as `127.0.0.1:9099` |
| `SUPABASE_URL` | Supabase project URL for file storage |
| `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SECRET_KEY` | Server-only Supabase Storage credential |
| `OPENROUTER_API_KEY` | Server-only key for assistant and image-analysis features |
| `NEXT_PUBLIC_API_BASE_URL` | Backend URL used by the frontend |

For cloud Firebase, configure the project ID, web API key, and service-account
path. For local emulators, use the emulator host settings and start the Firebase
Auth and Firestore emulators. Do not expose service-account, Supabase, or
OpenRouter secrets through `NEXT_PUBLIC_*` variables.

## Firebase emulators and rules

The Firebase CLI configuration is in `Backend/`. From that directory, start the
Auth and Firestore emulators with:

```powershell
firebase emulators:start --only auth,firestore --project YOUR_FIREBASE_PROJECT_ID
```

The configured emulator ports are Auth `9099` and Firestore `8080`. To deploy
Firestore rules and indexes to a Firebase project:

```powershell
firebase deploy --only firestore:rules,firestore:indexes --project YOUR_FIREBASE_PROJECT_ID
```

The rules deny direct client reads and writes; protected data access goes through
the backend Admin SDK. Production Firestore writes are disabled unless explicitly
enabled in backend configuration.

## Quality checks

Run backend tests from `Backend/`:

```powershell
python -m pytest
```

Run frontend checks from `frontend/`:

```powershell
npm.cmd run lint
npm.cmd run build
```

Health endpoints are available at `/health/live` and `/health/ready`.

## Security notes

- Keep `.env`, `.env.local`, service-account files, and provider credentials out
  of version control.
- Firebase ID tokens are verified by the backend; privileged roles cannot be
  selected through public registration.
- Nursery records and file operations are scoped to the authenticated owner.
- Supabase service credentials and the OpenRouter API key are server-only.
- Plant-photo assessments can be uncertain; verify important diagnoses and
  treatment decisions with a qualified local agriculture professional.

## Current scope and limitations

KrishiNest AI is under active development. The repository includes implemented
authentication, Firestore-backed nursery workflows, AI assistant and image
analysis integrations, and QR-based plant verification alongside frontend
workspaces that are still evolving.

The project title includes IoT crop protection, but physical sensor ingestion,
live field telemetry, and actuator control are not currently connected.
Irrigation plans are manual schedules, not automated control. Some advisory,
marketplace, or domain screens may use sample data or may not yet be connected
end to end.

## Documentation

- [Backend README](./Backend/README.md) — backend modules, API workflows,
  Firebase setup, nursery behavior, and implementation details.
