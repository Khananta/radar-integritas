-- ============================================================================
-- RadarIntegritas - Migrasi Awal PostgreSQL (001_init.sql)
-- Prinsip: Privacy by Design (tanpa kolom IP address atau device fingerprint)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- Tabel: reports (Laporan Isu Integritas Kampus)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mode TEXT NOT NULL DEFAULT 'anonim'
        CHECK (mode IN ('anonim', 'bernama')),
    reporter_name TEXT,
    reporter_contact TEXT,
    category TEXT NOT NULL
        CHECK (category IN (
            'ai_tanpa_transparansi',
            'free_rider',
            'joki_tugas',
            'plagiarisme_kode',
            'titip_absen',
            'manipulasi_sistem',
            'penyalahgunaan_dana',
            'nepotisme_ketidakadilan',
            'lainnya'
        )),
    scope TEXT NOT NULL
        CHECK (scope IN (
            'kelas',
            'laboratorium',
            'organisasi',
            'layanan_kampus'
        )),
    timeframe TEXT NOT NULL
        CHECK (timeframe IN (
            'minggu_ini',
            'bulan_ini',
            'semester_ini'
        )),
    urgency SMALLINT NOT NULL DEFAULT 3
        CHECK (urgency BETWEEN 1 AND 5),
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),
    support_count INTEGER NOT NULL DEFAULT 0
        CHECK (support_count >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reports_status ON reports (status);
CREATE INDEX IF NOT EXISTS idx_reports_category ON reports (category);
CREATE INDEX IF NOT EXISTS idx_reports_scope ON reports (scope);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports (created_at DESC);

-- ----------------------------------------------------------------------------
-- Tabel: action_items (Rencana Aksi Kolektif & Edukasi Kampus)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS action_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category TEXT NOT NULL
        CHECK (category IN (
            'ai_tanpa_transparansi',
            'free_rider',
            'joki_tugas',
            'plagiarisme_kode',
            'titip_absen',
            'manipulasi_sistem',
            'penyalahgunaan_dana',
            'nepotisme_ketidakadilan',
            'lainnya'
        )),
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    action_type TEXT NOT NULL DEFAULT 'gerakan'
        CHECK (action_type IN ('gerakan', 'edukasi')),
    status TEXT NOT NULL DEFAULT 'direncanakan'
        CHECK (status IN ('direncanakan', 'berjalan', 'selesai')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_action_items_status ON action_items (status);
CREATE INDEX IF NOT EXISTS idx_action_items_category ON action_items (category);
