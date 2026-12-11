# NURSERY-AI — Backend Requirements and Implementation Roadmap

**Project:** Intelligent Cloud–Mobile Precision Agriculture with AI-Based Nursery Management and IoT Crop Protection

**Scope:** Responsive website, backend-first development, AI services and website-side IoT integration. All modules below are proposed, not verified as implemented.

## 1. Architecture and mandatory decisions

- Python FastAPI modular monolith, Uvicorn, Pydantic, REST APIs under `/api/v1`.
- Firebase Authentication is the single identity provider; Cloud Firestore is the complete application database, including vector embeddings.
- Supabase Storage is exclusively for object storage. No Supabase application database, Supabase Auth, SQLAlchemy or Alembic.
- Next.js, React, TypeScript, Tailwind CSS and Shadcn UI for the responsive website.
- FastAPI verifies Firebase ID tokens and enforces tenant membership, ownership and role permissions on every protected operation. Admin SDK bypasses Firestore rules; backend checks are mandatory.
- Store file object paths and metadata in Firestore; keep sensitive buckets private and issue short-lived signed URLs after authorization.
- MQTT/Mosquitto for IoT, WebSocket or Firestore listeners for live updates, FCM and optional Twilio WhatsApp for alerts.

```mermaid
graph TD
 A[Farmer / Nursery Owner / Worker / Admin] --> B[Responsive Website]
 B --> C[FastAPI]
 C --> D[Firebase Auth]
 C --> E[Cloud Firestore and Vector Search]
 C --> F[Supabase Object Storage]
 C --> G[AI and ML Services]
 C --> H[MQTT Broker]
 H --> I[ESP32 and Sensors]
 C --> J[FCM and Twilio]
 C --> K[Weather and Map APIs]
```

## 2. Module-wise implementation roadmap

### Phase 1 — Foundation and cloud integration

#### Module 1 — Backend initialization
- FastAPI application, versioned routers, configuration, structured logs, exception handling, CORS, rate limits, health/readiness endpoints, OpenAPI and Pytest.
- Acceptance: application starts locally; health endpoints and validation tests pass; secrets are excluded from Git.

#### Module 2 — Firebase integration
- Admin SDK, Authentication, Firestore repositories, transactions, indexes, vector search, FCM, emulator configuration and security rules.
- Acceptance: emulator CRUD and transaction tests pass; production writes disabled by default during development.

#### Module 3 — Supabase object storage
- Upload/download/delete, MIME and size validation, private buckets, signed URLs, metadata, cleanup of orphaned objects.
- Collections: `files`, `upload_sessions`.
- Acceptance: unauthorized file access fails; upload and deletion lifecycle tested.

#### Module 4 — Authentication and RBAC
- User profile, registration/login via Firebase, token verification, password reset flow, account status, tenant membership, role permissions and audit logs.
- Roles: Super Admin, Nursery Owner, Nursery Worker, Farmer, Agriculture Expert.
- Collections: `users`, `roles`, `nursery_members`, `audit_logs`.
- Acceptance: cross-tenant access and self-promotion denied.

### Phase 2 — Core nursery management

#### Module 5 — Nursery management
- Nursery registration, GPS/address, infrastructure, sections, capacity, worker assignments, gallery and location-based discovery.
- Collections: `nurseries`, `nursery_sections`, `nursery_members`, `workers`.

#### Module 6 — Seed management
- Seed varieties, suppliers, purchase records, inventory, quality, expiry alerts and seasonal recommendations.
- Collections: `seeds`, `seed_suppliers`, `seed_purchases`, `seed_inventory`.

#### Module 7 — Seedling lifecycle
- Batch IDs, sowing, germination, growth, mortality, lifecycle transitions, available/reserved/sold quantities and transplanting status.
- Collections: `seedling_batches`, `germination_records`, `growth_records`, `mortality_records`, `inventory`.
- Enforce nonnegative quantities and transactional inventory updates.

#### Module 8 — Seedling Growth Timeline
- Chronological growth photographs, height, leaf count, stem measurements, watering, fertilizer, disease history, comparisons, predictions and reports.
- Collections: `growth_timelines`, `growth_records`, `growth_predictions`.
- Bucket: `seedling-images`.

#### Module 9 — Digital Plant QR Checking
- Unique plant/batch IDs, QR generation, verification, digital plant passport, seed origin, growth timeline, quality grade, health records, distribution traceability, revocation and scan logs.
- Collections: `plant_passports`, `qr_codes`, `qr_scan_logs`.
- Use opaque public identifiers; expose only approved public fields, never private farmer details. QR scanning itself is not AI.

### Phase 3 — Artificial intelligence

