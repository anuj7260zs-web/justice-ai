from pydantic import BaseModel
from typing import Dict, List, Any

class FairnessAuditResponse(BaseModel):
    avg_priority_by_case_type: Dict[str, float]
    priority_distribution: Dict[str, int]
    avg_processing_time_sec: float
    recommendation_acceptance_rate: float
    human_override_rate: float
    total_recommendations: int
