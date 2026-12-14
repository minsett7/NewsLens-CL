import logging
from collections.abc import Awaitable, Callable

from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse, Response
from fastapi.routing import APIRoute
from starlette.exceptions import HTTPException

from .schemas import ErrorCode, ErrorDetail, ErrorResponse

logger = logging.getLogger(__name__)


def error_response(status: int, code: ErrorCode, message: str) -> JSONResponse:
    body = ErrorResponse(error=ErrorDetail(code=code, message=message))
    return JSONResponse(status_code=status, content=body.model_dump())


def validation_message(error: RequestValidationError) -> str:
    # Validation errors may carry article text in fields such as input, body and ctx.
    first = error.errors()[0]
    field = first["loc"][1:2]
    if field == ("title",):
        return "Enter an article title of up to 160 characters."
    if field == ("kind",):
        return "Choose News or Blog for the article type."
    if field == ("query",):
        return "Enter a search of 1 to 300 characters."
    if field == ("article_id",):
        return "Use a valid article ID."
    if field == ("text",):
        if first["type"] in {"string_too_short", "value_error"}:
            return "Text must not be empty."
        return "Text must be a string of 1 to 10,000 Unicode code points."
    if field == ("options",):
        return (
            "Options must be an object. Use a boolean for exclude_nonwords and at most "
            "50 single entries per stopword list, each up to 50 Unicode code points."
        )
    return "Send valid JSON with the required fields."


class AnalysisRoute(APIRoute):
    def get_route_handler(self) -> Callable[[Request], Awaitable[Response]]:
        handle = super().get_route_handler()

        async def handle_analysis(request: Request) -> Response:
            try:
                return await handle(request)
            except RequestValidationError as error:
                return error_response(
                    422, "VALIDATION_ERROR", validation_message(error)
                )
            except HTTPException as error:
                if error.status_code != 400:
                    raise
                return error_response(
                    422, "VALIDATION_ERROR", "Send a valid UTF-8 JSON object."
                )
            except Exception as error:
                # Keep the exception contents and traceback out of application and server logs.
                logger.error("Analysis failed (%s)", type(error).__name__)
                return error_response(
                    500, "INTERNAL_ERROR", "The analysis could not be completed."
                )

        return handle_analysis
