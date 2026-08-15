from typing import List, Tuple

try:
    import docx  # type: ignore
except ImportError:
    docx = None

class DOCXExtractor:
    @staticmethod
    def extract_pages(file_path: str) -> Tuple[List[str], bool]:
        if docx is None:
            return ["DOCX parser library python-docx not installed."], False

        pages_text = []
        try:
            doc = docx.Document(file_path)
            full_text = "\n".join([p.text for p in doc.paragraphs if p.text.strip()])
            
            # Split roughly into ~500 word pages
            words = full_text.split()
            chunk_size = 500
            for i in range(0, max(1, len(words)), chunk_size):
                page_words = words[i:i + chunk_size]
                pages_text.append(" ".join(page_words))

        except Exception:
            pages_text = ["Document text could not be read directly."]

        return pages_text, False
