import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.core.database import Base

class PriorityScore(Base):
    __tablename__ = "priority_scores"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    case_id = Column(String, ForeignKey("cases.id"), nullable=False)
    case_age_score = Column(Float, nullable=False)
    urgency_score = Column(Float, nullable=False)
    case_type_score = Column(Float, nullable=False)
    custom_factor_score = Column(Float, nullable=False)
    total_score = Column(Float, nullable=False)
    weights_version = Column(String, default="v1.0-default")
    explanation = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    case = relationship("Case", back_populates="priority_scores")
