# Product Requirements Document (PRD): RadarIntegritas

| Metadata | Detail |
| :--- | :--- |
| **Nama Produk** | RadarIntegritas (Portal Pemetaan Isu Kecurangan & Budaya Antikorupsi Kampus) |
| **Tipe Produk** | Web Application (Responsive Mobile-First, Separated FE/BE) |
| **Konteks** | Projek Sosial Mata Kuliah Pendidikan Kewarganegaraan |
| **Status** | Draft v1.1 (Arsitektur React + Vite & Go) |
| **Tim Pengembang** | Kelompok Projek Sosial Informatika, Universitas Telkom Purwokerto |

---

## 1. Latar Belakang & Masalah

Berdasarkan survei internal terhadap 48 mahasiswa aktif Program Studi Informatika Universitas Telkom Purwokerto:
- **Tingginya paparan kecurangan:** Penggunaan AI tanpa transparansi (97,9%), *free-rider* kerja kelompok (75,0%), jasa joki tugas (68,8%), penyalinan kode tanpa izin (66,7%), titip absen (58,3%), dan manipulasi sistem kampus (37,5%).
- **Niat melapor tinggi, tapi bersyarat:** Skor rata-rata niat *whistleblowing* berada di angka 3,79/5 dan melonjak menjadi **4,06/5** apabila anonimitas pelapor dijamin sepenuhnya.
- **Hambatan sosial yang dominan:** 60,4% alasan mahasiswa memilih diam berasal dari ketakutan dicap **"cepu"** / sanksi sosial (33,3%) dan rasa **solidaritas pertemanan** yang keliru (27,1%).
- **Minimnya kanal & keraguan tindak lanjut:** Pengetahuan tentang kanal pelaporan yang aman mendapat skor terendah (2,92/5), disertai keraguan laporan akan ditindak secara adil (3,58/5).
- **Modal moral yang kuat:** Mahasiswa sepakat bahwa manipulasi tugas adalah bibit budaya korupsi (4,42/5) dan solidaritas sejati adalah keberanian saling mengingatkan untuk jujur (4,42/5).

## 2. Tujuan Produk & Batasan (*Goals vs. Non-Goals*)

### Tujuan (*Goals*)
- Menyediakan kanal pelaporan yang aman, cepat, dan bebas stigma dengan pilihan mode **Anonim** atau **Bernama**.
- Mengubah laporan individual menjadi **data agregat** untuk mendeteksi pola dan tren kecurangan akademik maupun perilaku koruptif di lingkungan kampus.
- Menjadikan visualisasi data tersebut sebagai **landasan gerakan sosial** (kampanye literasi, edukasi nilai Pancasila, infografis, diskusi bersama ormawa/dosen).

### Bukan Tujuan (*Non-Goals*)
- **Bukan alat investigasi atau penindakan individu:** Platform ini tidak memproses sanksi akademik atau memverifikasi kasus perorangan untuk dihukum.
- **Bukan forum *spill* / perundungan (*doxxing*):** Sistem melarang pencantuman nama lengkap pelaku, NIM, atau tangkapan layar yang memperlihatkan identitas pribadi pihak lain di ruang publik.

## 3. Peran Pengguna (*User Roles*)

| Peran | Deskripsi | Hak Akses |
| :--- | :--- | :--- |
| **Publik / Mahasiswa** | Pengunjung yang ingin melihat tren isu, memberi validasi *"+1 Saya Juga Melihat"*, atau mengirim laporan. | Baca dashboard agregat, kirim laporan (anonim/bernama), validasi isu. |
| **Moderator / Admin** | Anggota tim projek sosial yang menjaga kebersihan dan keamanan data. | Login via JWT, akses `/admin/*`, review antrean laporan (`pending` -> `approved`/`rejected`), kelola pembaruan status gerakan. |

## 4. Kebutuhan Fungsional (*Functional Requirements*)

