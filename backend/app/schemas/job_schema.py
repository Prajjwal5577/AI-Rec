from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class JobCreate(BaseModel):
    title: str
    description: str
    required_skills: str
    experience_required: Optional[str] = None
    salary_range: Optional[str] = None
    location: Optional[str] = None


class JobUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    required_skills: Optional[str] = None
    experience_required: Optional[str] = None
    salary_range: Optional[str] = None
    location: Optional[str] = None
    is_active: Optional[bool] = None


class JobResponse(BaseModel):
    id: int
    title: str
    description: str
    required_skills: str
    experience_required: Optional[str]
    salary_range: Optional[str]
    location: Optional[str]
    is_active: bool
    created_by: Optional[int]
    created_at: datetime
    source: str = "internal"
    external_id: Optional[str] = None

    class Config:
        from_attributes = True


class JobListResponse(BaseModel):
    jobs: list[JobResponse]
    total: int
    page: int
    per_page: int
