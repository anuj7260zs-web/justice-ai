from datetime import datetime
from sqlalchemy.orm import Session
from app.models.recommendation import AIRecommendation
from app.schemas.recommendation import RecommendationActionRequest
from app.repositories.recommendation_repo import RecommendationRepository
from app.repositories.case_repo import CaseRepository
from app.repositories.hearing_repo import HearingRepository
from app.repositories.audit_repo import AuditRepository
from app.models.hearing import Hearing
from app.core.exceptions import NotFoundException, ValidationException

class RecommendationService:
    def __init__(self, db: Session):
        self.db = db
        self.rec_repo = RecommendationRepository(db)
        self.case_repo = CaseRepository(db)
        self.hearing_repo = HearingRepository(db)
        self.audit_repo = AuditRepository(db)

    def process_recommendation_action(self, rec_id: str, request: RecommendationActionRequest, user_id: str) -> AIRecommendation:
        rec = self.rec_repo.get_by_id(rec_id)
        if not rec:
            raise NotFoundException(detail=f"Recommendation {rec_id} not found")

        old_status = rec.status
        new_status = request.decision  # Approved, Rejected, Modified

        if new_status not in ("Approve", "Approved", "Reject", "Rejected", "Modify", "Modified"):
            raise ValidationException(detail="Decision must be Approve, Reject, or Modify")

        normalized_status = "Approved" if new_status.startswith("Approve") else ("Rejected" if new_status.startswith("Reject") else "Modified")

        # Handle priority recommendation approval/modification
        case = self.case_repo.get_by_id(rec.case_id)
        if rec.recommendation_type == "Priority" and case:
            if normalized_status == "Approved":
                case.priority_status = "Approved"
            elif normalized_status == "Rejected":
                case.priority_status = "Overridden"
            self.case_repo.update(case)

        # Handle hearing schedule approval
        if rec.recommendation_type == "Schedule" and normalized_status in ("Approved", "Modified") and case:
            rec_data = request.modified_data if request.modified_data else rec.recommendation_data
            
            sch_date_str = rec_data.get("scheduled_date")
            start_t_str = rec_data.get("start_time")
            end_t_str = rec_data.get("end_time")

            if sch_date_str and start_t_str and end_t_str:
                sch_date = datetime.strptime(sch_date_str, "%Y-%m-%d").date()
                s_time = datetime.strptime(start_t_str, "%H:%M:%S").time() if len(start_t_str) > 5 else datetime.strptime(start_t_str, "%H:%M").time()
                e_time = datetime.strptime(end_t_str, "%H:%M:%S").time() if len(end_t_str) > 5 else datetime.strptime(end_t_str, "%H:%M").time()

                hearing = Hearing(
                    case_id=case.id,
                    judge_id=rec_data.get("judge_id"),
                    courtroom_id=rec_data.get("courtroom_id"),
                    scheduled_date=sch_date,
                    start_time=s_time,
                    end_time=e_time,
                    status="Scheduled",
                    approved_by=user_id
                )
                self.hearing_repo.create(hearing)
                case.status = "Hearing Scheduled"
                self.case_repo.update(case)

        updated_rec = self.rec_repo.update_status(rec_id, normalized_status, user_id)

        # Log audit trail
        self.audit_repo.log(
            action=f"RECOMMENDATION_{normalized_status.upper()}",
            user_id=user_id,
            entity_type="AIRecommendation",
            entity_id=rec_id,
            old_value={"status": old_status},
            new_value={"status": normalized_status, "reason": request.reason}
        )

        return updated_rec
