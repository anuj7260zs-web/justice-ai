from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime

class RecommendationActionRequest(BaseModel):
    decision: str  # Approve, Reject, Modify
    reason: Optional[str] = None
    modified_data: Optional[Dict[str, Any]] = None

class AIRecommendationResponse(BaseModel):
    id: str
    case_id: str
    recommendation_type: str
    recommendation_data: Dict[str, Any]
    confidence: float
    status: str
    created_at: datetime
    reviewed_by: Optional[str] = None
    reviewed_at: Optional[datetime] = None

    class Config:
        from_attributes = True
