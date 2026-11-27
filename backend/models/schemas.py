from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

# ----------------- Health -----------------
class HealthResponse(BaseModel):
    status: str
    timestamp: str
    version: str
    service: str
    execution_sandbox_available: bool
    message: str

# ----------------- Languages -----------------
class LanguageOption(BaseModel):
    id: str
    name: str
    version: str
    extension: str
    default_template: str
    status: Optional[str] = "AVAILABLE"  # "AVAILABLE", "NOT AVAILABLE", "INSTALLING", "ERROR"
    compiler_path: Optional[str] = None
    compiler_version: Optional[str] = None
    execution_mode: Optional[str] = "native"
    install_guide: Optional[str] = None

class LanguagesResponse(BaseModel):
    languages: List[LanguageOption]

# ----------------- Analysis -----------------
class VariableModel(BaseModel):
    name: str
    type: str
    domain: str

class ConstraintModel(BaseModel):
    text: str
    note: str

class AssumptionModel(BaseModel):
    id: str
    title: str
    desc: str
    checked: bool

class AnalyzeRequest(BaseModel):
    statement: str
    language: Optional[str] = "python"
    constraints: Optional[str] = None
    title: Optional[str] = None
    mode: Optional[str] = "manual"

class AnalyzeResponse(BaseModel):
    success: bool
    is_supported: bool
    confidence: float
    summary: str
    identified_pattern: str
    pattern_description: str
    variables: List[VariableModel]
    input_signature: str
    output_signature: str
    constraints: List[ConstraintModel]
    assumptions: List[AssumptionModel]
    needs_confirmation: bool
    confirmation_message: Optional[str] = None

    # Ergonomic frontend aliases
    problem_key: Optional[str] = None
    problem_type: Optional[str] = None
    problem_summary: Optional[str] = None
    confidence_score: Optional[float] = None
    requires_clarification: Optional[bool] = None
    ambiguities: Optional[List[str]] = None
    time_complexity: Optional[str] = "O(N)"
    space_complexity: Optional[str] = "O(1)"
    function_signature: Optional[str] = None
    return_type: Optional[str] = None

    # Deep 12-facet problem specification
    problem_title: Optional[str] = None
    problem_objective: Optional[str] = None
    required_behavior: Optional[str] = None
    input_format_description: Optional[str] = None
    output_format_description: Optional[str] = None
    input_data_types: Optional[List[str]] = None
    constraints_and_ranges: Optional[List[str]] = None
    special_conditions: Optional[List[str]] = None
    boundary_conditions: Optional[List[str]] = None
    possible_invalid_inputs: Optional[List[str]] = None
    expected_output_rules: Optional[List[str]] = None
    important_edge_cases: Optional[List[str]] = None
    input_schema: Optional[Dict[str, Any]] = None

# ----------------- Generation -----------------
class GenerateCategoryConfig(BaseModel):
    basic: int = 5
    boundary: int = 4
    edge: int = 3
    invalid: int = 2
    random: int = 6

class TestCaseModel(BaseModel):
    id: str
    category: str
    rule: str
    input: str
    expected: str
    expected_output: Optional[str] = None
    explanation: str
    is_valid: Optional[bool] = True
    validation_status: Optional[str] = "VALID"
    validation_message: Optional[str] = None

class GenerateRequest(BaseModel):
    statement: str
    language: str = "python"
    analysis: Optional[Dict[str, Any]] = None
    input_schema: Optional[Dict[str, Any]] = None
    categories: Optional[GenerateCategoryConfig] = None
    categories_enabled: Optional[Dict[str, bool]] = None
    avoid_duplicates: bool = True
    seed: Optional[str] = "0x7E3F1A"
    test_case_count: Optional[int] = 10
    mode: Optional[str] = "manual"

class GenerateResponse(BaseModel):
    success: bool
    total_generated: int
    total_count: Optional[int] = None
    test_cases: List[TestCaseModel]
    seed_used: str
    message: str
    question_hash: Optional[str] = None

class ValidateInputsRequest(BaseModel):
    statement: str
    test_cases: List[TestCaseModel]
    language: Optional[str] = "python"
    constraints: Optional[str] = None
    title: Optional[str] = None
    input_schema: Optional[Dict[str, Any]] = None

class ValidateInputsResponse(BaseModel):
    total_count: int
    valid_count: int
    invalid_count: int
    test_cases: List[TestCaseModel]

# ----------------- Upload -----------------
class UploadResponse(BaseModel):
    filename: str
    file_type: str
    size_bytes: int
    extracted_text: str
    message: str

# ----------------- Execution & Testing -----------------
class ExecuteRequest(BaseModel):
    language: str = "python"
    source_code: str
    stdin: Optional[str] = ""

class ExecuteResponse(BaseModel):
    success: bool
    status: str  # SUCCESS, COMPILATION_ERROR, RUNTIME_ERROR, TIME_LIMIT_EXCEEDED, NOT_EXECUTED
    stdout: str = ""
    stderr: str = ""
    compilation_output: Optional[str] = None
    execution_time_ms: float = 0.0
    exit_code: int = 0
    message: str = ""

class TestCaseExecutionInput(BaseModel):
    id: str
    category: Optional[str] = "Basic"
    input: str
    expected_output: str
    explanation: Optional[str] = None

class TestCaseExecutionResult(BaseModel):
    id: str
    category: str
    input: str
    expected_output: str
    actual_output: str
    status: str  # PASS, FAIL, COMPILATION_ERROR, RUNTIME_ERROR, TIME_LIMIT_EXCEEDED, NOT_EXECUTED
    duration_ms: float = 0.0
    error_message: Optional[str] = None
    explanation: Optional[str] = None

class ExecuteTestsRequest(BaseModel):
    language: str = "python"
    source_code: str
    test_cases: List[TestCaseExecutionInput]
    timeout_per_case: Optional[float] = 3.0

class ExecuteTestsResponse(BaseModel):
    success: bool
    total: int
    passed: int
    failed: int
    overall_status: str  # PASS, FAIL, COMPILATION_ERROR, RUNTIME_ERROR, NOT_EXECUTED
    compilation_error: Optional[str] = None
    duration_ms: float = 0.0
    results: List[TestCaseExecutionResult]
    message: str = ""

