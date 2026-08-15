import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from app.core.database import Base

class Court(Base):
    __tablename__ = "courts"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    location = Column(String, nullable=False)
    court_type = Column(String, nullable=False)  # High Court, District Court, Sessions Court, Commercial Court
    created_at = Column(DateTime, default=datetime.utcnow)

    users = relationship("User", back_populates="court")
    courtrooms = relationship("Courtroom", back_populates="court")

class Courtroom(Base):
    __tablename__ = "courtrooms"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    court_id = Column(String, ForeignKey("courts.id"), nullable=False)
    name = Column(String, nullable=False)
    capacity = Column(Integer, default=50)
    availability = Column(Boolean, default=True)

    court = relationship("Court", back_populates="courtrooms")
