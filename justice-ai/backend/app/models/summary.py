import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, Integer, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.core.database import Base

class Summary(Base):
    __tablename__ = "summaries"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    case_id = Column(String, ForeignKey("cases.id"), nullable=False)
    document_id = Column(String, ForeignKey("documents.id"), nullable=True)
    summary_text = Column(Text, nullable=False)
    confidence = Column(Float, default=0.90)
    created_at = Column(DateTime, default=datetime.utcnow)
    model_version = Column(String, default="v1.0-rag")

    case = relationship("Case", back_populates="summaries")
    citations = relationship("SummaryCitation", back_populates="summary", cascade="all, delete-orphan")

class SummaryCitation(Base):
    __tablename__ = "summary_citations"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    summary_id = Column(String, ForeignKey("summaries.id"), nullable=False)
    claim_text = Column(Text, nullable=False)
    document_id = Column(String, ForeignKey("documents.id"), nullable=True)
    page_number = Column(Integer, nullable=False)
    paragraph_reference = Column(Integer, default=1)
    source_text = Column(Text, nullable=False)
    confidence = Column(Float, default=0.95)

    summary = relationship("Summary", back_populates="citations")
