# Lumify Finance â€” Design System

Aplikasi pencatatan keuangan multi m-banking berbasis PWA. **Mobile-first** (target lebar 360â€“430px), mendukung **light mode** dan **dark mode**.
Referensi visual: dashboard fintech dengan kartu berwarna besar, kartu aksi cepat, daftar transaksi, dan bottom nav bentuk pil.

---

## 1. Prinsip

1. **Mobile-first** â€” didesain untuk satu tangan. Elemen utama berada di zona jempol (bagian bawah layar).
2. **Kartu sebagai identitas** â€” setiap m-banking = satu kartu dengan warna sendiri. Kartu adalah elemen paling menonjol.
3. **Bersih & lega** â€” banyak ruang kosong, sudut sangat membulat, hierarki lewat ukuran & berat font, bukan garis.
4. **Orange = aksi** â€” oranye hanya untuk hal yang bisa ditekan / penting. Selebihnya netral hitam-putih.
5. **Input tercepat** â€” tombol suara & scan struk selalu dalam 1 ketukan.

## 2. Warna

### Brand
| Token | Hex | Pemakaian |
|---|---|---|
| `--brand-500` | `#FF6A00` | Warna utama, CTA, item aktif |
| `--brand-400` | `#FF8A33` | Hover / gradient terang |
| `--brand-600` | `#E55A00` | Pressed |
| `--brand-100` | `#FFE8D6` | Latar tint (light) |
| `--brand-900` | `#3D1A00` | Latar tint (dark) |

### Netral & surface
| Token | Light | Dark |
|---|---|---|
| `--bg` (latar halaman) | `#F2F2F2` | `#000000` |
| `--surface` (kartu/panel) | `#FFFFFF` | `#141414` |
| `--surface-2` (item dalam panel) | `#F3F3F3` | `#1E1E1E` |
| `--border` | `#E6E6E6` | `#262626` |
| `--text` | `#0A0A0A` | `#FFFFFF` |
| `--text-muted` | `#6B6B6B` | `#8C8C8C` |
| `--inverse-bg` (nav pil, tombol gelap) | `#0A0A0A` | `#1E1E1E` |
| `--inverse-text` | `#FFFFFF` | `#FFFFFF` |

### Semantik
| Token | Hex | Pemakaian |
|---|---|---|
| `--income` | `#16A34A` | Pemasukan |
| `--expense` | `#EF4444` | Pengeluaran |
| `--warning` | `#F59E0B` | Mendekati batas |
| `--info` | `#3B82F6` | Informasi |

### Warna kartu m-banking
Pengguna memilih satu per rekening. Default: oranye `#FF6A00`, hitam `#0A0A0A`, kuning `#FFC94D`, ungu `#9B3FD9`, hijau `#22A06B`, biru `#2F6BFF`, abu `#8A8A8A`.
Teks di atas kartu: putih untuk warna gelap, `#0A0A0A` untuk kuning/abu terang.

### Kategori (ikon + warna tint)
Makanan, Transport, Belanja, Tagihan, Hiburan, Kesehatan, Pendidikan, Gaji, Transfer, Lainnya â€” masing-masing memakai ikon Lucide di dalam lingkaran `--surface-2`; warna ikon mengikuti `--text`, kecuali di grafik.

## 3. Tipografi

- **Font:** **Poppins** (Google Fonts), bobot 300â€“700. Fallback: `system-ui, sans-serif`.
- Angka saldo memakai `font-variant-numeric: tabular-nums`.

| Peran | Ukuran / Bobot | Contoh |
|---|---|---|
| Display (saldo) | 36 / 600 | `Rp 3.922.400` |
| H1 (sapaan) | 28 / 600 | `Halo Dimas!` |
| H2 (judul section) | 18 / 600 | `Riwayat Transaksi` |
| Body | 14 / 400 | Deskripsi |
| Body-strong | 14 / 500 | Nama transaksi, nominal |
| Caption | 12 / 400 | Waktu, "Lihat semua" |
| Label nav | 13 / 500 | `Beranda` |

Format uang: `Rp 1.250.000` (locale `id-ID`, tanpa desimal). Tanggal: `12 September 2025`, jam `09:00`.

## 4. Bentuk, jarak, bayangan

