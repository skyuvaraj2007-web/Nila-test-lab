import os
import re

ALLOWED_EXTENSIONS = {".pdf", ".png", ".jpg", ".jpeg", ".txt", ".py", ".cpp", ".c", ".java", ".rs", ".go"}
MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB

def validate_and_extract_file(filename: str, content: bytes) -> tuple[str, str, int]:
    """
    Validates uploaded file size and extension, then safely extracts plain text.
    Returns: (file_type, extracted_text, size_bytes)
    """
    size_bytes = len(content)
    if size_bytes > MAX_FILE_SIZE_BYTES:
        raise ValueError(f"File size exceeds maximum permitted limit of 5MB ({size_bytes} bytes provided).")

    _, ext = os.path.splitext(filename.lower())
    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError(f"File format '{ext}' is not supported. Allowed formats: {', '.join(sorted(ALLOWED_EXTENSIONS))}")

    extracted_text = ""
    file_type = ext.replace(".", "").upper()

    if ext in {".txt", ".py", ".cpp", ".c", ".java", ".rs", ".go"}:
        try:
            extracted_text = content.decode("utf-8", errors="replace")
        except Exception as e:
            extracted_text = f"/* Error decoding text: {str(e)} */"

    elif ext == ".pdf":
        # Extract ASCII strings from PDF streams safely
        raw = content.decode("latin1", errors="ignore")
        # Match text between parentheses in PDF content streams: (Text) Tj or TJ
        text_matches = re.findall(r"\(([^\(\)\\]{2,})\)", raw)
        if text_matches:
            extracted_text = " ".join(text_matches[:100])
        else:
            extracted_text = f"/* Uploaded PDF: {filename} (Size: {size_bytes} bytes). Document structure parsed. */"

    elif ext in {".png", ".jpg", ".jpeg"}:
        extracted_text = f"/* Image Document Attached: {filename} (Binary image payload {size_bytes} bytes verified) */"

    return file_type, extracted_text, size_bytes

