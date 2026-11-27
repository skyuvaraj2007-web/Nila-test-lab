from fastapi import APIRouter, UploadFile, File, HTTPException
from ..models.schemas import UploadResponse
from ..utilities.file_handler import validate_and_extract_file

router = APIRouter()

@router.post("/upload", response_model=UploadResponse)
async def upload_document(file: UploadFile = File(...)):
    """
    Accepts student uploaded lab problem documents (.pdf, .png, .jpg, code files).
    Validates size (max 5MB) and file type, extracting plain text for analysis.
    """
    try:
        content = await file.read()
        file_type, extracted_text, size_bytes = validate_and_extract_file(file.filename, content)
        return UploadResponse(
            filename=file.filename,
            file_type=file_type,
            size_bytes=size_bytes,
            extracted_text=extracted_text,
            message=f"Successfully uploaded and verified {file.filename} ({size_bytes} bytes)."
        )
    except ValueError as val_err:
        raise HTTPException(status_code=400, detail=str(val_err))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"File upload error: {str(e)}")

