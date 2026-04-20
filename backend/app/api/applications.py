import os
import json
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.application import Application, ApplicationStatus
from app.models.job import Job
from app.models.user import User
from app.schemas.application_schema import ApplicationResponse, ApplicationWithDetails
from app.core.dependencies import get_current_user, require_role
from app.core.config import settings

router = APIRouter(prefix="/applications", tags=["Applications"])


@router.post("/apply", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
async def apply_for_job(
    job_id: int,
    resume: UploadFile = File(...),
    current_user: User = Depends(require_role(["candidate"])),
    db: Session = Depends(get_db),
):
    # Check job exists
    job = db.query(Job).filter(Job.id == job_id, Job.is_active == True).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found or inactive")

    # Check if already applied
    existing = (
        db.query(Application)
        .filter(
            Application.candidate_id == current_user.id,
            Application.job_id == job_id,
        )
        .first()
    )
    if existing:
        raise HTTPException(status_code=400, detail="You have already applied for this job")

    # Validate file type
    if not resume.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted")

    # Save resume file
    upload_dir = settings.UPLOAD_DIR
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, f"{current_user.id}_{job_id}_{resume.filename}")
    with open(file_path, "wb") as f:
        content = await resume.read()
        f.write(content)

    # Create application
    application = Application(
        candidate_id=current_user.id,
        job_id=job_id,
        resume_file=file_path,
        status=ApplicationStatus.SCREENING,
    )
    db.add(application)
    db.commit()
    db.refresh(application)

    # Trigger background AI task
    try:
        from app.workers.celery_worker import process_resume
        process_resume.delay(application.id)
    except Exception:
        # If Celery is not available, process synchronously
        try:
            from app.services.ai_matcher import analyze_resume
            result = analyze_resume(file_path, job.description, job.required_skills)
            application.match_score = result["match_score"]
            application.matched_skills = json.dumps(result["matched_skills"])
            application.missing_skills = json.dumps(result["missing_skills"])
            application.status = ApplicationStatus.REVIEWED
            db.commit()
            db.refresh(application)
        except Exception:
            pass

    return ApplicationResponse.model_validate(application)


@router.get("/my", response_model=list[ApplicationWithDetails])
def get_my_applications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    applications = (
        db.query(Application)
        .filter(Application.candidate_id == current_user.id)
        .order_by(Application.applied_at.desc())
        .all()
    )

    result = []
    for app in applications:
        job = db.query(Job).filter(Job.id == app.job_id).first()
        result.append(
            ApplicationWithDetails(
                **{c.name: getattr(app, c.name) for c in app.__table__.columns},
                job_title=job.title if job else None,
                candidate_name=current_user.full_name,
                candidate_email=current_user.email,
            )
        )
    return result


@router.get("/job/{job_id}", response_model=list[ApplicationWithDetails])
def get_job_applications(
    job_id: int,
    current_user: User = Depends(require_role(["recruiter", "admin"])),
    db: Session = Depends(get_db),
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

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


@router.patch("/{application_id}/status")
def update_application_status(
    application_id: int,
    new_status: str,
    current_user: User = Depends(require_role(["recruiter", "admin"])),
    db: Session = Depends(get_db),
):
    application = db.query(Application).filter(Application.id == application_id).first()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    valid_statuses = [s.value for s in ApplicationStatus]
    if new_status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")

    application.status = ApplicationStatus(new_status)
    db.commit()
    return {"message": "Status updated", "status": new_status}