#### Module 10 — Plant identification and disease detection
- Identify plants, crops, vegetables and flowers; detect supported diseases and pests; assess visible nutrient deficiency symptoms and severity; provide source-grounded treatment guidance and scan history.
- Technologies: OpenRouter vision-capable model, OpenCV, optional trained CNN/YOLO.
- Collections: `plant_scans`, `disease_scans`, `pest_detections`, `treatment_recommendations`.
- Validate images; return uncertainty and unsupported classes rather than fabricated confidence.

#### Module 11 — AI seedling quality assessment
- Image analysis, visible leaf damage, measured growth, A/B/C grading, health score, weak seedling identification, internal quality reports and improvement suggestions.
- Collections: `quality_assessments`, `plant_health_records`.
- Document grading criteria; do not claim official certification or infer exact dimensions from uncalibrated images.

#### Module 12 — Growth and germination prediction
- Germination probability, future growth, mortality risk, transplanting readiness, anomaly detection and environmental impact analysis.
- Technologies: Scikit-learn, regression, Random Forest, Pandas, NumPy.
- Collections: `growth_predictions`, `germination_predictions`, `mortality_predictions`.
- Train and evaluate with suitable historical data; label rule-based estimates and insufficient-data cases.

### Phase 4 — Precision agriculture

#### Module 13 — Land and soil management
- Land registration, GPS boundaries, area calculations, soil classification, visible soil characteristics, lab reports, measured NPK/pH and soil suitability.
- Collections: `lands`, `soil_records`, `soil_reports`.
- Never infer exact NPK or pH from photographs.

#### Module 14 — AI crop recommendation
- Soil, season, weather, location, water availability, estimated profitability and nursery seedling matching.
- Collections: `crop_recommendations`, `crop_profiles`.

#### Module 15 — Fertilizer management
- Product/label identification, catalogue, recommendations, validated dosage calculations, schedules, stock, expenses and application history.
- Collections: `fertilizers`, `fertilizer_inventory`, `fertilizer_recommendations`, `fertilizer_usage`.

#### Module 16 — Smart irrigation
- Schedules, water requirement estimates, moisture readings, weather adjustments, drip/sprinkler layouts, remote pump commands, automation and water usage history.
- Collections: `irrigation_schedules`, `irrigation_records`, `water_usage`, `automation_rules`.
- Require manual override, command acknowledgement and safety limits.

#### Module 17 — Weather intelligence
- Current conditions, rainfall, temperature, humidity, wind, heat stress alerts and irrigation recommendations using Open-Meteo.
- Collections: `weather_records`, `weather_alerts`.
- Cache responses and show source timestamps.

### Phase 5 — Digital nursery planning

#### Module 18 — Digital Nursery Twin
- 2D/3D layout configurations, seedling beds, spacing, capacity, greenhouse/shade-net planning, terrain, irrigation pipelines, cost estimates, version history and exports.
- Technologies: Three.js, React Three Fiber, Leaflet, OpenStreetMap, OpenTopography.
- Collections: `nursery_layouts`, `layout_versions`, `terrain_records`.
- Bucket: `digital-twin-models`. Validate geometry, units and dimensions; distinguish estimated terrain from measured survey data.

### Phase 6 — IoT crop protection and automation

#### Module 19 — IoT device management
- Registration, per-device credentials, farm assignment, online/offline status, heartbeat, battery readings, telemetry, remote commands, acknowledgements and simulator.
- Collections: `iot_devices`, `device_status`, `sensor_readings`, `device_commands`.
- Use TLS, scoped MQTT topics, timestamps and replay protection. Label simulated telemetry.

#### Module 20 — AI animal intrusion detection
- Camera monitoring, YOLO detection, birds and custom-trained monkey/wild boar classes, risk assessment, safe buzzer/LED warnings, adaptive warning patterns, photo evidence, event history, heatmaps, historical risk prediction and duplicate alert prevention.
- Collections: `animal_detections`, `intrusion_events`, `intrusion_predictions`.
- Buckets: `animal-detections`, `crop-protection-videos`.
- Never claim unsupported animal classes or successful physical actions without acknowledgement.

#### Module 21 — Smart nursery automation
- Soil moisture, temperature, humidity, water level, light, greenhouse monitoring, pump control, threshold rules, manual override and action history.
- Collections: `sensor_readings`, `automation_rules`, `automation_events`.
- Use fail-safe defaults and maximum pump runtime; physical electrical installation requires appropriate safety testing.

#### Module 22 — Notifications
- FCM browser push, optional Twilio WhatsApp, intrusion/disease/weather alerts, irrigation reminders, health alerts, order updates and device disconnect warnings.
- Collections: `notifications`, `notification_preferences`, `notification_logs`.
- Consent, deduplication, retries and delivery status; sandbox testing before paid messaging.

