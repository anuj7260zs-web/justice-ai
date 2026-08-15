import os
import uuid
from fastapi import APIRouter, Depends, UploadFile, File, Form, Request
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.document import DocumentResponse
from app.services.document_service import DocumentService
from app.repositories.audit_repo import AuditRepository
from app.core.dependencies import get_current_user
from app.models.user import User
from app.core.config import settings

from app.core.exceptions import ValidationException

router = APIRouter(prefix="", tags=["Documents"])

@router.post("/cases/{case_id}/documents", response_model=DocumentResponse)
async def upload_document(
    case_id: str,
    file: UploadFile = File(...),
    document_type: str = Form("Petition"),
    req: Request = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Sanitize original filename to prevent path traversal or other directory exploits
    original_filename = os.path.basename(file.filename) if file.filename else "uploaded_document"

    # Validate file extension
    file_ext = os.path.splitext(original_filename)[1].lower()
    ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc", ".txt"}
    if file_ext not in ALLOWED_EXTENSIONS:
        raise ValidationException(
            detail=f"Unsupported file extension '{file_ext}'. Allowed extensions are: {', '.join(sorted(ALLOWED_EXTENSIONS))}"
        )

    # Validate MIME type
    ALLOWED_MIME_TYPES = {
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/msword",
        "text/plain"
    }
    if file.content_type not in ALLOWED_MIME_TYPES:
        raise ValidationException(
            detail=f"Unsupported MIME type '{file.content_type}'. Allowed types are: {', '.join(sorted(ALLOWED_MIME_TYPES))}"
        )

    # Read and validate file size
    content = await file.read()
    max_bytes = settings.MAX_FILE_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise ValidationException(
            detail=f"File size exceeds the maximum limit of {settings.MAX_FILE_SIZE_MB}MB."
        )

    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    saved_filename = f"{uuid.uuid4()}{file_ext}"
    saved_path = os.path.join(settings.UPLOAD_DIR, saved_filename)

    with open(saved_path, "wb") as f:
        f.write(content)

    service = DocumentService(db)
    doc = service.upload_and_process(case_id, original_filename, saved_path, doc_type=document_type)

    AuditRepository(db).log(
        action="DOCUMENT_UPLOADED",
        user_id=current_user.id,
        entity_type="Document",
        entity_id=doc.id,
        new_value={"filename": original_filename, "document_type": document_type},
        ip_address=req.client.host if req and req.client else None
    )

    return DocumentResponse.model_validate(doc)

@router.get("/documents/{doc_id}", response_model=DocumentResponse)
def get_document(
    doc_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = DocumentService(db)
    doc = service.get_document(doc_id)
    return DocumentResponse.model_validate(doc)
