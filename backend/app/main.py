import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path

import spacy
from fastapi import APIRouter, FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi_offline import FastAPIOffline
from spacy.language import Language

from .errors import AnalysisRoute, error_response
from .nlp.engine import MODEL_NAME, analyze_document
from .schemas import (
    AnalyzeRequest,
    AnalyzeResponse,
    ErrorResponse,
    HealthResponse,
    SamplesResponse,
)

SAMPLES_PATH = Path(__file__).with_name("data") / "samples.json"
MODEL_SETUP = (
    f"The local spaCy model {MODEL_NAME} could not load. From the backend folder, "
    "run python -m pip install -r requirements-model.txt using the backend virtual "
    "environment, then restart the server. See the README for platform-specific commands."
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(application: FastAPI) -> AsyncIterator[None]:
    application.state.samples = SamplesResponse.model_validate_json(
        SAMPLES_PATH.read_text(encoding="utf-8")
    )
    application.state.nlp = None
    try:
        application.state.nlp = spacy.load(MODEL_NAME)
    except Exception as error:
        # Keep health, samples and docs available when starting with a broken model.
        logger.warning("%s (%s)", MODEL_SETUP, type(error).__name__)
    yield


app = FastAPIOffline(
    title="NewsLens API",
    version="1",
    lifespan=lifespan,
    redoc_url=None,
    swagger_ui_parameters={"validatorUrl": None},
)


@app.get(
    "/api/health",
    response_model=HealthResponse,
    responses={503: {"model": ErrorResponse}},
)
def health(request: Request) -> HealthResponse | JSONResponse:
    nlp: Language | None = request.app.state.nlp
    if nlp is None:
        return error_response(503, "MODEL_UNAVAILABLE", MODEL_SETUP)
    return HealthResponse(model=MODEL_NAME, model_version=nlp.meta["version"])


@app.get("/api/samples")
def samples(request: Request) -> SamplesResponse:
    return request.app.state.samples


analysis_router = APIRouter(route_class=AnalysisRoute)


@analysis_router.post(
    "/api/analyze",
    response_model=AnalyzeResponse,
    responses={status: {"model": ErrorResponse} for status in (422, 503, 500)},
)
def analyze(
    request: Request, payload: AnalyzeRequest
) -> AnalyzeResponse | JSONResponse:
    nlp: Language | None = request.app.state.nlp
    if nlp is None:
        return error_response(503, "MODEL_UNAVAILABLE", MODEL_SETUP)
    return analyze_document(nlp, payload)


app.include_router(analysis_router)
