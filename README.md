<!--
  CystStage AI · README
  Repository: https://github.com/Waheed-6907/CystStage-AI
-->

<div align="center">

  <img src="https://capsule-render.vercel.app/api?type=rect&height=190&color=0:071B2C,45:0F766E,100:14B8A6&text=CystStage%20AI&fontSize=58&fontColor=FFFFFF&fontAlignY=42&desc=The%20AI%20that%20knows%20what%20it%20doesn%E2%80%99t%20know.&descSize=17&descAlignY=68&animation=fadeIn" width="100%" alt="CystStage AI banner"/>

  <br/>

  <p>
    <strong>Evidence-aware hydatid cyst staging & clinical decision-support prototype</strong>
    <br/>
    Built by <strong>Team Decepticons</strong> · DATANYX'26 · MED-02
  </p>

  <p>
    <a href="https://cyststage-ai.onrender.com/"><img src="https://img.shields.io/badge/🚀_Live_Demo-CystStage_AI-0F766E?style=for-the-badge" alt="Live Demo"/></a>
    <a href="https://github.com/Waheed-6907/CystStage-AI"><img src="https://img.shields.io/badge/GitHub-Repository-111827?style=for-the-badge&logo=github" alt="GitHub"/></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Event-DATANYX'26-0F766E?style=flat-square"/>
    <img src="https://img.shields.io/badge/Track-MED--02-0F766E?style=flat-square"/>
    <img src="https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white"/>
    <img src="https://img.shields.io/badge/ML-XGBoost%20%7C%20Scikit--learn-2563EB?style=flat-square"/>
    <img src="https://img.shields.io/badge/Database-Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white"/>
  </p>

  <p><em>From evidence extraction to an explainable assessment — with uncertainty made visible.</em></p>

</div>

---

## ✨ The idea

Hydatid cysts (cystic echinococcosis) can appear in different morphological stages. CystStage AI is designed to help organise the evidence used in **WHO-IWGE ultrasound staging** and present an auditable, AI-assisted assessment workflow.

Instead of relying on a single prediction, the prototype combines:

- **Clinical rule reasoning** based on structured findings.
- **Machine-learning probabilities** from a structured-clue model.
- **Image-model output**, when a trained image model is available.
- **An uncertainty layer** that calls attention to missing information, low confidence, and disagreement.

The goal is not to replace clinical judgement. The goal is to make the evidence, limitations, and next review points easier to inspect.

> **Clinical safety notice**
>
> CystStage AI is an experimental prototype for demonstration and research. It is **not a medical device, does not provide a diagnosis, and must not be used to make treatment decisions**. Outputs require independent review by qualified healthcare professionals. Model confidence is not clinical certainty, and the available data/model assets have not established clinical validity.

---

## 🧭 Explore the project

<div align="center">

