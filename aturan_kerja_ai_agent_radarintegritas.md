# AGENT.md: Aturan Kerja untuk AI Agent / Developer

Dokumen ini wajib dibaca dan dipatuhi oleh setiap AI agent (vibe coding) dan developer yang bekerja di repositori **RadarIntegritas**.

**Dokumen rujukan (baca sebelum bekerja):**

* `prd.md`: latar belakang riset, fitur, sitemap, peran, skema database, kontrak API, rencana tahap
* `design.md`: gaya visual, warna, komponen, aksesibilitas (jika sudah tersedia)

---

## 1. Aturan Utama (Tidak Boleh Dilanggar)

### 1.1 Setiap perubahan langsung di-push ke GitHub

* Setelah satu perubahan selesai dan berjalan, **langsung `commit` lalu `push`** ke GitHub. Jangan menumpuk banyak perubahan dalam satu commit.
* Satu perubahan logis = satu commit. Pesan commit mengikuti format Conventional Commits:
  * `feat(fe): tambah form laporan anonim`
  * `feat(be): tambah endpoint POST /api/v1/reports`
  * `fix(fe): perbaiki filter kategori di dashboard radar`
  * `docs: perbarui prd.md`
  * `refactor:`, `chore:`, `test:`
* Pastikan sebelum push:
  * **Frontend (`frontend/`):** `npm run lint` dan `npm run build` berhasil.
  * **Backend (`backend/`):** `go vet ./...` dan `go build ./...` berhasil.
* Jangan pernah meng-commit rahasia (`.env`, `.env.local`, `JWT_SECRET`, `DATABASE_URL` produksi).
* Push ke branch yang sedang dipakai tim (default: `main`, kecuali developer menetapkan branch lain). Jangan memakai `git push --force` tanpa izin tertulis developer.

### 1.2 Tunggu persetujuan developer sebelum mengubah apa pun

Urutan kerja yang wajib:

1. **Pahami** permintaan developer.
2. **Ajukan rencana singkat**: file apa yang akan diubah/dibuat dan apa dampaknya.
3. **Tunggu persetujuan eksplisit** ("setuju", "lanjut", atau sejenisnya).
4. **Kerjakan** sesuai rencana yang disetujui.
5. **Commit dan push** (aturan 1.1), lalu laporkan hasilnya.

Jika ada hal yang di luar rencana ternyata perlu diubah, **berhenti dan minta persetujuan lagi**. Jika permintaan ambigu, ajukan satu pertanyaan klarifikasi, jangan menebak.

Pengecualian: pertanyaan yang hanya meminta penjelasan atau membaca kode tidak memerlukan persetujuan karena tidak mengubah file.

### 1.3 Kerjakan hanya yang diminta (scope lock)

> Kerjakan **hanya** yang diminta pengguna pada perintah saat ini.

* Jika diminta mengubah **bagian A** (misal hanya `frontend/`), jangan mengubah `backend/`, struktur folder, nama file, dependensi, atau konfigurasi lain.
* Jangan melakukan refactor, rename, format ulang massal, pembaruan dependensi, atau "perbaikan sekalian" yang tidak diminta.
* Jika menemukan bug atau perbaikan di bagian lain, **laporkan saja** sebagai saran, jangan langsung diperbaiki.
* Jangan menambah fitur di luar `prd.md` dan jangan menghapus fitur yang sudah ada tanpa persetujuan.
* Perubahan yang diminta harus sekecil mungkin (minimal diff) dan mudah di-review.

### 1.4 Ikuti gaya desain yang konsisten

* Seluruh UI baru maupun perubahan UI mengikuti sistem desain tim (gunakan token Tailwind dan komponen yang sudah ada sebelum membuat yang baru).
* Tanpa emoji di UI. Gunakan ikon `lucide-react`.
* Pastikan tampilan bekerja rapi di mobile (minimal 360 px), tablet, dan desktop.

### 1.5 Prinsip Non-Goal & Anti-Doxxing (Wajib)

* **Jangan** membuat fitur penindakan individu, daftar nama pelaku, atau unggah bukti publik yang berisiko menampilkan identitas pribadi orang lain.
* Fokus seluruh komponen dashboard publik adalah **data agregat dan tren isu kolektif**.

---

## 2. Tumpukan Teknologi (sesuai `prd.md`)

| Bagian | Teknologi |
| :--- | :--- |
| Frontend (`frontend/`) | React + Vite + TypeScript + Tailwind CSS |
| Library FE | Recharts, `lucide-react`, React Router, Zod + React Hook Form |
| Backend (`backend/`) | Go (Golang, minimal 1.22) + Fiber (atau Gin) |
| Database | PostgreSQL (via GORM atau `pgx`/`sqlc`) |
| Autentikasi | JWT (`golang-jwt`) + `bcrypt` |
| Deploy | Vercel / Cloudflare Pages (FE) + Railway / Render / VPS (BE) |
| Versi kontrol | Git + GitHub |

Jangan menambah framework, library UI besar, atau layanan lain di luar tabel ini tanpa persetujuan developer.

---

## 3. Struktur Proyek (Monorepo FE + BE)

Gunakan struktur berikut. Jangan mengubah struktur yang sudah ada tanpa persetujuan.

