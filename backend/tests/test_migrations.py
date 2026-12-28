from __future__ import annotations

from pathlib import Path

import pytest

pytest.importorskip("sqlalchemy")
pytest.importorskip("alembic.autogenerate")

from alembic import command  # noqa: E402
from alembic.autogenerate import compare_metadata  # noqa: E402
from alembic.config import Config  # noqa: E402
from alembic.migration import MigrationContext  # noqa: E402
from sqlalchemy import create_engine, inspect, text  # noqa: E402

from app.models import Base  # noqa: E402

BACKEND = Path(__file__).resolve().parents[1]


def _config(url: str) -> Config:
    cfg = Config(str(BACKEND / "alembic.ini"))
    cfg.set_main_option("script_location", str(BACKEND / "alembic"))
    cfg.set_main_option("sqlalchemy.url", url)
    return cfg


def test_upgrade_matches_models_and_downgrade_is_clean(tmp_path: Path) -> None:
    url = f"sqlite+pysqlite:///{tmp_path / 'm.sqlite'}"
    cfg = _config(url)
    command.upgrade(cfg, "head")

    engine = create_engine(url)
    with engine.connect() as conn:
        diff = compare_metadata(MigrationContext.configure(conn), Base.metadata)
        assert diff == []

        names = set(inspect(conn).get_table_names())
        assert {"users", "water_samples", "appliances", "analyses", "reference_data"} <= names

        indexed = {
            col
            for ix in inspect(conn).get_indexes("water_samples")
            for col in ix["column_names"]
        }
        assert {"state", "district", "sampled_on"} <= indexed

        rows = conn.execute(
            text("SELECT parameter, acceptable_max, permissible_max, verified FROM reference_data")
        ).all()
        by_name = {r[0]: r for r in rows}
        assert set(by_name) == {"ph", "tds", "total_hardness", "chloride", "iron", "alkalinity"}
        assert by_name["tds"][1:3] == (500.0, 2000.0)
        assert all(r[3] for r in rows)

    command.downgrade(cfg, "base")
    with engine.connect() as conn:
        remaining = set(inspect(conn).get_table_names()) - {"alembic_version"}
        assert remaining == set()