| | |
|:---:|:---:|
| **🌐 Live application** | [cyststage-ai.onrender.com](https://cyststage-ai.onrender.com/) |
| **📦 Source code** | [Waheed-6907/CystStage-AI](https://github.com/Waheed-6907/CystStage-AI) |
| **📚 API documentation** | `/docs` on a running FastAPI instance |
| **🩺 Clinician entry** | `/doctor` |
| **🧑‍🤝‍🧑 Patient entry** | `/patient` |

</div>

The deployed experience and individual features depend on the Render environment, model assets, Supabase configuration, and database policies.

---

## 🧩 Product capabilities

<table>
  <tr>
    <td width="50%">
      <h3>📝 Evidence-led assessment</h3>
      <p>Accepts report text or a structured findings checklist, extracts clues, and keeps the reasoning linked to the available evidence.</p>
    </td>
    <td width="50%">
      <h3>⚖️ Two-judge reasoning</h3>
      <p>Compares the WHO-IWGE rule pathway with structured ML output and surfaces disagreement instead of silently hiding it.</p>
    </td>
  </tr>
  <tr>
    <td>
      <h3>🛑 Uncertainty / self-doubt layer</h3>
      <p>Highlights missing key clues, low model confidence, sparse inputs, image-quality concerns, and conflicting predictions.</p>
    </td>
    <td>
      <h3>🖼️ Scan workflow</h3>
      <p>Includes an image inference route and a scan-quality gate. Image inference is available only when the required trained model assets are present.</p>
    </td>
  </tr>
  <tr>
    <td>
      <h3>🧊 Interactive 3D stages</h3>
      <p>Explore stage morphology through Three.js-powered views and supporting educational information.</p>
    </td>
    <td>
      <h3>🧬 Digital Twin & What-if</h3>
      <p>Explore longitudinal case information and inspect how changed findings affect the rule pathway.</p>
    </td>
  </tr>
  <tr>
    <td>
      <h3>🕸️ Knowledge graph</h3>
      <p>Visualises connections between clues, stages, phases, and related clinical concepts.</p>
    </td>
    <td>
      <h3>📄 Reports & QR sharing</h3>
      <p>Generates PDF assessment reports and provides token-based share links with an expiry window.</p>
    </td>
  </tr>
  <tr>
    <td>
      <h3>👩‍⚕️ Clinician portal</h3>
      <p>Dedicated clinician entry point for assessments, review, and patient workflows.</p>
    </td>
    <td>
      <h3>🙋 Patient portal</h3>
      <p>Separate patient-facing entry point for permitted records and report access, subject to configured Supabase policies.</p>
    </td>
  </tr>
</table>

---

## 🔬 How CystStage AI works

The user-facing workflow is designed as five stages:

```mermaid
flowchart LR
    A["1 · INPUT<br/>Report / checklist / scan"] --> B["2 · EXTRACT<br/>Findings + evidence"]
    B --> C["3 · TWO JUDGES<br/>Rules + ML"]
    C --> D["4 · SELF-DOUBT<br/>Confidence + missing clues"]
    D --> E["5 · CLINICIAN REVIEW<br/>Confirm / override"]
    E --> F["Report · Record · Digital Twin"]
    style A fill:#0F766E,color:#fff,stroke:#0F766E
    style B fill:#115E59,color:#fff,stroke:#115E59
    style C fill:#1D4ED8,color:#fff,stroke:#1D4ED8
    style D fill:#B45309,color:#fff,stroke:#B45309
    style E fill:#334155,color:#fff,stroke:#334155
    style F fill:#0F766E,color:#fff,stroke:#0F766E
```

### The two-judge + self-doubt architecture

```mermaid
flowchart TB
    IN["Assessment input"] --> EXT["Report extractor / checklist normaliser"]
    EXT --> CASE["Structured case clues"]
    CASE --> RULE["WHO-IWGE rule judge<br/>rules.py"]
    CASE --> ML["Structured ML judge<br/>model.py"]
    IMG["Optional scan input"] --> GATE["Scan quality / input gate"]
    GATE --> IM["Image model<br/>image_model.py"]
    RULE --> ENG["Assessment orchestrator<br/>engine.py"]
    ML --> ENG
    IM -. "when available" .-> ENG
    ENG --> CHECK{"Agreement, confidence,<br/>key clues and quality"}
    CHECK -->|Evidence consistent| CONF["Consistent evidence"]
    CHECK -->|Missing / low confidence / disagreement| REVIEW["Caution or review required"]
    CONF --> HUMAN["Clinician reviews and decides"]
    REVIEW --> HUMAN
    HUMAN --> OUT["Assessment result, evidence,<br/>decision record and report"]
    style CHECK fill:#B45309,color:#fff,stroke:#B45309
    style HUMAN fill:#0F766E,color:#fff,stroke:#0F766E
```

The backend's uncertainty layer can flag, among other things: disagreement between the rule and ML stages, ML confidence below its configured threshold, missing key clues, very limited information, and image-model disagreement or quality issues. The final decision remains with the clinician.

---

## 🧠 WHO-IWGE stage reference

The prototype organises the following stage labels:

| Stage | Educational description | Activity group |
|:---:|---|---|
| **CL** | Cystic lesion; not confirmed as cystic echinococcosis | Undetermined |
| **CE1** | Unilocular cyst | Active |
| **CE2** | Multivesicular cyst with daughter cysts | Active |
| **CE3a** | Cyst with detached membranes | Transitional |
| **CE3b** | Daughter cysts within a partly solid matrix | Transitional |
| **CE4** | Degenerating, heterogeneous cyst | Inactive |
| **CE5** | Cyst with a calcified wall | Inactive |

These are concise educational descriptions, not a substitute for the relevant imaging criteria, specialist interpretation, or clinical guidelines.

---

## 🏗️ System architecture

CystStage AI uses a Python API to serve the browser application and coordinate the assessment modules. The browser frontend is served from the FastAPI application's static directory.

```mermaid
flowchart TB
    subgraph CLIENT["Browser experience"]
      UI["HTML · CSS · JavaScript"]
      PORTAL["Clinician / Patient portals"]
      THREE["Three.js 3D views"]
      SBJS["Supabase browser client"]
    end

    subgraph API["FastAPI application · server.py"]
      ROUTES["API routes<br/>assess · image · report · graph · share"]
      EXTRACT["extractor.py"]
      ENGINE["engine.py"]
      RULES["rules.py"]
      MODEL["model.py"]
      IMAGE["image_model.py"]
      REPORT["report.py"]
      KNOW["knowledge.py / hospitals.py"]
    end

    subgraph DATA["Persistence and assets"]
      DB[("Supabase<br/>Auth · Postgres · Storage / policies")]
      FILES["Local data & model assets"]
    end

    UI --> ROUTES
    PORTAL --> SBJS
    SBJS <--> DB
    ROUTES --> EXTRACT --> ENGINE
    ENGINE --> RULES
    ENGINE --> MODEL
    ROUTES --> IMAGE
    ROUTES --> REPORT
    ROUTES --> KNOW
    ENGINE --> FILES
    ROUTES <--> DB
    THREE --> UI
```

**Important:** Supabase-backed workflows require the matching project schema, SQL functions/views, Storage configuration, authentication settings, and Row Level Security policies. Merely setting environment variables does not provision those resources.

### Assessment sequence (backend)

```mermaid
sequenceDiagram
    actor Clinician
    participant UI as Browser UI
    participant API as FastAPI
    participant EX as Extractor
    participant EN as Assessment engine
    participant R as Rule judge
    participant M as ML model
    participant DB as Supabase

    Clinician->>UI: Submit report or checklist
    UI->>API: POST /api/assess
    API->>EX: Extract / normalise findings
    EX-->>API: Case clues + evidence
    API->>EN: assess(case)
    EN->>R: Apply staging rules
    R-->>EN: Rule stage + alternatives
    EN->>M: Predict structured probabilities
    M-->>EN: ML probabilities
    EN-->>API: Stage, checks, uncertainty, evidence
    API-->>UI: Assessment response
    Clinician->>UI: Review and confirm / override
    UI->>DB: Persist permitted record / decision
```

---

## 🧰 Technology stack

<div align="center">

| Layer | Technologies |
|---|---|
| API / backend | Python · FastAPI · Uvicorn |
| Browser frontend | HTML · CSS · JavaScript |
| Structured machine learning | XGBoost · Scikit-learn |
| Explainability / data | SHAP · Pandas · NumPy · Joblib |
| Image pipeline | PyTorch · Torchvision components (when installed / available) |
| 3D visualisation | Three.js |
| Database / authentication | Supabase |
| PDF reports | fpdf2 |
| QR generation | qrcode |
| Hosting | Render |

</div>

---

## 📁 Repository layout

The original application is maintained in **`hydatid-ai/`**. The repository root also contains project-level deployment and supporting files.

```text
CystStage-AI/
├── hydatid-ai/
│   ├── server.py             # FastAPI app, pages and API routes
│   ├── engine.py              # Assessment orchestration + uncertainty checks
│   ├── rules.py               # WHO-IWGE rule-based reasoning
│   ├── clues.py               # Shared stage / clue definitions
│   ├── extractor.py            # Report text → structured findings
│   ├── model.py                # Structured ML model
│   ├── image_model.py          # Image-model inference pipeline
│   ├── treatment.py            # Preliminary options for clinician review
│   ├── hospitals.py             # Referral directory / routing
│   ├── knowledge.py             # Stage reference + graph data
│   ├── report.py                # PDF generation
│   ├── test_cases.py             # Sample reports / test cases
│   ├── requirements.txt
│   ├── data/
│   │   └── cases.csv             # Structured training data
│   ├── static/
│   │   ├── index.html            # Main application entry
│   │   ├── portal.html           # Portal entry page
│   │   ├── style.css             # Main UI styles
│   │   ├── *.js                  # Browser-side modules
│   │   ├── vendor/               # Browser libraries
│   │   └── sim_scans/            # Simulated scan examples
│   └── supabase/
│       ├── schema.sql
│       ├── schema_v2.sql
│       ├── run_v2_all.sql
│       └── ...                   # Feature-specific SQL setup
├── render.yaml                   # Render blueprint (Python service)
└── README.md
```

---

## ⚙️ Run locally

### 1. Prerequisites

- Python **3.11** (the Render blueprint specifies 3.11.9).
- Git.
- A terminal / shell.

### 2. Clone and enter the application directory

```bash
git clone https://github.com/Waheed-6907/CystStage-AI.git
cd CystStage-AI/hydatid-ai
```

### 3. Create and activate a virtual environment

**Windows PowerShell**
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux**
```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Train / prepare the structured model

```bash
python model.py data/cases.csv
```

### 6. Run the test cases

```bash
python test_cases.py
```

### 7. Start the application

```bash
uvicorn server:app --reload
```

Open **http://127.0.0.1:8000** in your browser. FastAPI's interactive API documentation is at **http://127.0.0.1:8000/docs**.

> The image route reports that the model is unavailable until a compatible trained image model and its required dependencies/assets are present. Do not assume image inference is enabled just because the endpoint exists.

---

## ☁️ Deployment on Render

The root-level `render.yaml` defines the Python web service and points Render to `hydatid-ai/`.

| Render setting | Configured value |
|---|---|
| Runtime | Python |
| Root directory | `hydatid-ai` |
| Build command | `pip install -r requirements.txt && python model.py data/cases.csv` |
| Start command | `uvicorn server:app --host 0.0.0.0 --port $PORT` |
| Health check | `/api/config` |

The deployed application is available at:

**https://cyststage-ai.onrender.com/**

After deployment, confirm the service logs, environment variables, model availability endpoint, and Supabase configuration. Hosted free instances may sleep or restart; local file-based state should not be treated as durable hosted storage.

---

## 🔐 Supabase setup & security

The FastAPI backend reads these environment variables:

| Variable | Purpose |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` | Publishable / anon key used by the application |

### Setup outline

1. Create or select the Supabase project.
2. Review the SQL scripts in `hydatid-ai/supabase/`.
3. Apply the schema and the feature-specific scripts required by the pages you plan to enable.
4. Configure Auth providers and redirect URLs for your deployment.
5. Create/configure the Storage buckets used by the application.
6. Review and test Row Level Security (RLS) policies for every exposed table and Storage bucket.
7. Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` in the Render environment.
8. Test clinician and patient access separately with non-production test accounts.

The backend exposes `GET /api/config` so the browser can receive the public project URL and publishable/anon key. A publishable key is not a substitute for authorization: **RLS and correct access policies are essential.**

**Never commit a service-role key, secret key, patient credentials, or real patient data.** Do not place privileged Supabase credentials in browser-side JavaScript.

---

## 🔌 API surface

The FastAPI server defines the following application routes (see `hydatid-ai/server.py` for request models and implementation details).

| Method | Endpoint | Purpose |
|:---:|---|---|
| GET | `/` | Main application |
| GET | `/doctor` | Clinician portal page |
| GET | `/patient` | Patient portal page |
| GET | `/profile` | Profile page |
| GET | `/api/config` | Browser-side Supabase configuration |
| GET | `/api/meta` | Stage, clue, sample and model metadata |
| POST | `/api/assess` | Text / checklist / image-mode assessment orchestration |
| GET | `/api/image/status` | Image-model availability |
| POST | `/api/image` | Image prediction when model is available |
| GET | `/api/demo_scans` | Demo scan inventory |
| POST | `/api/report` | PDF report generation |
| POST | `/api/decision` | Clinician decision logging |
| GET | `/api/graph` | Knowledge graph data |
| POST | `/api/hospitals` | Referral directory data |
| POST | `/api/share` | Create a token-based share link |
| GET | `/api/share/{token}` | Retrieve an unexpired shared report |
| POST | `/api/qr` | Generate a QR code |

For a complete, live schema, run the API and open **`/docs`**.

---

## 🧪 Testing & verification

Before presenting a build:

- [ ] Install dependencies in a clean Python 3.11 environment.
- [ ] Run the structured model preparation command.
- [ ] Run the test-case script.
- [ ] Start the FastAPI app and inspect `/docs`.
- [ ] Check `/api/meta` and `/api/image/status`.
- [ ] Test report text and checklist flows with non-identifying sample data.
- [ ] Test Supabase login and RLS using separate clinician / patient accounts.
- [ ] Verify report generation and QR share expiry behaviour.
- [ ] Confirm that missing evidence and model disagreement are clearly surfaced.
- [ ] Never use real patient data in a public demo without documented approval and safeguards.

---

## ⚠️ Limitations & responsible use

- This is a hackathon / research prototype, not a clinically validated system.
- Performance on synthetic, simulated, or limited datasets does not establish real-world clinical performance.
- Model confidence is not a probability that a patient has a disease and is not clinical certainty.
- Image-model functionality depends on compatible model weights and runtime dependencies.
- Management suggestions and referral information are preliminary and require verification by qualified professionals against current guidance and local services.
- Patient information must be handled only in an approved, secured environment with appropriate consent, access control, and retention practices.

---

## 👥 Team Decepticons

Built for **DATANYX'26 · MED-02** at Muffakham Jah College of Engineering and Technology.

| Team member | Contribution |
|---|---|
| **Gulam Waheed Mujtaba** | Team Lead · Backend, database connectivity & deployment |
| **Shaik Mohammed Ateeq** | Backend development & core builder |
| **Shaik Zaheer Ahmed** | Machine-learning training & UI/UX design |
| **Mohammed Abdul Farznan** | Ideation & product scope |

---

## 🙌 Acknowledgements

Thank you to the mentors, faculty, organisers, and everyone who supported Team Decepticons during DATANYX'26.

<div align="center">

  **Built with curiosity, collaboration, and a healthy respect for uncertainty.**

  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0F766E,100:071B2C&height=100&section=footer" width="100%" alt="Footer"/>

</div>

## 📄 License & usage rights

This project currently uses an **All Rights Reserved** notice. Viewing the repository does not grant permission to copy, modify, redistribute, commercialise, or create derivative works from the project. Third-party components remain under their own licenses.

See [`LICENSE.md`](./LICENSE.md) for the full notice and permission terms. If you want to reuse any part of CystStage AI, obtain written permission from the applicable rights holder(s) first.
