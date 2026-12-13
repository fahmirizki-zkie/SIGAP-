# SIGAP — Sistem Deteksi Data Ganda & Verifikasi Kelayakan Penerima Bantuan Sosial Berbasis AI

**Kelompok 8 – C2**  
Program Studi D4 Teknik Informatika, Fakultas Vokasi, Universitas Airlangga (UNAIR)  
Tahun Akademik 2026 • **PHASE 1: FRONTEND DEVELOPMENT**

---

## 📌 Ringkasan Project

**SIGAP** adalah platform web pemerintahan modern yang dirancang khusus untuk membantu petugas pendataan bantuan sosial (bansos) tingkat desa/kelurahan dalam melakukan audit usulan warga, mendeteksi kemungkinan data ganda menggunakan fuzzy matching, menghitung skor kelayakan sosial-ekonomi (eligibility scoring), menandai data bermasalah (flagging), dan memfasilitasi verifikasi manual berbasis pendekatan **Human-in-the-Loop** (keputusan akhir tetap di tangan petugas manusia).

Fase pengembangan saat ini (**Phase 1 — Frontend**) telah mengimplementasikan seluruh antarmuka pengguna (UI/UX), navigasi, layout dashboard bertema Filament/Government, visualisasi grafik, antrean verifikasi, modal interaktif, dan simulasi alur verifikasi secara mandiri menggunakan mock services dan dummy dataset tanpa membutuhkan koneksi database atau backend.

---

## 🚀 Cara Menjalankan Project

Aplikasi dapat dijalankan secara lokal dengan beberapa cara yang sangat fleksibel:

### Opsi 1: Menggunakan Node.js (Rekomendasi)
Buka terminal PowerShell pada direktori project:
```powershell
node server.js
```
atau
```powershell
npm run dev
```
Buka browser dan akses: `http://localhost:8000`

---

### Opsi 2: Menggunakan PHP Built-in Server (Laragon / XAMPP)
Jika menggunakan Laragon atau PHP CLI:
```powershell
php -S localhost:8000 server.php
```
Buka browser dan akses: `http://localhost:8000`

---

### Opsi 3: Membuka Langsung di Web Browser
File `index.html` dapat dibuka langsung menggunakan web browser modern (Google Chrome, Microsoft Edge, atau Firefox) dengan web server lokal (seperti Live Server VS Code) untuk mendukung modul ES6.

---

## 🔑 Akun Operator & Data Dummy (Internal / Repo Private)

Sesuai spesifikasi SRS Revisi 1.1 bagian 5.2 (SRS-FR-01). Kredensial tidak ditampilkan di antarmuka web dan hanya didokumentasikan di sini untuk kebutuhan evaluasi internal:

| Parameter | Kredensial Operator |
|---|---|
| **Nomor Induk Pegawai (NIP)** | `1987654321000001` |
| **Kata Sandi (Password)** | `sigap123` |
| **Nama Operator** | Ahmad Fauzi, S.Kom |
| **Instansi / Wilayah** | Operator Desa Sukamaju, Kec. Wonokromo |

### Dataset Dummy & File Uji Import CSV
- **Dataset Awal (19 calon penerima):** tersimpan di `app/Data/mockDataset.js` dan disinkronkan ke database PostgreSQL Supabase (`supabase/schema.sql`) yang mencakup data bersih, duplikat kuat (NIK identik / typo nama), kemungkinan duplikat, skor rendah, dan data tidak lengkap.
- **File CSV Siap Uji (`tests/sample_csv/`):**
  - `1_valid_bersih.csv` — 5 baris warga valid dan bersih (uji lolos semua aturan).
  - `2_campuran_uji_lengkap.csv` — campuran baris valid, duplikat NIK/typo nama, skor rendah, data kosong, dan uji payload keamanan XSS/CSV injection.
  - `3_salah_kolom_kurang.csv` — header kolom tidak lengkap (uji penolakan skema sebelum unggah).

---

## 🧪 Menjalankan Pengujian Otomatis (Unit & Acceptance Tests)

