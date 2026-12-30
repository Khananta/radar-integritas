-- ============================================================================
-- RadarIntegritas - Data Dummy Awal (seed.sql)
-- Catatan: Seluruh deskripsi bersifat agregat/non-PII (bebas nama & NIM).
-- Proporsi kategori mengacu pada temuan survei internal PRD.
-- ============================================================================

INSERT INTO reports (
    mode,
    reporter_name,
    reporter_contact,
    category,
    scope,
    timeframe,
    urgency,
    description,
    status,
    support_count,
    created_at,
    updated_at
) VALUES
-- 1. ai_tanpa_transparansi (isu dominan)
(
    'anonim', NULL, NULL,
    'ai_tanpa_transparansi', 'kelas', 'minggu_ini', 4,
    'Pengumpulan laporan praktikum dan esai mata kuliah teori menggunakan hasil generate AI mentah tanpa sitasi atau deklarasi penggunaan.',
    'approved', 24,
    NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'
),
(
    'anonim', NULL, NULL,
    'ai_tanpa_transparansi', 'laboratorium', 'minggu_ini', 4,
    'Kode proyek modul praktikum disalin langsung dari LLM tanpa pemahaman alur logika sehingga saat demo kelompok tidak bisa menjelaskan fungsi dasar.',
    'approved', 19,
    NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'
),
(
    'bernama', 'Mahasiswa Informatika A', 'mahasiswa.a@example.edu',
    'ai_tanpa_transparansi', 'kelas', 'bulan_ini', 3,
    'Belum ada pedoman seragam antar-dosen mengenai batas wajar penggunaan AI dalam tugas makalah, sehingga memicu ketimpangan penilaian.',
    'approved', 15,
    NOW() - INTERVAL '6 days', NOW() - INTERVAL '6 days'
),
(
    'anonim', NULL, NULL,
    'ai_tanpa_transparansi', 'kelas', 'bulan_ini', 4,
    'Presentasi tugas besar masih berisi istilah dan referensi fiktif hasil halusinasi AI yang tidak diverifikasi ulang.',
    'approved', 12,
    NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days'
),
(
    'anonim', NULL, NULL,
    'ai_tanpa_transparansi', 'laboratorium', 'semester_ini', 3,
    'Jawaban kuis esai daring mayoritas memiliki struktur kalimat identik dari alat bantu AI generatif.',
    'approved', 11,
    NOW() - INTERVAL '16 days', NOW() - INTERVAL '16 days'
),

-- 2. free_rider (numpang nama kelompok)
(
    'anonim', NULL, NULL,
    'free_rider', 'kelas', 'minggu_ini', 5,
    'Dalam tugas proyek akhir semester, ada anggota kelompok yang tidak pernah hadir rapat maupun berkontribusi commit kode hingga mendekati tenggat.',
    'approved', 27,
    NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'
),
(
    'anonim', NULL, NULL,
    'free_rider', 'laboratorium', 'bulan_ini', 4,
    'Rekan satu kelompok tetap meminta namanya dicantumkan di laporan akhir meskipun tidak mengerjakan bagian tugas yang sudah disepakati.',
    'approved', 18,
    NOW() - INTERVAL '8 days', NOW() - INTERVAL '8 days'
),
(
    'bernama', 'Perwakilan Kelas B', 'perwakilan.b@example.edu',
    'free_rider', 'kelas', 'semester_ini', 4,
    'Mahasiswa merasa sungkan melaporkan anggota pasif karena takut merusak pertemanan atau dicap tidak solid.',
    'approved', 14,
    NOW() - INTERVAL '14 days', NOW() - INTERVAL '14 days'
),
(
    'anonim', NULL, NULL,
    'free_rider', 'organisasi', 'bulan_ini', 3,
    'Pembagian beban kerja kepanitiaan acara kampus hanya bertumpu pada sebagian kecil anggota aktif.',
    'approved', 9,
    NOW() - INTERVAL '20 days', NOW() - INTERVAL '20 days'
),

