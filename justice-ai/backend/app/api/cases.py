from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.schemas.case import CaseCreateRequest, CaseUpdateRequest, CaseResponse
from app.services.case_service import CaseService
from app.repositories.audit_repo import AuditRepository
from app.core.dependencies import get_current_user, RoleChecker
from app.models.user import User

router = APIRouter(prefix="/cases", tags=["Cases"])

@router.post("", response_model=CaseResponse)
def create_case(
    request: CaseCreateRequest,
    req: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Court Clerk", "Court Administrator", "System Administrator", "Judge"]))
):
    service = CaseService(db)
    case = service.create_case(request)

    AuditRepository(db).log(
        action="CASE_CREATED",
        user_id=current_user.id,
        entity_type="Case",
        entity_id=case.id,
        new_value={"case_number": case.case_number, "title": case.title},
        ip_address=req.client.host if req.client else None
    )
    return CaseResponse.model_validate(case)

@router.get("", response_model=dict)
def list_cases(
    search: Optional[str] = Query(None),
    case_type: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    priority_status: Optional[str] = Query(None),
    assigned_judge_id: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    sort_by: str = Query("priority_score"),
    sort_dir: str = Query("desc"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = CaseService(db)
    skip = (page - 1) * limit
    cases, total = service.list_cases(
        search=search,
        case_type=case_type,
        status=status,
        priority_status=priority_status,
        assigned_judge_id=assigned_judge_id,
        skip=skip,
        limit=limit,
        sort_by=sort_by,
        sort_dir=sort_dir
    )
    return {
        "total": total,
        "page": page,
        "limit": limit,
        "cases": [CaseResponse.model_validate(c) for c in cases]
    }

@router.get("/{case_id}", response_model=CaseResponse)
def get_case(
    case_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = CaseService(db)
    case = service.get_case(case_id)
    return CaseResponse.model_validate(case)

@router.put("/{case_id}", response_model=CaseResponse)
def update_case(
    case_id: str,
    request: CaseUpdateRequest,
    req: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = CaseService(db)
    case = service.update_case(case_id, request)

    AuditRepository(db).log(
        action="CASE_UPDATED",
        user_id=current_user.id,
        entity_type="Case",
        entity_id=case.id,
        ip_address=req.client.host if req.client else None
    )
    return CaseResponse.model_validate(case)
