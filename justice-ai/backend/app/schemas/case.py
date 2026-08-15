from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class PartySchema(BaseModel):
    id: Optional[str] = None
    name: str
    party_type: str

    class Config:
        from_attributes = True

class CaseCreateRequest(BaseModel):
    case_number: str
    title: str
    case_type: str
    filing_date: Optional[datetime] = None
    urgency_level: str = "Normal"
    statutory_deadline: Optional[datetime] = None
    estimated_duration: int = 30
    assigned_judge_id: Optional[str] = None
    parties: List[PartySchema] = []

class CaseUpdateRequest(BaseModel):
    title: Optional[str] = None
    case_type: Optional[str] = None
    status: Optional[str] = None
    urgency_level: Optional[str] = None
    statutory_deadline: Optional[datetime] = None
    estimated_duration: Optional[int] = None
    assigned_judge_id: Optional[str] = None
    priority_status: Optional[str] = None

class CaseResponse(BaseModel):
    id: str
    case_number: str
    title: str
    case_type: str
    filing_date: datetime
    status: str
    urgency_level: str
    statutory_deadline: Optional[datetime] = None
    estimated_duration: int
    assigned_judge_id: Optional[str] = None
    priority_score: float
    priority_status: str
    created_at: datetime
    updated_at: datetime
    parties: List[PartySchema] = []

    class Config:
        from_attributes = True
