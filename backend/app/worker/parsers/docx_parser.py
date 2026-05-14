from docx import Document
import io

def extract_text_from_docx(file_content: bytes) -> str:
    doc = Document(io.BytesIO(file_content))
    return "\n".join([paragraph.text for paragraph in doc.paragraphs])
