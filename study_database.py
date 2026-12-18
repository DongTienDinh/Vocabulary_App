"""Store the vocabulary app's study state in one PostgreSQL transaction."""
from contextlib import contextmanager

import psycopg
from psycopg.types.json import Jsonb


@contextmanager
def study_session(database_url, *, writable=False):
    with psycopg.connect(database_url, connect_timeout=10) as connection:
        with connection.cursor() as cursor:
            # Vercel may run multiple processes. Coordinate updates in PostgreSQL.
            cursor.execute("SELECT pg_advisory_xact_lock(1405071524)")
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS bubu_study (
                    id integer PRIMARY KEY CHECK (id = 1),
                    data jsonb NOT NULL
                )
            """)
            cursor.execute("SELECT data FROM bubu_study WHERE id = 1")
            row = cursor.fetchone()
            state = row[0] if row else {"edits": {}, "attempts": []}
            yield state
            if writable:
                cursor.execute("""
                    INSERT INTO bubu_study (id, data) VALUES (1, %s)
                    ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data
                """, (Jsonb(state),))
