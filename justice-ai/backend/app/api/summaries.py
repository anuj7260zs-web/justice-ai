from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.summary import SummaryResponse
from app.services.summary_service import SummaryService
from app.repositories.summary_repo import SummaryRepository
from app.repositories.audit_repo import AuditRepository
from app.core.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/cases/{case_id}", tags=["Summaries"])

@router.post("/summarize", response_model=SummaryResponse)
def generate_summary(
    case_id: str,
    req: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = SummaryService(db)
    summary = service.generate_summary(case_id)

    AuditRepository(db).log(
        action="SUMMARY_GENERATED",
        user_id=current_user.id,
        entity_type="Summary",
        entity_id=summary.id,
        ip_address=req.client.host if req.client else None
    )

    return SummaryResponse.model_validate(summary)

@router.get("/summary", response_model=SummaryResponse)
def get_latest_summary(
    case_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    repo = SummaryRepository(db)
    summary = repo.get_latest_by_case_id(case_id)
    if not summary:
        service = SummaryService(db)
        summary = service.generate_summary(case_id)
    return SummaryResponse.model_validate(summary)