-- 3. joki_tugas
(
    'anonim', NULL, NULL,
    'joki_tugas', 'kelas', 'minggu_ini', 5,
    'Beredar penawaran jasa pengerjaan tugas pemrograman dan laporan praktikum secara terbuka melalui grup pesan tidak resmi.',
    'approved', 21,
    NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'
),
(
    'anonim', NULL, NULL,
    'joki_tugas', 'laboratorium', 'bulan_ini', 5,
    'Beberapa tugas besar dikerjakan oleh pihak eksternal berbayar sehingga mahasiswa bersangkutan tidak menguasai materi prasyarat.',
    'approved', 16,
    NOW() - INTERVAL '11 days', NOW() - INTERVAL '11 days'
),
(
    'anonim', NULL, NULL,
    'joki_tugas', 'kelas', 'semester_ini', 4,
    'Promosi akun jasa joki ujian daring muncul menjelang pekan UTS di media sosial mahasiswa.',
    'approved', 10,
    NOW() - INTERVAL '22 days', NOW() - INTERVAL '22 days'
),

-- 4. plagiarisme_kode
(
    'anonim', NULL, NULL,
    'plagiarisme_kode', 'laboratorium', 'minggu_ini', 4,
    'Salinan repositori kode dari angkatan sebelumnya atau rekan kelas lain dikumpulkan ulang hanya dengan mengganti nama variabel.',
    'approved', 14,
    NOW() - INTERVAL '4 days', NOW() - INTERVAL '4 days'
),
(
    'anonim', NULL, NULL,
    'plagiarisme_kode', 'kelas', 'bulan_ini', 3,
    'Karya desain antarmuka dan kode sumber tugas mingguan disalin tanpa izin dari hasil kerja kelompok lain.',
    'approved', 8,
    NOW() - INTERVAL '13 days', NOW() - INTERVAL '13 days'
),

-- 5. titip_absen
(
    'anonim', NULL, NULL,
    'titip_absen', 'kelas', 'minggu_ini', 3,
    'Praktik pemindaian QR presensi oleh teman sekelas bagi mahasiswa yang tidak hadir fisik masih sering terjadi pada kelas pagi.',
    'approved', 17,
    NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days'
),
(
    'anonim', NULL, NULL,
    'titip_absen', 'kelas', 'bulan_ini', 3,
    'Tangkapan layar kode presensi dibagikan ke grup kelas agar yang tidak hadir tetap tercatat masuk.',
    'approved', 13,
    NOW() - INTERVAL '18 days', NOW() - INTERVAL '18 days'
),

-- 6. manipulasi_sistem
(
    'anonim', NULL, NULL,
    'manipulasi_sistem', 'layanan_kampus', 'bulan_ini', 5,
    'Ditemukan celah manipulasi data jam kegiatan/poin keaktifan agar memenuhi syarat administrasi tanpa pelaksanaan riil.',
    'approved', 11,
    NOW() - INTERVAL '7 days', NOW() - INTERVAL '7 days'
),
(
    'anonim', NULL, NULL,
    'manipulasi_sistem', 'kelas', 'semester_ini', 4,
    'Pengubahan tanggal/waktu unggahan tugas atau manipulasi metadata file agar terlihat dikumpulkan tepat waktu.',
    'approved', 7,
    NOW() - INTERVAL '25 days', NOW() - INTERVAL '25 days'
),

-- 7. penyalahgunaan_dana (pungli / dana organisasi)
(
    'anonim', NULL, NULL,
    'penyalahgunaan_dana', 'organisasi', 'bulan_ini', 5,
    'Laporan pertanggungjawaban dana iuran kegiatan himpunan tidak dipublikasikan secara transparan kepada anggota.',
    'approved', 13,
    NOW() - INTERVAL '9 days', NOW() - INTERVAL '9 days'
),
(
    'anonim', NULL, NULL,
    'penyalahgunaan_dana', 'organisasi', 'semester_ini', 4,
    'Adanya pungutan tambahan berkedok uang kas wajib di luar ketentuan resmi tanpa rincian penggunaan dana.',
    'approved', 9,
    NOW() - INTERVAL '27 days', NOW() - INTERVAL '27 days'
),

-- 8. nepotisme_ketidakadilan
(
    'anonim', NULL, NULL,
    'nepotisme_ketidakadilan', 'organisasi', 'bulan_ini', 4,
    'Rekrutmen panitia inti kegiatan kampus terkesan tertutup dan memprioritaskan lingkaran pertemanan dekat.',
    'approved', 8,
    NOW() - INTERVAL '12 days', NOW() - INTERVAL '12 days'
),

