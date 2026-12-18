-- Creates the local role and databases used by TiendaOnline for development and tests.
--
-- Run it as a PostgreSQL superuser (for example `postgres`), passing the password you want
-- for the application role. Nothing is stored in this file:
--
--   psql -U postgres -h localhost -p <port> -v app_password='<your-password>' -f backend/db/setup-local.sql
--
-- It is safe to run more than once: the role and databases are created only if they are missing,
-- and the role password and database owners are always set to the expected values.

\set ON_ERROR_STOP on

-- Fail with a clear message when the password variable was not provided.
\if :{?app_password}
\else
DO $$ BEGIN RAISE EXCEPTION 'Missing variable: run psql with -v app_password=...'; END $$;
\endif

-- Application role: create it if missing, then always set the given password.
SELECT 'CREATE ROLE tienda_app LOGIN'
WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'tienda_app')
\gexec

SELECT format('ALTER ROLE tienda_app WITH LOGIN PASSWORD %L', :'app_password')
\gexec

-- Development database.
SELECT 'CREATE DATABASE tienda OWNER tienda_app'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'tienda')
\gexec

ALTER DATABASE tienda OWNER TO tienda_app;

-- Test database, kept separate from the development one.
SELECT 'CREATE DATABASE tienda_test OWNER tienda_app'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'tienda_test')
\gexec

ALTER DATABASE tienda_test OWNER TO tienda_app;

\echo 'Done: role tienda_app and databases tienda and tienda_test are ready.'
