import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.db.database import get_db
from app.models.job import Job
from app.models.user import User
from app.models.application import Application
from app.schemas.job_schema import JobCreate, JobUpdate, JobResponse, JobListResponse
from app.schemas.application_schema import ApplicationWithDetails
from app.core.dependencies import get_current_user, require_role
from app.services.adzuna_service import fetch_adzuna_jobs, save_external_jobs

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/jobs", tags=["Jobs"])


# ───────────────────────── List all jobs (internal + external) ─────────────────
@router.get("", response_model=JobListResponse)
def list_jobs(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    search: Optional[str] = Query(None),
    location: Optional[str] = Query(None),
    source: Optional[str] = Query(None, description="Filter by source: internal, external"),
    db: Session = Depends(get_db),
):
    query = db.query(Job).filter(Job.is_active == True)

    if source:
        query = query.filter(Job.source == source)

    if search:
        query = query.filter(
            or_(
                Job.title.ilike(f"%{search}%"),
                Job.description.ilike(f"%{search}%"),
                Job.required_skills.ilike(f"%{search}%"),
            )
        )
    if location:
        query = query.filter(Job.location.ilike(f"%{location}%"))

    total = query.count()
    jobs = query.order_by(Job.created_at.desc()).offset((page - 1) * per_page).limit(per_page).all()

    return JobListResponse(
        jobs=[JobResponse.model_validate(j) for j in jobs],
        total=total,
        page=page,
        per_page=per_page,
    )


# ───────────────────────── Create job (recruiter / admin) ─────────────────────
@router.post("", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(
    job_data: JobCreate,
    current_user: User = Depends(require_role(["recruiter", "admin"])),
    db: Session = Depends(get_db),
):
    job = Job(**job_data.model_dump(), created_by=current_user.id)
    db.add(job)
    db.commit()
    db.refresh(job)
    return JobResponse.model_validate(job)


# ───────────────────────── Fetch external jobs from Adzuna ────────────────────
@router.get("/fetch-external")
def fetch_external_jobs(
    query: str = Query("software developer", description="Job search keyword"),
    location: str = Query("india", description="Job location"),
    db: Session = Depends(get_db),
):
    """Fetch jobs from Adzuna API and store them in the database."""
    jobs = fetch_adzuna_jobs(query=query, location=location)
    result = save_external_jobs(jobs, db)
    return {
        "message": "External jobs fetched successfully",
        "fetched": len(jobs),
        **result,
    }


# ───────────────────────── List external-only jobs ────────────────────────────
@router.get("/external", response_model=list[JobResponse])
def get_external_jobs(db: Session = Depends(get_db)):
    """Return only jobs sourced from external APIs."""
    jobs = (
        db.query(Job)
        .filter(Job.source == "external")
        .order_by(Job.created_at.desc())
        .all()
    )
    return [JobResponse.model_validate(j) for j in jobs]


# ───────────────────────── Get single job ─────────────────────────────────────
@router.get("/{job_id}", response_model=JobResponse)
def get_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return JobResponse.model_validate(job)


@router.put("/{job_id}", response_model=JobResponse)
def update_job(
    job_id: int,
    job_data: JobUpdate,
    current_user: User = Depends(require_role(["recruiter", "admin"])),
    db: Session = Depends(get_db),
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job.created_by != current_user.id and current_user.role.value != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to update this job")

    update_data = job_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(job, field, value)

    db.commit()
    db.refresh(job)
    return JobResponse.model_validate(job)


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job(
    job_id: int,
    current_user: User = Depends(require_role(["recruiter", "admin"])),
    db: Session = Depends(get_db),
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job.created_by != current_user.id and current_user.role.value != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to delete this job")
    db.delete(job)
    db.commit()


@router.get("/{job_id}/applicants", response_model=list[ApplicationWithDetails])
def get_job_applicants(
    job_id: int,
    current_user: User = Depends(require_role(["recruiter", "admin"])),
    db: Session = Depends(get_db),
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job.created_by != current_user.id and current_user.role.value != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    applications = (
        db.query(Application)
        .filter(Application.job_id == job_id)
        .order_by(Application.match_score.desc().nullslast())
        .all()
    )

    result = []
    for app in applications:
        candidate = db.query(User).filter(User.id == app.candidate_id).first()
        result.append(
            ApplicationWithDetails(
                **{c.name: getattr(app, c.name) for c in app.__table__.columns},
                candidate_name=candidate.full_name if candidate else None,
                candidate_email=candidate.email if candidate else None,
                job_title=job.title,
            )
        )
    return result
