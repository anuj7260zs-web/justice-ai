import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, Time, Date
from sqlalchemy.orm import relationship
from app.core.database import Base

class Hearing(Base):
    __tablename__ = "hearings"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    case_id = Column(String, ForeignKey("cases.id"), nullable=False)
    judge_id = Column(String, ForeignKey("users.id"), nullable=True)
    courtroom_id = Column(String, ForeignKey("courtrooms.id"), nullable=True)
    scheduled_date = Column(Date, nullable=False)
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)
    status = Column(String, default="Scheduled")  # Scheduled, Recommended, Completed, Adjourned, Cancelled
    approved_by = Column(String, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    case = relationship("Case", back_populates="hearings")
