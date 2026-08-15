from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class SummaryCitationSchema(BaseModel):
    id: Optional[str] = None
    claim_text: str
    document_id: Optional[str] = None
    page_number: int
    paragraph_reference: int = 1
    source_text: str
    confidence: float

    class Config:
        from_attributes = True

class SummaryResponse(BaseModel):
    id: str
    case_id: str
    document_id: Optional[str] = None
    summary_text: str
    confidence: float
    created_at: datetime
    model_version: str
    citations: List[SummaryCitationSchema] = []

    class Config:
        from_attributes = True
