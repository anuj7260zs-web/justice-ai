from sqlalchemy.orm import Session
from typing import Optional, List
from datetime import datetime
from app.models.recommendation import AIRecommendation

class RecommendationRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, rec_id: str) -> Optional[AIRecommendation]:
        return self.db.query(AIRecommendation).filter(AIRecommendation.id == rec_id).first()

    def get_by_case_id(self, case_id: str) -> List[AIRecommendation]:
        return self.db.query(AIRecommendation).filter(AIRecommendation.case_id == case_id).order_by(AIRecommendation.created_at.desc()).all()

    def create(self, rec: AIRecommendation) -> AIRecommendation:
        self.db.add(rec)
        self.db.commit()
        self.db.refresh(rec)
        return rec

    def update_status(self, rec_id: str, status: str, user_id: str) -> Optional[AIRecommendation]:
        rec = self.get_by_id(rec_id)
        if rec:
            rec.status = status
            rec.reviewed_by = user_id
            rec.reviewed_at = datetime.utcnow()
            self.db.commit()
            self.db.refresh(rec)
        return rec
