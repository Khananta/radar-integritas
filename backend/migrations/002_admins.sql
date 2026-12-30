-- ============================================================================
-- RadarIntegritas - Tabel Admin & Akun Moderator Awal (002_admins.sql)
-- Catatan: Ganti password default sebelum deploy ke production.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Akun moderator awal untuk uji coba lokal:
-- Email    : admin@radarintegritas.id
-- Password : AdminRadar2026!
INSERT INTO admins (email, password_hash, name)
VALUES (
    'admin@radarintegritas.id',
    crypt('AdminRadar2026!', gen_salt('bf', 10)),
    'Tim Moderator RadarIntegritas'
)
ON CONFLICT (email) DO NOTHING;
