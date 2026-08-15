# JusticeAI — AI Judiciary Case Backlog Reduction System

**JusticeAI** is an enterprise-grade decision-support platform designed for court administration, judges, court clerks, and court administrators. It helps courts prioritize pending cases using an explainable, deterministic scoring engine, summarize complex legal documents with verifiable page & paragraph citations, and recommend optimized hearing schedules while enforcing human judicial oversight.

> [!IMPORTANT]
> **CRITICAL JUDICIAL PRINCIPLE**  
> This system is NOT an autonomous decision-maker. All AI outputs are explicitly labeled:  
> **"AI Recommendation — Human Review Required"**  
> Judges and authorized court staff retain 100% control over all final case outcomes, priority overrides, and hearing schedules.

---

## 🏛️ Key Features

1. **Deterministic & Explainable Priority Engine**
   - Calculates case priority based on:
     - **Case Age** (30%) — *pendente lite* duration
     - **Urgency / Statutory Deadline** (30%)
     - **Case Type Severity** (25%) — Criminal, Commercial, Writ, Civil, Family
     - **Custom Court Factors** (15%)
   - Full visual score breakdown and transparent rationale panel ("Why this score?").
   - Configurable weights via Administrator console (must sum to 100%).

2. **RAG Legal Document Summarization with Grounding Citations**
   - Automatically extracts text from uploaded PDF, DOCX, and TXT court documents.
   - OCR fallback engine for scanned legal documents.
   - Generates structured summaries (Key Facts, Applicable Sections, Arguments, Issues, Procedural History).
   - **Verifiable Citations**: Every claim features a clickable citation badge `[Source: Page X, Para Y]`.
   - Clicking a citation opens the exact verbatim source text from the document.

3. **Smart Hearing Constraint Scheduler**
   - Rule-based algorithmic scheduling respecting:
     - Judge availability & courtroom capacity
     - Working hours (10:00 AM - 5:00 PM) & statutory deadlines
     - Zero double-booking or overlapping hearings
   - Generates primary recommended slot + alternative options.

4. **Human Approval Workflow & Immutability**
   - Every AI recommendation requires explicit human action (**Approve**, **Reject**, **Modify**).
   - Prompts for mandatory judicial justification on overrides.
   - Immutable audit logging for security & accountability.

5. **AI Fairness & Bias Audit Console**
   - Monitors recommendation acceptance rate vs human override rate.
   - Audits priority score distributions across legal categories.
   - Protects against algorithmic bias by excluding personal sensitive attributes.

6. **Role-Based Access Control (RBAC)**
   - **Judge**: View assigned cases, review summaries, approve/reject priority & schedules.
   - **Court Clerk**: Register cases, upload legal documents, manage hearings.
   - **Court Administrator**: Configure scoring weights, view backlog analytics, audit AI fairness.
   - **System Administrator**: User management, system configuration, security monitoring.

---

## 🛠️ Architecture & Tech Stack

### Frontend
- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + Lucide React Icons
- **Routing & State**: React Router v6 + Auth Context
- **Charts**: Recharts (Backlog trends & case aging histograms)

### Backend
- **Framework**: Python 3.11 + FastAPI (Async REST API)
- **Architecture**: Router → Service → Repository → Database
- **ORM & Migrations**: SQLAlchemy 2.0 + Alembic
- **Security**: JWT Authentication (HS256) + Passlib Bcrypt Password Hashing

### Database
- **Production**: PostgreSQL 15
- **Local Dev Fallback**: SQLite (`justice_ai.db` auto-fallback)

### AI & RAG Layer
- **LLM Abstraction**: Pluggable provider architecture (Mock Provider for offline demo, OpenAI GPT-4, Anthropic Claude, Google Gemini).
- **RAG & Embeddings**: In-memory vector store with cosine similarity & page-level citation validation.

---

## 📁 Monorepo Structure

```text
justice-ai/
│
├── frontend/                  # React + TypeScript + Vite Frontend
│   ├── src/
│   │   ├── components/        # AIWarningBanner, PriorityBadge, ScoreBreakdown, CitationModal, etc.
│   │   ├── pages/             # Dashboard, CaseList, CaseDetail, CreateCase, Scheduling, Analytics, Admin
│   │   ├── services/          # API Client
│   │   ├── store/             # Auth Context
│   │   └── types/             # TypeScript Interfaces
│   ├── Dockerfile
│   └── package.json
│
├── backend/                   # FastAPI Backend
│   ├── app/
│   │   ├── api/               # REST API Routes
│   │   ├── core/              # Config, Security, Auth Dependencies, Middleware, Exceptions
│   │   ├── models/            # SQLAlchemy Database Models (13+ tables)
│   │   ├── schemas/           # Pydantic Schemas
│   │   ├── services/          # Priority Engine, RAG Summarizer, Scheduler, Analytics
│   │   ├── repositories/      # Data Access Layer
│   │   ├── ai/                # LLM Abstraction, Vector Store, Citation Validator
│   │   ├── documents/         # PDF/DOCX Extractor & OCR Fallback
│   │   ├── seed.py            # Synthetic Legal Dataset Seeder (60 cases)
│   │   └── main.py            # FastAPI Entrypoint
│   ├── tests/                 # Pytest test suite (Priority formula & citation tests)
│   ├── Dockerfile
│   └── requirements.txt
│
├── docker-compose.yml         # Full-stack Docker deployment
├── .env.example               # Environment variables template
└── README.md
```

---

## ⚡ Quick Start & Running Locally

### Option 1: Running directly with Python & Vite (Instant Local Dev)

#### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate   # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Run FastAPI server (Auto-seeds demo dataset on startup)
uvicorn app.main:app --reload --port 8000
```
- API Documentation: [http://localhost:8000/docs](http://localhost:8000/docs)

#### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
- Web Application: [http://localhost:5173](http://localhost:5173)

---

### Option 2: Docker Compose (Production Environment)

```bash
docker-compose up --build
```
- Web Application: `http://localhost`
- Backend API: `http://localhost:8000`

---

## 🔑 Demo Credentials

| Role | Email | Password | Primary Capabilities |
|------|-------|----------|----------------------|
| **Judge** | `judge@justice.gov` | `Judge@123` | Review AI summaries, approve priority scores & schedules |
| **Court Clerk** | `clerk@justice.gov` | `Clerk@123` | Register cases, upload legal documents |
| **Court Administrator** | `courtadmin@justice.gov` | `Admin@123` | Configure scoring weights, view fairness audit |
| **System Administrator** | `sysadmin@justice.gov` | `SysAdmin@123` | User management & security monitoring |

---

## 🧪 Running Automated Tests

```bash
cd backend
pytest tests/ -v
```
- Verifies deterministic priority formula calculation ($80 \times 0.30 + 90 \times 0.30 + 70 \times 0.25 + 60 \times 0.15 = 77.5$).
- Verifies citation grounding verification engine.

---

## 📄 License & Responsible AI Compliance
*This system operates under Responsible AI principles for public sector judiciary administration. All recommendations are non-binding and require human approval.*
