# Checklist Requirement & Verifikasi Redesain Dashboard SIGAP

Dokumen ini menjadi acuan **sebelum, selama, dan sesudah** redesain antarmuka setelah login agar tidak ada satu pun kebutuhan fungsional (SRS-FR), aturan bisnis (BR), maupun kebutuhan non-fungsional (NFR) yang rusak atau hilang.

---

## 1. App Shell (Wajib Ada di Semua Halaman Setelah Login)

### Sidebar ([Sidebar.js](./resources/js/components/Sidebar.js)) — SRS 8.2
- [x] Branding **SIGAP** + sub-label *Verifikasi Bantuan Sosial*
- [x] Info singkat prinsip **Human-in-the-Loop**
- [x] 6 menu navigasi aktif dengan highlight rute saat ini:
  - [x] Dashboard (`#/dashboard`)
  - [x] Upload Data (`#/upload`)
  - [x] Data Calon Penerima (`#/applicants`)
  - [x] Verifikasi (`#/verification`) + **badge counter merah jumlah `flagged`**
  - [x] Riwayat Verifikasi (`#/history`)
  - [x] Ekspor Hasil (`#/export`)
- [x] Footer versi & identitas tim (**Kelompok 8, C2, UNAIR 2026**)

### Topbar ([Topbar.js](./resources/js/components/Topbar.js)) — SRS 8.2
- [x] Breadcrumb navigasi + judul halaman aktif
- [x] Tombol **`#btn-topbar-reset`** (*Reset Simulasi*) berfungsi mengembalikan mock data ke kondisi awal
- [x] Info operator aktif (Avatar, Nama, NIP)
- [x] Tombol **`#btn-topbar-logout`** berfungsi menghapus sesi dan mengarahkan ke `#/login`

---

## 2. Checklist 7 Halaman Inti Setelah Login

### 2.1 Dashboard (`#/dashboard` — [DashboardPage.js](./resources/js/pages/DashboardPage.js)) — SRS-FR-09
- [x] Banner informasi **Human-in-the-Loop**
- [x] 3 tombol aksi cepat: **Mulai Verifikasi (`#/verification`)**, **Upload Data Baru (`#/upload`)**, **Lihat Seluruh Data (`#/applicants`)**
- [x] **5 Kartu Statistik ([StatCard.js](./resources/js/components/StatCard.js))**:
  - [x] Total Data Usulan (`stats.total`)
  - [x] Data Bersih / Lolos (`stats.clean`)
  - [x] Perlu Ditinjau / Flagged (`stats.flagged`)
  - [x] Pasangan Duplikat (`stats.openPairs`)
  - [x] Sudah Tervalidasi (`stats.tervalidasi`)
- [x] **3 Grafik Visual ([ChartWidgets.js](./resources/js/components/ChartWidgets.js))**:
  - [x] Distribusi Skor Kelayakan (BR-04: 70–100, 40–69, < 40)
  - [x] Komposisi Status Data (Donut SVG)
  - [x] Jumlah Flagged per RT/RW
- [x] **Tabel Antrean Verifikasi Prioritas Tinggi** (urutan BR-05, NIK ter-masking, badge flag, skor, kemiripan, prioritas, tombol detail `#/applicants/:id`)

### 2.2 Upload Data (`#/upload` — [UploadPage.js](./resources/js/pages/UploadPage.js)) — SRS-FR-02, SRS-FR-03
- [x] Banner panduan unggah & daftar 8 kolom wajib (SRS 4.2)
- [x] Area drag & drop berkas `.csv` / `.xlsx` + input file
- [x] Tombol **Unduh Template CSV** (`#btn-download-template`)
- [x] Pratinjau 5 baris pertama setelah file dipilih
- [x] Simulasi progress 2-tahap (0–50% unggah, 50–100% analisis) + ringkasan hasil impor

