"""initial schema and BIS reference seed

Revision ID: 0001
Revises:
Create Date: 2026-11-23
"""
from __future__ import annotations

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None

JSON_TYPE = sa.JSON().with_variant(postgresql.JSONB(), "postgresql")
NOW = sa.func.now()


def _ts(name: str, **kw: object) -> sa.Column:
    return sa.Column(name, sa.DateTime(timezone=True), **kw)  # type: ignore[arg-type]


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("username", sa.String(length=20), nullable=False),
        sa.Column("username_key", sa.String(length=20), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        _ts("created_at", nullable=False, server_default=NOW),
        sa.CheckConstraint(
            "length(username) >= 3 AND length(username) <= 20",
            name=op.f("ck_users_username_length"),
        ),
        sa.CheckConstraint(
            "username_key = lower(username)", name=op.f("ck_users_username_key_lower")
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_users")),
        sa.UniqueConstraint("username_key", name=op.f("uq_users_username_key")),
    )

    op.create_table(
        "water_samples",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("ph", sa.Float(), nullable=False),
        sa.Column("tds", sa.Float(), nullable=False),
        sa.Column("total_hardness", sa.Float(), nullable=False),
        sa.Column("calcium_hardness", sa.Float(), nullable=True),
        sa.Column("iron", sa.Float(), nullable=False),
        sa.Column("chloride", sa.Float(), nullable=False),
        sa.Column("alkalinity", sa.Float(), nullable=False),
        sa.Column("state", sa.String(length=64), nullable=False),
        sa.Column("district", sa.String(length=96), nullable=False),
        sa.Column("source_type", sa.String(length=16), nullable=False),
        sa.Column("sampled_on", sa.Date(), nullable=False),
        sa.Column("latitude", sa.Numeric(5, 2), nullable=True),
        sa.Column("longitude", sa.Numeric(5, 2), nullable=True),
        _ts("public_notice_accepted_at", nullable=False),
        _ts("created_at", nullable=False, server_default=NOW),
        _ts("updated_at", nullable=False, server_default=NOW),
        sa.CheckConstraint("ph >= 0 AND ph <= 14", name=op.f("ck_water_samples_ph_range")),
        sa.CheckConstraint("tds >= 0 AND tds <= 50000", name=op.f("ck_water_samples_tds_range")),
        sa.CheckConstraint(
            "total_hardness >= 0 AND total_hardness <= 10000",
            name=op.f("ck_water_samples_total_hardness_range"),
        ),
        sa.CheckConstraint(
            "calcium_hardness IS NULL OR "
            "(calcium_hardness >= 0 AND calcium_hardness <= 10000)",
            name=op.f("ck_water_samples_calcium_hardness_range"),
        ),
        sa.CheckConstraint(
            "calcium_hardness IS NULL OR calcium_hardness <= total_hardness",
            name=op.f("ck_water_samples_calcium_not_above_total"),
        ),
        sa.CheckConstraint("iron >= 0 AND iron <= 50", name=op.f("ck_water_samples_iron_range")),
        sa.CheckConstraint(
            "chloride >= 0 AND chloride <= 20000", name=op.f("ck_water_samples_chloride_range")
        ),
        sa.CheckConstraint(
            "alkalinity >= 0 AND alkalinity <= 5000",
            name=op.f("ck_water_samples_alkalinity_range"),
        ),
        sa.CheckConstraint(
            "source_type IN ('tap', 'borewell', 'filtered', 'tanker', 'river', 'other')",
            name=op.f("ck_water_samples_source_type_valid"),
        ),
        sa.CheckConstraint(
            "(latitude IS NULL AND longitude IS NULL) OR "
            "(latitude IS NOT NULL AND longitude IS NOT NULL)",
            name=op.f("ck_water_samples_coords_together"),
        ),
        sa.CheckConstraint(
            "latitude IS NULL OR (latitude >= -90 AND latitude <= 90)",
            name=op.f("ck_water_samples_latitude_range"),
        ),
        sa.CheckConstraint(
            "longitude IS NULL OR (longitude >= -180 AND longitude <= 180)",
            name=op.f("ck_water_samples_longitude_range"),
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            name=op.f("fk_water_samples_user_id_users"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_water_samples")),
    )
    op.create_index(op.f("ix_water_samples_user_id"), "water_samples", ["user_id"])
    op.create_index(op.f("ix_water_samples_state"), "water_samples", ["state"])
    op.create_index(op.f("ix_water_samples_district"), "water_samples", ["district"])
    op.create_index(op.f("ix_water_samples_sampled_on"), "water_samples", ["sampled_on"])

    op.create_table(
        "appliances",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("kind", sa.String(length=16), nullable=False),
        sa.Column("label", sa.String(length=60), nullable=False),
        sa.Column("capacity_litres", sa.Float(), nullable=True),
        sa.Column("set_temp_c", sa.Float(), nullable=True),
        sa.Column("uses_per_day", sa.Integer(), nullable=True),
        _ts("created_at", nullable=False, server_default=NOW),
        sa.CheckConstraint(
            "kind IN ('kettle', 'geyser')", name=op.f("ck_appliances_kind_valid")
        ),
        sa.CheckConstraint(
            "capacity_litres IS NULL OR capacity_litres > 0",
            name=op.f("ck_appliances_capacity_positive"),
        ),
        sa.CheckConstraint(
            "set_temp_c IS NULL OR (set_temp_c >= 30 AND set_temp_c <= 100)",
            name=op.f("ck_appliances_set_temp_range"),
        ),
        sa.CheckConstraint(
            "uses_per_day IS NULL OR uses_per_day >= 0",
            name=op.f("ck_appliances_uses_not_negative"),
        ),
        sa.ForeignKeyConstraint(
            ["user_id"], ["users.id"], name=op.f("fk_appliances_user_id_users"), ondelete="CASCADE"
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_appliances")),
    )
    op.create_index(op.f("ix_appliances_user_id"), "appliances", ["user_id"])

    op.create_table(
        "analyses",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("sample_id", sa.Uuid(), nullable=False),
        sa.Column("calcium_assumed", sa.Boolean(), nullable=False),
        sa.Column("engine_version", sa.String(length=32), nullable=False),
        sa.Column("result", JSON_TYPE, nullable=False),
        _ts("created_at", nullable=False, server_default=NOW),
        sa.ForeignKeyConstraint(
            ["sample_id"],
            ["water_samples.id"],
            name=op.f("fk_analyses_sample_id_water_samples"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_analyses")),
    )
    op.create_index(op.f("ix_analyses_sample_id"), "analyses", ["sample_id"])

    reference_data = op.create_table(
        "reference_data",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("parameter", sa.String(length=40), nullable=False),
        sa.Column("unit", sa.String(length=24), nullable=False),
        sa.Column("acceptable_min", sa.Float(), nullable=True),
        sa.Column("acceptable_max", sa.Float(), nullable=True),
        sa.Column("permissible_max", sa.Float(), nullable=True),
        sa.Column("standard", sa.String(length=60), nullable=False),
        sa.Column("clause", sa.String(length=120), nullable=True),
        sa.Column("source_name", sa.String(length=200), nullable=False),
        sa.Column("source_url", sa.String(length=300), nullable=True),
        sa.Column("region_notes", sa.Text(), nullable=True),
        sa.Column("verified", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.CheckConstraint(
            "permissible_max IS NULL OR acceptable_max IS NULL OR permissible_max >= acceptable_max",
            name=op.f("ck_reference_data_permissible_not_below_acceptable"),
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_reference_data")),
        sa.UniqueConstraint("parameter", "standard", name="uq_reference_data_parameter_standard"),
    )

    standard = "IS 10500:2012"
    source = "Bureau of Indian Standards, IS 10500:2012 Drinking Water Specification (second revision)"
    brief_note = (
        "Value taken from the project brief. Not yet checked against the published standard "
        "text, so verified is false. Check the limit and any footnotes before release."
    )
    no_relax = " The standard is expected to allow no relaxation for this parameter."
    reference_data_rows = [
        ("ph", "pH units", 6.5, 8.5, 8.5, brief_note + no_relax),
        ("tds", "mg/L", None, 500.0, 2000.0, brief_note),
        ("total_hardness", "mg/L as CaCO3", None, 200.0, 600.0, brief_note),
        ("chloride", "mg/L", None, 250.0, 1000.0, brief_note),
        ("iron", "mg/L", None, 0.3, 0.3, brief_note + no_relax),
        ("alkalinity", "mg/L as CaCO3", None, 200.0, 600.0, brief_note),
    ]
    op.bulk_insert(
        reference_data,
        [
            {
                "parameter": p,
                "unit": u,
                "acceptable_min": amin,
                "acceptable_max": amax,
                "permissible_max": pmax,
                "standard": standard,
                "clause": None,
                "source_name": source,
                "source_url": None,
                "region_notes": note,
                "verified": False,
            }
            for p, u, amin, amax, pmax, note in reference_data_rows
        ],
    )


def downgrade() -> None:
    op.drop_table("reference_data")
    op.drop_index(op.f("ix_analyses_sample_id"), table_name="analyses")
    op.drop_table("analyses")
    op.drop_index(op.f("ix_appliances_user_id"), table_name="appliances")
    op.drop_table("appliances")
    op.drop_index(op.f("ix_water_samples_sampled_on"), table_name="water_samples")
    op.drop_index(op.f("ix_water_samples_district"), table_name="water_samples")
    op.drop_index(op.f("ix_water_samples_state"), table_name="water_samples")
    op.drop_index(op.f("ix_water_samples_user_id"), table_name="water_samples")
    op.drop_table("water_samples")
    op.drop_table("users")
