from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services.analytics_service import AnalyticsService
from app.core.dependencies import get_current_user
from app.models.user import User

from app.schemas.admin import FairnessAuditResponse

router = APIRouter(prefix="/dashboard", tags=["Dashboard & Analytics"])

@router.get("/statistics")
def get_dashboard_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = AnalyticsService(db)
    return service.get_dashboard_kpis()

@router.get("/fairness-audit", response_model=FairnessAuditResponse)
def get_fairness_audit(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = AnalyticsService(db)
    return service.get_fairness_audit()
