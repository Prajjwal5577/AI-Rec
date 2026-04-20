from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel


class ApplicationResponse(BaseModel):
    id: int
    candidate_id: int
    job_id: int
    resume_file: str
    match_score: Optional[float]
    matched_skills: Optional[str]
    missing_skills: Optional[str]
    status: str
    applied_at: datetime

    class Config:
        from_attributes = True


class ApplicationWithDetails(ApplicationResponse):
    candidate_name: Optional[str] = None
    candidate_email: Optional[str] = None
    job_title: Optional[str] = None


class ApplicationListResponse(BaseModel):
    applications: List[ApplicationResponse]
    total: int
