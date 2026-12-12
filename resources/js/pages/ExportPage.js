/**
 * ExportPage Component
 * Route: /export
 * Sesuai SRS 5.2 (SRS-FR-13, NFR-05), 8.3
 */

import { MockExportService } from '../../../app/MockServices/MockExportService.js';
import { MockApplicantService } from '../../../app/MockServices/MockApplicantService.js';
import { StatusBadge } from '../components/StatusBadge.js';
import { ScoreIndicator } from '../components/ScoreIndicator.js';
import { Toast } from '../components/Toast.js';

export class ExportPage {
  static exportFormat = 'pdf'; // 'pdf' | 'xlsx'
  static exportScope = 'all_validated'; // 'all_validated' | 'approved_only'

  static render() {
    const pendingFlaggedCount = MockExportService.getPendingFlaggedCount();
    const exportData = MockExportService.getExportDataset(this.exportScope);

    const rowsHtml = exportData.map((item, idx) => `
      <tr>
        <td class="ap-col-no">${idx + 1}</td>
        <td>
          <div class="dash-person-name">${item.nama}</div>
          <div class="dash-nik-mono">${MockApplicantService.maskNik(item.nik)}</div>
        </td>
        <td>
          <div class="ap-address">${item.alamat}</div>
          <span class="ap-rtrw-chip">RT ${item.rt} / RW ${item.rw}</span>
        </td>
        <td>
          <div class="ap-income">${MockApplicantService.formatRupiah(item.pendapatan_bulanan)}</div>
          <div class="ap-econ-meta"><span>${item.jumlah_tanggungan} Jiwa Tanggungan</span></div>
        </td>
        <td>
          <div class="ap-score-status">
            ${ScoreIndicator.renderPill(item.eligibility_score)}
            ${StatusBadge.renderStatus(item.status)}
          </div>
        </td>
      </tr>
    `).join('');

    return `
      <!-- Non-blocking Flagged Warning / All-Clear Strip -->
      ${pendingFlaggedCount > 0 ? `
        <section class="ex-notice ex-notice-warn" aria-label="Peringatan data belum diverifikasi">
          <div class="ex-notice-left">
            <div class="vr-notice-icon" aria-hidden="true">
              <iconify-icon icon="solar:danger-triangle-bold-duotone" width="20" height="20"></iconify-icon>
            </div>
            <div>
              <strong>Peringatan Verifikasi Belum Tuntas:</strong> Masih terdapat <strong>${pendingFlaggedCount} calon penerima</strong> berstatus <em>Flagged</em>. Data tersebut otomatis dikecualikan dari berkas ekspor sampai diverifikasi.
            </div>
          </div>
          <a href="#/verification" class="ref-seg-btn ref-seg-sm ex-notice-cta">
            <span>Selesaikan Verifikasi</span>
            <iconify-icon icon="solar:arrow-right-linear" width="15" height="15" aria-hidden="true"></iconify-icon>
          </a>
        </section>
      ` : `
        <section class="ex-notice ex-notice-ok" aria-label="Status integritas data">
          <div class="ex-notice-left">
            <div class="ex-ok-icon" aria-hidden="true">
              <iconify-icon icon="solar:verified-check-bold-duotone" width="20" height="20"></iconify-icon>
            </div>
            <div>
              <strong>Integritas Data Sempurna:</strong> Seluruh usulan calon penerima telah diverifikasi tanpa anomali atau data ganda yang tersisa.
            </div>
          </div>
        </section>
      `}

      <!-- Export Configuration Card -->
      <div class="card ex-config-card">
        <div class="card-header">
          <div class="card-title">
            <iconify-icon icon="solar:document-text-bold-duotone" width="20" height="20" style="color: #1554c0;" aria-hidden="true"></iconify-icon>
            Konfigurasi Ekspor Hasil Rekomendasi
          </div>
          <span class="cw-chip">Siap Ekspor: ${exportData.length} Jiwa</span>
        </div>

        <div class="card-body">
          <div class="ex-options-grid">
            <!-- Group 1: Format Choice -->
            <div class="ex-group">
              <div class="ex-group-label">Pilihan Format Dokumen <span style="color: #dc2626;">*</span></div>
              <div class="ex-radio-pair">
                <label class="ex-radio-card ${this.exportFormat === 'pdf' ? 'is-selected' : ''}">
                  <input type="radio" name="export-format" value="pdf" ${this.exportFormat === 'pdf' ? 'checked' : ''}>
                  <span class="ex-radio-icon" aria-hidden="true">
                    <iconify-icon icon="solar:file-text-bold-duotone" width="22" height="22"></iconify-icon>
                  </span>
                  <div class="ex-radio-text">
                    <strong>PDF Resmi (Berita Acara)</strong>
                    <span>Kop desa resmi, tanda tangan, NIK tersamar (NFR-05)</span>
                  </div>
                </label>

                <label class="ex-radio-card ${this.exportFormat === 'xlsx' ? 'is-selected' : ''}">
                  <input type="radio" name="export-format" value="xlsx" ${this.exportFormat === 'xlsx' ? 'checked' : ''}>
                  <span class="ex-radio-icon" aria-hidden="true">
                    <iconify-icon icon="solar:document-medicine-bold-duotone" width="22" height="22"></iconify-icon>
                  </span>
                  <div class="ex-radio-text">
                    <strong>Spreadsheet (XLSX / CSV)</strong>
                    <span>Data tabular lengkap untuk olah data instansi</span>
                  </div>
                </label>
              </div>
            </div>

            <!-- Group 2: Scope Choice -->
            <div class="ex-group">
              <div class="ex-group-label">Cakupan Data Ekspor <span style="color: #dc2626;">*</span></div>
              <div class="ex-radio-pair">
                <label class="ex-radio-card ${this.exportScope === 'all_validated' ? 'is-selected' : ''}">
                  <input type="radio" name="export-scope" value="all_validated" ${this.exportScope === 'all_validated' ? 'checked' : ''}>
                  <span class="ex-radio-icon" aria-hidden="true">
                    <iconify-icon icon="solar:shield-check-bold-duotone" width="22" height="22"></iconify-icon>
                  </span>
                  <div class="ex-radio-text">
                    <strong>Semua Data Tervalidasi</strong>
                    <span>Clean + Disetujui + Digabung (data primer)</span>
                  </div>
                </label>

                <label class="ex-radio-card ${this.exportScope === 'approved_only' ? 'is-selected' : ''}">
                  <input type="radio" name="export-scope" value="approved_only" ${this.exportScope === 'approved_only' ? 'checked' : ''}>
                  <span class="ex-radio-icon" aria-hidden="true">
                    <iconify-icon icon="solar:check-circle-bold-duotone" width="22" height="22"></iconify-icon>
                  </span>
                  <div class="ex-radio-text">
                    <strong>Hanya Data Disetujui</strong>
                    <span>Eksklusif hasil tinjauan persetujuan operator</span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          <!-- Download Action Footer -->
          <div class="ex-action-bar">
            <div class="ex-action-meta">
              Berkas <strong>${this.exportFormat.toUpperCase()}</strong> akan memuat <strong>${exportData.length} baris</strong> sah (data <em>deleted</em> &amp; <em>merged</em> sekunder otomatis dikecualikan).
            </div>
            <button id="btn-trigger-download" type="button" class="ref-seg-btn is-primary">
              <iconify-icon icon="solar:download-minimalistic-bold-duotone" width="18" height="18" aria-hidden="true"></iconify-icon>
              <span>${this.exportFormat === 'pdf' ? 'Buka & Cetak Dokumen PDF Resmi' : 'Unduh Berkas Spreadsheet (XLSX)'}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 5-Column Zero-Horizontal-Scroll Preview Table -->
      <div class="card ex-preview-card">
        <div class="card-header">
          <div class="card-title">
            <iconify-icon icon="solar:eye-bold-duotone" width="20" height="20" style="color: #1554c0;" aria-hidden="true"></iconify-icon>
            Pratinjau Data Berkas Ekspor (${exportData.length} Record)
          </div>
          <span class="cw-chip">Urut Skor Tertinggi (BR-04)</span>
        </div>
        <div class="card-body" style="padding: 0;">
          <table class="custom-table dash-queue-table ex-table">
            <thead>
              <tr>
                <th style="width: 54px; text-align: center;">No</th>
                <th style="width: 24%;">Calon Penerima</th>
                <th style="width: 28%;">Alamat &amp; Wilayah</th>
                <th style="width: 22%;">Sosial Ekonomi</th>
                <th style="width: 20%;">Skor &amp; Status</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml || `
                <tr>
                  <td colspan="5" class="dash-empty-row">
                    Tidak ada data tervalidasi yang memenuhi kriteria ekspor.
                  </td>
                </tr>
              `}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  static attachEvents() {
    const triggerUpdate = () => {
      window.dispatchEvent(new CustomEvent('sigap-rerender'));
    };

    document.querySelectorAll('input[name="export-format"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        this.exportFormat = e.target.value;
        triggerUpdate();
      });
    });

    document.querySelectorAll('input[name="export-scope"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        this.exportScope = e.target.value;
        triggerUpdate();
      });
    });

    const btnDownload = document.getElementById('btn-trigger-download');
    if (btnDownload) {
      btnDownload.addEventListener('click', () => {
        if (this.exportFormat === 'pdf') {
          Toast.info('Mempersiapkan dokumen PDF resmi...');
          MockExportService.printPdfPreview(this.exportScope);
        } else {
          Toast.success('Mengunduh berkas spreadsheet XLSX/CSV...');
          MockExportService.downloadXlsx(this.exportScope);
        }
      });
    }
  }
}
