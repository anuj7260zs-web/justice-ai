from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.priority import PriorityResponse, PriorityWeightsConfig
from app.services.priority_service import PriorityService
from app.repositories.case_repo import CaseRepository
from app.repositories.priority_repo import PriorityRepository
from app.repositories.recommendation_repo import RecommendationRepository
from app.repositories.audit_repo import AuditRepository
from app.models.recommendation import AIRecommendation
from app.core.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/cases/{case_id}", tags=["Priority Engine"])

@router.post("/priority", response_model=PriorityResponse)
def calculate_priority(
    case_id: str,
    req: Request,
    weights: PriorityWeightsConfig = PriorityWeightsConfig(),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    case_repo = CaseRepository(db)
    case = case_repo.get_by_id(case_id)
    service = PriorityService(db)
    score = service.calculate_priority(case, weights=weights)

    # Save an AI Recommendation entry
    rec_repo = RecommendationRepository(db)
    rec_repo.create(AIRecommendation(
        case_id=case_id,
        recommendation_type="Priority",
        recommendation_data={
            "priority_score": score.total_score,
            "explanation": score.explanation,
            "case_age_score": score.case_age_score,
            "urgency_score": score.urgency_score,
            "case_type_score": score.case_type_score,
            "custom_factor_score": score.custom_factor_score
        },
        confidence=0.98,
        status="Pending"
    ))

    AuditRepository(db).log(
        action="PRIORITY_GENERATED",
        user_id=current_user.id,
        entity_type="PriorityScore",
        entity_id=score.id,
        new_value={"total_score": score.total_score},
        ip_address=req.client.host if req.client else None
    )

    return PriorityResponse.model_validate(score)

@router.get("/priority", response_model=PriorityResponse)
def get_priority(
    case_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    repo = PriorityRepository(db)
    score = repo.get_latest_by_case_id(case_id)
    if not score:
        case_repo = CaseRepository(db)
        case = case_repo.get_by_id(case_id)
        service = PriorityService(db)
        score = service.calculate_priority(case)
    return PriorityResponse.model_validate(score)
