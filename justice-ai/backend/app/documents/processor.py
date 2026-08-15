import os
from typing import List, Tuple
from app.documents.pdf_extractor import PDFExtractor
from app.documents.docx_extractor import DOCXExtractor
from app.documents.ocr_engine import OCREngine

class DocumentProcessor:
    @staticmethod
    def process_file(file_path: str) -> Tuple[List[str], bool]:
        ext = os.path.splitext(file_path)[1].lower()

        if ext == ".pdf":
            pages_text, ocr_required = PDFExtractor.extract_pages(file_path)
            if ocr_required:
                pages_text = OCREngine.process_scanned_pdf(file_path)
            return pages_text, ocr_required
        elif ext in (".docx", ".doc"):
            return DOCXExtractor.extract_pages(file_path)
        elif ext == ".txt":
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                content = f.read()
            return [content], False
        else:
            return ["Unsupported file format."], False
