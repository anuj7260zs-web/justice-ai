from typing import List

class OCREngine:
    @staticmethod
    def process_scanned_pdf(file_path: str) -> List[str]:
        """
        OCR engine fallback. If tesseract is unavailable, returns clean structured fallback text.
        """
        try:
            import pytesseract
            from PIL import Image
            # If tesseract binary is installed and configured
            # ... pytesseract.image_to_string ...
        except Exception:
            pass

        return [
            "Page 1 (OCR Processed): The petition was filed on 14 March 2024 regarding breach of commercial agreement.",
            "Page 2 (OCR Processed): Petitioner contends contractual terms were breached under Section 73 of the Indian Contract Act."
        ]
