from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.core.database import get_db
from app.schemas.audit import AuditLogResponse
from app.repositories.audit_repo import AuditRepository
from app.core.dependencies import RoleChecker
from app.models.user import User

router = APIRouter(prefix="/audit-logs", tags=["Audit Logging"])

@router.get("", response_model=dict)
def list_audit_logs(
    page: int = Query(1, ge=1),
    limit: int = Query(100, ge=1, le=200),
    user_id: Optional[str] = Query(None),
    action: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Court Administrator", "System Administrator", "Judge"]))
):
    skip = (page - 1) * limit
    repo = AuditRepository(db)
    logs, total = repo.list_logs(skip=skip, limit=limit, user_id=user_id, action=action)
    return {
        "total": total,
        "page": page,
        "limit": limit,
        "logs": [AuditLogResponse.model_validate(l) for l in logs]
    }
