<<<<<<< HEAD
# AI-Rec
Full-stack AI Recruitment Platform with resume screening, job matching, and real-time job aggregation using FastAPI, React, and Docker.
=======
# 🤖 AIRec — AI-Powered Recruitment Platform

A production-ready full-stack recruitment platform that helps companies manage job postings and automatically screen candidates using AI-powered resume analysis.

## Architecture

```
AIrec/
├── backend/                 # FastAPI + SQLAlchemy
│   ├── app/
│   │   ├── main.py          # FastAPI entrypoint
│   │   ├── core/            # Config, security, dependencies
│   │   ├── db/              # Database + Alembic migrations
│   │   ├── models/          # SQLAlchemy models (User, Job, Application)
│   │   ├── schemas/         # Pydantic request/response schemas
│   │   ├── api/             # Route handlers (auth, jobs, applications, admin)
│   │   ├── services/        # AI matcher + resume parser
│   │   └── workers/         # Celery background tasks
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/                # React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── api/             # Axios instance with JWT interceptor
│   │   ├── context/         # Auth context (login, register, logout)
│   │   ├── components/      # Navbar, ProtectedRoute
│   │   └── pages/           # Login, Register, Jobs, JobDetails,
│   │                        # MyApplications, RecruiterDashboard, AdminDashboard
│   ├── Dockerfile
│   └── package.json
├── nginx/                   # Reverse proxy config
├── docker-compose.yml       # All 6 services
└── .env                     # Environment variables
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI, SQLAlchemy, Pydantic |
| Database | PostgreSQL 16 |
| Auth | JWT (python-jose), Passlib bcrypt |
| AI/ML | sentence-transformers (all-MiniLM-L6-v2), PyPDF2 |
| Background | Celery + Redis |
| Frontend | React 18, Vite, Tailwind CSS 3 |
| DevOps | Docker, Docker Compose, Nginx |

## Quick Start

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running

### Launch

```bash
# Clone and enter the project
cd AIrec

# Start all services
docker-compose up --build
```

This starts 6 containers:
- **PostgreSQL** on port `5432`
- **Redis** on port `6379`
- **Backend API** on port `8000`
- **Celery Worker** (background)
- **Frontend** on port `5173`
- **Nginx** on port `80`

### Access

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| API Docs (Swagger) | http://localhost:8000/docs |
| API Docs (ReDoc) | http://localhost:8000/redoc |
| Full App (via Nginx) | http://localhost |

## API Endpoints

### Auth
```
POST /api/auth/register   — Register (candidate/recruiter)
POST /api/auth/login      — Login, returns JWT
GET  /api/auth/me         — Current user profile
```

### Jobs
```
GET    /api/jobs                 — List jobs (paginated, searchable)
POST   /api/jobs                 — Create job (recruiter/admin)
GET    /api/jobs/{id}            — Job details
PUT    /api/jobs/{id}            — Update job
DELETE /api/jobs/{id}            — Delete job
GET    /api/jobs/{id}/applicants — View applicants ranked by AI score
```

### Applications
```
POST  /api/applications/apply       — Apply with resume PDF upload
GET   /api/applications/my          — Candidate's applications
GET   /api/applications/job/{id}    — Recruiter: job's applicants
PATCH /api/applications/{id}/status — Update application status
```

### Admin
```
GET    /api/admin/stats        — Platform statistics
GET    /api/admin/users        — All users
DELETE /api/admin/users/{id}   — Delete user
GET    /api/admin/jobs         — All jobs
GET    /api/admin/applications — All applications
```

## AI Resume Screening

The platform uses a dual-scoring approach:

1. **Semantic Similarity (60%)** — Uses `all-MiniLM-L6-v2` sentence-transformer to encode resume text and job description, then computes cosine similarity
2. **Skill Match (40%)** — Extracts skills from resume via keyword matching against 100+ known tech skills, compares with required job skills

**Flow:** Resume Upload → PDF Text Extraction → Skill Extraction → AI Scoring → Database Update

**Output per application:**
- Composite match score (0-100%)
- List of matched skills
- List of missing skills

## User Roles

| Role | Capabilities |
|------|-------------|
| **Candidate** | Browse jobs, apply with resume, track application status |
| **Recruiter** | Post/edit/delete jobs, view AI-ranked applicants, update statuses |
| **Admin** | Full platform management, user deletion, global stats |

## Environment Variables

Key variables in `.env`:

```env
DATABASE_URL=postgresql://airec_user:airec_password@postgres:5432/airec_db
JWT_SECRET_KEY=your-secret-key
REDIS_URL=redis://redis:6379/0
ACCESS_TOKEN_EXPIRE_MINUTES=1440
```

> ⚠️ Change `JWT_SECRET_KEY` in production!

## Development

### Backend Only
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend Only
```bash
cd frontend
npm install
npm run dev
```

### Run Celery Worker
```bash
cd backend
celery -A app.workers.celery_worker worker --loglevel=info
```

## License

MIT
>>>>>>> 6d0de12 (Initial commit: AI Recruitment Platform)
