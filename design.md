# Design System: RadarIntegritas

Panduan visual dan sistem antarmuka resmi untuk **RadarIntegritas** (Portal Pemetaan Isu Kecurangan & Budaya Antikorupsi Kampus — Universitas Telkom Purwokerto). Dokumen ini menjadi acuan wajib bagi seluruh pengembangan frontend (`frontend/`) agar tampilan konsisten, tepercaya, responsif, dan bebas dari pola visual generik.

---

## 1. Identitas Visual & Prinsip Desain

RadarIntegritas mengusung karakter **Civic-Tech Kampus**: bersih, objektif, berwibawa, dan mudah dipahami mahasiswa maupun civitas akademika dalam hitungan detik (terutama saat diakses lewat QR Code di ponsel).

Prinsip utama yang wajib dipatuhi (mengadopsi standar *anti-slop* `/design-taste-frontend`):

1. **Dominasi Netral (90–95%):** Latar belakang putih bersih (`#FFFFFF`) dan abu-abu netral terang mendominasi halaman. Warna merah Telkom University hanya digunakan untuk aksi utama, status aktif, fokus aksesibilitas, dan penekanan penting agar tidak terasa melelahkan.
2. **Satu Sistem Konsisten:** Hanya gunakan satu keluarga radius, satu gaya tombol utama, satu gaya kartu, dan satu gaya tautan di seluruh halaman.
3. **Sejajar & Rapi (*Equal Edges*):** Seluruh elemen konten sejajar pada batas kiri dan kanan container utama (`.wrap` / `max-w-7xl`). Tidak ada blok yang menjorok keluar secara sepihak.
4. **Satu Fokus per Bagian:** Setiap *section* memiliki satu tujuan jelas dengan judul (`h2`) di bagian atas dan jarak napas (*whitespace*) yang cukup.
5. **Tanpa Elemen Dekoratif Berlebihan:**
   - **Dilarang** menggunakan gradien ungu/lavender, efek *glow* neon, animasi berdenyut (*pulse*) yang mengganggu, atau kartu yang memudar/meluncur saat di-scroll.
   - **Dilarang** menggunakan emoji di seluruh elemen UI. Seluruh ikon wajib menggunakan `lucide-react`.
6. **Micro-Interaction Terukur:** Kartu interaktif terangkat halus (`2px`) saat hover, tombol memiliki respons tekan (*active scale*), dan seluruh transisi menghormati `prefers-reduced-motion: reduce`.

---

## 2. Palet Warna (Telkom University Red + White Base)

### A. Warna Primer & Aksen (Identitas Universitas Telkom)

| Token / Peran | Hex | Contoh Tailwind | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Primary (Telkom Red)** | `#ED1E28` | `bg-[#ED1E28]` / `text-[#ED1E28]` | Tombol aksi utama (*Lapor Isu*, *Kirim Laporan*), indikator navigasi aktif, *focus ring*, aksen utama grafik. |
| **Primary Hover (Telkom Maroon)** | `#B6252A` | `hover:bg-[#B6252A]` | State hover/active tombol utama, penekanan tipografi penting, garis batas aksen sekunder. |
| **Primary Soft Tint** | `#FEF2F2` | `bg-red-50` | Latar halus untuk banner Anti-Doxxing, highlight isu prioritas, dan badge peringatan. |
| **Primary Soft Border** | `#FECACA` | `border-red-200` | Garis tepi elemen peringatan atau kartu sorotan merah lembut. |

### B. Warna Dasar & Netral (Latar Terang)