Seluruh aturan bisnis (BR-01 s/d BR-07) dan kebutuhan fungsional (SRS-FR-01 s/d SRS-FR-13) telah diuji dengan test suite otomatis:
```powershell
node tests/sigap-frontend-test.js
```
atau
```powershell
npm test
```
**Hasil Pengujian:**
- Total Uji: **26/26 PASS (100% Berhasil, 0 Gagal)**
- Mencakup validasi NIK masking, formula skoring kelayakan, proteksi lockout login, urutan prioritas antrean verifikasi, aksi Hapus (Soft Delete), Gabung (Merge), Setujui (Approve), filter ekspor, dan validasi skema file upload.

---

## 📂 Struktur Direktori Project

Struktur folder dirancang selaras dengan arsitektur **Laravel & Filament** agar memudahkan transisi ke Phase 2 (Backend):

```
SIGAP/
├── index.html                           # Single Page Application entry point
├── package.json                         # Node module configuration & test runner
├── server.js                            # Zero-dependency local Node web server
├── server.php                           # PHP router untuk php -S localhost:8000
├── README.md                            # Dokumentasi lengkap & laporan proyek
│
├── app/                                 # Arsitektur backend mock (selaras Laravel)
│   ├── Data/
│   │   └── mockDataset.js               # 19 data calon penerima bansos, batches, pairs, logs
│   └── MockServices/
│       ├── MockAuthService.js           # Simulasi login, lockout 5x gagal, sesi operator
│       ├── MockApplicantService.js      # Filter, sortir, paginasi, formula BR-04, masking NIK
│       ├── MockVerificationService.js   # Eksekusi aksi Hapus, Gabung, Setujui, dan log audit
│       ├── MockUploadService.js         # Validasi kolom wajib & simulasi progress 2-tahap
│       └── MockExportService.js         # Generator filter ekspor PDF & XLSX
│
├── resources/                           # Resource antarmuka pengguna (selaras Laravel)
│   ├── css/
│   │   └── sigap-theme.css              # Design system Filament/Government UI (Navy, Gold, Off-white)
│   ├── js/
│   │   ├── router.js                    # Client-side router & auth guard
│   │   ├── components/                  # Komponen UI modular yang dapat digunakan ulang
│   │   │   ├── Sidebar.js               # Navigasi kiri responsif dengan badge counter antrean
│   │   │   ├── Topbar.js                # Info operator, breadcrumb, reset simulasi, logout
│   │   │   ├── StatCard.js              # Kartu metrik ringkasan statistik
│   │   │   ├── ChartWidgets.js          # 3 visualisasi grafik interaktif (SVG/HTML5)
│   │   │   ├── StatusBadge.js           # Badge status database & alasan flag dengan icon
│   │   │   ├── ScoreIndicator.js        # Progress bar breakdown skor kelayakan
│   │   │   ├── SideBySideDiff.js        # Perbandingan data ganda side-by-side dengan diff highlight
│   │   │   ├── Modals.js                # Modal Hapus, Gabung (reconcile values), Setujui, Diff Log
│   │   │   ├── Toast.js                 # Notifikasi toast interaktif
│   │   │   ├── SkeletonLoader.js        # Shimmer loading skeleton
│   │   │   └── EmptyState.js            # Tampilan state kosong ramah pengguna
│   │   └── pages/                       # 8 Halaman Inti SIGAP
│   │       ├── LoginPage.js             # Route: /login
│   │       ├── DashboardPage.js         # Route: /dashboard
│   │       ├── UploadPage.js            # Route: /upload
│   │       ├── ApplicantsPage.js        # Route: /applicants
│   │       ├── ApplicantDetailPage.js   # Route: /applicants/:id
│   │       ├── VerificationPage.js      # Route: /verification
│   │       ├── HistoryPage.js           # Route: /history
│   │       └── ExportPage.js            # Route: /export
│   └── views/
│       └── template_import_sigap.csv    # Template CSV resmi usulan warga
│
└── tests/
    └── sigap-frontend-test.js           # Automated Acceptance Criteria & Business Logic Test Suite
```

---

## 📑 Daftar Halaman & Fitur yang Diimplementasikan

### 1. Halaman Login (`/login`)
- Logo resmi SIGAP dengan tampilan minimalis.
- Input NIP dan Kata Sandi petugas desa (tanpa pengisian otomatis kredensial di antarmuka).
- Fitur Show/Hide Password dengan ikon interaktif.
- Indikator proses loading dan penanganan pesan error kredensial salah.
- Fitur keamanan: Penguncian akun selama 5 menit setelah 5 kali percobaan gagal (SRS A11).

