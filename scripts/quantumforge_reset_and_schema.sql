-- ==============================================================
-- QuantumForge0.0.3 — FULL DATABASE RESET + UPDATED SCHEMA
-- ==============================================================
-- Este script:
-- 1. Vacía todas las tablas (sin eliminar la base de datos).
-- 2. Recrea las tablas con el nuevo formato.
-- 3. Añade comentarios para documentación y compatibilidad futura.
-- ==============================================================


-- 🧨 1. VACIAR TODAS LAS TABLAS DEL ESQUEMA PUBLIC
DO
$$
DECLARE
    r RECORD;
BEGIN
    EXECUTE 'SET session_replication_role = replica';

    FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
        EXECUTE 'TRUNCATE TABLE public.' || quote_ident(r.tablename) || ' RESTART IDENTITY CASCADE;';
    END LOOP;

    EXECUTE 'SET session_replication_role = DEFAULT';
END
$$;