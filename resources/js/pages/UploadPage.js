/**
 * UploadPage Component
 * Route: /upload
 * Sesuai SRS 4.1, 4.2, 4.3, 5.2 (SRS-FR-02, SRS-FR-03), 8.3
 */

import { MockUploadService } from '../../../app/MockServices/MockUploadService.js';
import { MockApplicantService } from '../../../app/MockServices/MockApplicantService.js';
import { FuzzyAnalysisEngine } from '../../../app/Services/FuzzyAnalysisEngine.js';
import { Toast } from '../components/Toast.js';
import { VerificationPage } from './VerificationPage.js';

export class UploadPage {
  static selectedFile = null;
  static filePreviewData = null;
  static lastBatchId = null;
  static lastBatchFlagged = 0;

  static render() {
    const requiredColumns = [
      { key: 'nik', desc: '16 digit angka teks' },
      { key: 'nama', desc: 'Maksimal 150 karakter' },
      { key: 'alamat', desc: 'Teks bebas alamat' },
      { key: 'rt', desc: 'Nomor RT (angka)' },
      { key: 'rw', desc: 'Nomor RW (angka)' },
      { key: 'pendapatan_bulanan', desc: 'Rupiah/bln (>= 0)' },
      { key: 'jumlah_tanggungan', desc: 'Jumlah jiwa (>= 0)' },
      { key: 'kondisi_rumah', desc: 'permanen / semi / tidak' }
    ];

    const optionalColumns = [
      { key: 'no_kk', desc: '16 digit No. KK' },
      { key: 'sumber_data', desc: 'Contoh: RT 01 / PKK' }
    ];

    const reqRows = requiredColumns.map(col => `
      <li class="up-schema-row">
        <code class="up-code-req">${col.key}</code>
        <span class="up-schema-desc">${col.desc}</span>
      </li>
    `).join('');

    const optRows = optionalColumns.map(col => `
      <li class="up-schema-row">
        <code class="up-code-opt">${col.key}</code>
        <span class="up-schema-desc">${col.desc}</span>
      </li>
    `).join('');

    return `
      <!-- Compact Upload Guide Strip (Consistent with Verification & History) -->
      <section class="hs-notice" style="justify-content: space-between; flex-wrap: wrap;" aria-label="Panduan unggah berkas">
        <div class="ex-notice-left">
          <div class="hs-notice-icon" aria-hidden="true">
            <iconify-icon icon="solar:cloud-upload-bold-duotone" width="20" height="20"></iconify-icon>
          </div>
          <div>
            <strong>Panduan Unggah (SRS 4.2):</strong> Unggah berkas <code>.CSV</code> atau <code>.XLSX</code> sesuai 8 kolom wajib. Sistem otomatis mendeteksi data ganda dan menghitung skor BR-04.
          </div>
        </div>
        <button id="btn-download-template" type="button" class="ref-seg-btn ref-seg-sm ex-notice-cta">
          <iconify-icon icon="solar:download-minimalistic-bold-duotone" width="16" height="16" style="color: #1554c0;" aria-hidden="true"></iconify-icon>
          <span>Unduh Template CSV</span>
        </button>
      </section>

      <!-- 2-Column Equal-Height Bento Layout -->
      <div class="up-grid">
        <!-- Left Column: Dropzone, Progress & Summary -->
        <div class="card up-card up-drop-card">
          <div class="card-header">
            <div class="card-title">
              <iconify-icon icon="solar:cloud-upload-bold-duotone" width="20" height="20" style="color: #1554c0;" aria-hidden="true"></iconify-icon>
              Berkas Spreadsheet Usulan
            </div>
            <span class="cw-chip">SRS 4.1 · CSV / XLSX</span>
          </div>

          <div class="card-body up-drop-body">
            <!-- Dropzone Area -->
            <div id="dropzone-area" class="up-dropzone" role="button" tabindex="0" aria-label="Seret dan lepas file CSV atau XLSX ke area ini">
              <div class="up-drop-circle" aria-hidden="true">
                <iconify-icon icon="solar:upload-minimalistic-bold-duotone" width="30" height="30"></iconify-icon>
              </div>
              <h3 class="up-drop-title">Seret &amp; lepas file usulan ke area ini</h3>
              <p class="up-drop-sub">
                Atau pilih berkas dari komputer Anda untuk langsung melihat pratinjau 5 baris pertama.
              </p>
              <div class="up-format-pills">
                <span>.CSV (UTF-8)</span>
                <span>.XLSX (Sheet 1)</span>
                <span>Maks. 5 MB / 5.000 baris</span>
              </div>
              <button type="button" id="btn-choose-file" class="ref-seg-btn is-primary">
                <iconify-icon icon="solar:folder-open-bold-duotone" width="17" height="17" aria-hidden="true"></iconify-icon>
                <span>Pilih File dari Komputer</span>
              </button>
              <input type="file" id="file-input" accept=".csv, .xlsx" style="display: none;">
            </div>

            <!-- Selected File Meta Bar (Hidden initially) -->
            <div id="selected-file-meta" class="up-file-meta" style="display: none;">
              <div class="up-file-left">
                <div class="up-file-icon" aria-hidden="true">
                  <iconify-icon icon="solar:document-text-bold-duotone" width="22" height="22"></iconify-icon>
                </div>
                <div class="up-file-info">
                  <div id="meta-file-name" class="up-file-name"></div>
                  <div id="meta-file-size" class="up-file-size"></div>
                </div>
              </div>
              <div class="up-file-actions">
                <button type="button" id="btn-remove-file" class="up-btn-ghost-danger">Hapus Berkas</button>
                <button type="button" id="btn-start-upload" class="ref-seg-btn is-primary ref-seg-sm">
                  <iconify-icon icon="solar:play-bold-duotone" width="15" height="15" aria-hidden="true"></iconify-icon>
                  <span>Unggah &amp; Analisis</span>
                </button>
              </div>
            </div>

            <!-- 2-Stage Progress Container (Hidden initially) -->
            <div id="upload-progress-container" class="up-progress-box" style="display: none;">
              <div class="up-progress-head">
                <span id="progress-stage-text" class="up-progress-stage">Menyiapkan proses unggah...</span>
                <span id="progress-percent-text" class="up-progress-pct">0%</span>
              </div>
              <div class="up-progress-track">
                <div id="progress-bar-inner" class="up-progress-fill" style="width: 0%;"></div>
              </div>
              <p class="up-progress-note">
                Sistem sedang menjalankan normalisasi kolom, deteksi fuzzy matching, dan skoring kelayakan BR-04.
              </p>
            </div>

            <!-- Success Summary Box (Hidden initially) -->
            <div id="upload-success-summary" class="up-summary-box" style="display: none;">
              <div class="up-summary-head">
                <div class="up-summary-icon" aria-hidden="true">
                  <iconify-icon icon="solar:check-circle-bold-duotone" width="24" height="24"></iconify-icon>
                </div>
                <div>
                  <h4 class="up-summary-title">Unggah &amp; Analisis Selesai</h4>
                  <p class="up-summary-sub">Dataset berhasil diproses dan masuk ke sistem antrean verifikasi.</p>
                </div>
              </div>

              <div class="up-summary-stats">
                <div class="up-stat-tile">
                  <span>Total Baris</span>
                  <strong id="summary-total">5</strong>
                </div>
                <div class="up-stat-tile">
                  <span>Berhasil Impor</span>
                  <strong id="summary-imported" style="color: #059669;">5</strong>
                </div>
                <div class="up-stat-tile">
                  <span>Data Dilewati</span>
                  <strong id="summary-skipped" style="color: #6b7280;">0</strong>
                </div>
                <div class="up-stat-tile">
                  <span>Perlu Ditinjau</span>
                  <strong id="summary-flagged" style="color: #dc2626;">1</strong>
                </div>
              </div>

              <div id="summary-skipped-box" style="display: none; margin-bottom: 14px; padding: 10px 12px; border-radius: 10px; background: #fffbeb; border: 1px solid #fde68a; font-size: 12.5px; color: #92400e;">
                <div style="font-weight: 700; margin-bottom: 4px;">Rincian Baris Dilewati (SRS 4.3):</div>
                <ul id="summary-skipped-list" style="margin: 0; padding-left: 18px; line-height: 1.5;"></ul>
              </div>

              <div class="up-summary-actions">
                <button type="button" id="btn-upload-another" class="ref-seg-btn ref-seg-sm">Unggah Berkas Lain</button>
                <a href="#/dashboard" class="ref-seg-btn ref-seg-sm">Menuju Dashboard</a>
                <a href="#/verification" id="btn-go-verify-batch" class="ref-seg-btn is-primary ref-seg-sm">
                  Mulai Verifikasi Data Flagged
                </a>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Compact 2-Column Schema Guidelines (SRS 4.2 & 4.3) -->
        <aside class="card up-card up-schema-card">
          <div class="card-header">
            <div class="card-title">
              <iconify-icon icon="solar:checklist-bold-duotone" width="20" height="20" style="color: #1554c0;" aria-hidden="true"></iconify-icon>
              Skema Kolom (SRS 4.2)
            </div>
            <span class="cw-chip">8 Wajib</span>
          </div>
          <div class="card-body up-schema-body">
            <div>
              <div class="up-schema-heading">Kolom Wajib Tersedia</div>
              <ul class="up-schema-grid">
                ${reqRows}
              </ul>
            </div>

            <div>
              <div class="up-schema-heading">Kolom Opsional</div>
              <ul class="up-schema-grid">
                ${optRows}
              </ul>
            </div>

            <div class="up-error-note">
              <iconify-icon icon="solar:danger-triangle-bold-duotone" width="18" height="18" style="color: #d97706; flex-shrink: 0; margin-top: 1px;" aria-hidden="true"></iconify-icon>
              <p>
                <strong>Penanganan Kesalahan (SRS 4.3):</strong> Baris dengan NIK tidak 16 digit atau kondisi rumah tidak valid tetap diimpor dengan penanda <code>INCOMPLETE_DATA</code>, kecuali baris dengan nama kosong akan dilewati dan dicatat pada ringkasan.
              </p>
            </div>
          </div>
        </aside>
      </div>

      <!-- Full-Width 5 Rows Preview Card (Visible when file selected) -->
      <div id="preview-table-card" class="card up-preview-card" style="display: none;">
        <div class="card-header">
          <div class="card-title">
            <iconify-icon icon="solar:eye-bold-duotone" width="20" height="20" style="color: #1554c0;" aria-hidden="true"></iconify-icon>
            Pratinjau Data (5 Baris Pertama)
          </div>
          <span id="preview-total-badge" class="cw-chip">5 Baris Ditemukan</span>
        </div>
        <div class="card-body" style="padding: 0;">
          <div class="table-responsive">
            <table class="custom-table dash-queue-table" id="table-preview-content">
              <!-- Generated via JS -->
            </table>
          </div>
        </div>
      </div>
    `;
  }

