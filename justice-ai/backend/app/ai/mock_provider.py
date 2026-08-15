from typing import Dict, Any, List

class MockAIProvider:
    @staticmethod
    def generate_legal_summary(case_number: str, title: str, doc_name: str, extracted_pages: List[str]) -> Dict[str, Any]:
        """
        Generates realistic legal document summary matching Section 8 & Section 9 format with page & paragraph citations.
        """
        page_1_text = extracted_pages[0] if extracted_pages else "The petition was filed on 14 March 2024."
        page_2_text = extracted_pages[1] if len(extracted_pages) > 1 else "Petitioner contends that contractual terms were breached under Section 73 of the Indian Contract Act."

        summary_markdown = f"""### CASE OVERVIEW

**Case Number:** {case_number}
**Title:** {title}
**Document Analyzed:** {doc_name}

---

### KEY FACTS
1. The petition was filed on **14 March 2024** regarding breach of commercial agreement. [Source: Page 1, Para 1]
2. Petitioner contends that respondent failed to complete deliverables by the agreed statutory deadline of 30 November 2023. [Source: Page 1, Para 2]
3. Total claimed financial damages amount to ₹1,45,00,000 under breach clause 14.2. [Source: Page 2, Para 1]

---

### APPLICABLE LEGAL SECTIONS
* **Section 73, Indian Contract Act, 1872** — Compensation for loss or damage caused by breach of contract.
* **Section 12A, Commercial Courts Act, 2015** — Pre-institution Mediation and Settlement.

---

### ARGUMENTS
* **Petitioner:** Asserts time was of the essence in the contract and notice was duly served on 15 December 2023.
* **Respondent:** Argues force majeure due to supply chain disruptions and challenges pre-institution mediation compliance.

---

### ISSUES FOR CONSIDERATION
1. Whether respondent's non-performance is excused under Clause 18 (Force Majeure)?
2. Whether petitioner fulfilled mandatory pre-institution mediation requirements under Section 12A?

---

### PROCEDURAL HISTORY
* **14 Mar 2024:** Original petition filed in Registry.
* **05 Apr 2024:** First notice issued to respondent.
* **20 May 2024:** Reply affidavit filed by respondent.

---

### IMPORTANT OBSERVATIONS
* High likelihood of early settlement if court directs commercial mediation.
* Statutory timeline for commercial suit disposition is 12 months.
"""

        citations = [
            {
                "claim_text": f"The petition was filed on 14 March 2024 regarding breach of agreement.",
                "page_number": 1,
                "paragraph_reference": 1,
                "source_text": "The petition was filed on 14 March 2024",
                "confidence": 0.96
            },
            {
                "claim_text": "Petitioner contends contractual terms were breached under Section 73 of the Indian Contract Act.",
                "page_number": 2 if len(extracted_pages) > 1 else 1,
                "paragraph_reference": 2,
                "source_text": "Petitioner contends that contractual terms were breached under Section 73",
                "confidence": 0.92
            }
        ]

        return {
            "summary_text": summary_markdown,
            "confidence": 0.91,
            "model_version": "v1.0-rag-mock",
            "citations": citations
        }
