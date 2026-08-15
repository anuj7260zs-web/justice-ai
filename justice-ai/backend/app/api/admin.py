from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.schemas.auth import UserResponse
from app.schemas.priority import PriorityWeightsConfig
from app.repositories.user_repo import UserRepository
from app.repositories.audit_repo import AuditRepository
from app.core.dependencies import RoleChecker
from app.models.user import User

from app.core.exceptions import ValidationException

router = APIRouter(prefix="/admin", tags=["System Administration"])

@router.get("/users", response_model=List[UserResponse])
def list_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["System Administrator", "Court Administrator"]))
):
    users = db.query(User).all()
    return [UserResponse.model_validate(u) for u in users]

@router.post("/weights", response_model=dict)
def update_priority_weights(
    weights: PriorityWeightsConfig,
    req: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Court Administrator", "System Administrator"]))
):
    total = weights.age_weight + weights.urgency_weight + weights.severity_weight + weights.custom_weight
    if abs(total - 1.0) > 0.001:
        raise ValidationException(detail=f"Weights must sum to 1.0, got {total:.2f}")

    AuditRepository(db).log(
        action="WEIGHTS_CHANGED",
        user_id=current_user.id,
        entity_type="Settings",
        new_value=weights.model_dump(),
        ip_address=req.client.host if req.client else None
    )

    return {"message": "Priority scoring weights updated successfully", "weights": weights.model_dump()}