- **Radius:** kartu besar `28px`, panel `24px`, item/tombol `16px`, ikon bulat `9999px`, nav pil `9999px`.
- **Spacing:** skala 4px (4, 8, 12, 16, 20, 24, 32). Padding halaman `20px`. Jarak antar section `20â€“24px`.
- **Bayangan:** hampir tidak ada. Light: `0 1px 2px rgba(0,0,0,.04)`. Dark: tanpa bayangan, pakai selisih surface.
- **Safe area:** gunakan `env(safe-area-inset-*)`; konten bawah diberi padding setinggi bottom nav + 16px.
- **Tap target:** minimal `44Ã—44px`.

## 5. Komponen

### Header
Tombol menu (lingkaran 44px) kiri; lonceng notifikasi & avatar (lingkaran) kanan. Di bawahnya sapaan H1 + subteks muted (`Yuk catat pengeluaranmu`).

### Kartu m-banking (komponen utama)
- Kartu bertumpuk seperti referensi: kartu belakang hanya terlihat bagian atas (nama bank + 4 digit akhir), kartu depan menampilkan **Saldo**, **nama rekening**, dan tanggal update.
- Radius 28px, warna sesuai pilihan pengguna.
- Pojok kanan bawah: tombol pil gelap **`+ Tambah Rekening`** yang menyatu dengan bentuk kartu (notch).
- Ketuk kartu belakang â†’ naik ke depan. Geser horizontal untuk berpindah rekening bila lebih dari 2.

### Panel aksi cepat
Panel putih/`--surface` radius 24px berisi 4 tombol bulat dengan label di bawah: **Catat**, **Suara**, **Scan Struk**, **Lainnya**. Tombol bulat `--surface-2`, ikon garis 1.75px.

### Daftar transaksi
Judul section + "Lihat semua" (caption). Tiap baris: ikon kategori bulat, nama + (waktu â€¢ tanggal â€¢ ðŸ“lokasi) caption muted, nominal kanan (merah pengeluaran / hijau pemasukan). Pemisah: tanpa garis, hanya jarak 12px.

### Bottom navigation (pil)
Pil hitam melayang, radius penuh, margin bawah 16px + safe area. 4 tab: **Beranda, Dompet (rekening), Statistik, Profil**. Tab aktif = pil putih dengan ikon + label; tab tidak aktif = ikon saja di lingkaran abu gelap. Tombol aksi tengah (mic/tambah) berwarna oranye, menonjol di atas nav.

### Tombol
- **Primary:** latar `--brand-500`, teks putih, radius 16px.
- **Dark/Inverse:** latar `--inverse-bg`, teks putih (seperti "Add Card").
- **Ghost:** latar `--surface-2`, teks `--text`.
- Pressed: skala 0.97.

### Input
Latar `--surface-2`, radius 16px, tinggi 52px, tanpa border; fokus: ring 2px `--brand-500`. Input nominal pakai keypad besar.

### Chip/filter
Pil radius penuh; aktif = latar `--brand-500` teks putih, tidak aktif = `--surface-2`.

### Sheet / Modal
Bottom sheet radius atas 28px, handle bar 40Ã—4px, overlay `rgba(0,0,0,.5)`.

## 6. Halaman MVP

1. **Login** â€” logo Lumify Finance, tombol "Masuk dengan Google" (Firebase Auth).
2. **Beranda** â€” header, kartu m-banking, aksi cepat, transaksi terbaru.
3. **Rekening** â€” daftar rekening, tambah rekening (nama bank, warna, saldo awal).
4. **Tambah Transaksi** â€” mode: manual / suara / scan struk; pilih rekening, kategori otomatis dari AI, lokasi otomatis.
5. **Riwayat** â€” filter rekening, kategori, rentang tanggal, pencarian; tampil lokasi tiap transaksi; opsi peta.
6. **Statistik** â€” pengeluaran per kategori & per rekening.
7. **Profil / Pengaturan** â€” tema (Terang/Gelap/Sistem), izin lokasi & notifikasi, keluar.

## 7. Mode terang & gelap

- Mengikuti sistem secara default; bisa diganti manual di Pengaturan, tersimpan di `localStorage`.
- Implementasi: atribut `data-theme="light|dark"` pada `<html>`, token warna sebagai CSS variables.
- Oranye tetap sama di kedua mode. Kartu m-banking tidak berubah warna antar mode.
- Dark mode memakai latar hitam murni `#000` dengan panel `#141414` (seperti referensi).

