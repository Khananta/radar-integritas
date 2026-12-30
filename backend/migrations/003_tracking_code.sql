-- ============================================================================
-- RadarIntegritas - Tambah Kolom Kode Laporan (003_tracking_code.sql)
-- Memungkinkan pelapor mengecek status laporannya tanpa akun/login (bebas PII).
-- ============================================================================

ALTER TABLE reports
ADD COLUMN IF NOT EXISTS tracking_code TEXT;

-- Isi tracking_code untuk laporan lama yang belum memilikinya
UPDATE reports
SET tracking_code = 'RI-' || TO_CHAR(created_at, 'YYYY') || '-' || UPPER(SUBSTRING(REPLACE(id::text, '-', ''), 1, 6))
WHERE tracking_code IS NULL;

ALTER TABLE reports
ALTER COLUMN tracking_code SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_reports_tracking_code ON reports (tracking_code);
