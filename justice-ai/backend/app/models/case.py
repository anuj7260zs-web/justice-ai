import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Text, Integer
from sqlalchemy.orm import relationship
from app.core.database import Base

class Case(Base):
    __tablename__ = "cases"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    case_number = Column(String, unique=True, index=True, nullable=False)
    title = Column(String, nullable=False)
    case_type = Column(String, nullable=False)  # Criminal, Civil, Writ, Commercial, Family
    filing_date = Column(DateTime, nullable=False, default=datetime.utcnow)
    status = Column(String, default="Pending")  # Pending, Hearing Scheduled, Under Review, Disposed
    urgency_level = Column(String, default="Normal")  # Low, Normal, High, Critical
    statutory_deadline = Column(DateTime, nullable=True)
    estimated_duration = Column(Integer, default=30)  # minutes
    assigned_judge_id = Column(String, ForeignKey("users.id"), nullable=True)
    priority_score = Column(Float, default=0.0)
    priority_status = Column(String, default="Pending Review")  # Pending Review, Approved, Overridden
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    parties = relationship("Party", back_populates="case", cascade="all, delete-orphan")
    documents = relationship("Document", back_populates="case", cascade="all, delete-orphan")
    summaries = relationship("Summary", back_populates="case", cascade="all, delete-orphan")
    priority_scores = relationship("PriorityScore", back_populates="case", cascade="all, delete-orphan")
    hearings = relationship("Hearing", back_populates="case", cascade="all, delete-orphan")
    recommendations = relationship("AIRecommendation", back_populates="case", cascade="all, delete-orphan")

class Party(Base):
    __tablename__ = "parties"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    case_id = Column(String, ForeignKey("cases.id"), nullable=False)
    name = Column(String, nullable=False)
    party_type = Column(String, nullable=False)  # Petitioner, Respondent, Appellant, Defendant

    case = relationship("Case", back_populates="parties")
