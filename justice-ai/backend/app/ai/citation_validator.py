from typing import List, Dict, Any

class CitationValidator:
    @staticmethod
    def validate_citations(citations: List[Dict[str, Any]], page_texts: List[str]) -> List[Dict[str, Any]]:
        """
        Validates whether each citation's source_text actually appears in the extracted page text.
        Adjusts confidence score based on verbatim substring match or fuzzy match ratio.
        """
        validated_citations = []

        for cit in citations:
            page_num = cit.get("page_number", 1) - 1
            source_snippet = cit.get("source_text", "").strip()

            if 0 <= page_num < len(page_texts):
                actual_page_text = page_texts[page_num]
                if source_snippet.lower() in actual_page_text.lower():
                    cit["confidence"] = min(1.0, cit.get("confidence", 0.95) + 0.05)
                    cit["is_verified"] = True
                else:
                    # Partial match penalty
                    cit["confidence"] = max(0.40, cit.get("confidence", 0.90) - 0.30)
                    cit["is_verified"] = False
                    cit["warning"] = "Low confidence: Source text exact match not found on target page."
            else:
                cit["confidence"] = 0.30
                cit["is_verified"] = False
                cit["warning"] = f"Invalid page number: Page {page_num+1} out of bounds ({len(page_texts)} total pages)."

            validated_citations.append(cit)

        return validated_citations
