# CystStage AI

**The AI that knows what it doesn't know.**

An evidence-based, AI-assisted hydatid cyst staging and clinical decision-support prototype by **Team Decepticons** for **DATANYX'26 · MED-02**.

<p align="center">
  <a href="https://cyststage-ai.onrender.com/"><strong>🚀 Live Demo — CystStage AI</strong></a>
</p>

## Overview

CystStage AI helps structure the assessment of cystic echinococcosis (hydatid disease) using the WHO-IWGE ultrasound classification. It combines clinical rule-based reasoning with machine-learning predictions, presents supporting findings, and highlights uncertainty for clinician review.

> **Important:** This is an experimental decision-support prototype, not a diagnostic device. It does not replace a qualified clinician, radiologist, or applicable clinical guidelines. All outputs require independent clinical review.

## Live Application

**Website:** https://cyststage-ai.onrender.com/

The application includes separate clinician and patient entry points, assessment tools, stage exploration, Digital Twin and What-if views, a knowledge graph, records, PDF reporting, and QR-based sharing. Feature availability depends on deployment configuration, trained model assets, and the Supabase schema and access policies.

## Key Features

- **Ultrasound report assessment:** paste a report and extract relevant findings and supporting evidence.
- **Findings checklist:** mark observations as present, absent, or unknown.
- **WHO-IWGE stages:** CL, CE1, CE2, CE3a, CE3b, CE4, and CE5.
- **Two-judge assessment:** compare a clinical rule engine with an ML model.
- **Uncertainty awareness:** flag missing findings, low model confidence, or disagreement for expert review.
- **Explainable outputs:** show relevant clues and reasons behind an assessment.
- **Image assessment workflow:** upload ultrasound images when the trained image model is available.
- **Interactive 3D stage exploration:** explore cyst morphology and stage-specific features.
- **Digital Twin and What-if tools:** explore longitudinal case information and how changed findings affect the rule pathway.
- **Knowledge Graph:** visualize relationships between clinical signs, stages, phases, and management concepts.
- **Clinician and patient portals:** separate workflows for healthcare professionals and patients.
- **Reports and QR sharing:** generate PDF reports and time-limited share links.

## WHO-IWGE Stage Overview

| Classification | General description | Activity group |
|---|---|---|
| CL | Cystic lesion; not yet confirmed as cystic echinococcosis | Undetermined |
| CE1 | Unilocular cyst | Active |
| CE2 | Multivesicular cyst with daughter cysts | Active |
| CE3a | Cyst with detached membranes | Transitional |
| CE3b | Daughter cysts in a partly solid matrix | Transitional |
| CE4 | Degenerating, heterogeneous cyst | Inactive |
| CE5 | Cyst with a calcified wall | Inactive |

These descriptions are educational summaries. Clinical classification requires appropriate imaging interpretation and clinical context.

## Technology Stack

- **Backend:** Python, FastAPI, Uvicorn
- **Frontend:** HTML, CSS, JavaScript
- **3D visualization:** Three.js
- **Database and authentication:** Supabase
- **Structured ML:** XGBoost, scikit-learn, SHAP, Pandas, NumPy, Joblib
- **Image-model pipeline:** PyTorch / Torchvision components (when installed and model assets are available)
- **PDF reports:** fpdf2

## Project Structure

The original CystStage AI application is in the **hydatid-ai/** directory.

| File / directory | Purpose |
|---|---|
| server.py | FastAPI application and API routes |
| static/ | Main website UI, styles, and browser-side JavaScript |
| model.py | Structured-clue ML model training and inference |
| image_model.py | Ultrasound image-model pipeline |
| engine.py | Assessment orchestration and uncertainty checks |
| rules.py | Rule-based WHO-IWGE stage reasoning |
| extractor.py | Extracts findings and evidence from report text |
| clues.py | Shared finding definitions and stage labels |
| knowledge.py | Stage information and knowledge-graph data |
| treatment.py | Preliminary stage/size-based management options for clinician review |
| report.py | PDF report generation |
| data/cases.csv | Structured dataset used by the documented training command |

## Run Locally

Python 3.11 is recommended.

```bash
cd hydatid-ai
python -m venv .venv

# macOS / Linux
source .venv/bin/activate

# Windows PowerShell
# .venv\\Scripts\\Activate.ps1

pip install -r requirements.txt
python model.py data/cases.csv
python test_cases.py
uvicorn server:app --reload
```

Open http://127.0.0.1:8000 in your browser.

The model training command uses the dataset at hydatid-ai/data/cases.csv. Review its provenance and limitations before interpreting model metrics as evidence of clinical performance.

## Deploy on Render

The repository includes a Render blueprint at **render.yaml**, configured for the Python application in **hydatid-ai/**.

| Setting | Value |
|---|---|
| Runtime | Python 3 |
| Root Directory | hydatid-ai |
| Build Command | pip install -r requirements.txt && python model.py data/cases.csv |
| Start Command | uvicorn server:app --host 0.0.0.0 --port $PORT |

Set the required environment variables in the Render dashboard before deployment.

## Supabase Configuration

The FastAPI backend reads these environment variables:

| Variable | Description |
|---|---|
| SUPABASE_URL | Supabase project URL |
| SUPABASE_ANON_KEY | Supabase publishable/anon key |

The frontend obtains these values from the backend's /api/config endpoint. Use the publishable/anon key with correctly configured Row Level Security (RLS). **Never expose a Supabase service-role or secret key in browser code or a public repository.**

Supabase configuration alone does not create the required database tables, views, RPC functions, Storage buckets, or RLS policies. Apply the matching SQL files in the project's Supabase directory, where provided, before expecting all portal, patient-record, scan-upload, and reporting features to work.

## API Overview

The FastAPI backend includes endpoints for:

- GET /api/config — browser-side Supabase configuration
- GET /api/meta — stages, clues, sample reports, and model metadata
- POST /api/assess — report or checklist assessment
- POST /api/image — image inference when the image model is available
- GET /api/image/status — image-model availability and metrics
- POST /api/report — PDF report generation
- POST /api/decision — clinician decision logging
- GET /api/graph — knowledge graph data
- POST /api/hospitals — stage-based referral directory data
- POST /api/share and GET /api/share/{token} — report sharing workflow

Interactive API documentation is available at /docs when the FastAPI service is running.

## Limitations and Responsible Use

- This project is a prototype and has not been established as clinically validated.
- Synthetic or placeholder training data must not be represented as real-world clinical validation.
- Model confidence is not equivalent to clinical certainty.
- Management options and referral information require verification against current clinical guidance and local services.
- Patient data must be protected through authentication, RLS policies, access controls, and secure Storage permissions.
- Do not upload identifiable patient information to an unapproved environment.

## Team

**Team Decepticons**  
**Event:** DATANYX'26  
**Problem Track:** MED-02

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Make and test your changes.
4. Open a pull request describing your changes.

## License

No license has been specified yet. Unless a license is added, the default copyright rules apply and reuse is not automatically granted.