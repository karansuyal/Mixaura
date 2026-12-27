from alembic import context
from app.db import Base, engine

if context.is_offline_mode():
    context.configure(url=engine.url, target_metadata=Base.metadata, literal_binds=True)
    with context.begin_transaction(): context.run_migrations()
else:
    with engine.connect() as c:
        context.configure(connection=c, target_metadata=Base.metadata, render_as_batch=True)
        with context.begin_transaction(): context.run_migrations()
