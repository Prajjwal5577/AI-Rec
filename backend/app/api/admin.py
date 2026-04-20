from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.user import User
from app.models.job import Job
from app.models.application import Application
from app.schemas.user_schema import UserResponse
from app.schemas.job_schema import JobResponse
from app.schemas.application_schema import ApplicationWithDetails
from app.core.dependencies import require_role

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/users", response_model=list[UserResponse])
def list_users(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db),
):
    users = (
        db.query(User)
        .order_by(User.created_at.desc())
        .offset((page - 1) * per_page)
        .limit(per_page)
        .all()
    )
    return [UserResponse.model_validate(u) for u in users]


@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db),
):
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()


@router.get("/jobs", response_model=list[JobResponse])
def list_all_jobs(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db),
):
    jobs = (
        db.query(Job)
        .order_by(Job.created_at.desc())
        .offset((page - 1) * per_page)
        .limit(per_page)
        .all()
    )
    return [JobResponse.model_validate(j) for j in jobs]


@router.get("/applications", response_model=list[ApplicationWithDetails])
def list_all_applications(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db),
):
    applications = (
        db.query(Application)
        .order_by(Application.applied_at.desc())
        .offset((page - 1) * per_page)
        .limit(per_page)
        .all()
    )

    result = []
    for app in applications:
        candidate = db.query(User).filter(User.id == app.candidate_id).first()
        job = db.query(Job).filter(Job.id == app.job_id).first()
        result.append(
            ApplicationWithDetails(
                **{c.name: getattr(app, c.name) for c in app.__table__.columns},
                candidate_name=candidate.full_name if candidate else None,
                candidate_email=candidate.email if candidate else None,
                job_title=job.title if job else None,
            )
        )
    return result


@router.get("/stats")
def get_stats(
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db),
):
    return {
        "total_users": db.query(User).count(),
        "total_jobs": db.query(Job).count(),
        "active_jobs": db.query(Job).filter(Job.is_active == True).count(),
        "total_applications": db.query(Application).count(),
    }
