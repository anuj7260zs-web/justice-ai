from pydantic import BaseModel
from typing import Optional, List
from datetime import date, time, datetime

class HearingCreateRequest(BaseModel):
    case_id: str
    judge_id: Optional[str] = None
    courtroom_id: Optional[str] = None
    scheduled_date: date
    start_time: time
    end_time: time
    status: str = "Scheduled"

class HearingResponse(BaseModel):
    id: str
    case_id: str
    judge_id: Optional[str] = None
    courtroom_id: Optional[str] = None
    scheduled_date: date
    start_time: time
    end_time: time
    status: str
    approved_by: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class ScheduleRecommendationOption(BaseModel):
    scheduled_date: date
    start_time: time
    end_time: time
    judge_id: Optional[str] = None
    courtroom_id: Optional[str] = None
    courtroom_name: Optional[str] = None
    judge_name: Optional[str] = None
    reason: List[str] = []

class ScheduleRecommendationResponse(BaseModel):
    recommended_slot: ScheduleRecommendationOption
    alternatives: List[ScheduleRecommendationOption] = []
