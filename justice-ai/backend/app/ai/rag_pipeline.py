from typing import List, Dict, Any
from app.ai.llm_provider import LLMProviderFactory
from app.ai.citation_validator import CitationValidator

class RAGPipeline:
    def __init__(self):
        self.llm = LLMProviderFactory.get_provider()

    def process_and_summarize(
        self,
        case_number: str,
        case_title: str,
        doc_filename: str,
        extracted_pages: List[str]
    ) -> Dict[str, Any]:
        """
        RAG Pipeline Execution:
        1. Extract text per page
        2. Execute LLM summarization with structured outputs
        3. Validate citations against page text
        """
        raw_output = self.llm.summarize_document(
            case_number=case_number,
            title=case_title,
            doc_name=doc_filename,
            pages=extracted_pages
        )

        citations = raw_output.get("citations", [])
        validated_citations = CitationValidator.validate_citations(citations, extracted_pages)

        raw_output["citations"] = validated_citations
        return raw_output
