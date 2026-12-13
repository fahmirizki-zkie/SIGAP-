/**
 * LandingPage Component
 * Route: / atau /home (Halaman Publik)
 * Mengikuti gaya ringan, lega (airy), dan editorial dari video referensi (design.md)
 * dengan 100% data dan fungsi nyata SIGAP (MockApplicantService).
 */

import { MockAuthService } from '../../../app/MockServices/MockAuthService.js';
import { MockApplicantService } from '../../../app/MockServices/MockApplicantService.js';

export class LandingPage {
  static render() {
    const isAuth = MockAuthService.isAuthenticated();
    const ctaHref = isAuth ? '#/dashboard' : '#/login';
    const ctaLabel = isAuth ? 'Dashboard' : 'Masuk';
    const heroCtaLabel = isAuth ? 'Buka Dashboard' : 'Masuk Portal Operator';

    const stats = MockApplicantService.getDashboardStats();
    const applicants = MockApplicantService.getAllApplicants();
    const pairA = applicants.find((a) => a.id === 'APP-001') || applicants[0] || null;
    const pairB =
      (pairA && pairA.duplicate_with_id
        ? applicants.find((a) => a.id === pairA.duplicate_with_id)
        : null) ||
      applicants[1] ||
      null;
    const cleanSample = applicants.find((a) => a.status === 'clean') || applicants[2] || pairA;

    const defaultCalc = MockApplicantService.calculateEligibilityScore(600000, 3, 'semi_permanen');
    const defaultCat = MockApplicantService.getScoreCategory(defaultCalc.total);

    const heroMockupHtml = `
      <figure class="lp-hero-photo-wrap">
        <img
          src="./resources/img/hero-hand-sigap.png"
          alt="Tangan memegang iPhone 15 Pro menampilkan antarmuka aplikasi SIGAP dengan ringkasan Audit Bansos, 19 Usulan, Duplikat 96 persen, Kelayakan 87 dari 100, dan daftar antrean"
          width="748"
          height="884"
          fetchpriority="high"
          class="lp-hero-photo"
        />
      </figure>
    `;

    const duplicateClusterHtml = `
      <figure class="lp-sim-map-wrap">
        <img
          src="./resources/img/sim-village-map.png"
          alt="Ilustrasi peta titik wilayah RT dan RW dengan pin deteksi duplikat, kondisi rumah, dan verifikasi tervalidasi SIGAP"
          width="755"
          height="617"
          loading="lazy"
          class="lp-sim-map-img"
        />
      </figure>
    `;

    return `
      <div class="lp-root">
        <!-- 1. Minimal Airy Header -->
        <header class="lp-header">
          <div class="lp-container lp-header-inner">
            <a href="#/" class="lp-brand" aria-label="SIGAP Beranda">
              <img src="./resources/img/sigap-logo.svg" alt="Logo SIGAP" width="32" height="32" style="border-radius: 8px; flex-shrink: 0;">
              <span class="lp-brand-name">SIGAP.</span>
            </a>

            <nav class="lp-nav" aria-label="Navigasi utama">
              <a href="#lp-hero" class="lp-nav-link is-active" data-scroll-target="lp-hero">Beranda</a>
              <a href="#lp-fitur" class="lp-nav-link" data-scroll-target="lp-fitur">Keunggulan</a>
              <a href="#lp-simulasi" class="lp-nav-link" data-scroll-target="lp-simulasi">Simulasi</a>
              <a href="#lp-kendali" class="lp-nav-link" data-scroll-target="lp-kendali">Tata Kelola</a>
              <a href="#lp-faq" class="lp-nav-link" data-scroll-target="lp-faq">FAQ</a>
            </nav>

            <div class="lp-header-actions">
              <a href="${ctaHref}" class="lp-pill-black">${ctaLabel}</a>
              <a href="#lp-simulasi" class="lp-pill-outline" data-scroll-target="lp-simulasi">Coba Skor</a>
            </div>
          </div>
        </header>

        <main>
          <!-- 2. Airy Split Hero (Canvas #F5F6F8 + Hand-drawn Accent + Clean App Mockup) -->
          <section class="lp-hero" id="lp-hero">
            <div class="lp-container lp-hero-grid">
              <div class="lp-hero-copy">
                <h1 class="lp-hero-h1">
                  Audit Data Bansos<br/>
                  Lebih Cepat, Jelas,<br/>
                  Tanpa <span class="lp-hand-wrap">Data Ganda!<svg class="lp-hand-underline" viewBox="0 0 220 14" fill="none" aria-hidden="true"><path class="lp-hand-path" d="M3 10.5C58 4.2 144 3.5 217 8.5" stroke="#F59E0B" stroke-width="3.6" stroke-linecap="round"/></svg></span>
                </h1>
                <p class="lp-hero-desc">
                  Bantu operator Desa Sukamaju menyaring usulan ganda antar RT/RW dan menghitung skor kelayakan BR-04 secara terbuka sebelum berita acara dicetak.
                </p>
                <div class="lp-hero-cta-row">
                  <a href="${ctaHref}" class="lp-pill-black lp-pill-lg">${heroCtaLabel}</a>
                </div>
              </div>

              <div class="lp-hero-visual">
                ${heroMockupHtml}
              </div>
            </div>
          </section>

          <!-- 3. Full-Width Solid Cobalt Blue Metrics Strip (Real Dataset Stats) -->
          <section class="lp-cobalt-strip" aria-label="Ringkasan dataset simulasi aktif">
            <div class="lp-container lp-strip-grid">
              <div class="lp-strip-item">
                <strong class="lp-strip-num" data-lp-count="${stats.total ?? 0}">${stats.total ?? 0}</strong>
                <span class="lp-strip-lbl">Total Data<br/>Usulan Aktif</span>
              </div>
              <div class="lp-strip-item">
                <strong class="lp-strip-num" data-lp-count="${stats.flagged ?? 0}">${stats.flagged ?? 0}</strong>
                <span class="lp-strip-lbl">Perlu Ditinjau<br/>Operator</span>
              </div>
              <div class="lp-strip-item">
                <strong class="lp-strip-num" data-lp-count="${stats.openPairs ?? 0}">${stats.openPairs ?? 0}</strong>
                <span class="lp-strip-lbl">Pasangan<br/>Duplikat</span>
              </div>
              <div class="lp-strip-item">
                <strong class="lp-strip-num" data-lp-count="${stats.tervalidasi ?? 0}">${stats.tervalidasi ?? 0}</strong>
                <span class="lp-strip-lbl">Data Bersih<br/>Tervalidasi</span>
              </div>
            </div>
          </section>

          <!-- 4. 4-Column Borderless Value Row (Title Left + 3 Clean Items Right) -->
          <section class="lp-section" id="lp-fitur" data-lp-reveal>
            <div class="lp-container lp-value-row">
              <div class="lp-value-lead">
                <div class="lp-title-with-burst">
                  <svg class="lp-burst-left" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M12 3L10 9" stroke="#1554C0" stroke-width="2.2" stroke-linecap="round"/>
                    <path d="M4 9L9.5 11.5" stroke="#1554C0" stroke-width="2.2" stroke-linecap="round"/>
                    <path d="M5 17L10 14.5" stroke="#F59E0B" stroke-width="2.2" stroke-linecap="round"/>
                  </svg>
                  <h2 class="lp-h2-tight">Cara Tepat<br/>Audit Bansos!</h2>
                </div>
                <p class="lp-muted-copy">
                  Tiga kemampuan inti yang memangkas pemeriksaan manual di lembar spreadsheet desa.
                </p>
              </div>

              <div class="lp-value-col">
                <div class="lp-illus-icon" aria-hidden="true">
                  <iconify-icon icon="solar:documents-minimalistic-bold-duotone" width="44" height="44" style="color: #1554c0;"></iconify-icon>
                </div>
                <h3>Deteksi Fuzzy Matching</h3>
                <p>Menemukan NIK identik serta variasi ejaan nama dan alamat antar berkas RT/RW.</p>
              </div>

              <div class="lp-value-col">
                <div class="lp-illus-icon" aria-hidden="true">
                  <iconify-icon icon="solar:chart-2-bold-duotone" width="44" height="44" style="color: #d97706;"></iconify-icon>
                </div>
                <h3>Bobot BR-04 Terbuka</h3>
                <p>Rincian skor 0 sampai 100 dari pendapatan, tanggungan, dan kondisi rumah.</p>
              </div>

              <div class="lp-value-col">
                <div class="lp-illus-icon" aria-hidden="true">
                  <iconify-icon icon="solar:shield-keyhole-bold-duotone" width="44" height="44" style="color: #1d4ed8;"></iconify-icon>
                </div>
                <h3>Ekspor PDF Tersamar</h3>
                <p>Cetak berita acara resmi dengan 8 digit tengah NIK tersamar otomatis (NFR-05).</p>
              </div>
            </div>
          </section>

          <!-- 5. Split Duplicate Visual + Floating White Pill Calculator Bar -->
          <section class="lp-section lp-section-spaced" id="lp-simulasi" data-lp-reveal>
            <div class="lp-container lp-split-sim">
              <div class="lp-sim-visual">
                ${duplicateClusterHtml}
              </div>

              <div class="lp-sim-copy">
                <h2 class="lp-h2-display">
                  Data Ganda, Skor Rendah, <span class="lp-ink-faded">Semua Langsung Terpantau.</span>
                </h2>
                <p class="lp-muted-copy lp-sim-desc">
                  Uji langsung rumus skoring kelayakan BR-04 yang dipakai SIGAP. Masukkan data ekonomi warga pada bilah simulasi di bawah untuk melihat skor dan kategorinya.
                </p>

                <!-- Floating White Pill Bar (Meniru Location | Date | Black Circle Button di video) -->
                <form id="lp-calc-form" class="lp-pill-bar" novalidate>
                  <div class="lp-pill-seg">
                    <label for="lp-calc-income">Pendapatan / bln</label>
                    <input type="number" id="lp-calc-income" min="0" step="50000" value="600000" required />
                  </div>

                  <span class="lp-pill-divider" aria-hidden="true"></span>

                  <div class="lp-pill-seg lp-pill-seg-sm">
                    <label for="lp-calc-dependents">Tanggungan</label>
                    <input type="number" id="lp-calc-dependents" min="0" max="20" value="3" required />
                  </div>

                  <span class="lp-pill-divider" aria-hidden="true"></span>

                  <div class="lp-pill-seg">
                    <label for="lp-calc-house">Kondisi Rumah</label>
                    <select id="lp-calc-house">
                      <option value="tidak_permanen">Tidak Permanen</option>
                      <option value="semi_permanen" selected>Semi Permanen</option>
                      <option value="permanen">Permanen</option>
                    </select>
                  </div>

                  <button type="submit" class="lp-pill-go" aria-label="Hitung skor kelayakan BR-04">
                    <iconify-icon icon="solar:magnifer-bold-duotone" width="20" height="20" aria-hidden="true"></iconify-icon>
                  </button>
                </form>

                <!-- Live Calculation Result Line -->
                <div class="lp-calc-inline-res" aria-live="polite">
                  <span class="lp-res-score"><strong id="lp-calc-total">${defaultCalc.total}</strong>/100</span>
                  <span class="lp-res-sep" aria-hidden="true">·</span>
                  <strong id="lp-calc-category">${defaultCat.label}</strong>
                  <span class="lp-res-sep" aria-hidden="true">·</span>
                  <span id="lp-calc-breakdown" class="lp-res-parts">
                    Pendapatan ${defaultCalc.breakdown.pendapatan.score}/40, Tanggungan ${defaultCalc.breakdown.tanggungan.score}/25, Rumah ${defaultCalc.breakdown.rumah.score}/35
                  </span>
                </div>
              </div>
            </div>
          </section>

          <!-- 6. Split Governance / Human-in-the-Loop (Meniru "Community Service Is Calling") -->
          <section class="lp-section lp-section-spaced" id="lp-kendali" data-lp-reveal>
            <div class="lp-container lp-split-hitl">
              <div class="lp-hitl-copy">
                <div class="lp-title-with-burst-right">
                  <h2 class="lp-h2-display">
                    Keputusan Akhir Tetap<br/>di Tangan Petugas.
                  </h2>
                  <svg class="lp-burst-right" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M6 18L11 13" stroke="#F59E0B" stroke-width="2.2" stroke-linecap="round"/>
                    <path d="M12 4L12 10" stroke="#F59E0B" stroke-width="2.2" stroke-linecap="round"/>
                    <path d="M19 11L14 13" stroke="#1554C0" stroke-width="2.2" stroke-linecap="round"/>
                  </svg>
                </div>
                <p class="lp-muted-copy lp-hitl-desc">
                  Sistem tidak pernah menghapus atau menyetujui warga secara otomatis. Setiap baris bertanda di antrean prioritas diperiksa manual oleh operator dan direkam ke riwayat audit sebelum dan sesudah perubahan.
                </p>
                <a href="${ctaHref}" class="lp-pill-black lp-pill-lg">${heroCtaLabel}</a>
              </div>

              <div class="lp-hitl-stage" aria-label="Ilustrasi operator verifikator Human-in-the-Loop dengan empat aksi utama">
                <div class="lp-orbit-ring lp-orbit-outer" aria-hidden="true"></div>
                <div class="lp-orbit-ring lp-orbit-inner" aria-hidden="true"></div>

                <div class="lp-hitl-medallion">
                  <img
                    src="./resources/img/operator-micah.svg"
                    alt="Ilustrasi operator verifikator SIGAP gaya Micah"
                    width="164"
                    height="164"
                    loading="lazy"
                    class="lp-micah-avatar"
                  />
                </div>

                <div class="lp-float-pill lp-fp-approve">
                  <iconify-icon icon="solar:check-circle-bold-duotone" width="22" height="22" style="color: #16a34a;" aria-hidden="true"></iconify-icon>
                  <span>Setujui</span>
                </div>

                <div class="lp-float-pill lp-fp-merge">
                  <iconify-icon icon="solar:code-merge-bold-duotone" width="22" height="22" style="color: #1554c0;" aria-hidden="true"></iconify-icon>
                  <span>Gabung</span>
                </div>

                <div class="lp-float-pill lp-fp-delete">
                  <iconify-icon icon="solar:shield-cross-bold-duotone" width="22" height="22" style="color: #dc2626;" aria-hidden="true"></iconify-icon>
                  <span>Hapus</span>
                </div>

                <div class="lp-float-pill lp-fp-audit">
                  <iconify-icon icon="solar:shield-keyhole-bold-duotone" width="22" height="22" style="color: #f59e0b;" aria-hidden="true"></iconify-icon>
                  <span>Audit Trail</span>
                </div>
              </div>
            </div>
          </section>

          <!-- 7. Clean 3-Column Rules Editorial Row (Meniru 3 kolom bersih tanpa kotak tebal di video) -->
          <section class="lp-section lp-section-spaced" data-lp-reveal>
            <div class="lp-container">
              <div class="lp-rules-head">
                <div class="lp-title-with-burst">
                  <svg class="lp-burst-left" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M12 3L10 9" stroke="#1554C0" stroke-width="2.2" stroke-linecap="round"/>
                    <path d="M4 9L9.5 11.5" stroke="#1554C0" stroke-width="2.2" stroke-linecap="round"/>
                    <path d="M5 17L10 14.5" stroke="#F59E0B" stroke-width="2.2" stroke-linecap="round"/>
                  </svg>
                  <h2 class="lp-h2-display">Standar Aturan yang<br/>Diterapkan di SIGAP.</h2>
                </div>
              </div>

              <div class="lp-three-col">
                <article class="lp-editorial-col">
                  <span class="lp-big-mark" aria-hidden="true">01</span>
                  <p>
                    Skor kelayakan dihitung terbuka dari tiga indikator ekonomi: pendapatan maksimal 40 poin, kondisi rumah 35 poin, dan tanggungan 25 poin. Skor di bawah 40 masuk tinjauan.
                  </p>
                  <div class="lp-col-meta">
                    <strong>Aturan BR-04</strong>
                    <span>Eligibility Scoring</span>
                  </div>
                </article>

                <article class="lp-editorial-col">
                  <span class="lp-big-mark" aria-hidden="true">02</span>
                  <p>
                    Antrean verifikasi diurutkan otomatis mulai dari duplikat kuat dan NIK identik, kemungkinan duplikat, data tidak lengkap, hingga skor kelayakan rendah.
                  </p>
                  <div class="lp-col-meta">
                    <strong>Aturan BR-05</strong>
                    <span>Prioritas Antrean</span>
                  </div>
                </article>

                <article class="lp-editorial-col">
                  <span class="lp-big-mark" aria-hidden="true">03</span>
                  <p>
                    Delapan digit tengah NIK disamarkan otomatis di layar maupun cetakan PDF berita acara, disertai log audit permanen yang menyimpan snapshot before dan after.
                  </p>
                  <div class="lp-col-meta">
                    <strong>Aturan NFR-05 &amp; NFR-06</strong>
                    <span>Privasi dan Audit Trail</span>
                  </div>
                </article>
              </div>
            </div>
          </section>

          <!-- 8. Ultra-Minimal Split FAQ (Meniru "Got A Question For Camply?" di video) -->
          <section class="lp-section lp-faq-section" id="lp-faq" data-lp-reveal>
            <div class="lp-container lp-faq-grid">
              <div class="lp-faq-left">
                <h2 class="lp-h2-display">Punya Pertanyaan<br/>Tentang SIGAP?</h2>
                <p class="lp-muted-copy lp-faq-sub">
                  Akses portal verifikasi menggunakan NIP dan kata sandi resmi petugas desa yang terdaftar.
                </p>
                <div style="margin-top: 20px;">
                  <a href="${ctaHref}" class="lp-pill-black">${ctaLabel}</a>
                </div>
              </div>

              <div class="lp-faq-right">
                <p class="lp-faq-intro">Beberapa pertanyaan yang paling sering diajukan saat evaluasi:</p>

                <div class="lp-faq-list">
                  ${this.renderMinimalFaq(
                    'mfaq-1',
                    'Apakah AI menghapus data warga secara otomatis?',
                    'Tidak. SIGAP memakai prinsip Human-in-the-Loop. Sistem hanya menandai potensi duplikat atau skor rendah, sedangkan keputusan Setujui, Gabung, atau Hapus sepenuhnya dilakukan oleh petugas.',
                    false
                  )}
                  ${this.renderMinimalFaq(
                    'mfaq-2',
                    'Format file apa yang bisa diunggah ke SIGAP?',
                    'Format CSV dan XLSX dengan 8 kolom wajib: nik, nama, alamat, rt, rw, pendapatan_bulanan, jumlah_tanggungan, dan kondisi_rumah. Template CSV bisa diunduh langsung di menu Upload.',
                    false
                  )}
                  ${this.renderMinimalFaq(
                    'mfaq-3',
                    'Apakah data simulasi tersimpan ke server?',
                    'Pada Phase 1 (Frontend MVP), seluruh data dan riwayat audit berjalan lokal di browser (localStorage) lengkap dengan tombol Reset Simulasi di bilah atas dashboard.',
                    false
                  )}
                </div>
              </div>
            </div>
          </section>
        </main>

        <!-- 9. Full-Width Solid Cobalt Blue Footer (Meniru footer Camply di video) -->
        <footer class="lp-footer">
          <div class="lp-container">
            <div class="lp-footer-grid">
              <div class="lp-footer-brand-col">
                <div class="lp-footer-logo">
                  <iconify-icon icon="solar:shield-check-bold-duotone" width="24" height="24" style="color: #ffffff;" aria-hidden="true"></iconify-icon>
                  <strong>SIGAP.</strong>
                </div>
                <p>
                  Sistem Deteksi Data Ganda dan Verifikasi Kelayakan Penerima Bantuan Sosial berbasis pendekatan Human-in-the-Loop.
                </p>
              </div>

              <div class="lp-footer-col">
                <h3>Navigasi</h3>
                <ul>
                  <li><a href="#lp-hero" data-scroll-target="lp-hero">Beranda</a></li>
                  <li><a href="#lp-fitur" data-scroll-target="lp-fitur">Keunggulan</a></li>
                  <li><a href="#lp-simulasi" data-scroll-target="lp-simulasi">Simulasi Skor</a></li>
                  <li><a href="#lp-faq" data-scroll-target="lp-faq">FAQ</a></li>
                </ul>
              </div>

              <div class="lp-footer-col">
                <h3>Portal</h3>
                <ul>
                  <li><a href="#/login">Login Operator</a></li>
                  <li><a href="${ctaHref}">${heroCtaLabel}</a></li>
                </ul>
              </div>

              <div class="lp-footer-col">
                <h3>Pengembang</h3>
                <p class="lp-footer-info">Kelompok 8, Kelas C2<br/>D4 Teknik Informatika<br/>Fakultas Vokasi, UNAIR</p>
              </div>
            </div>

            <div class="lp-footer-copy">
              Copyright © 2026 SIGAP Kelompok 8 C2. All rights reserved.
            </div>
          </div>
        </footer>
      </div>
    `;
  }

