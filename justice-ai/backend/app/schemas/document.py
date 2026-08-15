from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class DocumentPageResponse(BaseModel):
    id: str
    page_number: int
    extracted_text: Optional[str] = None
    ocr_confidence: float

    class Config:
        from_attributes = True

class DocumentResponse(BaseModel):
    id: str
    case_id: str
    filename: str
    document_type: str
    file_path: str
    processing_status: str
    ocr_required: bool
    created_at: datetime
    pages: List[DocumentPageResponse] = []

    class Config:
        from_attributes = True