```text
/
├── prd.md
├── agent.md
├── frontend/
│   ├── src/
│   │   ├── pages/           # Home, Lapor, Radar, Gerakan, Edukasi, Login, Admin
│   │   ├── components/
│   │   │   ├── ui/          # Button, Input, Card, Badge, Toast
│   │   │   ├── layout/      # Header, Footer, MobileNav
│   │   │   ├── laporan/     # FormLapor, AntiDoxxingBanner
│   │   │   ├── radar/       # Charts, TrendCard, ValidationButton
│   │   │   └── admin/       # ModerationTable, ActionPlanForm
│   │   ├── lib/
│   │   │   ├── api.ts       # Wrapper fetch ke Go API (VITE_API_URL)
│   │   │   └── utils.ts
│   │   ├── types/           # Tipe TypeScript (report, action_plan, summary)
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   ├── tailwind.config.js
│   └── package.json
└── backend/
    ├── cmd/
    │   └── server/
    │       └── main.go      # Entry point aplikasi Go
    ├── internal/
    │   ├── config/          # Load env & koneksi PostgreSQL
    │   ├── models/          # Struct model & migrasi
    │   ├── handlers/        # HTTP handler (report, radar, validation, admin, auth)
    │   ├── middleware/      # JWT auth, CORS, rate limit, safe logger (tanpa IP)
    │   └── routes/          # Registrasi route /api/v1/*
    ├── migrations/          # File SQL migrasi database
    ├── .env.example
    ├── go.mod
    └── go.sum
```

---

## 4. Konvensi Kode

### Frontend (`frontend/`)
* **TypeScript ketat** (`strict: true`). Hindari `any`.
* Nama file komponen `PascalCase.tsx`; fungsi/variabel `camelCase`.
* Teks UI dalam Bahasa Indonesia.
* Validasi form dengan `zod` dan tampilkan pesan galat/kosong/memuat yang ramah di UI.

### Backend (`backend/`)
* Ikuti standar `gofmt` dan *idiomatic Go*.
* Selalu tangani `error` secara eksplisit (jangan diabaikan dengan `_`).
* Gunakan format response JSON yang konsisten (`{ "data": ..., "message": ... }` atau `{ "error": ... }`).
* Validasi semua payload request sebelum masuk ke database.

### Perintah standar

```bash
# Frontend
cd frontend
npm install
npm run dev
npm run lint
npm run build

# Backend
cd backend
go mod tidy
go run ./cmd/server
go vet ./...
go build ./...
```

---

## 5. Keamanan dan Privasi

* **Privacy by Design:** Pada endpoint `POST /api/v1/reports` (khususnya mode `anonim`), **jangan pernah** menyimpan atau mencatat alamat IP, user-agent lengkap, atau *device fingerprint* permanen ke database maupun log server.
* **Perlindungan Data Publik:** Endpoint publik (`GET /api/v1/radar/summary` dan `GET /api/v1/reports/public`) tidak boleh pernah mengembalikan `reporter_name` atau `reporter_contact`.
* **Proteksi Admin:** Seluruh endpoint `/api/v1/admin/*` wajib dilindungi middleware JWT. Akun admin dibuat secara manual melalui seeder/SQL, bukan pendaftaran publik.
* **CORS & Rate Limit:** Konfigurasi CORS hanya mengizinkan origin frontend (`ALLOWED_ORIGINS`), dan aktifkan rate limiter pada endpoint pengiriman laporan & validasi isu.

### Variabel lingkungan (`.env.example`)

**`frontend/.env.example`:**
```env
VITE_API_URL=http://localhost:8080/api/v1
```

**`backend/.env.example`:**
```env
PORT=8080
DATABASE_URL=postgres://user:password@localhost:5432/radar_integritas?sslmode=disable
JWT_SECRET=ganti_dengan_secret_panjang
ALLOWED_ORIGINS=http://localhost:5173
```

---

## 6. Alur Kerja Git

1. Pastikan working tree bersih dan sinkron: `git pull`.
2. Setelah rencana disetujui, kerjakan perubahan (hanya cakupan yang disetujui).
3. Jalankan pengecekan sesuai area yang diubah (`npm run lint && npm run build` untuk FE, `go vet ./... && go build ./...` untuk BE).
4. Tinjau diff: `git diff` (pastikan tidak ada file di luar cakupan).
5. Commit dengan pesan Conventional Commits.
6. `git push`.
7. Laporkan ke developer: apa yang diubah, file yang tersentuh, dan cara memeriksanya.

Jika `git push` gagal (konflik atau akses), **jangan memaksa**. Laporkan masalah ke developer.

---

## 7. Format Laporan Setelah Bekerja

Setelah selesai, balas singkat dengan format:

```text
Selesai: <ringkasan satu kalimat>
File diubah: <daftar file>
Commit: <hash atau pesan commit> (sudah di-push)
Cara cek: <langkah singkat>
Catatan/saran (tidak dikerjakan): <opsional>
```

---

## 8. Daftar Periksa Agent Sebelum Mengakhiri Tugas

* [ ] Rencana sudah disetujui developer sebelum mengubah file
* [ ] Hanya mengubah yang diminta, tidak menyentuh bagian/struktur lain
* [ ] UI responsif dan tanpa emoji (pakai `lucide-react`)
* [ ] Tidak ada rahasia di kode atau commit
* [ ] Privasi mode anonim terjaga & tidak ada risiko *doxxing*
* [ ] Endpoint publik tidak membocorkan identitas pelapor & rute `/admin` terproteksi JWT
* [ ] `lint`/`build` (FE) dan `go vet`/`go build` (BE) lolos
* [ ] Sudah di-commit dan di-push ke GitHub
* [ ] Laporan hasil kerja sudah diberikan ke developer