### Phase 7 — Marketplace and predictive analytics

#### Module 23 — Nursery-to-farmer marketplace
- Nursery discovery, product listings, search, stock, price comparison, farmer requirements, cart, bulk/advance booking, orders, optional Razorpay, delivery status, reviews and purchase history.
- Collections: `marketplace_products`, `carts`, `orders`, `payments`, `reviews`, `farmer_requirements`.
- Use transactions for reservations, idempotency keys and verified payment webhooks; never store card details.

#### Module 24 — AI demand forecasting and production planning
- Seasonal demand, sales prediction, production quantities, stock shortage, wastage, price recommendations and revenue forecasts.
- Collections: `demand_predictions`, `production_plans`, `sales_predictions`.
- Use chronological evaluation splits and report insufficient data honestly.

### Phase 8 — Multilingual AI Agriculture Assistant

#### Module 25 — Multilingual Agentic RAG assistant
- English, Telugu and Hindi; text, voice and image queries; agricultural knowledge base; document upload, OCR, chunking, embeddings, Firestore vector retrieval, planning, validation, generation, source citations and conversation history.
- Technologies: OpenRouter, multilingual SentenceTransformers model, Firestore Vector Search, PyMuPDF, Tesseract, browser speech APIs or optional speech services.
- Collections: `conversations`, `messages`, `documents`, `document_chunks`.
- Bucket: `agriculture-documents`.
- Enforce permission-aware retrieval; cite source documents; acknowledge missing evidence; validate embedding dimensions and indexes.

#### Module 26 — Government schemes finder
- Scheme records, search, central/state filters, published eligibility, subsidy suggestions, required documents, official application links and multilingual explanations.
- Collections: `government_schemes`, `scheme_recommendations`.
- Maintain source URLs and verification dates; do not guarantee eligibility.

### Phase 9 — Analytics and administration

#### Module 27 — Financial management
- Seed, fertilizer, labour and infrastructure expenses; cost per seedling; completed sales, revenue, profit/loss and monthly analytics.
- Collections: `expenses`, `revenues`, `financial_records`.
- Store money as integer paise; prevent duplicate revenue recognition.

#### Module 28 — Reports and dashboard
- Farmer, nursery and admin dashboards; growth, health, IoT, inventory and financial reports; PDF and CSV export.
- Collections: `reports`, `dashboard_metrics`.
- Bucket: `generated-reports`. Derive metrics from actual authorized records.

#### Module 29 — Administration and security
- Account management, nursery verification, role management, product moderation, model versions, device administration, audit logs, privacy, backups and monitoring.
- Collections: `audit_logs`, `settings`, `model_versions`.
- Restrict administrative actions and record actor, target and timestamp.

### Phase 10 — Final integration

#### Module 30 — Complete system integration
- Pytest, Postman, Firebase emulator tests, storage tests, AI evaluation, IoT acknowledgement tests, marketplace concurrency tests, frontend API integration, Playwright, Docker, deployment and documentation.
- Acceptance: report actual test results, known limitations and deployment status. No paid services or public deployment without approval.

## 3. Supabase storage buckets

| Bucket | Purpose |
|---|---|
| profile-images | User photographs |
| nursery-images | Nursery photographs |
| seed-images | Seed photographs |
| seedling-images | Growth timeline images |
| disease-scans | Plant disease images |
| quality-assessments | Seedling inspection images |
| soil-reports | Soil laboratory reports |
| fertilizer-images | Fertilizer images |
| animal-detections | Intrusion evidence |
| crop-protection-videos | Recorded intrusion clips |
| marketplace-images | Product photographs |
| digital-twin-models | 3D models |
| plant-passports | QR images and passport PDFs |
| agriculture-documents | RAG knowledge files |
| generated-reports | PDF and CSV reports |

## 4. API conventions

Use `/api/v1` with resource routes such as `/nurseries`, `/seeds`, `/seedling-batches`, `/growth-timeline`, `/plant-passports`, `/plant-scans`, `/quality-assessments`, `/predictions`, `/lands`, `/soil`, `/crop-recommendations`, `/fertilizers`, `/irrigation`, `/weather`, `/digital-twin`, `/iot/devices`, `/iot/telemetry`, `/iot/commands`, `/animal-detections`, `/automation`, `/notifications`, `/marketplace/products`, `/orders`, `/forecasting`, `/assistant`, `/schemes`, `/finance`, `/reports`, `/admin`, `/files`.

- GET for reads, POST for creation/actions, PATCH for updates, DELETE or archive for removal.
- Use cursor pagination, typed schemas, consistent error responses, UTC timestamps, server-generated ownership fields and idempotency for transactional actions.
- Public QR verification endpoint must return only approved public passport fields.

