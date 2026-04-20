"""
Adzuna Job API integration service.

Fetches external job listings from the Adzuna API and persists them
into the local database, skipping duplicates based on external_id.
"""

import logging
import requests
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.job import Job

logger = logging.getLogger(__name__)


def fetch_adzuna_jobs(
    query: str = "software developer",
    location: str = "india",
    page: int = 1,
) -> list[dict]:
    """
    Fetch job listings from the Adzuna API.

    Returns a list of normalized job dicts on success, or an empty list
    if the API call fails or credentials are missing.
    """
    if not settings.ADZUNA_APP_ID or not settings.ADZUNA_APP_KEY:
        logger.warning("Adzuna API credentials not configured – skipping fetch")
        return []

    url = (
        f"https://api.adzuna.com/v1/api/jobs/"
        f"{settings.ADZUNA_COUNTRY}/search/{page}"
    )

    params = {
        "app_id": settings.ADZUNA_APP_ID,
        "app_key": settings.ADZUNA_APP_KEY,
        "what": query,
        "where": location,
    }

    try:
        response = requests.get(url, params=params, timeout=15)
        logger.info("Adzuna API responded with status %s", response.status_code)
        response.raise_for_status()
        data = response.json()
    except requests.RequestException as exc:
        logger.error("Adzuna API request failed: %s", exc)
        return []

    jobs: list[dict] = []
    for job in data.get("results", []):
        salary_min = job.get("salary_min", "")
        salary_max = job.get("salary_max", "")
        salary_range = (
            f"{salary_min} - {salary_max}"
            if salary_min or salary_max
            else None
        )

        jobs.append(
            {
                "external_id": str(job.get("id", "")),
                "title": job.get("title", "Untitled"),
                "description": job.get("description", ""),
                "location": job.get("location", {}).get("display_name"),
                "salary_range": salary_range,
            }
        )

    logger.info("Fetched %d jobs from Adzuna API", len(jobs))
    return jobs


def save_external_jobs(jobs: list[dict], db: Session) -> dict:
    """
    Persist a list of external job dicts into the database.

    Skips any job whose external_id already exists.
    Returns a summary dict with counts of saved / skipped jobs.
    """
    saved = 0
    skipped = 0

    for job in jobs:
        exists = (
            db.query(Job)
            .filter(Job.external_id == job["external_id"])
            .first()
        )

        if exists:
            skipped += 1
            continue

        new_job = Job(
            title=job["title"],
            description=job["description"],
            location=job.get("location"),
            salary_range=job.get("salary_range"),
            required_skills="",  # external jobs may not provide this
            source="external",
            external_id=job["external_id"],
            created_by=None,
        )
        db.add(new_job)
        saved += 1

    db.commit()

    logger.info("Saved %d new external jobs, skipped %d duplicates", saved, skipped)
    return {"saved": saved, "skipped": skipped}
