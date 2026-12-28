"""One error shape for the whole API: {"detail": str, "errors": [{"field": str | None, "message": str}]}."""
from __future__ import annotations

from typing import Any


class ApiError(Exception):
    def __init__(
        self,
        status_code: int,
        message: str,
        field: str | None = None,
        headers: dict[str, str] | None = None,
    ) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.message = message
        self.field = field
        self.headers = headers or {}


def error_body(message: str, errors: list[dict[str, Any]] | None = None) -> dict[str, Any]:
    return {"detail": message, "errors": errors or []}


def _num(value: Any) -> str:
    return f"{value:g}" if isinstance(value, int | float) else str(value)


def _message(err: dict[str, Any]) -> str:
    kind = err.get("type", "")
    ctx = err.get("ctx") or {}
    msg = str(err.get("msg", "Invalid value."))
    if kind == "missing":
        return "This field is required."
    if kind == "greater_than_equal":
        return f"Must be at least {_num(ctx.get('ge'))}."
    if kind == "less_than_equal":
        return f"Must be at most {_num(ctx.get('le'))}."
    if kind in {"float_parsing", "float_type", "decimal_parsing", "int_parsing", "int_type"}:
        return "Enter a number."
    if kind == "finite_number":
        return "Enter a finite number."
    if kind == "string_too_short":
        return f"Must be at least {_num(ctx.get('min_length'))} characters."
    if kind == "string_too_long":
        return f"Must be at most {_num(ctx.get('max_length'))} characters."
    if kind in {"date_parsing", "date_from_datetime_parsing", "date_type"}:
        return "Enter a valid date as YYYY-MM-DD."
    if kind == "extra_forbidden":
        return "This field is not allowed."
    if kind == "json_invalid":
        return "The request body is not valid JSON."
    if kind in {"bool_parsing", "bool_type"}:
        return "Must be true or false."
    if kind == "value_error":
        return msg.removeprefix("Value error, ")
    return msg


def friendly_errors(raw: list[dict[str, Any]]) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for err in raw:
        parts = [str(p) for p in err.get("loc", ()) if p not in ("body", "query", "path")]
        out.append({"field": ".".join(parts) or None, "message": _message(err)})
    return out