  static renderMinimalFaq(id, question, answer, isOpen) {
    return `
      <div class="lp-mfaq-item ${isOpen ? 'is-open' : ''}">
        <button
          type="button"
          class="lp-mfaq-btn"
          aria-expanded="${isOpen ? 'true' : 'false'}"
          aria-controls="${id}"
          data-mfaq-trigger="${id}"
        >
          <span>${question}</span>
          <iconify-icon icon="solar:arrow-right-linear" width="18" height="18" class="lp-mfaq-arrow" aria-hidden="true"></iconify-icon>
        </button>
        <div id="${id}" class="lp-mfaq-panel" ${isOpen ? '' : 'hidden'}>
          <p>${answer}</p>
        </div>
      </div>
    `;
  }

  static _scrollSpyHandler = null;

  static attachEvents() {
    const headerEl = document.querySelector('.lp-header');
    const navLinks = Array.from(document.querySelectorAll('.lp-nav-link[data-scroll-target]'));
    const sectionIds = navLinks.map((a) => a.getAttribute('data-scroll-target')).filter(Boolean);
    let clickLockUntil = 0;

    const setActiveNav = (activeId) => {
      navLinks.forEach((a) => {
        a.classList.toggle('is-active', a.getAttribute('data-scroll-target') === activeId);
      });
    };

    const getHeaderOffset = () => (headerEl ? headerEl.getBoundingClientRect().height : 76) + 12;

    // 1. Smooth scroll dengan kompensasi tinggi header sticky + pindah underline aktif
    document.querySelectorAll('[data-scroll-target]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('data-scroll-target');
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          setActiveNav(targetId);
          clickLockUntil = Date.now() + 650;
          const prefersReduced =
            window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          const targetTop = targetId === 'lp-hero'
            ? 0
            : Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - getHeaderOffset());
          window.scrollTo({ top: targetTop, behavior: prefersReduced ? 'auto' : 'smooth' });
        }
      });
    });

    // Scroll-spy ringan agar underline hitam otomatis mengikuti section aktif saat di-scroll
    if (this._scrollSpyHandler) {
      window.removeEventListener('scroll', this._scrollSpyHandler);
    }
    this._scrollSpyHandler = () => {
      if (!document.getElementById('lp-hero')) {
        window.removeEventListener('scroll', this._scrollSpyHandler);
        this._scrollSpyHandler = null;
        return;
      }
      if (Date.now() < clickLockUntil) return;

      const offset = getHeaderOffset() + 40;
      const scrollPos = window.scrollY + offset;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;

      let currentId = sectionIds[0] || 'lp-hero';
      if (atBottom && sectionIds.length > 0) {
        currentId = sectionIds[sectionIds.length - 1];
      } else {
        for (const id of sectionIds) {
          const el = document.getElementById(id);
          if (el && el.offsetTop <= scrollPos) {
            currentId = id;
          }
        }
      }
      setActiveNav(currentId);
    };
    window.addEventListener('scroll', this._scrollSpyHandler, { passive: true });

    // 2. Pill Bar Kalkulator Skor BR-04
    const calcForm = document.getElementById('lp-calc-form');
    const incomeInput = document.getElementById('lp-calc-income');
    const depInput = document.getElementById('lp-calc-dependents');
    const houseSelect = document.getElementById('lp-calc-house');
    const totalEl = document.getElementById('lp-calc-total');
    const catEl = document.getElementById('lp-calc-category');
    const breakdownEl = document.getElementById('lp-calc-breakdown');

    const runCalc = () => {
      if (!incomeInput || !depInput || !houseSelect || !totalEl || !catEl || !breakdownEl) return;
      const income = Math.max(0, Number(incomeInput.value) || 0);
      const deps = Math.max(0, Number(depInput.value) || 0);
      const house = houseSelect.value || 'semi_permanen';

      const res = MockApplicantService.calculateEligibilityScore(income, deps, house);
      const cat = MockApplicantService.getScoreCategory(res.total);

      totalEl.textContent = String(res.total);
      catEl.textContent = cat.label;
      breakdownEl.textContent = `Pendapatan ${res.breakdown.pendapatan.score}/40, Tanggungan ${res.breakdown.tanggungan.score}/25, Rumah ${res.breakdown.rumah.score}/35`;
    };

    if (calcForm) {
      calcForm.addEventListener('submit', (e) => {
        e.preventDefault();
        runCalc();
      });
      [incomeInput, depInput, houseSelect].forEach((el) => {
        if (el) el.addEventListener('change', runCalc);
      });
    }

    // 3. Minimalist FAQ Accordion
    const triggers = Array.from(document.querySelectorAll('[data-mfaq-trigger]'));
    triggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        const panelId = btn.getAttribute('data-mfaq-trigger');
        const panel = panelId ? document.getElementById(panelId) : null;
        if (!panel) return;

        const willOpen = btn.getAttribute('aria-expanded') !== 'true';
        triggers.forEach((otherBtn) => {
          const otherId = otherBtn.getAttribute('data-mfaq-trigger');
          const otherPanel = otherId ? document.getElementById(otherId) : null;
          const openState = otherBtn === btn ? willOpen : false;
          otherBtn.setAttribute('aria-expanded', openState ? 'true' : 'false');
          if (otherBtn.parentElement) {
            otherBtn.parentElement.classList.toggle('is-open', openState);
          }
          if (otherPanel) {
            otherPanel.hidden = !openState;
          }
        });
      });
    });
    // 4. Scroll-Reveal & Count-Up Ringan (MOTION 2, patuh prefers-reduced-motion)
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReduced && typeof IntersectionObserver !== 'undefined') {
      const revealNodes = Array.from(document.querySelectorAll('[data-lp-reveal]'));
      revealNodes.forEach((node) => node.classList.add('lp-reveal-pending'));

      const revealObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14, rootMargin: '0px 0px -36px 0px' }
      );

      revealNodes.forEach((node) => revealObserver.observe(node));

      const stripEl = document.querySelector('.lp-cobalt-strip');
      if (stripEl) {
        const countObserver = new IntersectionObserver(
          (entries, obs) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              const counters = Array.from(stripEl.querySelectorAll('[data-lp-count]'));
              const duration = 650;
              const startTime = performance.now();

              const tick = (now) => {
                const progress = Math.min(1, (now - startTime) / duration);
                const eased = 1 - Math.pow(1 - progress, 3);
                counters.forEach((el) => {
                  const target = Number(el.getAttribute('data-lp-count')) || 0;
                  el.textContent = String(Math.round(target * eased));
                });
                if (progress < 1) {
                  requestAnimationFrame(tick);
                }
              };

              requestAnimationFrame(tick);
              obs.unobserve(entry.target);
            });
          },
          { threshold: 0.3 }
        );
        countObserver.observe(stripEl);
      }
    }
  }
}
