from sqlalchemy.orm import Session, joinedload
from typing import Optional, List, Tuple
from app.models.case import Case, Party

class CaseRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, case_id: str) -> Optional[Case]:
        return self.db.query(Case).options(
            joinedload(Case.parties),
            joinedload(Case.documents),
            joinedload(Case.summaries),
            joinedload(Case.priority_scores),
            joinedload(Case.hearings),
            joinedload(Case.recommendations)
        ).filter(Case.id == case_id).first()

    def get_by_case_number(self, case_number: str) -> Optional[Case]:
        return self.db.query(Case).filter(Case.case_number == case_number).first()

    def create(self, case: Case) -> Case:
        self.db.add(case)
        self.db.commit()
        self.db.refresh(case)
        return case

    def update(self, case: Case) -> Case:
        self.db.commit()
        self.db.refresh(case)
        return case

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
        query = self.db.query(Case).options(joinedload(Case.parties))

        if search:
            search_pattern = f"%{search}%"
            query = query.filter(
                (Case.case_number.ilike(search_pattern)) | 
                (Case.title.ilike(search_pattern))
            )

        if case_type:
            query = query.filter(Case.case_type == case_type)
        if status:
            query = query.filter(Case.status == status)
        if priority_status:
            query = query.filter(Case.priority_status == priority_status)
        if assigned_judge_id:
            query = query.filter(Case.assigned_judge_id == assigned_judge_id)

        total = query.count()

        # Sorting
        ALLOWED_SORT_COLUMNS = {
            "id", "case_number", "title", "case_type", "filing_date", "status",
            "urgency_level", "statutory_deadline", "estimated_duration",
            "assigned_judge_id", "priority_score", "priority_status",
            "created_at", "updated_at"
        }
        if sort_by not in ALLOWED_SORT_COLUMNS:
            sort_by = "priority_score"

        sort_column = getattr(Case, sort_by, Case.priority_score)
        if sort_dir == "desc":
            query = query.order_by(sort_column.desc())
        else:
            query = query.order_by(sort_column.asc())

        cases = query.offset(skip).limit(limit).all()
        return cases, total
