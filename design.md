# Design System: RadarIntegritas (Unslop Edition)

Panduan visual dan sistem antarmuka resmi untuk **RadarIntegritas** (Universitas Telkom Purwokerto). Disusun mengikuti prinsip *unslop* (tenang, presisi, objektif, dan berwibawa) agar konsisten antara halaman publik dan dashboard SaaS moderator.

## 1. Direction

- **Product:** Portal pelaporan anonim dan pemetaan tren isu integritas akademik kampus Universitas Telkom Purwokerto.
- **Character:** Tenang, presisi, objektif, dan berwibawa.
- **World:** Ruang arsip akademik dan instrumen data sipil. Kertas putih bersih, garis tipis presisi, angka tabular yang sejajar, dan merah Telkom sebagai satu-satunya aksen tegas.
- **Moments:** Pratinjau langsung Radar Publik di hero Beranda yang menampilkan data asli dari API, serta grafik distribusi kategori dengan satu warna aksen merah pada isu teratas dan warna netral pada kategori lainnya.
- **Signature:** Titik indikator status minimalis (`6px`) untuk status data hidup dan moderasi, serta angka `tabular-nums` yang konsisten di seluruh metrik.

## 2. Warna

Satu tangga warna netral bersih dengan satu aksen merek Universitas Telkom:

| Peran | Hex | Penggunaan |
| :--- | :--- | :--- |
| **Canvas Base** | `#FFFFFF` | Latar halaman utama, kartu, modal, area cetak |
| **Surface Secondary** | `#F7F8FA` | Latar bagian bergantian, sidebar dashboard, header tabel |
| **Surface Muted** | `#EEF0F4` | State hover item navigasi, batang grafik non-primer |
| **Hairline Border** | `#E5E7EB` | Garis pemisah tipis `1px` pada kartu, sidebar, dan tabel |
| **Ink Primary** | `#111318` | Judul, teks utama, angka statistik |
| **Ink Secondary** | `#525866` | Deskripsi, isi laporan, teks navigasi |
| **Ink Muted** | `#868C98` | Metadata waktu, label sumbu grafik, placeholder |
| **Accent Primary** | `#ED1E28` | Tombol aksi utama, item aktif, kategori teratas di grafik, ring fokus |
| **Accent Hover** | `#B6252A` | State hover tombol utama |
| **Semantic Success** | `#15803D` / `#F0FDF4` | Status disetujui dan selesai |
| **Semantic Warning** | `#B45309` / `#FFFBEB` | Status menunggu moderasi dan berjalan |
| **Semantic Danger** | `#B91C1C` / `#FEF2F2` | Status ditolak, error validasi, peringatan Anti-Doxxing |

Aturan warna:
- Tidak menggunakan gradien antar-warna, efek glow, bayangan berwarna, atau warna ungu/lavender.
- Grafik satu seri memakai `#ED1E28` untuk kategori teratas dan tangga netral (`#CBD5E1`, `#DCE1E8`) untuk sisanya.

## 3. Tipografi & Teks

- **Heading:** `Plus Jakarta Sans` (bobot `500` dan `600`, tracking ketat `-0.02em` hanya untuk ukuran display `>= 28px`).
- **Body & Angka:** `Inter` (bobot `400` dan `500`, `tabular-nums` wajib untuk seluruh angka).
- **Aturan Copy:**
  - *Sentence case* di seluruh antarmuka (tanpa label huruf kapital semua dengan spasi renggang).
  - Tanpa lencana atau pill dekoratif di atas judul utama.
  - Tanpa tanda strip panjang (*em-dash*) yang mengganggu keterbacaan judul.
  - Tanpa tanda seru dan tanpa titik di akhir judul, label, atau tombol.

## 4. Spasi, Radius & Ikon

- **Grid 4px:** Seluruh padding, margin, dan gap merupakan kelipatan `4px`.
- **Nested Radius:** Panel luar `16px` (`rounded-2xl`), kartu `12px` (`rounded-xl`), tombol dan input `8px` (`rounded-lg`).
- **Ikonografi:** Eksklusif `lucide-react` ukuran `16px` atau `18px` dengan `strokeWidth={1.5}`. Ikon mengikuti warna teksnya (monokrom netral), tanpa emoji dan tanpa kotak ikon dekoratif di dalam kartu statistik.

## 5. Responsivitas & Cetak Laporan

- **Mobile (`360px`):** Satu kolom, target sentuh minimal `44px`, sidebar admin menjadi *slide-over drawer*, tanpa *horizontal overflow*.
- **Tablet (`768px`) & Desktop (`1024px–1440px`):** Landing page memakai container `max-w-6xl`, sedangkan dashboard admin (`/admin`) memakai *SaaS App Shell* penuh dengan sidebar `256px` dan area konten fluida.
- **Mode Cetak (`@media print`):** Menyembunyikan sidebar, bilah tombol, dan navigasi agar tombol **Cetak Laporan** menghasilkan dokumen PDF/cetak yang bersih dan siap diserahkan.
