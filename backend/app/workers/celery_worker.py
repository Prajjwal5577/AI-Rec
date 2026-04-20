import json
from celery import Celery
from app.core.config import settings

celery_app = Celery(
    "airec_worker",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_acks_late=True,
    worker_prefetch_multiplier=1,
)


@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
def process_resume(self, application_id: int):
    """
    Background task: Parse resume, run AI analysis, update application record.
    """
    from app.db.database import SessionLocal
    from app.models.application import Application, ApplicationStatus
    from app.models.job import Job
    from app.services.ai_matcher import analyze_resume

    db = SessionLocal()
    try:
        application = db.query(Application).filter(Application.id == application_id).first()
        if not application:
            return {"error": "Application not found"}

        job = db.query(Job).filter(Job.id == application.job_id).first()
        if not job:
            return {"error": "Job not found"}

        # Run AI analysis
        result = analyze_resume(
            resume_path=application.resume_file,
            job_description=job.description,
            required_skills=job.required_skills,
        )

        # Update application with results
        application.match_score = result["match_score"]
        application.matched_skills = json.dumps(result["matched_skills"])
        application.missing_skills = json.dumps(result["missing_skills"])
        application.status = ApplicationStatus.REVIEWED

        db.commit()

        return {
            "application_id": application_id,
            "match_score": result["match_score"],
            "status": "completed",
        }

    except Exception as exc:
        db.rollback()
        self.retry(exc=exc)
    finally:
        db.close()