-- 9. lainnya
(
    'anonim', NULL, NULL,
    'lainnya', 'layanan_kampus', 'semester_ini', 2,
    'Kurangnya informasi kanal pengaduan resmi yang aman membuat mahasiswa ragu menyampaikan keluhan etika layanan.',
    'approved', 6,
    NOW() - INTERVAL '28 days', NOW() - INTERVAL '28 days'
),

-- Data antrean moderasi (pending & rejected) untuk simulasi panel Admin
(
    'anonim', NULL, NULL,
    'free_rider', 'kelas', 'minggu_ini', 4,
    'Beberapa anggota kelompok proyek basis data sulit dihubungi menjelang presentasi akhir.',
    'pending', 0,
    NOW() - INTERVAL '4 hours', NOW() - INTERVAL '4 hours'
),
(
    'anonim', NULL, NULL,
    'joki_tugas', 'laboratorium', 'minggu_ini', 5,
    'Terdapat tawaran jasa pembuatan aplikasi tugas akhir lewat pesan siaran anonim.',
    'pending', 0,
    NOW() - INTERVAL '1 hour', NOW() - INTERVAL '1 hour'
),
(
    'anonim', NULL, NULL,
    'lainnya', 'kelas', 'minggu_ini', 1,
    'Laporan uji coba berisi spam dan kata tidak pantas yang ditolak oleh moderator.',
    'rejected', 0,
    NOW() - INTERVAL '15 days', NOW() - INTERVAL '15 days'
);

-- ----------------------------------------------------------------------------
-- Data Dummy: action_items (Rencana Aksi Kolektif & Edukasi Pancasila)
-- ----------------------------------------------------------------------------
INSERT INTO action_items (
    category,
    title,
    summary,
    action_type,
    status,
    created_at,
    updated_at
) VALUES
(
    'ai_tanpa_transparansi',
    'Kampanye Etika & Deklarasi Penggunaan AI di Tugas Kuliah',
    'Menyusun panduan praktis cara mencantumkan prompt dan kontribusi AI secara jujur pada makalah serta proyek pemrograman, lalu mengusulkannya sebagai template kelas.',
    'gerakan',
    'berjalan',
    NOW() - INTERVAL '7 days',
    NOW() - INTERVAL '1 day'
),
(
    'free_rider',
    'Inisiatif Peer-Review Kontribusi Kelompok (Log Kontribusi)',
    'Mendorong penggunaan lembar log pembagian tugas dan riwayat commit Git yang transparan agar tidak ada anggota yang menumpang nama maupun merasa terintimidasi.',
    'gerakan',
    'berjalan',
    NOW() - INTERVAL '10 days',
    NOW() - INTERVAL '2 days'
),
(
    'joki_tugas',
    'Diskusi Terbuka & Infografis Bahaya Normalisasi Joki Tugas',
    'Menyelenggarakan diskusi lintas angkatan bersama dosen pengampu mengenai dampak joki terhadap kompetensi lulusan serta kaitannya dengan SDGs poin 16.',
    'edukasi',
    'direncanakan',
    NOW() - INTERVAL '5 days',
    NOW() - INTERVAL '5 days'
),
(
    'penyalahgunaan_dana',
    'Mendorong Standar Laporan Keuangan Terbuka Organisasi Mahasiswa',
    'Menyiapkan format ringkasan transparansi pemasukan dan pengeluaran kegiatan ormawa yang dapat diakses mahasiswa secara berkala.',
    'gerakan',
    'direncanakan',
    NOW() - INTERVAL '4 days',
    NOW() - INTERVAL '4 days'
),
(
    'titip_absen',
    'Edukasi Nilai Pancasila: Solidaritas Sejati Bukan Melindungi Kecurangan',
    'Konten artikel dan poster kampanye untuk mematahkan stigma "cepu" serta mengajak mahasiswa saling mengingatkan dalam kejujuran akademik.',
    'edukasi',
    'selesai',
    NOW() - INTERVAL '18 days',
    NOW() - INTERVAL '12 days'
);