| Token / Peran | Hex | Contoh Tailwind | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Background Base** | `#FFFFFF` | `bg-white` | Latar belakang utama halaman, kartu, modal, dan form input. |
| **Surface Secondary** | `#F8FAFC` | `bg-slate-50` | Latar belakang *section* bergantian, header tabel, area kontainer grafik. |
| **Surface Muted** | `#F1F5F9` | `bg-slate-100` | State hover pada baris tabel/item navigasi, latar badge netral. |
| **Border / Hairline** | `#E2E8F0` | `border-slate-200` | Garis pemisah tipis `1px` pada kartu, header, footer, dan pembatas tabel. |
| **Border Strong** | `#CBD5E1` | `border-slate-300` | Garis tepi default form input dan tombol sekunder. |
| **Ink Primary** | `#0F172A` | `text-slate-900` | Judul (`h1`–`h3`), teks isi utama, angka statistik. (Kontras > 14:1 di atas putih). |
| **Ink Secondary** | `#475569` | `text-slate-600` | Subjudul, deskripsi kartu, label formulir sekunder. (Kontras > 7:1). |
| **Ink Muted** | `#64748B` | `text-slate-500` | Metadata waktu, keterangan kecil, teks placeholder. (Tetap >= 4.5:1). |

### C. Warna Semantik

| Status | Teks | Latar | Border | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| **Sukses** | `#15803D` (`text-green-700`) | `#F0FDF4` (`bg-green-50`) | `#BBF7D0` (`border-green-200`) | Laporan disetujui (`approved`), rencana aksi `selesai`, konfirmasi kirim berhasil. |
| **Peringatan** | `#B45309` (`text-amber-700`) | `#FFFBEB` (`bg-amber-50`) | `#FDE68A` (`border-amber-200`) | Status moderasi `pending`, status gerakan `berjalan`, urgensi menengah. |
| **Bahaya / Prioritas** | `#B91C1C` (`text-red-700`) | `#FEF2F2` (`bg-red-50`) | `#FECACA` (`border-red-200`) | Status `rejected`, label *Isu Prioritas*, error validasi Zod, banner Anti-Doxxing. |
| **Informasi** | `#1D4ED8` (`text-blue-700`) | `#EFF6FF` (`bg-blue-50`) | `#BFDBFE` (`border-blue-200`) | Status gerakan `direncanakan`, catatan edukasi Pancasila & integritas. |

### D. Palet Visualisasi Data (Recharts)

Untuk grafik batang/donat dan tren mingguan, gunakan kombinasi warna kontras tinggi tanpa warna ungu:
1. `#ED1E28` (Telkom Red — Kategori teratas / *Top Issue*)
2. `#B6252A` (Telkom Maroon — Kategori kedua)
3. `#0F172A` (Slate 900 — Kategori ketiga)
4. `#475569` (Slate 600 — Kategori keempat)
5. `#D97706` (Amber 600 — Kategori kelima)
6. `#0D9488` (Teal 600 — Kategori keenam)
7. `#2563EB` (Blue 600 — Kategori ketujuh)
8. `#64748B` (Slate 500 — Lainnya)

---

## 3. Tipografi

Menggunakan kombinasi font modern yang tegas untuk judul dan sangat mudah dibaca pada angka maupun teks panjang di layar ponsel.

- **Display & Heading:** `Plus Jakarta Sans`, `sans-serif` (bobot `600`, `700`; `letter-spacing: -0.02em`).
- **Body, UI & Tabel:** `Inter`, `sans-serif` (bobot `400`, `500`, `600`). Gunakan kelas `tabular-nums` pada seluruh angka statistik, jumlah laporan, dan persentase agar kolom angka sejajar rapi.

### Skala Ukuran

| Peran | Desktop (`>= 1024px`) | Mobile (`360px`) | Line Height | Bobot |
| :--- | :--- | :--- | :--- | :--- |
| **Hero Title (`h1`)** | `40px` (`text-4xl`–`text-[40px]`) | `28px` (`text-[28px]`) | `1.15` | `700` |
| **Section Title (`h2`)** | `28px` (`text-[28px]`) | `22px` (`text-[22px]`) | `1.25` | `700` |
| **Card / Block Title (`h3`)** | `18px` (`text-lg`) | `17px` (`text-[17px]`) | `1.35` | `600` |
| **Body Text** | `16px` (`text-base`) | `16px` (`text-base`) | `1.6` | `400` |
| **Secondary / Helper** | `14px` (`text-sm`) | `14px` (`text-sm`) | `1.5` | `400–500` |
| **Label / Badge / Meta** | `13px` (`text-[13px]`) | `13px` (`text-[13px]`) | `1.4` | `500` |

