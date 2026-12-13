from typing import Literal

from pydantic import BaseModel


class HealthResponse(BaseModel):
    status: Literal["ready"] = "ready"
    model: str
    model_version: str


class ModelUnavailableError(BaseModel):
    code: Literal["MODEL_UNAVAILABLE"] = "MODEL_UNAVAILABLE"
    message: str


class ModelUnavailableResponse(BaseModel):
    error: ModelUnavailableError


class Sample(BaseModel):
    id: str
    title: str
    category: str
    text: str
    fictional: Literal[True]


class SamplesResponse(BaseModel):
    samples: list[Sample]
