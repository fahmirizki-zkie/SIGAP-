/**
 * VerificationTour Component
 * Spotlight Coachmark Tour (muncul otomatis saat kunjungan pertama ke #/verification)
 * + Modal Panduan Hybrid (Versi Baca Lengkap + Tombol Putar Ulang Tur Interaktif)
 */

const STORAGE_KEY = 'sigap_verif_tour_done';

export class VerificationTour {
  static activeStep = 0;
  static isOpen = false;
  static boundKeyHandler = null;
  static boundResizeHandler = null;

  static getSteps() {
    return [
      {
        selector: '.vr-tabs',
        title: '1. Filter Kategori Antrean',
        badge: 'Langkah 1 dari 6',
        body: 'Gunakan tab ini untuk memilah kasus yang ingin diperiksa terlebih dahulu: <strong>Semua Flagged</strong> (seluruh data bermasalah), <strong>Duplikat</strong> (terindikasi ganda), <strong>Skor Rendah</strong> (&lt; 40), atau <strong>Belum Diverifikasi</strong>.'
      },
      {
        selector: '#vr-batch-filter',
        title: '2. Filter Batch Unggahan',
        badge: 'Langkah 2 dari 6',
        body: 'Gunakan dropdown ini untuk menyaring antrean berdasarkan berkas unggahan tertentu. Berkas paling akhir selalu berada di urutan teratas dengan label <strong>(Terbaru)</strong>, atau pilih <strong>Semua Batch</strong> untuk melihat seluruh data.'
      },
      {
        selector: '.vr-table thead th:nth-child(1)',
        title: '3. Kolom Calon Penerima & Label Baru',
        badge: 'Langkah 3 dari 6',
        body: 'Menampilkan nama warga, <strong>NIK tersamar</strong> (4 digit awal &amp; akhir demi privasi NFR-05), alamat <strong>RT/RW</strong>, serta sumber dan nama berkas unggahan. Data dari batch unggahan terakhir otomatis ditandai dengan label biru <strong>Baru</strong>.'
      },
      {
        selector: '.vr-table thead th:nth-child(2)',
        title: '4. Apa Itu Anomali & Kemiripan?',
        badge: 'Langkah 4 dari 6',
        body: '<strong>Anomali</strong> adalah kejanggalan yang terdeteksi otomatis oleh sistem, seperti <em>Duplikat Kuat / NIK Identik</em> (warga tercatat lebih dari sekali), <em>Data Tidak Lengkap</em> (NIK bukan 16 digit, alamat kosong, atau kondisi rumah tidak valid), atau <em>Skor Rendah</em>. Persentase <strong>Kemiripan</strong> menunjukkan seberapa mirip data tersebut dengan catatan warga lain.'
      },
      {
        selector: '.vr-table thead th:nth-child(3)',
        title: '5. Apa Itu Skor Kelayakan?',
        badge: 'Langkah 5 dari 6',
        body: '<strong>Skor Kelayakan (0 sampai 100)</strong> dihitung otomatis dari 3 faktor ekonomi (BR-04): <strong>Pendapatan</strong> (maks 40), <strong>Jumlah Tanggungan</strong> (maks 25), dan <strong>Kondisi Rumah</strong> (maks 35). Skor <strong>70-100</strong> = Sangat Layak, <strong>40-69</strong> = Layak Dipertimbangkan, dan <strong>&lt; 40</strong> = Perlu Ditinjau. Skor bersifat rekomendasi, keputusan tetap di tangan Anda.'
      },
      {
        selector: '.vr-table thead th:nth-child(4)',
        title: '6. Aksi Verifikasi Individual (Termasuk Gabung)',
        badge: 'Langkah 6 dari 6',
        body: '<strong>Detail:</strong> Buka profil lengkap &amp; perbandingan data.<br><strong>Gabung:</strong> Dipakai jika 1 warga tercatat 2 kali. Anda akan memilih kolom yang paling benar lalu <strong>melebur 2 catatan menjadi 1 data sah</strong> dan skor otomatis dihitung ulang.<br><strong>Hapus:</strong> Keluarkan data tidak valid (soft delete dengan alasan wajib).<br><strong>Setujui:</strong> Nyatakan warga sah masuk daftar penerima.'
      }
    ];
  }

  static hasCompleted() {
    try {
      return localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      return true;
    }
  }

