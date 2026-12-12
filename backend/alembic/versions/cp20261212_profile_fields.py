from alembic import op
import sqlalchemy as sa
revision = "cp20261212_profile_fields"
down_revision = "e0283057f42d"
branch_labels = None
depends_on = None

def upgrade():
    op.add_column("profiles", sa.Column("twelfth_percentage", sa.Float(), nullable=True))
    op.add_column("profiles", sa.Column("experience_years", sa.Float(), nullable=False, server_default="0"))

def downgrade():
    op.drop_column("profiles", "experience_years")
    op.drop_column("profiles", "twelfth_percentage")