### A. Modul Pelaporan (`/lapor`)
- **FR-01 Dual-Mode Identitas:** Pengguna dapat memilih mode **Anonim** (tanpa login, tanpa meminta nama/NIM/email) atau **Bernama** (opsional mencantumkan nama/kontak untuk diskusi lanjutan bersama tim).
- **FR-02 Kategori Isu Terstruktur:**
  1. `ai_tanpa_transparansi` — Penggunaan AI tanpa transparansi
  2. `free_rider` — Numpang nama kelompok (*free-rider*)
  3. `joki_tugas` — Jasa joki tugas / ujian
  4. `plagiarisme_kode` — Menyalin kode/karya tanpa izin
  5. `titip_absen` — Titip absen perkuliahan
  6. `manipulasi_sistem` — Manipulasi sistem / data kampus
  7. `penyalahgunaan_dana` — Pungutan liar / penyalahgunaan dana organisasi *(non-akademik)*
  8. `nepotisme_ketidakadilan` — Nepotisme / ketidakadilan penilaian atau fasilitas
  9. `lainnya` — Lainnya
- **FR-03 Konteks Kejadian (Non-PII):** Pilihan waktu kejadian (Minggu ini / Bulan ini / Semester ini), lingkup umum (Kelas / Laboratorium / Organisasi / Layanan Kampus), tingkat urgensi, dan deskripsi singkat tanpa menyebut identitas pelaku.
- **FR-04 Peringatan Anti-Doxxing:** Banner pengingat wajib di atas kolom deskripsi agar pelapor tidak mencantumkan nama/NIM individu.

### B. Dashboard Sebaran Isu (`/`, `/radar`)
- **FR-05 Ringkasan Statistik Publik:** Total laporan valid, kategori isu teratas (*Top Issue*), dan tren laporan mingguan.
- **FR-06 Visualisasi & Filter:** Grafik batang/donat sebaran kategori isu serta filter berdasarkan rentang waktu dan lingkup (Akademik vs. Organisasi/Non-Akademik).
- **FR-07 Indikator Isu Prioritas:** Label otomatis (*Trending/Prioritas*) jika sebuah kategori mencapai ambang batas laporan tertentu dalam periode singkat (misal: ≥ 10 laporan dalam 14 hari).
- **FR-08 Validasi Kolektif (*"+1 Saya Juga Melihat Ini"*):** Tombol dukungan anonim pada isu yang sedang berlangsung (dibatasi 1x per sesi/perangkat) untuk memperkuat sinyal kolektif tanpa perlu menulis laporan baru.

### C. Hub Gerakan & Edukasi (`/gerakan`, `/edukasi`)
- **FR-09 Tindak Lanjut Kolektif:** Menampilkan rencana aksi atau kampanye kelompok berdasarkan isu prioritas yang terdeteksi dari data dashboard.
- **FR-10 Pojok Edukasi Pancasila & Integritas:** Artikel singkat mengenai makna solidaritas sejati, bahaya normalisasi kecurangan, serta kaitannya dengan SDGs nomor 16.

### D. Panel Moderasi Admin (`/admin/*`)
- **FR-11 Antrean Moderasi:** Admin meninjau laporan berstatus `pending` untuk memastikan bebas *spam*, kata kasar, atau *doxxing* sebelum disetujui (`approved`) agar masuk ke dashboard publik.
- **FR-12 Manajemen Gerakan:** Admin dapat memperbarui status dan catatan rencana aksi untuk tiap isu prioritas.

## 5. Sitemap & Alur Pengguna (*User Journey*)

- `/` — Beranda & Ringkasan RadarIntegritas (grafik cepat + tombol utama "Lapor Isu")
- `/lapor` — Formulir pelaporan (Anonim / Bernama)
- `/radar` — Eksplorasi data lengkap, filter isu, & tombol *"+1 Saya Juga Melihat"*
- `/gerakan` — Daftar isu prioritas dan rencana aksi sosial yang sedang dijalankan
- `/edukasi` — Konten singkat Pancasila, antikorupsi kampus, & penjelasan anti-stigma "cepu"
- `/masuk` — Halaman login khusus moderator/admin
- `/admin` — Dashboard moderasi laporan & kelola status gerakan

## 6. Rancangan Basis Data (PostgreSQL)

### Tabel `admins`
- `id` (`uuid`, PK)
- `email` (`text`, unique)
- `password_hash` (`text` — bcrypt)
- `name` (`text`)
- `created_at` (`timestamptz`)

### Tabel `reports`
- `id` (`uuid`, PK)
- `mode` (`text`: `anonim` | `bernama`)
- `reporter_name` (`text`, nullable — hanya terisi jika mode `bernama`, **tidak diekspos ke publik**)
- `reporter_contact` (`text`, nullable — hanya untuk admin)
- `category` (`text`, enum kategori FR-02)
- `scope` (`text`: `kelas` | `laboratorium` | `organisasi` | `layanan_kampus`)
- `timeframe` (`text`: `minggu_ini` | `bulan_ini` | `semester_ini`)
- `urgency` (`int2`: 1–5)
- `description` (`text` — sudah disaring bebas PII oleh admin sebelum tayang)
- `status` (`text`: `pending` | `approved` | `rejected`, default: `pending`)
- `created_at` (`timestamptz`)

