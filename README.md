# 🤖 AI Recruitment Platform

A full-stack AI-powered recruitment platform that enables companies to manage job postings and automatically screen candidates using intelligent resume analysis.

---

## 🚀 Features

* 🔐 Role-based authentication (Candidate / Recruiter / Admin)
* 💼 Job posting & application system
* 📄 Resume upload with PDF parsing
* 🤖 AI-powered candidate-job matching
* 📊 Match score with matched & missing skills
* ⚙️ Background processing using Celery & Redis
* 🌐 External job integration (Adzuna API)
* 🐳 Dockerized multi-service architecture

---

## 🧠 AI Resume Screening

The platform uses a hybrid scoring system:

* **Semantic Similarity (60%)**

  * Sentence Transformers (`all-MiniLM-L6-v2`)
  * Cosine similarity between resume & job description

* **Skill Matching (40%)**

  * Extracts skills from resume
  * Compares with required job skills

### 📌 Output:

* Match Score (0–100%)
* Matched Skills
* Missing Skills

---

## 🏗️ Architecture

```
AIrec/
├── backend/
│   ├── app/
│   │   ├── api/          # Auth, jobs, applications, admin
│   │   ├── core/         # Config, security
│   │   ├── db/           # Database & migrations
│   │   ├── models/       # SQLAlchemy models
│   │   ├── schemas/      # Pydantic schemas
│   │   ├── services/     # AI matcher + Adzuna integration
│   │   └── workers/      # Celery background tasks
├── frontend/             # React + Vite + Tailwind CSS
├── docker-compose.yml
└── .env.example
```

---

## 🛠 Tech Stack

| Layer      | Technology                |
| ---------- | ------------------------- |
| Backend    | FastAPI, SQLAlchemy       |
| Frontend   | React, Vite, Tailwind CSS |
| Database   | PostgreSQL                |
| AI         | Sentence Transformers     |
| Background | Celery + Redis            |
| DevOps     | Docker, Docker Compose    |

---

## ⚙️ Setup Instructions

### 1️⃣ Clone Repository

```bash
git clone https://github.com/your-username/ai-recruitment-platform.git
cd ai-recruitment-platform
```

---

### 2️⃣ Setup Environment Variables

```bash
cp .env.example .env
```

Update values:

```env
DATABASE_URL=your_database_url
JWT_SECRET=your_secret
ADZUNA_APP_ID=your_adzuna_id
ADZUNA_APP_KEY=your_adzuna_key
```

---

### 3️⃣ Run Application

```bash
docker compose up --build
```

---

## 🌐 Access

| Service      | URL                        |
| ------------ | -------------------------- |
| Frontend     | http://localhost:5173      |
| Backend Docs | http://localhost:8000/docs |

---

## 🔌 API Overview

### Auth

* `POST /api/auth/register`
* `POST /api/auth/login`
* `GET /api/auth/me`

### Jobs

* `GET /api/jobs`
* `POST /api/jobs`
* `GET /api/jobs/{id}`
* `GET /api/jobs/{id}/applicants`

### Applications

* `POST /api/applications/apply`
* `GET /api/applications/my`
* `PATCH /api/applications/{id}/status`

---

## 👥 User Roles

| Role      | Capabilities                         |
| --------- | ------------------------------------ |
| Candidate | Apply to jobs, upload resume         |
| Recruiter | Post jobs, view AI-ranked applicants |
| Admin     | Manage users and platform data       |

---

## 🔮 Future Improvements

* 📅 Interview scheduling system
* 👤 Candidate profile pages
* 🔔 Notifications system
* 🎥 Video interview integration

---

## 📌 Notes

* Ensure Docker is running before starting
* Do not commit `.env` file (contains secrets)

---

## 🧑‍💻 Author

Prajjwal

---

## 📄 License

MIT
