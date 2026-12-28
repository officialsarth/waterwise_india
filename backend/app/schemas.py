"""Request schemas. Limits come from shared/limits.json, the same file the Zod schemas will read."""
from __future__ import annotations

import re
from datetime import UTC, date, datetime, timedelta
from decimal import Decimal
from typing import Any

from pydantic import BaseModel, ConfigDict, Field, ValidationInfo, field_validator

from app.config import LIMITS, load_shared

PARAMS: dict[str, dict[str, Any]] = LIMITS["parameters"]
STATES: list[str] = load_shared("states.json")["states"]
SOURCE_TYPES: list[str] = LIMITS["source_types"]
USERNAME_RULES: dict[str, Any] = LIMITS["username"]
PASSWORD_RULES: dict[str, Any] = LIMITS["password"]
_USERNAME_RE = re.compile(USERNAME_RULES["pattern"])

# Rough bounding box of India, used only to reject obviously wrong coordinates.
LAT_RANGE = (6.0, 37.5)
LON_RANGE = (68.0, 97.5)
EARLIEST_SAMPLE_DATE = date(2000, 1, 1)

READING_KEYS = (
    "ph",
    "tds",
    "total_hardness",
    "calcium_hardness",
    "iron",
    "chloride",
    "alkalinity",
)


def _reading(key: str, optional: bool = False) -> Any:
    lim = PARAMS[key]
    if optional:
        return Field(default=None, ge=lim["min"], le=lim["max"], allow_inf_nan=False)
    return Field(ge=lim["min"], le=lim["max"], allow_inf_nan=False)


class Readings(BaseModel):
    """Water test values. Hardness and alkalinity are mg/L as CaCO3."""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    ph: float = _reading("ph")
    tds: float = _reading("tds")
    total_hardness: float = _reading("total_hardness")
    calcium_hardness: float | None = _reading("calcium_hardness", optional=True)
    iron: float = _reading("iron")
    chloride: float = _reading("chloride")
    alkalinity: float = _reading("alkalinity")

    @field_validator(*READING_KEYS, mode="before")
    @classmethod
    def _reject_bool(cls, v: Any) -> Any:
        if isinstance(v, bool):
            raise ValueError("Enter a number.")
        return v

    @field_validator("calcium_hardness")
    @classmethod
    def _calcium_not_above_total(cls, v: float | None, info: ValidationInfo) -> float | None:
        total = info.data.get("total_hardness")
        if v is not None and total is not None and v > total:
            raise ValueError("Calcium hardness cannot be higher than total hardness.")
        return v


def _dec(value: float | None) -> Decimal | None:
    return None if value is None else Decimal(str(round(value, 2)))


class SampleCreate(Readings):
    state: str
    district: str = Field(min_length=1, max_length=96)
    source_type: str
    sampled_on: date
    latitude: float | None = Field(default=None, allow_inf_nan=False)
    # validate_default makes the pairing check run when longitude is omitted but latitude is not.
    longitude: float | None = Field(default=None, allow_inf_nan=False, validate_default=True)
    public_notice_accepted: bool

    @field_validator("state")
    @classmethod
    def _state(cls, v: str) -> str:
        if v not in STATES:
            raise ValueError("Choose a state or union territory from the list.")
        return v

    @field_validator("district")
    @classmethod
    def _district(cls, v: str) -> str:
        if any(ord(ch) < 32 for ch in v):
            raise ValueError("District contains characters that are not allowed.")
        return v

    @field_validator("source_type")
    @classmethod
    def _source_type(cls, v: str) -> str:
        if v not in SOURCE_TYPES:
            raise ValueError("Choose one of: " + ", ".join(SOURCE_TYPES) + ".")
        return v

    @field_validator("sampled_on")
    @classmethod
    def _sampled_on(cls, v: date) -> date:
        # One day of slack so a user ahead of UTC can still enter today's date.
        latest = datetime.now(UTC).date() + timedelta(days=1)
        if v > latest:
            raise ValueError("The sample date cannot be in the future.")
        if v < EARLIEST_SAMPLE_DATE:
            raise ValueError("The sample date is too far in the past.")
        return v

    @field_validator("latitude")
    @classmethod
    def _latitude(cls, v: float | None) -> float | None:
        if v is not None and not LAT_RANGE[0] <= v <= LAT_RANGE[1]:
            raise ValueError("Latitude is outside India.")
        return v

    @field_validator("longitude")
    @classmethod
    def _longitude(cls, v: float | None, info: ValidationInfo) -> float | None:
        if v is not None and not LON_RANGE[0] <= v <= LON_RANGE[1]:
            raise ValueError("Longitude is outside India.")
        if "latitude" in info.data and (info.data["latitude"] is None) != (v is None):
            raise ValueError("Provide both latitude and longitude, or neither.")
        return v

    @field_validator("public_notice_accepted")
    @classmethod
    def _notice(cls, v: bool) -> bool:
        if v is not True:
            raise ValueError("You must accept the public data notice to save a sample.")
        return v

    def columns(self) -> dict[str, Any]:
        """Values for the water_samples table. Coordinates are rounded to 2 decimals."""
        data = self.model_dump(exclude={"public_notice_accepted", "latitude", "longitude"})
        data["latitude"] = _dec(self.latitude)
        data["longitude"] = _dec(self.longitude)
        return data


class SignUp(BaseModel):
    model_config = ConfigDict(extra="forbid")

    username: str
    password: str = Field(
        min_length=PASSWORD_RULES["min_length"], max_length=PASSWORD_RULES["max_length"]
    )

    @field_validator("username")
    @classmethod
    def _username(cls, v: str) -> str:
        lo, hi = USERNAME_RULES["min_length"], USERNAME_RULES["max_length"]
        if not lo <= len(v) <= hi:
            raise ValueError(f"Use {lo} to {hi} characters.")
        if not _USERNAME_RE.fullmatch(v):
            raise ValueError("Use only letters, numbers and underscores.")
        return v


class LoginIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    username: str = Field(min_length=1, max_length=64)
    password: str = Field(min_length=1, max_length=PASSWORD_RULES["max_length"])


class PasswordConfirm(BaseModel):
    model_config = ConfigDict(extra="forbid")

    password: str = Field(min_length=1, max_length=PASSWORD_RULES["max_length"])


class UserOut(BaseModel):
    username: str
