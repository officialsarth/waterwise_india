from __future__ import annotations

import uuid
from datetime import date, datetime
from decimal import Decimal
from typing import Any

from sqlalchemy import (
    JSON,
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    MetaData,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    Uuid,
    false,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

from app.config import LIMITS

NAMING_CONVENTION = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}

JsonType = JSON().with_variant(JSONB(), "postgresql")


class Base(DeclarativeBase):
    metadata = MetaData(naming_convention=NAMING_CONVENTION)


def _range(column: str, key: str, nullable: bool = False) -> str:
    lim = LIMITS["parameters"][key]
    expr = f"{column} >= {lim['min']} AND {column} <= {lim['max']}"
    if nullable:
        return f"{column} IS NULL OR ({expr})"
    return expr


def _in_list(column: str, values: list[str]) -> str:
    quoted = ", ".join(f"'{v}'" for v in values)
    return f"{column} IN ({quoted})"


class User(Base):
    __tablename__ = "users"
    __table_args__ = (
        CheckConstraint("length(username) >= 3 AND length(username) <= 20", name="username_length"),
        CheckConstraint("username_key = lower(username)", name="username_key_lower"),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    username: Mapped[str] = mapped_column(String(20), nullable=False)
    # Lower-cased copy of username. The unique constraint on it makes usernames
    # case-insensitively unique on every database.
    username_key: Mapped[str] = mapped_column(String(20), nullable=False, unique=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    samples: Mapped[list[WaterSample]] = relationship(
        back_populates="user", cascade="all, delete-orphan", passive_deletes=True
    )
    appliances: Mapped[list[Appliance]] = relationship(
        back_populates="user", cascade="all, delete-orphan", passive_deletes=True
    )


class WaterSample(Base):
    __tablename__ = "water_samples"
    __table_args__ = (
        CheckConstraint(_range("ph", "ph"), name="ph_range"),
        CheckConstraint(_range("tds", "tds"), name="tds_range"),
        CheckConstraint(_range("total_hardness", "total_hardness"), name="total_hardness_range"),
        CheckConstraint(
            _range("calcium_hardness", "calcium_hardness", nullable=True),
            name="calcium_hardness_range",
        ),
        CheckConstraint(
            "calcium_hardness IS NULL OR calcium_hardness <= total_hardness",
            name="calcium_not_above_total",
        ),
        CheckConstraint(_range("iron", "iron"), name="iron_range"),
        CheckConstraint(_range("chloride", "chloride"), name="chloride_range"),
        CheckConstraint(_range("alkalinity", "alkalinity"), name="alkalinity_range"),
        CheckConstraint(_in_list("source_type", LIMITS["source_types"]), name="source_type_valid"),
        CheckConstraint(
            "(latitude IS NULL AND longitude IS NULL) OR "
            "(latitude IS NOT NULL AND longitude IS NOT NULL)",
            name="coords_together",
        ),
        CheckConstraint(
            "latitude IS NULL OR (latitude >= -90 AND latitude <= 90)", name="latitude_range"
        ),
        CheckConstraint(
            "longitude IS NULL OR (longitude >= -180 AND longitude <= 180)",
            name="longitude_range",
        ),
    )

    # The sample id is the only identifier exposed by the public API.
    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )

    ph: Mapped[float] = mapped_column(Float, nullable=False)
    tds: Mapped[float] = mapped_column(Float, nullable=False)
    total_hardness: Mapped[float] = mapped_column(Float, nullable=False)
    calcium_hardness: Mapped[float | None] = mapped_column(Float, nullable=True)
    iron: Mapped[float] = mapped_column(Float, nullable=False)
    chloride: Mapped[float] = mapped_column(Float, nullable=False)
    alkalinity: Mapped[float] = mapped_column(Float, nullable=False)

    state: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    district: Mapped[str] = mapped_column(String(96), nullable=False, index=True)
    source_type: Mapped[str] = mapped_column(String(16), nullable=False)
    sampled_on: Mapped[date] = mapped_column(Date, nullable=False, index=True)

    # Private. Rounded to 2 decimals before storage and never returned by the public API.
    latitude: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    longitude: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)

    # Set when the uploader ticks the required "this sample and district are public" box.
    public_notice_accepted_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now()
    )

    user: Mapped[User] = relationship(back_populates="samples")
    analyses: Mapped[list[Analysis]] = relationship(
        back_populates="sample", cascade="all, delete-orphan", passive_deletes=True
    )


class Appliance(Base):
    __tablename__ = "appliances"
    __table_args__ = (
        CheckConstraint(_in_list("kind", LIMITS["appliance_kinds"]), name="kind_valid"),
        CheckConstraint("capacity_litres IS NULL OR capacity_litres > 0", name="capacity_positive"),
        CheckConstraint(
            "set_temp_c IS NULL OR (set_temp_c >= 30 AND set_temp_c <= 100)", name="set_temp_range"
        ),
        CheckConstraint("uses_per_day IS NULL OR uses_per_day >= 0", name="uses_not_negative"),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    kind: Mapped[str] = mapped_column(String(16), nullable=False)
    label: Mapped[str] = mapped_column(String(60), nullable=False)
    capacity_litres: Mapped[float | None] = mapped_column(Float, nullable=True)
    set_temp_c: Mapped[float | None] = mapped_column(Float, nullable=True)
    uses_per_day: Mapped[int | None] = mapped_column(Integer, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    user: Mapped[User] = relationship(back_populates="appliances")


class Analysis(Base):
    __tablename__ = "analyses"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    sample_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("water_samples.id", ondelete="CASCADE"), nullable=False, index=True
    )
    calcium_assumed: Mapped[bool] = mapped_column(Boolean, nullable=False)
    engine_version: Mapped[str] = mapped_column(String(32), nullable=False)
    # Full result: indices, descaling intervals, dosing, treatment advice, assumptions, formulas.
    result: Mapped[dict[str, Any]] = mapped_column(JsonType, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    sample: Mapped[WaterSample] = relationship(back_populates="analyses")


class ReferenceData(Base):
    __tablename__ = "reference_data"
    __table_args__ = (
        UniqueConstraint("parameter", "standard", name="uq_reference_data_parameter_standard"),
        CheckConstraint(
            "permissible_max IS NULL OR acceptable_max IS NULL OR permissible_max >= acceptable_max",
            name="permissible_not_below_acceptable",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    parameter: Mapped[str] = mapped_column(String(40), nullable=False)
    unit: Mapped[str] = mapped_column(String(24), nullable=False)
    acceptable_min: Mapped[float | None] = mapped_column(Float, nullable=True)
    acceptable_max: Mapped[float | None] = mapped_column(Float, nullable=True)
    # Where a standard allows no relaxation, permissible_max equals acceptable_max.
    permissible_max: Mapped[float | None] = mapped_column(Float, nullable=True)
    standard: Mapped[str] = mapped_column(String(60), nullable=False)
    clause: Mapped[str | None] = mapped_column(String(120), nullable=True)
    source_name: Mapped[str] = mapped_column(String(200), nullable=False)
    source_url: Mapped[str | None] = mapped_column(String(300), nullable=True)
    region_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    # False until the value is checked against the published standard text.
    verified: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default=false())
