# AgroDoc

> **Prevent. Diagnose. Consult.**  
> One crop-health workspace, from field risk to expert review.

AgroDoc is a crop-health support prototype for growers and agricultural support teams, with Nepal as an important project context. It connects preventive crop guidance, AI leaf-image classification, and farmer–plant-doctor consultation in one workflow.

## At a glance

| | What it does | Route |
| --- | --- | --- |
| 🛡️ **Prevent** | Ask Gemini for crop prevention guidance using a selected field location. | `/dashboard/prevent` |
| 🔎 **Diagnose** | Crop a leaf photo and get a first-pass model classification. | `/dashboard/diagnose` |
| 🩺 **Consult** | Share questions and leaf photos in a farmer–doctor thread. | `/dashboard/plantdoctor` |

**Why connect these steps?** A farmer should be able to move from noticing a possible risk to checking a leaf and involving a specialist without losing the crop context, image, or diagnosis along the way.

> AgroDoc is a decision-support prototype. It does not replace a certified plant-health diagnosis.

## The workflow

```mermaid
flowchart LR
    A[Choose crop and plot] --> B[Prevent: Gemini guidance]
    B --> C[Diagnose: crop and upload leaf]
    C --> D[TensorFlow / Keras prediction]
    D --> E[Saved case and diagnosis chat]
    E --> F[PlantDoctor consultation]
```

### 1. Prevent — field-aware guidance

- Pick a plot by clicking or dragging the Leaflet map pin. The initial position is Kathmandu.
- Enter one or more crops and useful growing details.
- The browser sends crop text, coordinates, and recent chat turns to the Next.js `POST /api/prevent` route.
- The route calls Gemini `generateContent` using server-only `GEMINI_API_KEY`; the key is never sent to browser code.
- The assistant is instructed not to claim live weather, elevation, or outbreak data from coordinates alone.
- Prevention conversation state currently stays in the browser and is not persisted to SQLite.

### 2. Diagnose — image to first-pass classification

1. Select a leaf image and square-crop the area of interest in the browser.
2. Send the crop as multipart form data to FastAPI `POST /v1/items/`.
3. Convert the image to RGB, resize to the model input dimensions (128 × 128 by default), scale pixels, and run TensorFlow/Keras inference.
4. Return a predicted class and confidence. Save the original image, class label, filename, owner, and item ID in SQLite.
5. Open the saved case to view the image and ask follow-up questions with the detected class attached to the prompt.

| Publicly described model coverage | Number |
| --- | ---: |
| Crop species | 14 |
| Disease classes | 26 |
| Healthy classes | 12 |
| Non-leaf/background class | 1 |

These are class counts, **not** accuracy or field-validation results. The current database schema does not persist the returned confidence score.

Diagnosis chat calls a local Ollama model (default `tinyllama`) if available. If Ollama cannot be reached, FastAPI returns a basic built-in fallback answer. Diagnosis chat does not use Gemini.

### 3. Consult — human review with the case context

- Farmer and doctor views share the same consultation thread at `/dashboard/plantdoctor` and `/dashboard/doctor`.
- Send text or attach a JPEG, PNG, or WebP image up to 5 MB.
- FastAPI validates the demo participants and attachment, then stores the message and image bytes in SQLite.
- The UI refreshes through REST requests; consultation chat is not a live socket connection.

## System architecture

```mermaid
flowchart TB
    Browser[Farmer / Doctor browser]
    Next[Next.js 16 · React · TypeScript]
    NextRoute[Next.js POST /api/prevent]
    Gemini[Gemini Developer API]
    API[FastAPI REST API]
    Keras[TensorFlow / Keras model]
    Ollama[Optional local Ollama]
    SQLite[(SQLite · engine/db.db)]

    Browser --> Next
    Next -->|crop · coordinates · chat| NextRoute
    NextRoute -->|server-side API key| Gemini
    Gemini --> NextRoute
    Next -->|image · diagnosis · consultation| API
    API --> Keras
    API --> Ollama
    API <--> SQLite
    Keras --> API
```

| Layer | Technology | Role |
| --- | --- | --- |
| Web | Next.js App Router, React 19, TypeScript, Tailwind CSS | Public pages, dashboard, crop UI, map, chat, and consultation views |
| Client data | TanStack Query | Fetch/refresh diagnosis history and consultation messages |
| Map | Leaflet, React Leaflet | Farmer-selected field coordinates |
| Prevention AI | Next.js route, Gemini API | Crop and location aware prevention conversation |
| Backend | FastAPI, Pydantic, SQLAlchemy | REST endpoints, validation, inference calls, and persistence |
| Classifier | TensorFlow / Keras | PlantVillage leaf-image classification |
| Diagnosis assistant | Ollama, default `tinyllama` | Optional local replies using the saved diagnosis context |
| Database | SQLite | Users, items, images, scan chat, consultations, and attachments |

The two AI integrations are independent: **Prevent → Gemini**; **Diagnose → TensorFlow/Keras + optional Ollama**.

### FastAPI route reference

