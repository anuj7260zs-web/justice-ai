import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base

class AIRecommendation(Base):
    __tablename__ = "ai_recommendations"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    case_id = Column(String, ForeignKey("cases.id"), nullable=False)
    recommendation_type = Column(String, nullable=False)  # Priority, Schedule, Summary
    recommendation_data = Column(JSON, nullable=False)
    confidence = Column(Float, default=0.90)
    status = Column(String, default="Pending")  # Pending, Approved, Rejected, Modified
    created_at = Column(DateTime, default=datetime.utcnow)
    reviewed_by = Column(String, ForeignKey("users.id"), nullable=True)
    reviewed_at = Column(DateTime, nullable=True)

    case = relationship("Case", back_populates="recommendations")
