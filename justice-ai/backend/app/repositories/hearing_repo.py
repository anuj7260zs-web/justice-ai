from sqlalchemy.orm import Session
from typing import Optional, List
from datetime import date, time
from app.models.hearing import Hearing
from app.models.court import Courtroom

class HearingRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, hearing_id: str) -> Optional[Hearing]:
        return self.db.query(Hearing).filter(Hearing.id == hearing_id).first()

    def get_by_case_id(self, case_id: str) -> List[Hearing]:
        return self.db.query(Hearing).filter(Hearing.case_id == case_id).order_by(Hearing.scheduled_date.asc()).all()

    def check_judge_conflict(self, judge_id: str, scheduled_date: date, start_time: time, end_time: time, exclude_id: Optional[str] = None) -> bool:
        query = self.db.query(Hearing).filter(
            Hearing.judge_id == judge_id,
            Hearing.scheduled_date == scheduled_date,
            Hearing.status != "Cancelled",
            Hearing.start_time < end_time,
            Hearing.end_time > start_time
        )
        if exclude_id:
            query = query.filter(Hearing.id != exclude_id)
        return query.count() > 0

    def check_courtroom_conflict(self, courtroom_id: str, scheduled_date: date, start_time: time, end_time: time, exclude_id: Optional[str] = None) -> bool:
        query = self.db.query(Hearing).filter(
            Hearing.courtroom_id == courtroom_id,
            Hearing.scheduled_date == scheduled_date,
            Hearing.status != "Cancelled",
            Hearing.start_time < end_time,
            Hearing.end_time > start_time
        )
        if exclude_id:
            query = query.filter(Hearing.id != exclude_id)
        return query.count() > 0

    def create(self, hearing: Hearing) -> Hearing:
        self.db.add(hearing)
        self.db.commit()
        self.db.refresh(hearing)
        return hearing

    def get_available_courtrooms(self, court_id: Optional[str] = None) -> List[Courtroom]:
        query = self.db.query(Courtroom).filter(Courtroom.availability == True)
        if court_id:
            query = query.filter(Courtroom.court_id == court_id)
        return query.all()
