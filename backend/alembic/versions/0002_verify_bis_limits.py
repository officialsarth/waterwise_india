"""Mark the six BIS IS 10500:2012 limits as checked against the published text.

Revision ID: 0002
Revises: 0001
"""

import sqlalchemy as sa
from alembic import op

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None

SOURCE_URL = "https://consumerhelpline.gov.in/public/assets/docs/bis/IS10500-2012.pdf"
CHECKED = "Checked against the published standard text on 25 November 2026."
IMPL = (
    " The standard recommends that the acceptable limit is implemented, and the permissible "
    "limit applies only where no alternative source is available."
)
NO_RELAX = " No relaxation is allowed in the absence of an alternate source."

# parameter: (clause, note)
ROWS = {
    "ph": ("Table 1, serial iii", CHECKED + NO_RELAX),
    "tds": ("Table 1, serial vi", CHECKED + IMPL),
    "total_hardness": ("Table 2, serial xxiii", CHECKED + IMPL),
    "chloride": ("Table 2, serial viii", CHECKED + IMPL),
    "iron": (
        "Table 2, serial xii",
        CHECKED + NO_RELAX + " Total of manganese and iron must not exceed 0.3 mg/L.",
    ),
    "alkalinity": ("Table 2, serial xxii", CHECKED + IMPL),
}

OLD_NOTE = (
    "Value taken from the project brief. Not yet checked against the published standard "
    "text, so verified is false. Check the limit and any footnotes before release."
)


def upgrade() -> None:
    table = sa.table(
        "reference_data",
        sa.column("parameter", sa.String),
        sa.column("clause", sa.String),
        sa.column("source_url", sa.String),
        sa.column("region_notes", sa.Text),
        sa.column("verified", sa.Boolean),
    )
    for parameter, (clause, note) in ROWS.items():
        op.execute(
            table.update()
            .where(table.c.parameter == parameter)
            .values(clause=clause, source_url=SOURCE_URL, region_notes=note, verified=True)
        )


def downgrade() -> None:
    table = sa.table(
        "reference_data",
        sa.column("clause", sa.String),
        sa.column("source_url", sa.String),
        sa.column("region_notes", sa.Text),
        sa.column("verified", sa.Boolean),
    )
    op.execute(
        table.update().values(clause=None, source_url=None, region_notes=OLD_NOTE, verified=False)
    )
