from datetime import datetime
from typing import Dict, Any, Tuple
from sqlalchemy.orm import Session
from app.models.case import Case
from app.models.priority import PriorityScore
from app.schemas.priority import PriorityWeightsConfig
from app.repositories.priority_repo import PriorityRepository
from app.repositories.case_repo import CaseRepository

# Default Weights
DEFAULT_WEIGHTS = PriorityWeightsConfig(
    age_weight=0.30,
    urgency_weight=0.30,
    severity_weight=0.25,
    custom_weight=0.15
)

SEVERITY_MAPPING = {
    "Criminal": 85.0,
    "Commercial": 75.0,
    "Writ": 90.0,
    "Civil": 60.0,
    "Family": 70.0
}

URGENCY_MAPPING = {
    "Critical": 95.0,
    "High": 80.0,
    "Normal": 50.0,
    "Low": 30.0
}

class PriorityService:
    def __init__(self, db: Session):
        self.db = db
        self.priority_repo = PriorityRepository(db)
        self.case_repo = CaseRepository(db)

    def calculate_priority(self, case: Case, weights: PriorityWeightsConfig = DEFAULT_WEIGHTS) -> PriorityScore:
        # Validate weights sum to 1.0 (100%)
        total_w = weights.age_weight + weights.urgency_weight + weights.severity_weight + weights.custom_weight
        if abs(total_w - 1.0) > 0.001:
            raise ValueError(f"Priority weights must sum to 1.0 (100%), got {total_w:.2f}")

        # 1. Case Age Score (0 - 100)
        # 5+ years = 100 points
        days_old = (datetime.utcnow() - case.filing_date).days
        years_old = days_old / 365.25
        age_score = min(100.0, (years_old / 5.0) * 100.0)

        # 2. Urgency / Statutory Deadline Score (0 - 100)
        base_urgency = URGENCY_MAPPING.get(case.urgency_level, 50.0)
        if case.statutory_deadline:
            days_to_deadline = (case.statutory_deadline - datetime.utcnow()).days
            if days_to_deadline <= 7:
                deadline_factor = 100.0
            elif days_to_deadline <= 30:
                deadline_factor = 85.0
            else:
                deadline_factor = 60.0
            urgency_score = max(base_urgency, deadline_factor)
        else:
            urgency_score = base_urgency

        # 3. Case Type Severity Score (0 - 100)
        severity_score = SEVERITY_MAPPING.get(case.case_type, 60.0)

        # 4. Custom Factors Score (0 - 100)
        # Derived deterministically from party count & document count for court-defined custom factors
        party_factor = min(100.0, len(case.parties) * 20.0)
        doc_factor = min(100.0, len(case.documents) * 15.0)
        custom_score = (party_factor * 0.5) + (doc_factor * 0.5) if (case.parties or case.documents) else 50.0

        # Weighted calculation
        age_contrib = age_score * weights.age_weight
        urgency_contrib = urgency_score * weights.urgency_weight
        severity_contrib = severity_score * weights.severity_weight
        custom_contrib = custom_score * weights.custom_weight

        total_score = round(age_contrib + urgency_contrib + severity_contrib + custom_contrib, 1)

        explanation = (
            f"Deterministic Priority Calculation:\n"
            f"• Case Age ({years_old:.1f} yrs): {age_score:.1f}/100 × {int(weights.age_weight*100)}% = {age_contrib:.1f} pts\n"
            f"• Urgency ({case.urgency_level}): {urgency_score:.1f}/100 × {int(weights.urgency_weight*100)}% = {urgency_contrib:.1f} pts\n"
            f"• Case Severity ({case.case_type}): {severity_score:.1f}/100 × {int(weights.severity_weight*100)}% = {severity_contrib:.1f} pts\n"
            f"• Custom Factors: {custom_score:.1f}/100 × {int(weights.custom_weight*100)}% = {custom_contrib:.1f} pts\n"
            f"Total Priority Score: {total_score}/100"
        )

        score_record = PriorityScore(
            case_id=case.id,
            case_age_score=round(age_contrib, 1),
            urgency_score=round(urgency_contrib, 1),
            case_type_score=round(severity_contrib, 1),
            custom_factor_score=round(custom_contrib, 1),
            total_score=total_score,
            explanation=explanation,
            weights_version=f"age={weights.age_weight},urg={weights.urgency_weight},sev={weights.severity_weight},cust={weights.custom_weight}"
        )

        saved_score = self.priority_repo.create(score_record)

        # Update case priority_score
        case.priority_score = total_score
        self.case_repo.update(case)

        return saved_score