### 2. Dashboard Verifikasi (`/dashboard`)
- **Informative Banner Human-in-the-Loop**: Penjelasan bahwa skor dan flag merupakan alat bantu rekomendasi AI, keputusan akhir tetap di tangan manusia.
- **5 Kartu Statistik**: Total Data Usulan, Data Bersih (Clean), Perlu Ditinjau (Flagged), Pasangan Duplikat, dan Sudah Tervalidasi.
- **3 Grafik Interaktif**:
  1. *Distribusi Skor Kelayakan*: Bar chart kategori Sangat Layak (70-100), Layak Dipertimbangkan (40-69), Perlu Ditinjau (<40).
  2. *Komposisi Status Data*: Donut chart proporsi data (Tervalidasi, Flagged, Disetujui, Digabung, Dihapus, Pending).
  3. *Jumlah Flagged per RT/RW*: Horizontal bar chart sebaran anomali per lingkungan.
- **Priority Verification Table**: Antrean prioritas tinggi teratas dengan link langsung ke detail calon penerima.
- **Aksi Cepat**: Tombol pintas Mulai Verifikasi, Upload Data Baru, dan Lihat Seluruh Data.

### 3. Upload / Import Dataset (`/upload`)
- Drag and drop file area dengan tombol pemilihan berkas (mendukung `.csv` dan `.xlsx`, maks 5 MB / 5.000 baris).
- Informasi skema kolom wajib (`nik`, `nama`, `alamat`, `rt`, `rw`, `pendapatan_bulanan`, `jumlah_tanggungan`, `kondisi_rumah`) dan opsional (`no_kk`, `sumber_data`).
- Tombol unduh file contoh template CSV.
- Pratinjau berkas (5 baris pertama) beserta informasi ukuran dan nama file.
- Simulasi progress 2-tahap dengan status dinamis:
  - *Tahap 1:* Mengunggah Berkas ke Sistem (0% - 50%)
  - *Tahap 2:* Menganalisis Data (Normalisasi, fuzzy matching, scoring, flagging) (50% - 100%)
- Kotak ringkasan pasca analisis: Total baris, berhasil diimpor, dilewati, dan jumlah flagged dengan tombol navigasi cepat.

### 4. Data Calon Penerima (`/applicants`)
- Ringkasan metrik: Total applicant, tervalidasi, perlu ditinjau, dan disetujui.
- Pencarian cerdas berbasis nama, NIK, No. KK, atau alamat.
- Multi-filter: Batch usulan, Status data (6 status), Wilayah RT/RW, dan Rentang skor.
- Fitur sorting fleksibel (berdasarkan baris usulan, skor kelayakan, nama, pendapatan).
- Tabel data profesional dengan zebra rows, hover states, NIK ter-masking (`3578********0001`), dan paginasi interaktif.
- Tombol aksi detail menuju profil lengkap setiap calon penerima.

### 5. Detail Data Calon Penerima (`/applicants/:id`)
- Header informasi lengkap, masked NIK, badge status, dan skor kelayakan.
- **Section 1 — Informasi Identitas**: NIK, Nama, Alamat, RT/RW, No. KK, dan Sumber Usulan.
- **Section 2 — Informasi Sosial Ekonomi**: Pendapatan, Tanggungan, dan Kondisi Rumah.
- **Section 3 — Eligibility Scoring**: Total skor 0-100, visual breakdown progress bar masing-masing variabel (pendapatan, tanggungan, fisik rumah), kategori kelayakan, dan catatan Human-in-the-Loop.
- **Section 4 — Duplicate Comparison**: Perbandingan side-by-side dengan calon duplikat, persentase kemiripan, dan penyorotan (*highlight*) warna merah/biru pada field yang berbeda.
- **Section 5 — Flag Reasons & Verification Action Bar**: Penjelasan flag dalam bahasa awam dan tombol aksi langsung (Hapus, Gabung, Setujui).

### 6. Antrean Verifikasi (`/verification`)
- Banner urutan prioritas pemeriksaan (SRS BR-05):
  1. Duplikat Kuat & NIK Identik
  2. Kemungkinan Duplikat
  3. Data Tidak Lengkap
  4. Skor Rendah (< 40)
