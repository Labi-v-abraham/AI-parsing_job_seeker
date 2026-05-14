# ResumeAI - AI Resume Parsing & ATS Analyzer

ResumeAI is a production-ready web application for parsing resumes, analyzing ATS scores, and matching resumes with job descriptions using AI.

## Features
- AI Resume Parsing (Name, Email, Phone, Skills)
- ATS Score Analysis
- Job Description Matching
- AI-powered suggestions
- Modern Dashboard
- Secure Authentication

## Tech Stack
- **Frontend:** Next.js, React, Tailwind CSS, TypeScript, Lucide Icons
- **Backend:** FastAPI, PostgreSQL, SQLAlchemy, Celery, Redis
- **Storage:** MinIO (S3-compatible)
- **AI/ML:** spaCy, Sentence-Transformers, pdfplumber

## Setup

### Prerequisites
- Docker & Docker Compose

### Quick Start
1. Clone the repository.
2. Copy `.env.example` to `.env`.
3. Run the application:
   ```bash
   docker-compose up --build
   ```

### Manual Setup (Development)

#### Backend
1. Navigate to `backend/`.
2. Install dependencies: `pip install -r requirements.txt`.
3. Set environment variables in `.env`.
4. Run migrations: `alembic upgrade head`.
5. Start API: `uvicorn app.main:app --reload`.
6. Start Worker: `celery -A app.worker.celery_app worker --loglevel=info`.

#### Frontend
1. Navigate to `frontend/`.
2. Install dependencies: `npm install`.
3. Start development server: `npm run dev`.

## API Documentation
Once the backend is running, visit `http://localhost:8000/docs` for Swagger UI.
