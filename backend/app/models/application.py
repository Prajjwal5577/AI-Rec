from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey, Enum as SAEnum
from sqlalchemy.orm import relationship
from app.db.database import Base
import enum


class ApplicationStatus(str, enum.Enum):
    PENDING = "pending"
    SCREENING = "screening"
    REVIEWED = "reviewed"
    SHORTLISTED = "shortlisted"
    REJECTED = "rejected"
    ACCEPTED = "accepted"


class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    candidate_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    job_id = Column(Integer, ForeignKey("jobs.id"), nullable=False)
    resume_file = Column(String(500), nullable=False)
    match_score = Column(Float, nullable=True)
    matched_skills = Column(Text, nullable=True)  # JSON string
    missing_skills = Column(Text, nullable=True)   # JSON string
    status = Column(
        SAEnum(ApplicationStatus),
        default=ApplicationStatus.PENDING,
        nullable=False,
    )
    applied_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    candidate = relationship("User", backref="applications")
    job = relationship("Job", back_populates="applications")