## 8. Ikon & ilustrasi

- Ikon: **Lucide** (garis, stroke 1.75px, ukuran 20â€“24px).
- Logo: wordmark "Lumify" putih/hitam + "Finance" oranye; ikon app: huruf **L** putih di atas latar oranye bulat-persegi.
- PWA: ikon 192, 512, dan 512 maskable di `frontend/public/icons/`; `theme_color` `#FF6A00`.

## 9. Gerak & interaksi

- Durasi 150â€“250ms, easing `cubic-bezier(.2,.8,.2,1)`.
- Kartu: transisi naik/turun saat berganti rekening. Daftar: fade-in bertahap.
- Tombol suara: animasi denyut oranye saat merekam, gelombang audio saat bicara.
- Hormati `prefers-reduced-motion`.

## 10. Aksesibilitas

- Kontras teks minimal 4.5:1 (teks putih di atas oranye `#FF6A00` hanya untuk teks â‰¥ 14px tebal; untuk teks kecil gunakan hitam).
- Label ARIA di semua tombol ikon; fokus keyboard terlihat.
- Jangan hanya mengandalkan warna merah/hijau untuk pemasukan/pengeluaran â€” tambahkan tanda `+` / `âˆ’`.

## 11. Rencana arsitektur singkat

| Lapisan | Teknologi |
|---|---|
| Frontend | React (Vite), Tailwind CSS v4, React Router, TanStack Query, Zustand, vite-plugin-pwa |
| Backend | Express.js (ESM), firebase-admin, zod, multer |
| Auth | Firebase Auth (Google) â€” token diverifikasi di backend |
| Database | Cloud Firestore, data dipisah per `users/{uid}` |
| Foto struk | Tidak disimpan permanen (Storage berbayar): diproses AI lalu dibuang; hanya hasil teks + thumbnail kecil opsional di Firestore |
| AI | Backend memanggil LLM untuk parse suara/struk â†’ kategori otomatis |
| Lokasi | Geolocation API + reverse geocoding, disimpan di tiap transaksi |

### Struktur data Firestore (rencana)
```
users/{uid}
  â”œâ”€ accounts/{accountId}      name, bank, color, initialBalance, balance, createdAt
  â””â”€ transactions/{txId}       accountId, type(income|expense), amount, category,
                               note, source(manual|voice|receipt), receiptThumb?,
                               location{lat,lng,label}, createdAt
```


## 12. Layout desktop (≥1024px / `lg`)

Aplikasi tetap mobile-first, tetapi di layar lebar tampil sebagai web biasa:

| Elemen | HP (< 1024px) | Desktop (≥ 1024px) |
|---|---|---|
| Navigasi | Bottom nav pil hitam + tombol mic oranye di sebelahnya | Sidebar kiri 256px (logo, menu, profil + keluar, toggle tema) |
| Konten | Satu kolom, lebar maks 448px | Lebar maks 1024px, padding 40px |
| Beranda | Kartu → aksi cepat → riwayat (bertumpuk) | 2 kolom: kiri kartu + aksi cepat (maks 416px), kanan riwayat transaksi |
| Header | Toggle tema, lonceng, avatar | Disembunyikan (pindah ke sidebar) |
| Tombol mic | Di samping nav pil | Melayang kanan bawah |
| Login | Satu kolom, tombol di bawah | 2 kolom: panel brand kiri, kartu login kanan |

Menu aktif di sidebar: latar oranye teks putih; tidak aktif: teks muted, hover `--surface-2`.

## 13. Desain kartu rekening

Pengguna memilih desain saat membuat/mengedit rekening (`frontend/src/lib/cardDesigns.js`).
Tersedia 12 desain: Ember, Crimson Night, Hologram, Aurora, Neon Dusk, Sunset, Violet, Ocean, Mint, Gold, Obsidian, Frost.

- Setiap desain = layer gradien CSS + warna **glow** (box-shadow berwarna di belakang kartu).
- Efek: kilau bergerak (`.card-sheen`), tepi kaca (ring putih 20%), chip EMV, rasio kartu 1.586.
- Beranda memakai komponen **Wallet**: dompet kulit gelap, maks 3 kartu menyembul miring, saku depan berjahit dengan pendar oranye dan total saldo.