### 2.3 Data Calon Penerima (`#/applicants` — [ApplicantsPage.js](./resources/js/pages/ApplicantsPage.js)) — SRS-FR-04
- [x] Ringkasan metrik atas
- [x] Pencarian (nama, NIK, No. KK, alamat)
- [x] Multi-filter (Batch, 6 Status, RT/RW, Rentang Skor) + tombol reset filter
- [x] Sorting + paginasi interaktif
- [x] **NIK wajib ter-masking** (`3578********0001`, NFR-05) + tombol detail ke `#/applicants/:id`

### 2.4 Detail Calon Penerima (`#/applicants/:id` — [ApplicantDetailPage.js](./resources/js/pages/ApplicantDetailPage.js))
- [ ] Header profil + masked NIK + badge status + skor
- [ ] Section 1: Informasi Identitas
- [ ] Section 2: Informasi Sosial Ekonomi
- [ ] Section 3: Breakdown Skor Kelayakan BR-04 (Pendapatan 40, Tanggungan 25, Rumah 35)
- [ ] Section 4: Perbandingan Duplikat *Side-by-Side Diff* ([SideBySideDiff.js](./resources/js/components/SideBySideDiff.js))
- [ ] Section 5: Penjelasan Flag Reasons & Action Bar manual (**Hapus**, **Gabung**, **Setujui**)

### 2.5 Antrean Verifikasi (`#/verification` — [VerificationPage.js](./resources/js/pages/VerificationPage.js)) — SRS-FR-11, BR-05, BR-06, BR-07
- [x] Banner urutan prioritas BR-05 (Duplikat Kuat/NIK > Kemungkinan Duplikat > Data Tidak Lengkap > Skor < 40)
- [x] 4 Tab filter (`Semua Flagged`, `Duplikat`, `Skor Perlu Ditinjau`, `Belum Diverifikasi`)
- [x] **Tidak ada aksi massal** (setiap baris diverifikasi individual)
- [x] Modal interaktif ([Modals.js](./resources/js/components/Modals.js)):
  - [x] Hapus (Soft Delete + alasan wajib)
  - [x] Gabung (Rekonsiliasi nilai kolom + rekalkulasi skor + foreign key `merged_into_id`)
  - [x] Setujui (Catatan verifikator)

### 2.6 Riwayat Verifikasi / Audit Trail (`#/history` — [HistoryPage.js](./resources/js/pages/HistoryPage.js)) — SRS-FR-12, NFR-06
- [x] Bersifat **read-only**
- [x] Filter pencarian, jenis tindakan, dan rentang tanggal
- [x] Klik baris membuka **Modal Audit Diff** (snapshot JSON *before* & *after*)

### 2.7 Ekspor Hasil (`#/export` — [ExportPage.js](./resources/js/pages/ExportPage.js)) — SRS-FR-13, NFR-05
- [x] Peringatan non-blocking jika masih ada data `flagged`
- [x] Pilihan format **PDF** (Berita Acara resmi) & **XLSX**
- [x] Pilihan cakupan (*Semua Data Tervalidasi* vs *Hanya Data Disetujui*)
- [x] Data berstatus `deleted` dan `merged` sekunder otomatis dikecualikan
- [x] **NIK pada pratinjau & cetak PDF wajib ter-masking** (NFR-05)

---

## 3. Verifikasi Wajib Setelah Redesain

- [x] `node tests/sigap-frontend-test.js` → **26/26 PASS (0 Gagal)**
- [x] `node tests/audit-imports.mjs` → **0 Error** (74/74 OK)
- [x] `node tests/test-http-serving.mjs` → **20/20 PASS**
- [x] Audit render seluruh 7 halaman & App Shell (`Sidebar`, `Topbar`, `Dashboard`, `Upload`, `Applicants`, `ApplicantDetail`, `Verification`, `History`, `Export`) → **9/9 PASS**
- [ ] Cek visual seluruh 7 halaman & modal di browser (`http://localhost:8000`) pada desktop & mobile
