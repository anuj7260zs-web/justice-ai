from sqlalchemy.orm import Session
from typing import Optional, List
from app.models.priority import PriorityScore

class PriorityRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_latest_by_case_id(self, case_id: str) -> Optional[PriorityScore]:
        return self.db.query(PriorityScore)\
            .filter(PriorityScore.case_id == case_id)\
            .order_by(PriorityScore.created_at.desc())\
            .first()

    def create(self, score: PriorityScore) -> PriorityScore:
        self.db.add(score)
        self.db.commit()
        self.db.refresh(score)
        return score
