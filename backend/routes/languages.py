from fastapi import APIRouter
from ..models.schemas import LanguagesResponse
from ..services.language_registry import language_registry

router = APIRouter()

@router.get("/languages", response_model=LanguagesResponse)
def get_languages():
    """
    Returns available programming languages and default workspace templates.
    """
    return LanguagesResponse(languages=language_registry.get_all())

