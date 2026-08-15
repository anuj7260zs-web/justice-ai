from sqlalchemy.orm import Session
from app.models.summary import Summary, SummaryCitation
from app.repositories.summary_repo import SummaryRepository
from app.repositories.case_repo import CaseRepository
from app.repositories.document_repo import DocumentRepository
from app.ai.rag_pipeline import RAGPipeline
from app.core.exceptions import NotFoundException

class SummaryService:
    def __init__(self, db: Session):
        self.db = db
        self.summary_repo = SummaryRepository(db)
        self.case_repo = CaseRepository(db)
        self.doc_repo = DocumentRepository(db)
        self.rag = RAGPipeline()

    def generate_summary(self, case_id: str, document_id: str = None) -> Summary:
        case = self.case_repo.get_by_id(case_id)
        if not case:
            raise NotFoundException(detail=f"Case {case_id} not found")

        docs = self.doc_repo.get_by_case_id(case_id)
        if not docs:
            # Fallback text if no uploaded documents exist
            extracted_pages = [
                f"Case {case.case_number}: {case.title}. Filing date: {case.filing_date.strftime('%Y-%m-%d')}. Case Type: {case.case_type}."
            ]
            doc_name = "Case Overview Record"
            target_doc_id = None
        else:
            target_doc = docs[0]
            target_doc_id = target_doc.id
            doc_name = target_doc.filename
            extracted_pages = [p.extracted_text for p in target_doc.pages] if target_doc.pages else [
                f"Document {target_doc.filename} extracted text."
            ]

        summary_output = self.rag.process_and_summarize(
            case_number=case.case_number,
            case_title=case.title,
            doc_filename=doc_name,
            extracted_pages=extracted_pages
        )

        summary_record = Summary(
            case_id=case.id,
            document_id=target_doc_id,
            summary_text=summary_output["summary_text"],
            confidence=summary_output.get("confidence", 0.91),
            model_version=summary_output.get("model_version", "v1.0-rag")
        )

        for cit in summary_output.get("citations", []):
            summary_record.citations.append(SummaryCitation(
                claim_text=cit["claim_text"],
                document_id=target_doc_id,
                page_number=cit.get("page_number", 1),
                paragraph_reference=cit.get("paragraph_reference", 1),
                source_text=cit["source_text"],
                confidence=cit.get("confidence", 0.95)
            ))

        return self.summary_repo.create(summary_record)
