from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class PriorityWeightsConfig(BaseModel):
    age_weight: float = 0.30
    urgency_weight: float = 0.30
    severity_weight: float = 0.25
    custom_weight: float = 0.15

class PriorityResponse(BaseModel):
    id: str
    case_id: str
    case_age_score: float
    urgency_score: float
    case_type_score: float
    custom_factor_score: float
    total_score: float
    weights_version: str
    explanation: str
    created_at: datetime

    class Config:
        from_attributes = True
