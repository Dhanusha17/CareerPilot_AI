from alembic import op
import sqlalchemy as sa
revision = "cp20261212_ai_usage"
down_revision = "cp20261212_profile_fields"
branch_labels = None
depends_on = None

def upgrade():
    op.create_table("ai_usage", sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), primary_key=True), sa.Column("usage_day", sa.Date(), primary_key=True), sa.Column("requests", sa.Integer(), nullable=False))

def downgrade():
    op.drop_table("ai_usage")
