from app.ai.citation_validator import CitationValidator

def test_citation_verification_grounding():
    page_texts = [
        "The petition was filed on 14 March 2024 regarding breach of commercial contract.",
        "Petitioner contends contractual terms were breached under Section 73 of the Indian Contract Act."
    ]

    citations = [
        {
            "claim_text": "The petition was filed on 14 March 2024.",
            "page_number": 1,
            "source_text": "The petition was filed on 14 March 2024",
            "confidence": 0.90
        },
        {
            "claim_text": "Random fabricated legal fact.",
            "page_number": 2,
            "source_text": "This text does not exist in document",
            "confidence": 0.90
        }
    ]

    validated = CitationValidator.validate_citations(citations, page_texts)

    assert validated[0]["is_verified"] is True
    assert validated[0]["confidence"] >= 0.95

    assert validated[1]["is_verified"] is False
    assert validated[1]["confidence"] < 0.70
    assert "Low confidence" in validated[1]["warning"]
