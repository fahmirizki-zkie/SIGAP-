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
        <td style="text-align: center; color: #64748b; font-size: 12px;">${idx + 1}</td>
        <td style="font-family: monospace; font-size: 13px; font-weight: 600;">
          ${MockApplicantService.maskNik(item.nik)}
        </td>
        <td style="font-weight: 700; color: #0f172a;">${item.nama}</td>
        <td style="font-size: 13px; color: #334155;">${item.alamat}</td>
        <td style="font-size: 12.5px; font-weight: 600; color: #475569;">RT ${item.rt} / RW ${item.rw}</td>
        <td style="text-align: right; font-weight: 600; color: #0f172a;">
          ${MockApplicantService.formatRupiah(item.pendapatan_bulanan)}
        </td>
        <td style="text-align: center; font-size: 13px;">${item.jumlah_tanggungan} Jiwa</td>
        <td style="text-align: center;">${ScoreIndicator.renderPill(item.eligibility_score)}</td>
        <td>${StatusBadge.renderStatus(item.status)}</td>
      </tr>
    `).join('');

    return `
      <!-- Warning if unverified flagged records still exist (Non-blocking) -->
      ${pendingFlaggedCount > 0 ? `
        <div class="hitl-banner hitl-banner-warning" style="margin-bottom: 24px;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2" style="flex-shrink:0;"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
          <div style="flex: 1;">
            <strong>Peringatan Verifikasi Belum Tuntas:</strong> Masih terdapat <strong>${pendingFlaggedCount} calon penerima</strong> berstatus <em>Perlu Ditinjau (Flagged)</em> yang belum diselesaikan oleh petugas. Data tersebut otomatis tidak diikutsertakan dalam ekspor sampai diverifikasi.
          </div>
          <a href="#/verification" class="btn btn-outline btn-sm" style="background: white; flex-shrink: 0;">
            Selesaikan Verifikasi &rarr;
          </a>
        </div>
      ` : `
        <div class="hitl-banner" style="background: #f0fdf4; border-color: #bbf7d0; color: #166534; margin-bottom: 24px;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#166534" stroke-width="2" style="flex-shrink:0;"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          <div>
            <strong>Integritas Data Sempurna:</strong> Seluruh usulan calon penerima telah diverifikasi. Tidak ada anomali atau data ganda yang tersisa.
          </div>
        </div>
      `}

      <!-- Export Configuration Cards -->
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header">
          <div class="card-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
            Konfigurasi Ekspor Hasil Rekomendasi Bantuan Sosial
          </div>
          <span class="badge badge-info">Siap Ekspor: ${exportData.length} Jiwa</span>
        </div>
        <div class="card-body">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 20px;">
            <!-- Format Choice -->
            <div>
              <label class="form-label">Pilihan Format Dokumen <span style="color:#ef4444;">*</span></label>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 6px;">
                <label style="border: 2px solid ${this.exportFormat === 'pdf' ? '#2563eb' : '#e2e8f0'}; background: ${this.exportFormat === 'pdf' ? '#eff6ff' : '#ffffff'}; padding: 14px; border-radius: 10px; cursor: pointer; display: flex; align-items: center; gap: 12px; transition: all 0.15s ease;">
                  <input type="radio" name="export-format" value="pdf" ${this.exportFormat === 'pdf' ? 'checked' : ''} style="accent-color: #2563eb;">
                  <div>
                    <div style="font-weight: 700; font-size: 14px; color: #0f172a;">PDF Resmi (Berita Acara)</div>
                    <div style="font-size: 11.5px; color: #64748b; margin-top: 2px;">Kop desa resmi, tanda tangan, NIK ter-masking</div>
                  </div>
                </label>

                <label style="border: 2px solid ${this.exportFormat === 'xlsx' ? '#2563eb' : '#e2e8f0'}; background: ${this.exportFormat === 'xlsx' ? '#eff6ff' : '#ffffff'}; padding: 14px; border-radius: 10px; cursor: pointer; display: flex; align-items: center; gap: 12px; transition: all 0.15s ease;">
                  <input type="radio" name="export-format" value="xlsx" ${this.exportFormat === 'xlsx' ? 'checked' : ''} style="accent-color: #2563eb;">
                  <div>
                    <div style="font-weight: 700; font-size: 14px; color: #0f172a;">Spreadsheet (XLSX / CSV)</div>
                    <div style="font-size: 11.5px; color: #64748b; margin-top: 2px;">Data tabular lengkap untuk olah data instansi</div>
                  </div>
                </label>
              </div>
            </div>

            <!-- Scope Choice -->
            <div>
              <label class="form-label">Cakupan Data yang Diekspor <span style="color:#ef4444;">*</span></label>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 6px;">
                <label style="border: 2px solid ${this.exportScope === 'all_validated' ? '#2563eb' : '#e2e8f0'}; background: ${this.exportScope === 'all_validated' ? '#eff6ff' : '#ffffff'}; padding: 14px; border-radius: 10px; cursor: pointer; display: flex; align-items: center; gap: 12px; transition: all 0.15s ease;">
                  <input type="radio" name="export-scope" value="all_validated" ${this.exportScope === 'all_validated' ? 'checked' : ''} style="accent-color: #2563eb;">
                  <div>
                    <div style="font-weight: 700; font-size: 13.5px; color: #0f172a;">Semua Data Tervalidasi</div>
                    <div style="font-size: 11.5px; color: #64748b; margin-top: 2px;">Clean + Disetujui + Digabung (Primer)</div>
                  </div>
                </label>

                <label style="border: 2px solid ${this.exportScope === 'approved_only' ? '#2563eb' : '#e2e8f0'}; background: ${this.exportScope === 'approved_only' ? '#eff6ff' : '#ffffff'}; padding: 14px; border-radius: 10px; cursor: pointer; display: flex; align-items: center; gap: 12px; transition: all 0.15s ease;">
                  <input type="radio" name="export-scope" value="approved_only" ${this.exportScope === 'approved_only' ? 'checked' : ''} style="accent-color: #2563eb;">
                  <div>
                    <div style="font-weight: 700; font-size: 13.5px; color: #0f172a;">Hanya Data Disetujui</div>
                    <div style="font-size: 11.5px; color: #64748b; margin-top: 2px;">Eksklusif hasil tinjauan persetujuan petugas</div>
                  </div>
                </label>
              </div>
            </div>
          </div>

          <!-- Download Action Button -->
          <div style="display: flex; justify-content: flex-end; align-items: center; gap: 14px; border-top: 1px solid #f1f5f9; padding-top: 16px;">
            <div style="font-size: 12px; color: #64748b;">
              Siap memproses berkas <strong>${this.exportFormat.toUpperCase()}</strong> berisi <strong>${exportData.length} baris</strong>
            </div>
            <button id="btn-trigger-download" class="btn btn-primary btn-lg">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
              ${this.exportFormat === 'pdf' ? 'Buka & Cetak Dokumen PDF Resmi' : 'Unduh Berkas Spreadsheet (XLSX)'}
            </button>
          </div>
        </div>
      </div>

      <!-- Preview Table Card -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
            Pratinjau Data yang Akan Masuk Berkas Ekspor (${exportData.length} Record)
          </div>
          <span style="font-size: 11px; color: #64748b; font-family: monospace;">Diurutkan skor kelayakan tertinggi (BR-04)</span>
        </div>
        <div class="card-body" style="padding: 0;">
          <div class="table-responsive">
            <table class="custom-table">
              <thead>
                <tr>
                  <th style="width: 40px; text-align: center;">No</th>
                  <th>NIK (Masked)</th>
                  <th>Nama Lengkap</th>
                  <th>Alamat Domisili</th>
                  <th>RT / RW</th>
                  <th style="text-align: right;">Pendapatan</th>
                  <th style="text-align: center;">Tanggungan</th>
                  <th style="text-align: center;">Skor Kelayakan</th>
                  <th>Status Akhir</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml || `
                  <tr>
                    <td colspan="9" style="text-align: center; padding: 32px; color: #64748b;">
                      Tidak ada data tervalidasi yang memenuhi kriteria ekspor.
                    </td>
                  </tr>
                `}
              </tbody>
            </table>
          </div>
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

