from typing import List, Tuple

try:
    import pypdf  # type: ignore
except ImportError:
    pypdf = None

class PDFExtractor:
    @staticmethod
    def extract_pages(file_path: str) -> Tuple[List[str], bool]:
        """
        Extracts text page by page from PDF file.
        Returns list of extracted page texts and a flag indicating if OCR is required.
        """
        pages_text = []
        ocr_required = False

        if pypdf is None:
            return ["PDF parser library not installed."], True

        try:
            with open(file_path, "rb") as f:
                reader = pypdf.PdfReader(f)
                for page in reader.pages:
                    text = page.extract_text() or ""
                    pages_text.append(text.strip())

            # Check if majority of pages have very little text (scanned document)
            if pages_text:
                empty_pages = sum(1 for p in pages_text if len(p) < 30)
                if empty_pages > (len(pages_text) / 2):
                    ocr_required = True
            else:
                ocr_required = True

        except Exception:
            ocr_required = True

        return pages_text, ocr_required
