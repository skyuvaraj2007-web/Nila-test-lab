from fastapi import APIRouter, HTTPException
from ..models.schemas import AnalyzeRequest, AnalyzeResponse
from ..services.analyzer_service import analyzer_service

router = APIRouter()

@router.post("/analyze", response_model=AnalyzeResponse)
def analyze_question(req: AnalyzeRequest):
    """
    Parses programming question using deterministic AST rule patterns.
    Extracts variable domains, constraints, and algorithmic classification.
    """
    try:
        return analyzer_service.analyze(req)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Analysis failed: {str(e)}")

