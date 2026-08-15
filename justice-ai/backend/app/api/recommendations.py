from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.schemas.recommendation import AIRecommendationResponse, RecommendationActionRequest
from app.services.recommendation_service import RecommendationService
from app.repositories.recommendation_repo import RecommendationRepository
from app.core.dependencies import get_current_user, RoleChecker
from app.models.user import User

router = APIRouter(prefix="", tags=["Human Approval Workflow"])

@router.get("/cases/{case_id}/recommendations", response_model=List[AIRecommendationResponse])
def get_recommendations(
    case_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    repo = RecommendationRepository(db)
    recs = repo.get_by_case_id(case_id)
    return [AIRecommendationResponse.model_validate(r) for r in recs]

@router.post("/recommendations/{rec_id}/action", response_model=AIRecommendationResponse)
def recommendation_action(
    rec_id: str,
    request: RecommendationActionRequest,
    req: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Judge", "Court Clerk", "Court Administrator", "System Administrator"]))
):
    service = RecommendationService(db)
    result = service.process_recommendation_action(rec_id, request, user_id=current_user.id)
    return AIRecommendationResponse.model_validate(result)