> **Aturan Keras:** Jangan menggunakan ukuran teks di bawah `13px`. Batasi panjang baris teks artikel (`/edukasi`, `/gerakan`) maksimal `65ch` agar nyaman dibaca.

---

## 4. Gaya Komponen UI

### A. Kartu (*Card*)
Gunakan permukaan putih bersih dengan garis tepi tipis dan radius konsisten (`rounded-xl` / `12px`). Hindari bayangan tebal yang membuat tampilan terasa berat.

- **Standar:** `bg-white border border-slate-200 rounded-xl p-4 sm:p-6`
- **Kartu Interaktif (Link / Klik):** Tambahkan `transition-all duration-150 hover:-translate-y-0.5 hover:border-slate-300`
- **Varian Kartu:**
  1. **Stat Card:** Menampilkan label (`13px` `text-slate-600`), angka utama (`28px`–`32px` `font-bold tabular-nums text-slate-900`), dan satu ikon `lucide-react` di sudut kanan atas dalam wadah netral (`bg-slate-100 p-2 rounded-lg text-slate-700`).
  2. **Trend / Issue Card (`/radar`):** Memuat nama kategori, jumlah laporan + validasi, badge *Prioritas* (jika melewati ambang batas), serta tombol aksi *"+1 Saya Juga Melihat"*.
  3. **Action Plan Card (`/gerakan`):** Memuat judul rencana aksi, ringkasan singkat, kategori isu terkait, dan badge status (`Direncanakan` / `Berjalan` / `Selesai`).

### B. Badge
Berbentuk pil ringkas dengan tinggi nyaman, batas tipis, dan ikon `lucide-react` berukuran `14px`.

- **Struktur:** `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[13px] font-medium border`
- **Contoh Pemakaian:**
  - *Isu Prioritas:* `bg-red-50 text-red-700 border-red-200` + ikon `Flame` atau `AlertTriangle`.
  - *Mode Anonim:* `bg-slate-100 text-slate-700 border-slate-200` + ikon `ShieldCheck`.
  - *Status Moderasi:* Gunakan warna semantik (Pending = Amber, Approved = Green, Rejected = Red).

### C. Tombol (*Button*)
Seluruh tombol wajib memiliki tinggi minimal `44px` (`min-h-[44px]`) agar memenuhi standar area sentuh mobile. Label tombol menggunakan kata kerja + objek (contoh: *"Kirim Laporan"*, *"Lihat Sebaran Isu"*).

- **Primary (Solid Telkom Red):**
  `inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#ED1E28] hover:bg-[#B6252A] active:scale-[0.99] text-white font-semibold text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED1E28] focus-visible:ring-offset-2`
- **Secondary (Outline Netral):**
  `inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 active:scale-[0.99] text-slate-900 font-medium text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2`
- **Validation Button (*"+1 Saya Juga Melihat"*):**
  Menggunakan gaya Secondary saat belum diklik, dan berubah menjadi aksen soft-red (`bg-red-50 border-[#ED1E28] text-[#B6252A]`) setelah pengguna memberikan validasi pada sesi tersebut.

### D. Formulir & Banner Anti-Doxxing (`/lapor`)
1. **Selector Dual-Mode (Anonim vs Bernama):** Gunakan 2 kartu pilihan radio sejajar (`grid-cols-1 sm:grid-cols-2 gap-3`) dengan ikon `UserX` (Anonim — *default*) dan `UserCheck` (Bernama). Sertakan keterangan singkat bahwa mode Anonim tidak mencatat IP atau identitas.
2. **Banner Anti-Doxxing (Wajib):** Diletakkan tepat di atas kolom deskripsi kejadian (`bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3`):
   - Ikon: `ShieldAlert` (`text-[#ED1E28] shrink-0 mt-0.5`).
   - Teks tegas melarang penyebutan nama lengkap pelaku, NIM, atau unggahan tangkapan layar beridentitas pribadi.
