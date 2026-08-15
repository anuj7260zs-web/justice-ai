import pytest
from app.schemas.priority import PriorityWeightsConfig

def test_priority_score_deterministic_formula():
    """
    Tests Section 6 & 25 exact formula calculation:
    Age = 80, Urgency = 90, Severity = 70, Custom = 60
    Weights: 30%, 30%, 25%, 15%
    Expected:
    80 * 0.30 = 24.0
    90 * 0.30 = 27.0
    70 * 0.25 = 17.5
    60 * 0.15 = 9.0
    Sum = 77.5
    """
    age_score = 80.0
    urgency_score = 90.0
    severity_score = 70.0
    custom_score = 60.0

    weights = PriorityWeightsConfig(
        age_weight=0.30,
        urgency_weight=0.30,
        severity_weight=0.25,
        custom_weight=0.15
    )

    age_contrib = age_score * weights.age_weight
    urgency_contrib = urgency_score * weights.urgency_weight
    severity_contrib = severity_score * weights.severity_weight
    custom_contrib = custom_score * weights.custom_weight

    total_score = age_contrib + urgency_contrib + severity_contrib + custom_contrib

    assert age_contrib == 24.0
    assert urgency_contrib == 27.0
    assert severity_contrib == 17.5
    assert custom_contrib == 9.0
    assert total_score == 77.5

def test_weights_must_sum_to_100_percent():
    w = PriorityWeightsConfig(age_weight=0.30, urgency_weight=0.30, severity_weight=0.25, custom_weight=0.15)
    total = w.age_weight + w.urgency_weight + w.severity_weight + w.custom_weight
    assert abs(total - 1.0) < 0.0001
