# SIGAP Landing Page Design Specification (`design.md`)

Diekstrak dari video referensi `Video/Screen Recording 2026-12-12 201211.mp4` dan disesuaikan dengan konten nyata **SIGAP**.

- **Dial:** `ENERGY 2 / RHYTHM 3 / MOTION 2`
- **Visual Language:** Airy human-crafted editorial (kanvas terang `#F5F6F8`, spasi lega tanpa border kartu berlebihan, tipografi hitam tegas `#111827`, tombol pill hitam solid, 2 pita penuh biru kobalt `#1554C0` untuk strip metrik & footer, serta aksen goresan tangan oranye/emas `#F59E0B` yang halus).

## Design Tokens (`:root`)

```css
:root {
  --lp-canvas: #f5f6f8;
  --lp-surface: #ffffff;
  --lp-ink: #111827;
  --lp-muted: #6b7280;
  --lp-cobalt: #1554c0;
  --lp-cobalt-dark: #0f3f94;
  --lp-accent-hand: #f59e0b;
  --lp-line: #e5e7eb;
  --lp-pill: 999px;
}
```

## Section Rhythm (Mengikuti Video Referensi)
1. **Minimal Top Navbar** di atas kanvas terang: Logo kiri, menu tengah dengan garis aktif tipis, tombol kanan `Masuk` (pill hitam) + `Simulasi` (pill outline).
2. **Airy Split Hero**: Kiri H1 besar + garis bawah *hand-drawn* oranye + subteks + tombol pill hitam; Kanan mockup layar aplikasi SIGAP mengambang bersih menampilkan data nyata `MockApplicantService`.
3. **Full-Width Cobalt Blue Metrics Strip (`#1554C0`)**: 4 angka nyata dataset simulasi dengan tipografi putih bersih tanpa kotak.
4. **4-Column Borderless Value Row**: Judul kiri dengan aksen 3 garis burst kecil + 3 poin kanan tanpa kartu/border.
5. **Split Visual + Floating Pill Bar**: Kiri komposisi kartu mini bukti duplikat `APP-001` vs `APP-002`; Kanan judul + **Pill Bar Kalkulator Skor BR-04** putih mengambang dengan tombol bulat hitam.
6. **Split Human-in-the-Loop**: Kiri judul + penjelasan kendali petugas + tombol pill hitam; Kanan komposisi organik 4 status aksi verifikasi SIGAP.
7. **3-Column Editorial Rules Row**: 3 aturan inti (`BR-04`, `BR-05`, `NFR-05`) tanpa kotak tebal, meniru ritme bersih 3 kolom di video.
8. **Minimalist Split FAQ**: Kiri judul + bar pintas NIP demo & tombol hitam `Masuk`; Kanan daftar FAQ garis bawah tipis + panah kanan yang bisa dibuka-tutup.
9. **Full-Width Cobalt Blue Footer (`#1554C0`)**: Logo putih, 2 kolom tautan nyata, dan baris hak cipta UNAIR (2026).
