from sqlalchemy.orm import Session, joinedload
from typing import Optional, List
from app.models.summary import Summary, SummaryCitation

class SummaryRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, summary_id: str) -> Optional[Summary]:
        return self.db.query(Summary).options(joinedload(Summary.citations)).filter(Summary.id == summary_id).first()

    def get_latest_by_case_id(self, case_id: str) -> Optional[Summary]:
        return self.db.query(Summary).options(joinedload(Summary.citations))\
            .filter(Summary.case_id == case_id)\
            .order_by(Summary.created_at.desc())\
            .first()

    def create(self, summary: Summary) -> Summary:
        self.db.add(summary)
        self.db.commit()
        self.db.refresh(summary)
        return summary
