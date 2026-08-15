from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.schemas.hearing import ScheduleRecommendationResponse, HearingResponse, HearingCreateRequest
from app.services.scheduling_service import SchedulingService
from app.repositories.hearing_repo import HearingRepository
from app.repositories.recommendation_repo import RecommendationRepository
from app.repositories.audit_repo import AuditRepository
from app.models.hearing import Hearing
from app.models.recommendation import AIRecommendation
from app.core.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="", tags=["Hearings & Scheduling"])

@router.post("/cases/{case_id}/schedule/recommend", response_model=ScheduleRecommendationResponse)
def recommend_schedule(
    case_id: str,
    req: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = SchedulingService(db)
    recommendations = service.recommend_hearing_slots(case_id)

    # Save as AI Recommendation
    rec_repo = RecommendationRepository(db)
    rec_repo.create(AIRecommendation(
        case_id=case_id,
        recommendation_type="Schedule",
        recommendation_data={
            "scheduled_date": recommendations.recommended_slot.scheduled_date.isoformat(),
            "start_time": recommendations.recommended_slot.start_time.strftime("%H:%M:%S"),
            "end_time": recommendations.recommended_slot.end_time.strftime("%H:%M:%S"),
            "judge_id": recommendations.recommended_slot.judge_id,
            "judge_name": recommendations.recommended_slot.judge_name,
            "courtroom_id": recommendations.recommended_slot.courtroom_id,
            "courtroom_name": recommendations.recommended_slot.courtroom_name,
            "reasons": recommendations.recommended_slot.reason
        },
        confidence=0.94,
        status="Pending"
    ))

    AuditRepository(db).log(
        action="SCHEDULE_RECOMMENDED",
        user_id=current_user.id,
        entity_type="AIRecommendation",
        entity_id=case_id,
        ip_address=req.client.host if req.client else None
    )

    return recommendations

@router.get("/cases/{case_id}/hearings", response_model=List[HearingResponse])
def get_case_hearings(
    case_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    repo = HearingRepository(db)
    hearings = repo.get_by_case_id(case_id)
    return [HearingResponse.model_validate(h) for h in hearings]

@router.post("/hearings", response_model=HearingResponse)
def create_hearing(
    request: HearingCreateRequest,
    req: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    repo = HearingRepository(db)
    hearing = Hearing(
        case_id=request.case_id,
        judge_id=request.judge_id,
        courtroom_id=request.courtroom_id,
        scheduled_date=request.scheduled_date,
        start_time=request.start_time,
        end_time=request.end_time,
        status=request.status,
        approved_by=current_user.id
    )
    saved = repo.create(hearing)

    AuditRepository(db).log(
        action="HEARING_CREATED",
        user_id=current_user.id,
        entity_type="Hearing",
        entity_id=saved.id,
        ip_address=req.client.host if req.client else None
    )

    return HearingResponse.model_validate(saved)
