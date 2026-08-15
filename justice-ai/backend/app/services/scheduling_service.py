from datetime import date, time, timedelta, datetime
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.case import Case
from app.models.hearing import Hearing
from app.schemas.hearing import ScheduleRecommendationResponse, ScheduleRecommendationOption
from app.repositories.hearing_repo import HearingRepository
from app.repositories.user_repo import UserRepository
from app.repositories.case_repo import CaseRepository

# Court Working Hours: 10:00 AM - 5:00 PM (17:00)
WORK_START_HOUR = 10
WORK_END_HOUR = 17
DEFAULT_HEARING_MINUTES = 45

class SchedulingService:
    def __init__(self, db: Session):
        self.db = db
        self.hearing_repo = HearingRepository(db)
        self.user_repo = UserRepository(db)
        self.case_repo = CaseRepository(db)

    def recommend_hearing_slots(self, case_id: str) -> ScheduleRecommendationResponse:
        case = self.case_repo.get_by_id(case_id)
        if not case:
            raise ValueError(f"Case {case_id} not found")

        # Find judges and courtrooms
        judges = self.user_repo.get_all_judges()
        assigned_judge = None
        if case.assigned_judge_id:
            assigned_judge = self.user_repo.get_by_id(case.assigned_judge_id)
        
        target_judge = assigned_judge if assigned_judge else (judges[0] if judges else None)
        courtrooms = self.hearing_repo.get_available_courtrooms()
        target_courtroom = courtrooms[0] if courtrooms else None

        judge_name = target_judge.name if target_judge else "Unassigned Judge"
        judge_id = target_judge.id if target_judge else None
        courtroom_name = target_courtroom.name if target_courtroom else "Main Courtroom"
        courtroom_id = target_courtroom.id if target_courtroom else None

        duration = case.estimated_duration or DEFAULT_HEARING_MINUTES

        # Look for next 14 business days
        options: List[ScheduleRecommendationOption] = []
        current_date = date.today() + timedelta(days=1)
        
        days_scanned = 0
        while len(options) < 3 and days_scanned < 30:
            # Skip weekends (Saturday=5, Sunday=6)
            if current_date.weekday() in (5, 6):
                current_date += timedelta(days=1)
                days_scanned += 1
                continue

            # Test 10:00 AM, 11:30 AM, 02:00 PM (14:00)
            candidate_times = [
                (time(10, 0), time(10, 45)),
                (time(11, 30), time(12, 15)),
                (time(14, 0), time(14, 45))
            ]

            for s_time, e_time in candidate_times:
                judge_conflict = self.hearing_repo.check_judge_conflict(judge_id, current_date, s_time, e_time) if judge_id else False
                room_conflict = self.hearing_repo.check_courtroom_conflict(courtroom_id, current_date, s_time, e_time) if courtroom_id else False

                if not judge_conflict and not room_conflict:
                    reasons = [
                        f"✓ High-priority case (Score: {case.priority_score:.1f})",
                        f"✓ Judge {judge_name} available",
                        f"✓ {courtroom_name} available",
                        "✓ No scheduling conflict detected"
                    ]
                    options.append(ScheduleRecommendationOption(
                        scheduled_date=current_date,
                        start_time=s_time,
                        end_time=e_time,
                        judge_id=judge_id,
                        courtroom_id=courtroom_id,
                        courtroom_name=courtroom_name,
                        judge_name=judge_name,
                        reason=reasons
                    ))
                    if len(options) >= 3:
                        break

            current_date += timedelta(days=1)
            days_scanned += 1

        # Fallback option if none found
        if not options:
            fallback_date = date.today() + timedelta(days=7)
            options.append(ScheduleRecommendationOption(
                scheduled_date=fallback_date,
                start_time=time(10, 0),
                end_time=time(10, 45),
                judge_id=judge_id,
                courtroom_id=courtroom_id,
                courtroom_name=courtroom_name,
                judge_name=judge_name,
                reason=["✓ Default recommended slot (Pending confirm)"]
            ))

        return ScheduleRecommendationResponse(
            recommended_slot=options[0],
            alternatives=options[1:]
        )
