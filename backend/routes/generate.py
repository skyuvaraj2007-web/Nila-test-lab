from fastapi import APIRouter, HTTPException
from ..models.schemas import GenerateRequest, GenerateResponse, ValidateInputsRequest, ValidateInputsResponse
from ..generators.test_case_generator import test_case_generator
from ..services.input_validator import input_validator
from ..services.input_format_parser import input_format_parser
from ..services.constraint_extractor import constraint_extractor

router = APIRouter()

@router.post("/generate", response_model=GenerateResponse)
def generate_test_cases(req: GenerateRequest):
    """
    Synthesizes deterministic test cases across Basic, Boundary, Edge, Invalid, and Seeded PRNG.
    Calculates verified expected outputs mathematically.
    """
    try:
        return test_case_generator.generate(req)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Generation failed: {str(e)}")

@router.post("/validate-inputs", response_model=ValidateInputsResponse)
def validate_inputs(req: ValidateInputsRequest):
    """
    Validates a list of test case inputs against problem-specific structural contracts,
    mathematical invariants, and domain rules before reference execution.
    """
    try:
        statement = req.statement or ""
        contract = input_format_parser.parse_contract(statement, req.constraints or "", req.title or "")
        constraints = constraint_extractor.extract_constraints(statement, req.constraints or "")

        updated_cases = []
        valid_cnt = 0
        invalid_cnt = 0

        for tc in req.test_cases:
            res = input_validator.validate_case(
                input_str=tc.input,
                contract=contract,
                constraints=constraints,
                statement=statement
            )
            tc.validation_status = res.status  # "VALID" or "INVALID_INPUT"
            tc.validation_message = res.message
            if res.status == "INVALID_INPUT":
                tc.is_valid = False
                invalid_cnt += 1
            else:
                valid_cnt += 1
            updated_cases.append(tc)

        return ValidateInputsResponse(
            total_count=len(updated_cases),
            valid_count=valid_cnt,
            invalid_count=invalid_cnt,
            test_cases=updated_cases
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Validation failed: {str(e)}")


