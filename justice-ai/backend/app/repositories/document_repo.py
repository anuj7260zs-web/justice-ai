from sqlalchemy.orm import Session, joinedload
from typing import Optional, List
from app.models.document import Document, DocumentPage

class DocumentRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, doc_id: str) -> Optional[Document]:
        return self.db.query(Document).options(joinedload(Document.pages)).filter(Document.id == doc_id).first()

    def get_by_case_id(self, case_id: str) -> List[Document]:
        return self.db.query(Document).options(joinedload(Document.pages)).filter(Document.case_id == case_id).all()

    def create(self, doc: Document) -> Document:
        self.db.add(doc)
        self.db.commit()
        self.db.refresh(doc)
        return doc

    def add_page(self, page: DocumentPage) -> DocumentPage:
        self.db.add(page)
        self.db.commit()
        self.db.refresh(page)
        return page

    def update_status(self, doc_id: str, status: str, ocr_required: Optional[bool] = None) -> Optional[Document]:
        doc = self.get_by_id(doc_id)
        if doc:
            doc.processing_status = status
            if ocr_required is not None:
                doc.ocr_required = ocr_required
            self.db.commit()
            self.db.refresh(doc)
        return doc
