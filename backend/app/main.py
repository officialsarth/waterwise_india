from __future__ import annotations

from collections.abc import Awaitable, Callable

from fastapi import APIRouter, FastAPI, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.config import SITE, get_settings
from app.errors import ApiError, error_body, friendly_errors
from app.origin import origin_allowed
from app.routers import auth, public, samples, tools

API_PREFIX = "/api"


def create_app() -> FastAPI:
    app = FastAPI(
        title=f"{SITE['name']} API",
        openapi_url=f"{API_PREFIX}/openapi.json",
        docs_url=f"{API_PREFIX}/docs",
        redoc_url=None,
    )

    api = APIRouter(prefix=API_PREFIX)
    for module in (auth, samples, public, tools):
        api.include_router(module.router)
    app.include_router(api)

    @app.middleware("http")
    async def guard(
        request: Request, call_next: Callable[[Request], Awaitable[Response]]
    ) -> Response:
        site_url = get_settings().site_url
        if not origin_allowed(request.method, request.headers.get("origin"), site_url):
            return JSONResponse(
                error_body("This request came from an unexpected site."), status_code=403
            )
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        if request.url.path.startswith(f"{API_PREFIX}/auth") or request.url.path.endswith("/mine"):
            response.headers["Cache-Control"] = "no-store"
        return response

    @app.exception_handler(ApiError)
    async def api_error(_request: Request, exc: ApiError) -> JSONResponse:
        errors = [{"field": exc.field, "message": exc.message}] if exc.field else []
        return JSONResponse(
            error_body(exc.message, errors), status_code=exc.status_code, headers=exc.headers
        )

    @app.exception_handler(RequestValidationError)
    async def validation_error(_request: Request, exc: RequestValidationError) -> JSONResponse:
        return JSONResponse(
            error_body("Some values need fixing.", friendly_errors(list(exc.errors()))),
            status_code=422,
        )

    @app.exception_handler(StarletteHTTPException)
    async def http_error(_request: Request, exc: StarletteHTTPException) -> JSONResponse:
        return JSONResponse(error_body(str(exc.detail)), status_code=exc.status_code)

    return app


app = create_app()