### Tabel `issue_validations`
- `id` (`uuid`, PK)
- `category` (`text`)
- `session_token` (`text` — hash anonim untuk mencegah spam klik berulang)
- `created_at` (`timestamptz`)

### Tabel `action_plans`
- `id` (`uuid`, PK)
- `category` (`text`)
- `title` (`text`)
- `summary` (`text`)
- `status` (`text`: `direncanakan` | `berjalan` | `selesai`)
- `updated_at` (`timestamptz`)

## 7. Kontrak API Utama (REST API — Go Backend)

- `GET /api/v1/radar/summary` — Statistik agregat publik (total laporan, top issue, sebaran kategori, tren mingguan)
- `GET /api/v1/reports/public` — Daftar ringkas deskripsi isu berstatus `approved` (tanpa kolom identitas)
- `POST /api/v1/reports` — Kirim laporan baru (status dipaksa `pending` di server)
- `POST /api/v1/validations` — Tambah validasi *"+1 Saya Juga Melihat Ini"*
- `GET /api/v1/action-plans` — Daftar rencana aksi sosial
- `POST /api/v1/auth/login` — Login admin (mengembalikan JWT)
- `GET /api/v1/admin/reports` — Antrean laporan untuk moderasi *(protected JWT)*
- `PATCH /api/v1/admin/reports/:id/status` — Setujui / tolak laporan *(protected JWT)*
- `POST /api/v1/admin/action-plans` & `PATCH /api/v1/admin/action-plans/:id` — Kelola rencana gerakan *(protected JWT)*

## 8. Kebutuhan Non-Fungsional (Keamanan, Privasi & Etika)

- **Privacy by Design:** Pada endpoint `POST /api/v1/reports` mode `anonim`, logger server Go **tidak boleh** mencatat alamat IP, user-agent lengkap, atau identitas pelacak pengguna ke database maupun file log.
- **Anti-Spam & CORS:** Terapkan *rate limiting* di middleware Go serta konfigurasi CORS ketat hanya untuk domain frontend.
- **Responsif & Aksesibel:** Tampilan *mobile-first* (minimal 360px) karena mayoritas mahasiswa akan mengakses via QR Code di kelas atau grup chat.

## 9. Tumpukan Teknologi

| Bagian | Teknologi |
| :--- | :--- |
| Frontend (FE) | React + Vite + TypeScript + Tailwind CSS |
| Library Pendukung FE | Recharts, `lucide-react`, React Router, Zod + React Hook Form |
| Backend (BE) | Go (Golang) + Fiber (atau Gin) |
| Database | PostgreSQL (dikelola lewat GORM atau `pgx`/`sqlc`) |
| Autentikasi Admin | JWT (`golang-jwt`) + `bcrypt` |
| Deploy | Vercel / Cloudflare Pages (FE) + Railway / Render / VPS (BE) + Supabase/Neon PostgreSQL |

## 10. Rencana Tahap (*Milestones*)

1. **Tahap 1 (MVP):** Setup monorepo (`frontend/` & `backend/`), migrasi PostgreSQL, API `POST /reports` & `GET /radar/summary`, form `/lapor`, serta dashboard publik `/` & `/radar`.
2. **Tahap 2 (Moderasi & Validasi):** Auth JWT admin, panel `/admin` untuk moderasi laporan, dan fitur *"+1 Saya Juga Melihat Ini"*.
3. **Tahap 3 (Gerakan & Edukasi):** Halaman `/gerakan` dan `/edukasi` sebagai landasan kampanye sosial projek kewarganegaraan.

## 11. Metrik Keberhasilan (KPI)

- Jumlah laporan valid terkumpul selama periode uji coba (target awal: ≥ 30 laporan/validasi).
- Persentase laporan yang disetujui moderasi (bebas *spam* dan bebas *doxxing*).
- Terbentuknya minimal 1–2 aksi nyata (kampanye edukasi, poster, diskusi, atau draf rekomendasi ke prodi/ormawa) berdasarkan data isu teratas.