3. **Input & Select:**
   - Tinggi minimal `44px` (`min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-base`).
   - State fokus: `focus:outline-none focus:border-[#ED1E28] focus:ring-2 focus:ring-[#ED1E28]/20`.
   - State error (validasi Zod): `border-red-600 focus:border-red-600 focus:ring-red-600/20` dengan pesan error eksplisit tepat di bawah field (`text-sm text-red-700 mt-1.5 flex items-center gap-1.5`).

### E. Ikonografi (`lucide-react`)
- Gunakan `lucide-react` secara eksklusif (`strokeWidth={1.75}` atau `2`).
- Ukuran standar: `14px`–`16px` di dalam badge dan tombol, `20px` di navigasi dan header kartu, `24px`–`32px` pada *empty state*.
- Contoh pemetaan ikon:
  - Lapor Isu: `FileWarning` / `Send`
  - Radar / Grafik: `BarChart3` / `Activity`
  - Gerakan: `Megaphone` / `Flag`
  - Edukasi: `BookOpen` / `Scale`
  - Privasi / Anonim: `ShieldCheck` / `Lock`
  - Anti-Doxxing: `ShieldAlert`
  - Validasi +1: `ThumbsUp` / `Eye`

---

## 5. Layout, Responsivitas & Aksesibilitas

### A. Breakpoint & Grid (*Mobile-First*)

| Breakpoint | Lebar Layar | Padding Horizontal | Struktur Grid | Perilaku Komponen |
| :--- | :--- | :--- | :--- | :--- |
| **Mobile (Base)** | `360px – 639px` | `16px` (`px-4`) | `1 kolom` (`grid-cols-1`, `gap-4`) | Tombol aksi utama `w-full`, menu navigasi menggunakan *mobile drawer* atau tombol menu hamburger `44x44px`, tabel moderasi admin dibungkus `overflow-x-auto` atau diubah menjadi daftar kartu. |
| **Tablet** | `640px – 1023px` | `24px` (`px-6`) | `2 kolom` (`sm:grid-cols-2`, `gap-5`) | Stat card tampil 2x2, form dual-mode sejajar 2 kolom, tombol kembali ke lebar otomatis (`sm:w-auto`). |
| **Desktop** | `>= 1024px` (`max 1440px`) | `32px` (`lg:px-8`) | `max-w-7xl mx-auto`, `3–4 kolom` untuk stat, `12 kolom` untuk dashboard | Grafik berdampingan dengan daftar isu prioritas (`lg:col-span-7` & `lg:col-span-5`), header menampilkan seluruh link navigasi secara horizontal. |

### B. Navigasi & Header
- Tinggi header tetap `64px` (`h-16`) di mobile dan `72px` (`h-[72px]`) di desktop, dengan latar putih solid (`bg-white border-b border-slate-200`).
- Logo **RadarIntegritas** (mark geometris merah `#ED1E28` + wordmark `#0F172A`) di sisi kiri, link navigasi (`Beranda`, `Radar`, `Gerakan`, `Edukasi`) di tengah/kanan, serta satu tombol utama **"Lapor Isu"** (`bg-[#ED1E28] text-white`) di ujung kanan.

### C. Aksesibilitas (WCAG AA)
- **Skip Link:** Sediakan tautan `"Lewati ke konten utama"` sebagai elemen pertama di header yang muncul saat fokus keyboard (`Tab`).
- **Focus Ring:** Setiap elemen interaktif wajib memiliki `focus-visible:ring-2 focus-visible:ring-[#ED1E28] focus-visible:ring-offset-2`.
- **Target Sentuh:** Seluruh tombol, input, link navigasi, dan kontrol filter minimal berukuran `44x44px` dengan jarak antar target minimal `8px`.
- **Zero Horizontal Overflow:** Pastikan tidak ada *horizontal scroll* pada lebar layar `360px` maupun `320px`.