## 5. Recommended backend folder structure

```text
nursery-ai/
  backend/
    app/
      main.py
      core/                 # config, security, Firebase, Supabase, permissions
      modules/              # one package per business module
      ai/                   # vision, prediction, recommendation, embeddings, rag
      services/             # storage, MQTT, weather, notifications, OpenRouter
      utils/
    tests/
    scripts/
    docs/
    requirements.txt
    Dockerfile
    .env.example
    README.md
  frontend/
  iot/
  firebase.json
  firestore.rules
  firestore.indexes.json
  docker-compose.yml
  README.md
```

Each business module should contain `router.py`, `schemas.py`, `service.py`, `repository.py` where applicable.

## 6. Environment configuration template

```dotenv
APP_ENV=development
FIREBASE_PROJECT_ID=
GOOGLE_APPLICATION_CREDENTIALS=
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
OPENROUTER_API_KEY=
OPENROUTER_MODEL=
OPENROUTER_VISION_MODEL=
EMBEDDING_MODEL=
YOLO_MODEL_PATH=
MQTT_HOST=localhost
MQTT_PORT=1883
MQTT_USERNAME=
MQTT_PASSWORD=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_WHATSAPP_FROM=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
IOT_SIMULATION_ENABLED=true
ALLOW_PRODUCTION_WRITES=false
```

Example values only. Keep secrets server-side. Emulator settings are local-only; production MQTT requires TLS and appropriate credentials.

## 7. Technology stack

| Category | Technology |
|---|---|
| Backend | Python, FastAPI, Uvicorn, Pydantic |
| Database and identity | Firebase Cloud Firestore, Firebase Authentication, Admin SDK |
| Object storage | Supabase Storage, signed URLs |
| Real-time | Firestore listeners, WebSocket |
| AI | OpenRouter, OpenCV, YOLO, TensorFlow or PyTorch |
| ML | Scikit-learn, Pandas, NumPy |
| RAG | SentenceTransformers, Firestore Vector Search, PyMuPDF, Tesseract |
| QR | Python QRCode, ZXing on frontend |
| GIS/3D | Leaflet, OpenStreetMap, Three.js, React Three Fiber, OpenTopography |
| Weather | Open-Meteo |
| IoT | ESP32-S3, ESP32-CAM, MQTT, Mosquitto |
| Notifications | FCM, optional Twilio |
| Scheduling | APScheduler for local development or managed cloud scheduler |
| Reports | ReportLab, CSV |
| Testing | Pytest, Firebase Emulator Suite, Postman, Playwright |
| Deployment | Docker, Google Cloud Run, Vercel frontend |
| Version control | Git, GitHub |

## 8. Development checklist

- [ ] 1. Backend initialization
- [ ] 2. Firebase integration
- [ ] 3. Supabase storage
- [ ] 4. Authentication and RBAC
- [ ] 5. Nursery management
- [ ] 6. Seed management
- [ ] 7. Seedling lifecycle
- [ ] 8. Seedling Growth Timeline
- [ ] 9. Digital Plant QR Checking
- [ ] 10. Plant identification and disease detection
- [ ] 11. Seedling quality assessment
- [ ] 12. Growth and germination prediction
- [ ] 13. Land and soil
- [ ] 14. Crop recommendation
- [ ] 15. Fertilizer management
- [ ] 16. Smart irrigation
- [ ] 17. Weather intelligence
- [ ] 18. Digital Nursery Twin
- [ ] 19. IoT device management
- [ ] 20. AI animal detection
- [ ] 21. Smart automation
- [ ] 22. Notifications
- [ ] 23. Marketplace
- [ ] 24. Demand forecasting
- [ ] 25. Multilingual AI Agriculture Assistant
- [ ] 26. Government schemes
- [ ] 27. Finance
- [ ] 28. Reports and dashboard
- [ ] 29. Administration and security
- [ ] 30. Complete integration

## 9. Implementation instructions for Codex

Start with Modules 1–4. Inspect the existing repository before editing; preserve working frontend and backend code. Implement one module at a time, including schemas, repositories, authorization, APIs, tests and documentation. Run tests after each module and report changed files, endpoints, test results and blockers. Do not mark a module complete merely because a route exists. Do not fabricate AI results, live telemetry, device acknowledgements or production data. Use emulators and explicit simulation modes before connecting real services. Obtain approval before production writes, paid API usage or public deployment.

**Definition of done:** functional authorized APIs, validated data, passing relevant tests, documented configuration, clear error handling and verified integration. Advanced AI features depend on suitable datasets; physical automation depends on connected hardware and safety validation.