  static attachEvents() {
    const btnDownload = document.getElementById('btn-download-template');
    if (btnDownload) {
      btnDownload.addEventListener('click', () => {
        MockUploadService.downloadCsvTemplate();
        Toast.success('Template CSV berhasil diunduh ke komputer Anda.');
      });
    }

    const dropzone = document.getElementById('dropzone-area');
    const fileInput = document.getElementById('file-input');
    const btnChoose = document.getElementById('btn-choose-file');
    const selectedMeta = document.getElementById('selected-file-meta');
    const metaName = document.getElementById('meta-file-name');
    const metaSize = document.getElementById('meta-file-size');
    const btnRemove = document.getElementById('btn-remove-file');
    const btnStart = document.getElementById('btn-start-upload');
    const previewCard = document.getElementById('preview-table-card');
    const tablePreview = document.getElementById('table-preview-content');

    const handleFile = async (file) => {
      if (!file) return;
      if (!file.name.toLowerCase().endsWith('.csv') && !file.name.toLowerCase().endsWith('.xlsx')) {
        Toast.danger('Format file tidak didukung. Harap gunakan format .csv atau .xlsx (SRS 4.1).');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        Toast.danger('Ukuran berkas melebihi batas maksimal 5 MB (SRS 4.1).');
        return;
      }

      // Ekstrak isi asli dari .csv atau .xlsx tanpa fallback template
      let csvContent = '';
      try {
        csvContent = await MockUploadService.extractTabularText(file);
      } catch (err) {
        this.selectedFile = null;
        fileInput.value = '';
        selectedMeta.style.display = 'none';
        previewCard.style.display = 'none';
        dropzone.style.display = 'block';
        Toast.danger(err.message || 'Gagal membaca berkas. Pastikan file CSV/XLSX valid.');
        return;
      }

      const parsed = MockUploadService.parsePreview(csvContent);
      if (!parsed.isValid) {
        this.selectedFile = null;
        fileInput.value = '';
        selectedMeta.style.display = 'none';
        previewCard.style.display = 'none';
        dropzone.style.display = 'block';
        Toast.danger(parsed.error || 'Format kolom berkas tidak valid.');
        return;
      }

      this.selectedFile = file;
      metaName.textContent = file.name;
      metaSize.textContent = `${(file.size / 1024).toFixed(1)} KB · Siap diunggah`;

      selectedMeta.style.display = 'flex';
      dropzone.style.display = 'none';

      const esc = FuzzyAnalysisEngine.escapeHtml;
      const headersHtml = `
        <tr>
          <th style="width: 26%;">Calon Penerima &amp; Identitas</th>
          <th style="width: 28%;">Alamat &amp; Wilayah</th>
          <th style="width: 15%;">Pendapatan</th>
          <th style="width: 18%;">Tanggungan &amp; Rumah</th>
          <th style="width: 13%;">Sumber Data</th>
        </tr>
      `;
      const bodyHtml = parsed.rows.map(row => {
        const namaVal = (row.nama || '').trim();
        const nikVal = (row.nik || '').trim();
        const kkVal = (row.no_kk || '').trim();
        const pendNum = Number(String(row.pendapatan_bulanan || '0').replace(/[^\d]/g, '')) || 0;
        const pendText = 'Rp ' + pendNum.toLocaleString('id-ID');
        const rumahText = String(row.kondisi_rumah || '-').replace(/_/g, ' ');

        return `
          <tr>
            <td>
              <div class="dash-person-name">${namaVal ? esc(namaVal) : '<span style="color:#dc2626; font-weight:600;">(Nama kosong · dilewati)</span>'}</div>
              <div class="dash-nik-mono">NIK: ${nikVal ? esc(nikVal) : '-'}</div>
              ${kkVal ? `<div style="font-size:11px; color:#6b7280; font-family:JetBrains Mono,monospace;">KK: ${esc(kkVal)}</div>` : ''}
            </td>
            <td>
              <div class="ap-address">${esc(row.alamat || '-')}</div>
              <span class="ap-rtrw-chip">RT ${esc(row.rt || '-')} / RW ${esc(row.rw || '-')}</span>
            </td>
            <td>
              <div class="ap-income">${pendText}</div>
            </td>
            <td>
              <div class="ap-econ-meta">
                <span>${esc(row.jumlah_tanggungan || '0')} Jiwa</span>
                <span class="dash-dot" aria-hidden="true"></span>
                <span>${esc(rumahText)}</span>
              </div>
            </td>
            <td style="font-size:12.5px; color:#4b5563;">
              ${esc(row.sumber_data || 'Usulan CSV')}
            </td>
          </tr>
        `;
      }).join('');

      tablePreview.innerHTML = `<thead>${headersHtml}</thead><tbody>${bodyHtml}</tbody>`;
      tablePreview.style.tableLayout = 'fixed';
      const badge = document.getElementById('preview-total-badge');
      if (badge) badge.textContent = `${parsed.totalRows} Baris Ditemukan`;
      previewCard.style.display = 'block';
    };

    if (btnChoose && fileInput) {
      btnChoose.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.click();
      });
    }

    if (dropzone && fileInput) {
      dropzone.addEventListener('click', () => fileInput.click());
      dropzone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          fileInput.click();
        }
      });

      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('is-dragover');
      });

      dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('is-dragover');
      });

      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('is-dragover');
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          handleFile(e.dataTransfer.files[0]);
        }
      });

      fileInput.addEventListener('change', () => {
        if (fileInput.files && fileInput.files[0]) {
          handleFile(fileInput.files[0]);
        }
      });
    }

    if (btnRemove) {
      btnRemove.addEventListener('click', () => {
        this.selectedFile = null;
        fileInput.value = '';
        selectedMeta.style.display = 'none';
        dropzone.style.display = 'block';
        previewCard.style.display = 'none';
        Toast.info('Berkas pilihan dibatalkan.');
      });
    }

    if (btnStart) {
      btnStart.addEventListener('click', async () => {
        if (!this.selectedFile) return;

        btnStart.disabled = true;
        btnRemove.disabled = true;

        const progressContainer = document.getElementById('upload-progress-container');
        const progressBarInner = document.getElementById('progress-bar-inner');
        const progressStageText = document.getElementById('progress-stage-text');
        const progressPercentText = document.getElementById('progress-percent-text');
        const successSummary = document.getElementById('upload-success-summary');

        progressContainer.style.display = 'block';

        try {
          const result = await MockUploadService.simulateUploadAndAnalysis(this.selectedFile, (progress) => {
            progressBarInner.style.width = `${progress.percent}%`;
            progressPercentText.textContent = `${progress.percent}%`;
            progressStageText.textContent = progress.stageText;
          });

          if (result) {
            this.lastBatchId = result.batchId || null;
            this.lastBatchFlagged = Number(result.flaggedRows || 0);
            // Reset filter Verifikasi ke Semua Batch agar tidak nyangkut di batch lama bila user pindah lewat Sidebar
            VerificationPage.currentBatch = 'all';
            VerificationPage.userPickedBatch = false;
            const elTotal = document.getElementById('summary-total');
            const elImp = document.getElementById('summary-imported');
            const elSkip = document.getElementById('summary-skipped');
            const elFlag = document.getElementById('summary-flagged');
            if (elTotal && result.totalRows != null) elTotal.textContent = result.totalRows;
            if (elImp && result.importedRows != null) elImp.textContent = result.importedRows;
            if (elSkip && result.skippedRows != null) elSkip.textContent = result.skippedRows;
            if (elFlag && result.flaggedRows != null) elFlag.textContent = result.flaggedRows;

            const skippedBox = document.getElementById('summary-skipped-box');
            const skippedList = document.getElementById('summary-skipped-list');
            if (skippedBox && skippedList) {
              const details = Array.isArray(result.skippedDetails) ? result.skippedDetails : [];
              if (details.length > 0) {
                const esc = FuzzyAnalysisEngine.escapeHtml;
                skippedList.innerHTML = details
                  .map(d => `<li><strong>Baris ${Number(d.rowNumber)}</strong>: ${esc(d.reason)}</li>`)
                  .join('');
                skippedBox.style.display = 'block';
              } else {
                skippedBox.style.display = 'none';
              }
            }
          }

          // Sinkronkan badge counter Verifikasi di Sidebar secara langsung
          const verifNav = document.querySelector('a.app-nav-item[href="#/verification"]');
          if (verifNav) {
            const latestFlagged = MockApplicantService.getDashboardStats().flagged || 0;
            let badgeEl = verifNav.querySelector('.app-nav-badge');
            if (latestFlagged > 0) {
              if (!badgeEl) {
                badgeEl = document.createElement('span');
                badgeEl.className = 'app-nav-badge';
                verifNav.appendChild(badgeEl);
              }
              badgeEl.textContent = String(latestFlagged);
            } else if (badgeEl) {
              badgeEl.remove();
            }
          }

          // Bersihkan bar file lama & pratinjau agar tombol disabled tidak tersisa di atas ringkasan
          this.selectedFile = null;
          fileInput.value = '';
          btnStart.disabled = false;
          btnRemove.disabled = false;
          selectedMeta.style.display = 'none';
          previewCard.style.display = 'none';
          progressContainer.style.display = 'none';
          successSummary.style.display = 'block';
          Toast.success('Analisis berkas usulan warga selesai!');
        } catch (err) {
          progressContainer.style.display = 'none';
          btnStart.disabled = false;
          btnRemove.disabled = false;
          Toast.danger(err.message || 'Gagal memproses berkas usulan.');
        }
      });
    }

    const btnUploadAnother = document.getElementById('btn-upload-another');
    if (btnUploadAnother) {
      btnUploadAnother.addEventListener('click', () => {
        const successSummary = document.getElementById('upload-success-summary');
        const skippedBox = document.getElementById('summary-skipped-box');
        if (successSummary) successSummary.style.display = 'none';
        if (skippedBox) skippedBox.style.display = 'none';
        dropzone.style.display = 'block';
        this.selectedFile = null;
        fileInput.value = '';
      });
    }

    const btnGoVerify = document.getElementById('btn-go-verify-batch');
    if (btnGoVerify) {
      btnGoVerify.addEventListener('click', () => {
        if (this.lastBatchId && this.lastBatchFlagged > 0) {
          VerificationPage.currentBatch = this.lastBatchId;
          VerificationPage.userPickedBatch = false;
          VerificationPage.currentTab = 'all';
        } else {
          VerificationPage.currentBatch = 'all';
          VerificationPage.userPickedBatch = false;
          VerificationPage.currentTab = 'all';
        }
      });
    }
  }
}
