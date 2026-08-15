import os
from sqlalchemy.orm import Session
from app.models.document import Document, DocumentPage
from app.repositories.document_repo import DocumentRepository
from app.documents.processor import DocumentProcessor
from app.core.config import settings
from app.core.exceptions import NotFoundException

class DocumentService:
    def __init__(self, db: Session):
        self.db = db
        self.doc_repo = DocumentRepository(db)

    def upload_and_process(self, case_id: str, filename: str, file_path: str, doc_type: str = "Petition") -> Document:
        doc = Document(
            case_id=case_id,
            filename=filename,
            document_type=doc_type,
            file_path=file_path,
            processing_status="Processing",
            ocr_required=False
        )
        saved_doc = self.doc_repo.create(doc)

        # Process document text
        pages_text, ocr_req = DocumentProcessor.process_file(file_path)

        for idx, page_content in enumerate(pages_text):
            page = DocumentPage(
                document_id=saved_doc.id,
                page_number=idx + 1,
                extracted_text=page_content,
                ocr_confidence=0.85 if ocr_req else 0.98
            )
            self.doc_repo.add_page(page)

        self.doc_repo.update_status(saved_doc.id, status="Completed", ocr_required=ocr_req)
        return self.doc_repo.get_by_id(saved_doc.id)

    def get_document(self, doc_id: str) -> Document:
        doc = self.doc_repo.get_by_id(doc_id)
        if not doc:
            raise NotFoundException(detail=f"Document {doc_id} not found")
        return doc