- 4 Tab Kategori: Semua Flagged, Duplikat, Skor Perlu Ditinjau, Belum Diverifikasi.
- Larangan aksi massal (setiap baris diverifikasi secara individual).
- Tombol aksi verifikasi langsung:
  - **Hapus Data**: Membuka modal konfirmasi dengan pilihan alasan wajib dan catatan opsional. Mengubah status menjadi *Dihapus* (Soft Delete).
  - **Gabung Data**: Membuka modal rekonsiliasi data ganda, memilih record utama (A vs B), memilih nilai per-kolom yang bentrok, pratinjau rekalkulasi skor otomatis, dan menandai record sekunder sebagai *Digabung* (*merged*).
  - **Setujui Data**: Membuka modal persetujuan dengan catatan verifikator dan mengubah status menjadi *Disetujui* (*approved*).

### 7. Riwayat Verifikasi / Audit Trail (`/history`)
- Tabel audit trail: Waktu, Nama Operator, NIP, Nama Calon Penerima, Masked NIK, Jenis Tindakan, Alasan, dan Status Akhir.
- Filter pencarian, filter jenis tindakan, dan filter rentang tanggal.
- Klik pada baris membuka **Modal Audit Diff**: Menampilkan snapshot JSON *sebelum* (before) dan *sesudah* (after) verifikasi untuk akuntabilitas publik (NFR-06).
- Halaman bersifat *read-only*.

### 8. Ekspor Hasil Verifikasi (`/export`)
- Pilihan format: **PDF** (Berita Acara resmi dengan kop desa, format cetak SK siap print) dan **XLSX** (rekap spreadsheet).
- Pilihan cakupan: *Semua Data Tervalidasi* (Clean + Approved + Merged Primer) ATAU *Hanya Data Disetujui*.
- Peringatan non-blocking jika masih ada data flagged yang belum diverifikasi.
- Pratinjau tabel calon penerima yang akan masuk berkas ekspor (diurutkan berdasarkan skor kelayakan tertinggi).
- Tombol unduh file XLSX atau buka jendela pratinjau cetak PDF resmi.
- NIK pada dokumen PDF secara ketat ter-masking untuk perlindungan data pribadi (NFR-05).

---

## 🎨 Karakter Desain & Visual Identity

- **Primary Color:** Dark Navy Blue (`#0F172A`, `#1E293B`) melambangkan wibawa pemerintahan, ketertiban administrasi, dan keamanan data.
- **Secondary Color:** Government Blue (`#1D4ED8`, `#2563EB`).
- **Accent Color:** UNAIR Gold/Yellow (`#F59E0B`, `#D97706`, `#FEF3C7`), menghadirkan identitas kebanggaan almamater Universitas Airlangga.
- **Background:** Clean off-white (`#F8FAFC`, `#F1F5F9`) dengan shadow tipis dan border halus.
- **Tipografi:** *Inter* & *system-ui* sans-serif yang tajam, modern, dan mudah dibaca oleh operator desa.
- **Prinsip Aksesibilitas:** Status tidak hanya dibedakan lewat warna, melainkan dilengkapi ikon indikator SVG dan teks label deskriptif.

---

## 🔄 Catatan Integrasi untuk Phase 2 (Backend)

Saat melangkah ke **Phase 2 (Backend Development)**:
1. Ganti implementasi `MockAuthService.js` dengan Laravel Sanctum atau Filament Auth session.
2. Migrasikan tabel database PostgreSQL sesuai skema di SRS Bagian 7.1 (`users`, `import_batches`, `applicants`, `duplicate_pairs`, `verification_logs`, `analysis_configs`, `exports`).
3. Sambungkan endpoint API Laravel / Filament Actions ke antarmuka yang telah dibangun di `resources/js/`.
4. Implementasikan PostgreSQL extension `pg_trgm` dan `fuzzystrmatch` untuk eksekusi algoritma Levenshtein distance dan trigram similarity di database server.
5. Jalankan antrean background job Laravel Queue (`NormalizeJob`, `DuplicateDetectionJob`, `ScoringJob`, `FlaggingJob`) sesuai arsitektur SRS 2.3.

