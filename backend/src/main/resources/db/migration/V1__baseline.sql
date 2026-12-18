-- Baseline migration: starts the versioned migration history without creating business tables
-- (spec 001 has none). Later specs add their tables in new migrations; applied ones are never edited.
COMMENT ON SCHEMA public IS 'TiendaOnline';
