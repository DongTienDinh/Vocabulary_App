"""Store the vocabulary app's study state in one PostgreSQL transaction."""
from contextlib import contextmanager

import psycopg
from psycopg import sql
from psycopg.types.json import Jsonb


@contextmanager
def study_session(database_url, *, writable=False, guest=False):
    table = sql.Identifier("bubu_guest_study" if guest else "bubu_study")
    lock = 1405071525 if guest else 1405071524
    with psycopg.connect(database_url, connect_timeout=10) as connection:
        with connection.cursor() as cursor:
            # Vercel may run multiple processes. Coordinate updates in PostgreSQL.
            cursor.execute("SELECT pg_advisory_xact_lock(%s)", (lock,))
            cursor.execute(sql.SQL("""
                CREATE TABLE IF NOT EXISTS {} (
                    id integer PRIMARY KEY CHECK (id = 1),
                    data jsonb NOT NULL
                )
            """).format(table))
            cursor.execute(sql.SQL("SELECT data FROM {} WHERE id = 1").format(table))
            row = cursor.fetchone()
            state = row[0] if row else {"edits": {}, "attempts": []}
            yield state
            if writable:
                cursor.execute(sql.SQL("""
                    INSERT INTO {} (id, data) VALUES (1, %s)
                    ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data
                """).format(table), (Jsonb(state),))
