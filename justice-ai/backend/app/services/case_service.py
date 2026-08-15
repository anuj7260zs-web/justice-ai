from typing import Optional, List, Tuple
from datetime import datetime
from sqlalchemy.orm import Session
from app.models.case import Case, Party
from app.schemas.case import CaseCreateRequest, CaseUpdateRequest
from app.repositories.case_repo import CaseRepository
from app.services.priority_service import PriorityService
from app.core.exceptions import NotFoundException, ConflictException

class CaseService:
    def __init__(self, db: Session):
        self.db = db
        self.case_repo = CaseRepository(db)
        self.priority_service = PriorityService(db)

    def create_case(self, request: CaseCreateRequest) -> Case:
        existing = self.case_repo.get_by_case_number(request.case_number)
        if existing:
            raise ConflictException(detail=f"Case number {request.case_number} already exists")

        new_case = Case(
            case_number=request.case_number,
            title=request.title,
            case_type=request.case_type,
            filing_date=request.filing_date or datetime.utcnow(),
            urgency_level=request.urgency_level,
            statutory_deadline=request.statutory_deadline,
            estimated_duration=request.estimated_duration,
            assigned_judge_id=request.assigned_judge_id,
            status="Pending",
            priority_status="Pending Review"
        )

        for p in request.parties:
            new_case.parties.append(Party(name=p.name, party_type=p.party_type))

        saved_case = self.case_repo.create(new_case)

        # Calculate initial deterministic priority score
        self.priority_service.calculate_priority(saved_case)

        return self.case_repo.get_by_id(saved_case.id)

    def get_case(self, case_id: str) -> Case:
        case = self.case_repo.get_by_id(case_id)
        if not case:
            raise NotFoundException(detail=f"Case with ID {case_id} not found")
        return case

    def update_case(self, case_id: str, request: CaseUpdateRequest) -> Case:
        case = self.get_case(case_id)
        for key, value in request.model_dump(exclude_unset=True).items():
            setattr(case, key, value)
        
        updated = self.case_repo.update(case)
        # Recalculate priority on update
        self.priority_service.calculate_priority(updated)
        return self.get_case(case_id)

    def list_cases(
        self,
        search: Optional[str] = None,
        case_type: Optional[str] = None,
        status: Optional[str] = None,
        priority_status: Optional[str] = None,
        assigned_judge_id: Optional[str] = None,
        skip: int = 0,
        limit: int = 50,
        sort_by: str = "priority_score",
        sort_dir: str = "desc"
    ) -> Tuple[List[Case], int]:
        return self.case_repo.list_cases(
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