Base URL: `http://localhost:8000` · Interactive docs: `http://localhost:8000/docs`

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/` | Health response |
| `GET` | `/v1/users/` | List seeded demo users |
| `POST` | `/v1/items/` | Upload and classify a leaf image |
| `GET` | `/v1/items/?user_id=...` | List a user's diagnosis items |
| `GET` | `/v1/items/{item_id}?user_id=...` | Read an item summary |
| `GET` | `/v1/items/{item_id}/download?user_id=...` | Open/download image or request disease label |
| `DELETE` | `/v1/items/{item_id}?user_id=...` | Delete item and saved chat |
| `POST` | `/v1/chat/` | Ask about a saved diagnosis |
| `GET` | `/v1/chat/{item_id}?user_id=...` | Read saved diagnosis chat |
| `GET` | `/v1/consultations/?farmer_id=...&doctor_id=...` | Read consultation thread |
| `POST` | `/v1/consultations/` | Send text and/or image |
| `GET` | `/v1/consultations/{message_id}/image` | Retrieve consultation image |

## Repository map

```text
.
├── README.MD
├── engine/
│   ├── app/
│   │   ├── api/v1/                 # users, items, chat, consultations
│   │   ├── core/                   # paths and SQLite connection
│   │   ├── ml/                     # preprocessing, inference, disease metadata
│   │   ├── scripts/                # database init/check helpers
│   │   ├── main.py                 # FastAPI app and startup seeding
│   │   └── schemas.py              # SQLAlchemy tables and Pydantic schemas
│   ├── app/ml/trained_model/       # local model files (not tracked)
│   ├── pyproject.toml
│   └── uv.lock
└── web-app/
    ├── src/app/(public)/           # home, impact, platform, team
    ├── src/app/dashboard/          # prevent, diagnose, PlantDoctor, doctor
    ├── src/app/api/prevent/        # server-side Gemini route
    ├── src/components/             # shared modules and public showcase
    ├── src/lib/api.ts              # FastAPI client and demo IDs
    ├── package.json
    └── pnpm-lock.yaml
```

## Run locally

### Requirements

| Requirement | Version / use |
| --- | --- |
| Node.js | 20.9+ |
| pnpm | Frontend dependencies and scripts |
| Python | 3.12+ |
| uv | Backend environment and dependencies |
| Gemini API key | Required for Preventive Shield AI |
| Ollama + `tinyllama` | Optional for generated diagnosis chat |

### 1 · Start FastAPI

From the repository root:

```bash
cd engine
uv sync
uv run uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

FastAPI creates the SQLite tables and seeds demo users on startup. The database is `engine/db.db`; no separate database server is needed.

### 2 · Provide classifier files

Diagnosis requires both artifacts under `engine/app/ml/trained_model/`:

```text
crop_disease_model.keras
class_names.json
```

`class_names.json` must list labels in the **exact output order used for training**. These artifacts are not tracked in Git; `class_names.json` is also absent from the inspected local model directory. Get the matching artifacts from the model-training source before testing image diagnosis. The API may start without them, but uploads cannot complete inference. `engine/app/ml/plant_disease.json` is disease-description metadata, not the model's output-index mapping.

### 3 · Configure and start Next.js

In a second terminal, from the repository root:

```bash
cd web-app
pnpm install
```

Create `web-app/.env.local`:

```dotenv
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
GEMINI_API_KEY=your_gemini_api_key
# Optional; defaults to gemini-3.8-flash
GEMINI_MODEL=gemini-3.8-flash
```

> Keep `GEMINI_API_KEY` server-only. Do not add the `NEXT_PUBLIC_` prefix, commit `.env.local`, or place the key in client-side code. Restart Next.js after changing environment variables.

Start the frontend:

```bash
pnpm dev
```

Open **http://localhost:3000**.

### Optional · Enable Ollama replies

FastAPI defaults to `http://localhost:11434/api/chat` and model `tinyllama`.

```bash
ollama pull tinyllama
```

Set `OLLAMA_MODEL` or `OLLAMA_URL` in the FastAPI process environment to change these defaults. Without Ollama, diagnosis chat uses the basic fallback. Prevention's Gemini route is unaffected.

### Frontend scripts

Run from `web-app/`:

| Command | Action |
| --- | --- |
| `pnpm dev` | Start development server |
| `pnpm lint` | Run ESLint |
| `pnpm build` | Create production build |
| `pnpm start` | Serve production build (run `pnpm build` first) |

## Prototype scope and limitations

| Area | Current state |
| --- | --- |
| Accounts | Demo IDs `farmer-1` and `doctor-1`; no enforced authentication or production access control |
| Backend access | CORS allows all origins; restrict before deployment |
| Prevention context | Crop text + selected coordinates; no live weather, elevation, or outbreak data |
| Diagnosis | Model score is not a guarantee; field performance in Nepal is not established |
| Persistence | SQLite stores images and messages; production needs deliberate privacy, backup, and scaling choices |
| Public pages | Some copy and mockups still describe older static prevention and implementation details; this README follows the current dashboard/API code |

## Team

The public team page credits four contributors across **backend/API**, **machine learning**, **frontend/product design**, and **data/research**. AgroDoc is a hackathon prototype exploring how connected AI support and human expertise can help growers act earlier.
