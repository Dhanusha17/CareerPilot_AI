from alembic import op
import sqlalchemy as sa
revision = 'cp20261212_job_feed'
down_revision = 'cp20261212_ai_usage'
branch_labels = None
depends_on = None

def upgrade():
    op.create_table('job_feed', sa.Column('id', sa.Integer(), primary_key=True), sa.Column('jobs', sa.JSON(), nullable=False), sa.Column('attempted_at', sa.DateTime(timezone=True)), sa.Column('updated_at', sa.DateTime(timezone=True)), sa.Column('status', sa.String(40), nullable=False))
    op.execute("INSERT INTO job_feed (id, jobs, status) VALUES (1, '[]', 'pending')")

def downgrade():
    op.drop_table('job_feed')