  static markCompleted() {
    try {
      localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  }

  static maybeAutoStart() {
    if (!this.hasCompleted() && !this.isOpen) {
      // Delay briefly so layout finishes painting before measuring rects
      setTimeout(() => {
        if (window.location.hash.startsWith('#/verification') && !this.isOpen) {
          this.startTour(0);
        }
      }, 260);
    }
  }

  static startTour(stepIndex = 0) {
    this.closeHelpModal();
    this.cleanupTourDom();
    this.activeStep = stepIndex;
    this.isOpen = true;

    const root = document.createElement('div');
    root.id = 'vt-tour-root';
    root.className = 'vt-tour-root';
    root.innerHTML = `
      <div class="vt-click-shield" aria-hidden="true"></div>
      <div id="vt-spotlight" class="vt-spotlight" aria-hidden="true"></div>
      <div id="vt-popover" class="vt-popover" role="dialog" aria-modal="true" aria-labelledby="vt-pop-title">
        <div class="vt-pop-head">
          <span id="vt-pop-badge" class="vt-pop-badge"></span>
          <button type="button" id="vt-btn-skip-x" class="vt-close-x" aria-label="Tutup panduan">
            <iconify-icon icon="solar:close-circle-linear" width="20" height="20" aria-hidden="true"></iconify-icon>
          </button>
        </div>
        <h3 id="vt-pop-title" class="vt-pop-title"></h3>
        <p id="vt-pop-body" class="vt-pop-body"></p>
        <div class="vt-pop-foot">
          <button type="button" id="vt-btn-skip" class="vt-link-skip">Lewati</button>
          <div class="vt-pop-nav">
            <button type="button" id="vt-btn-prev" class="vt-btn-sec">Kembali</button>
            <button type="button" id="vt-btn-next" class="vt-btn-pri">Lanjut</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(root);

    document.getElementById('vt-btn-skip').addEventListener('click', () => this.endTour());
    document.getElementById('vt-btn-skip-x').addEventListener('click', () => this.endTour());
    document.getElementById('vt-btn-prev').addEventListener('click', () => {
      if (this.activeStep > 0) {
        this.activeStep--;
        this.renderStep();
      }
    });
    document.getElementById('vt-btn-next').addEventListener('click', () => {
      const steps = this.getSteps();
      if (this.activeStep < steps.length - 1) {
        this.activeStep++;
        this.renderStep();
      } else {
        this.endTour();
      }
    });

    this.boundKeyHandler = (e) => {
      if (e.key === 'Escape') this.endTour();
    };
    this.boundResizeHandler = () => {
      if (this.isOpen) this.positionSpotlight();
    };

    window.addEventListener('keydown', this.boundKeyHandler);
    window.addEventListener('resize', this.boundResizeHandler);
    window.addEventListener('scroll', this.boundResizeHandler, true);

    this.renderStep();
  }

  static renderStep() {
    const steps = this.getSteps();
    const step = steps[this.activeStep];
    if (!step) return;

    const elBadge = document.getElementById('vt-pop-badge');
    const elTitle = document.getElementById('vt-pop-title');
    const elBody = document.getElementById('vt-pop-body');
    const btnPrev = document.getElementById('vt-btn-prev');
    const btnNext = document.getElementById('vt-btn-next');

    elBadge.textContent = step.badge;
    elTitle.textContent = step.title;
    elBody.innerHTML = step.body;

    btnPrev.style.display = this.activeStep === 0 ? 'none' : 'inline-flex';
    btnNext.textContent = this.activeStep === steps.length - 1 ? 'Selesai' : 'Lanjut';

    const target = document.querySelector(step.selector);
    if (target) {
      const r = target.getBoundingClientRect();
      const outOfView = r.top < 80 || r.bottom > window.innerHeight - 160;
      if (outOfView) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        setTimeout(() => this.positionSpotlight(), 220);
        return;
      }
    }

    requestAnimationFrame(() => this.positionSpotlight());
  }

  static positionSpotlight() {
    const steps = this.getSteps();
    const step = steps[this.activeStep];
    const spotlight = document.getElementById('vt-spotlight');
    const popover = document.getElementById('vt-popover');
    if (!step || !spotlight || !popover) return;

    const target = document.querySelector(step.selector);
    if (!target) {
      spotlight.style.display = 'none';
      popover.style.top = '50%';
      popover.style.left = '50%';
      popover.style.transform = 'translate(-50%, -50%)';
      return;
    }

    const rect = target.getBoundingClientRect();
    const pad = 8;
    const spotTop = Math.max(rect.top - pad, 6);
    const spotLeft = Math.max(rect.left - pad, 6);
    const spotWidth = Math.min(rect.width + pad * 2, window.innerWidth - 12);
    const spotHeight = rect.height + pad * 2;

    spotlight.style.display = 'block';
    spotlight.style.top = `${spotTop}px`;
    spotlight.style.left = `${spotLeft}px`;
    spotlight.style.width = `${spotWidth}px`;
    spotlight.style.height = `${spotHeight}px`;

    // Smart 4-direction placement (below -> above -> left -> right) so popover never covers the spotlight
    popover.style.transform = 'none';
    const popRect = popover.getBoundingClientRect();
    const popW = popRect.width || 370;
    const popH = popRect.height || 220;
    const gap = 14;
    const margin = 16;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const spaceBelow = vh - (spotTop + spotHeight) - margin;
    const spaceAbove = spotTop - margin;
    const spaceLeft = spotLeft - margin;
    const spaceRight = vw - (spotLeft + spotWidth) - margin;

    let top;
    let left;

    if (spaceBelow >= popH + gap) {
      top = spotTop + spotHeight + gap;
      left = Math.min(Math.max(spotLeft, margin), Math.max(margin, vw - popW - margin));
    } else if (spaceAbove >= popH + gap) {
      top = spotTop - popH - gap;
      left = Math.min(Math.max(spotLeft, margin), Math.max(margin, vw - popW - margin));
    } else if (spaceLeft >= popW + gap) {
      left = spotLeft - popW - gap;
      top = Math.min(Math.max(spotTop, margin), Math.max(margin, vh - popH - margin));
    } else if (spaceRight >= popW + gap) {
      left = spotLeft + spotWidth + gap;
      top = Math.min(Math.max(spotTop, margin), Math.max(margin, vh - popH - margin));
    } else {
      top = spaceBelow >= spaceAbove
        ? Math.min(spotTop + spotHeight + gap, Math.max(margin, vh - popH - margin))
        : margin;
      left = Math.min(Math.max(spotLeft, margin), Math.max(margin, vw - popW - margin));
    }

    popover.style.top = `${top}px`;
    popover.style.left = `${left}px`;
  }

  static endTour() {
    this.markCompleted();
    this.isOpen = false;
    this.cleanupTourDom();
  }

  static cleanupTourDom() {
    const existing = document.getElementById('vt-tour-root');
    if (existing) existing.remove();
    if (this.boundKeyHandler) {
      window.removeEventListener('keydown', this.boundKeyHandler);
      this.boundKeyHandler = null;
    }
    if (this.boundResizeHandler) {
      window.removeEventListener('resize', this.boundResizeHandler);
      window.removeEventListener('scroll', this.boundResizeHandler, true);
      this.boundResizeHandler = null;
    }
  }

  static openHelpModal() {
    this.closeHelpModal();

    const modal = document.createElement('div');
    modal.id = 'vt-help-modal';
    modal.className = 'vt-modal-backdrop';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'vt-help-title');
    modal.innerHTML = `
      <div class="vt-modal-card">
        <div class="vt-modal-header">
          <div class="vt-modal-title-wrap">
            <span class="vt-modal-icon" aria-hidden="true">
              <iconify-icon icon="solar:book-bookmark-bold-duotone" width="22" height="22"></iconify-icon>
            </span>
            <div>
              <h3 id="vt-help-title">Panduan Menu Verifikasi</h3>
              <p>Ringkasan istilah, skor kelayakan, dan fungsi setiap tombol aksi operator</p>
            </div>
          </div>
          <button type="button" id="vt-help-close" class="vt-close-x" aria-label="Tutup jendela panduan">
            <iconify-icon icon="solar:close-circle-linear" width="22" height="22" aria-hidden="true"></iconify-icon>
          </button>
        </div>

        <div class="vt-modal-body">
          <!-- Replay Interactive Tour Banner -->
          <div class="vt-replay-box">
            <div>
              <strong>Ingin panduan langsung di layar?</strong>
              <p>Putar ulang simulasi sorotan 6 langkah untuk melihat penjelasan filter batch dan tiap kolom secara interaktif.</p>
            </div>
            <button type="button" id="vt-btn-replay-tour" class="ref-seg-btn is-primary ref-seg-sm">
              <iconify-icon icon="solar:play-bold-duotone" width="15" height="15" aria-hidden="true"></iconify-icon>
              <span>Putar Simulasi Tur</span>
            </button>
          </div>

          <!-- Reading Guide Sections -->
          <div class="vt-guide-grid">
            <div class="vt-guide-item">
              <h4>
                <iconify-icon icon="solar:danger-triangle-bold-duotone" width="17" height="17" style="color: #d97706;" aria-hidden="true"></iconify-icon>
                Apa Itu Anomali Data &amp; Kemiripan?
              </h4>
              <p>
                <strong>Anomali</strong> adalah kejanggalan yang ditandai otomatis oleh sistem saat data diunggah:
                <strong>Duplikat Kuat / NIK Identik</strong> (warga tercatat ganda), <strong>Kemungkinan Duplikat</strong> (nama &amp; alamat sangat mirip),
                <strong>Data Tidak Lengkap</strong> (NIK bukan 16 digit, alamat kosong, atau kondisi rumah tidak valid), serta <strong>Skor Rendah (&lt; 40)</strong>.
                Angka <strong>Kemiripan (%)</strong> menunjukkan tingkat kecocokan dengan data warga lain.
              </p>
            </div>

            <div class="vt-guide-item">
              <h4>
                <iconify-icon icon="solar:chart-2-bold-duotone" width="17" height="17" style="color: #1554c0;" aria-hidden="true"></iconify-icon>
                Apa Itu Skor Kelayakan (BR-04)?
              </h4>
              <p>
                Skor bernilai <strong>0 sampai 100</strong> hasil penjumlahan 3 kriteria ekonomi:
                <strong>Pendapatan Bulanan</strong> (maks 40 poin), <strong>Jumlah Tanggungan</strong> (maks 25 poin), dan <strong>Kondisi Rumah</strong> (maks 35 poin).
                Kategori: <strong>70-100</strong> Sangat Layak, <strong>40-69</strong> Layak Dipertimbangkan, <strong>&lt; 40</strong> Perlu Ditinjau.
              </p>
            </div>

            <div class="vt-guide-item" style="grid-column: 1 / -1;">
              <h4>
                <iconify-icon icon="solar:filter-bold-duotone" width="17" height="17" style="color: #1554c0;" aria-hidden="true"></iconify-icon>
                Filter Batch Unggahan &amp; Label Baru
              </h4>
              <p>
                Gunakan dropdown <strong>Semua Batch</strong> di kanan atas tabel untuk memilih antrean dari berkas unggahan tertentu.
                Berkas paling akhir otomatis diberi keterangan <strong>(Terbaru)</strong>, dan setiap baris warga dari unggahan terakhir ditandai dengan label biru <span class="vr-new-badge">Baru</span> beserta nama berkas di baris sumber agar mudah dibedakan dari data lama.
              </p>
            </div>
          </div>

          <!-- Action Buttons Guide -->
          <div class="vt-actions-guide">
            <h4>Arti 4 Tombol Aksi Verifikasi Manual</h4>
            <div class="vt-action-list">
              <div class="vt-action-row">
                <span class="vt-tag vt-tag-neutral">Detail</span>
                <p>Membuka profil lengkap warga, rincian poin skor BR-04, serta tabel perbandingan sebelah-sebelahan jika ada indikasi ganda.</p>
              </div>
              <div class="vt-action-row">
                <span class="vt-tag vt-tag-cobalt">Gabung</span>
                <p>Dipakai saat <strong>1 orang yang sama tercatat 2 kali</strong>. Anda memilih nilai kolom yang paling benar (nama, alamat, pendapatan, dll.), lalu 2 catatan dilebur menjadi <strong>1 data sah</strong> tanpa penerima ganda dan skor langsung dihitung ulang.</p>
              </div>
              <div class="vt-action-row">
                <span class="vt-tag vt-tag-danger">Hapus</span>
                <p>Mengeluarkan data yang tidak valid dari daftar calon penerima (<em>soft delete</em> dengan alasan wajib). Data tetap tercatat rapi di Riwayat Verifikasi (Audit Trail).</p>
              </div>
              <div class="vt-action-row">
                <span class="vt-tag vt-tag-emerald">Setujui</span>
                <p>Menyatakan data warga sah dan layak masuk daftar penerima bantuan setelah ditinjau operator.</p>
              </div>
            </div>
          </div>
        </div>

        <div class="vt-modal-footer">
          <span class="vt-modal-foot-note">Semua keputusan tercatat otomatis di Audit Trail (NFR-06) tanpa aksi massal.</span>
          <button type="button" id="vt-help-ok" class="ref-seg-btn ref-seg-sm">Tutup Panduan</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const close = () => this.closeHelpModal();
    document.getElementById('vt-help-close').addEventListener('click', close);
    document.getElementById('vt-help-ok').addEventListener('click', close);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });

    document.getElementById('vt-btn-replay-tour').addEventListener('click', () => {
      this.startTour(0);
    });
  }

  static closeHelpModal() {
    const existing = document.getElementById('vt-help-modal');
    if (existing) existing.remove();
  }
}
