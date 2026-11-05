/**
 * UploadPage Component
 * Route: /upload
 * Sesuai SRS 4.1, 4.2, 4.3, 5.2 (SRS-FR-02, SRS-FR-03), 8.3
 */

import { MockUploadService } from '../../../app/MockServices/MockUploadService.js';
import { Toast } from '../components/Toast.js';

export class UploadPage {
  static selectedFile = null;
  static filePreviewData = null;

  static render() {
    return `
      <!-- Information Banner -->
      <div class="hitl-banner" style="margin-bottom: 24px;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" style="flex-shrink:0;"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        <div>
          <strong>Panduan Unggah Usulan Calon Penerima Bansos:</strong> Pastikan berkas spreadsheet memuat seluruh kolom wajib. Sistem otomatis menormalisasi teks, mendeteksi kemiripan data ganda (fuzzy matching), serta menghitung rekomendasi skor kelayakan (SRS 4.2).
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 24px; align-items: start;">
        <!-- Left Column: Upload Area & Preview -->
        <div>
          <!-- Drag & Drop Card -->
          <div class="card" style="margin-bottom: 24px;">
            <div class="card-header">
              <div class="card-title">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                Unggah Berkas Usulan Warga
              </div>
              <button id="btn-download-template" class="btn btn-outline btn-sm">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                Unduh Template CSV
              </button>
            </div>
            <div class="card-body">
              <!-- Dropzone Container -->
              <div id="dropzone-area" style="border: 2px dashed #cbd5e1; border-radius: 12px; padding: 36px 20px; text-align: center; background: #f8fafc; cursor: pointer; transition: all 0.2s ease;">
                <div style="width: 52px; height: 52px; border-radius: 50%; background: #eff6ff; color: #2563eb; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                </div>
                <h4 style="font-size: 15px; font-weight: 700; color: #0f172a; margin-bottom: 4px;">Seret & lepas file usulan ke area ini</h4>
                <p style="font-size: 12.5px; color: #64748b; margin-bottom: 14px;">Mendukung format .CSV (UTF-8) dan .XLSX (Sheet pertama). Maksimal 5 MB / 5.000 baris.</p>
                <button type="button" id="btn-choose-file" class="btn btn-primary btn-sm">
                  Pilih File dari Komputer
                </button>
                <input type="file" id="file-input" accept=".csv, .xlsx" style="display: none;">
              </div>

              <!-- Selected File Meta Card (Hidden initially) -->
              <div id="selected-file-meta" style="display: none; margin-top: 16px; padding: 14px 18px; background: #f1f5f9; border-radius: 8px; border: 1px solid #cbd5e1; align-items: center; justify-content: space-between;">
                <div style="display: flex; align-items: center; gap: 12px;">
                  <div style="width: 40px; height: 40px; border-radius: 8px; background: #dcfce7; color: #166534; display: flex; align-items: center; justify-content: center;">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                  </div>
                  <div>
                    <div id="meta-file-name" style="font-weight: 700; font-size: 13.5px; color: #0f172a;"></div>
                    <div id="meta-file-size" style="font-size: 11.5px; color: #64748b;"></div>
                  </div>
                </div>
                <div style="display: flex; gap: 8px;">
                  <button id="btn-remove-file" class="btn btn-danger-outline btn-sm">Hapus Berkas</button>
                  <button id="btn-start-upload" class="btn btn-blue btn-sm">Unggah & Analisis</button>
                </div>
              </div>

              <!-- Progress Bar Container (Hidden initially) -->
              <div id="upload-progress-container" style="display: none; margin-top: 20px; padding: 18px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.02);">
                <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; margin-bottom: 8px;">
                  <span id="progress-stage-text" style="color: #2563eb;">Menyiapkan proses unggah...</span>
                  <span id="progress-percent-text" style="color: #0f172a; font-family: monospace;">0%</span>
                </div>
                <div style="height: 10px; background: #f1f5f9; border-radius: 9999px; overflow: hidden; margin-bottom: 8px;">
                  <div id="progress-bar-inner" style="height: 100%; width: 0%; background: linear-gradient(90deg, #2563eb 0%, #3b82f6 100%); border-radius: 9999px; transition: width 0.1s ease;"></div>
                </div>
                <div style="font-size: 11.5px; color: #64748b;">
                  Sistem sedang menjalankan deteksi fuzzy matching, skoring otomatis, dan pemetaan anomali data ganda.
                </div>
              </div>

              <!-- Success Summary Box (Hidden initially) -->
              <div id="upload-success-summary" style="display: none; margin-top: 20px; padding: 20px; background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 10px;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
                  <div style="width: 32px; height: 32px; border-radius: 50%; background: #10b981; color: white; display: flex; align-items: center; justify-content: center;">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </div>
                  <div>
                    <h4 style="font-size: 15px; font-weight: 700; color: #065f46;">Unggah & Analisis Selesai!</h4>
                    <p style="font-size: 12px; color: #047857;">Dataset berhasil diproses dan disimpan ke sistem antrean verifikasi.</p>
                  </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px; text-align: center;">
                  <div style="background: white; padding: 10px; border-radius: 6px; border: 1px solid #d1fae5;">
                    <div style="font-size: 11px; color: #64748b;">Total Baris</div>
                    <div style="font-size: 18px; font-weight: 800; color: #0f172a;" id="summary-total">5</div>
                  </div>
                  <div style="background: white; padding: 10px; border-radius: 6px; border: 1px solid #d1fae5;">
                    <div style="font-size: 11px; color: #64748b;">Berhasil Impor</div>
                    <div style="font-size: 18px; font-weight: 800; color: #10b981;" id="summary-imported">5</div>
                  </div>
                  <div style="background: white; padding: 10px; border-radius: 6px; border: 1px solid #d1fae5;">
                    <div style="font-size: 11px; color: #64748b;">Data Dilewati</div>
                    <div style="font-size: 18px; font-weight: 800; color: #64748b;" id="summary-skipped">0</div>
                  </div>
                  <div style="background: white; padding: 10px; border-radius: 6px; border: 1px solid #d1fae5;">
                    <div style="font-size: 11px; color: #64748b;">Perlu Ditinjau</div>
                    <div style="font-size: 18px; font-weight: 800; color: #ef4444;" id="summary-flagged">1</div>
                  </div>
                </div>

                <div style="display: flex; gap: 10px; justify-content: flex-end;">
                  <a href="#/dashboard" class="btn btn-primary btn-sm">Menuju Dashboard</a>
                  <a href="#/verification" class="btn btn-danger btn-sm">Mulai Verifikasi Data Flagged</a>
                </div>
              </div>
            </div>
          </div>

          <!-- 5 Rows Preview Card (Visible when file selected) -->
          <div id="preview-table-card" class="card" style="display: none; margin-bottom: 24px;">
            <div class="card-header">
              <div class="card-title">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                Pratinjau Data (5 Baris Pertama)
              </div>
              <span id="preview-total-badge" class="badge badge-info">5 Baris Ditemukan</span>
            </div>
            <div class="card-body" style="padding: 0;">
              <div class="table-responsive">
                <table class="custom-table" id="table-preview-content">
                  <!-- Generated via JS -->
                </table>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Schema Information & Guide -->
        <div>
          <!-- Schema Guidelines Card -->
          <div class="card" style="margin-bottom: 24px;">
            <div class="card-header">
              <div class="card-title">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                Skema Kolom Berkas (SRS 4.2)
              </div>
            </div>
            <div class="card-body" style="font-size: 13px;">
              <div style="font-weight: 700; color: #0f172a; margin-bottom: 8px;">Kolom Wajib (Harus Tersedia):</div>
              <ul style="list-style-type: none; padding-left: 0; margin-bottom: 16px;">
                <li style="padding: 4px 0; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between;">
                  <code style="color: #2563eb; font-weight: bold;">nik</code>
                  <span style="color: #64748b; font-size: 11.5px;">16 digit angka teks</span>
                </li>
                <li style="padding: 4px 0; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between;">
                  <code style="color: #2563eb; font-weight: bold;">nama</code>
                  <span style="color: #64748b; font-size: 11.5px;">Maksimal 150 karakter</span>
                </li>
                <li style="padding: 4px 0; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between;">
                  <code style="color: #2563eb; font-weight: bold;">alamat</code>
                  <span style="color: #64748b; font-size: 11.5px;">Teks bebas alamat</span>
                </li>
                <li style="padding: 4px 0; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between;">
                  <code style="color: #2563eb; font-weight: bold;">rt</code>
                  <span style="color: #64748b; font-size: 11.5px;">Nomor RT (angka)</span>
                </li>
                <li style="padding: 4px 0; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between;">
                  <code style="color: #2563eb; font-weight: bold;">rw</code>
                  <span style="color: #64748b; font-size: 11.5px;">Nomor RW (angka)</span>
                </li>
                <li style="padding: 4px 0; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between;">
                  <code style="color: #2563eb; font-weight: bold;">pendapatan_bulanan</code>
                  <span style="color: #64748b; font-size: 11.5px;">Rupiah/bln (&gt;= 0)</span>
                </li>
                <li style="padding: 4px 0; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between;">
                  <code style="color: #2563eb; font-weight: bold;">jumlah_tanggungan</code>
                  <span style="color: #64748b; font-size: 11.5px;">Jumlah jiwa (&gt;= 0)</span>
                </li>
                <li style="padding: 4px 0; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between;">
                  <code style="color: #2563eb; font-weight: bold;">kondisi_rumah</code>
                  <span style="color: #64748b; font-size: 11.5px;">permanen / semi / tidak</span>
                </li>
              </ul>

              <div style="font-weight: 700; color: #0f172a; margin-bottom: 8px;">Kolom Opsional:</div>
              <ul style="list-style-type: none; padding-left: 0; margin-bottom: 16px;">
                <li style="padding: 4px 0; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between;">
                  <code style="color: #475569;">no_kk</code>
                  <span style="color: #64748b; font-size: 11.5px;">16 digit No. KK</span>
                </li>
                <li style="padding: 4px 0; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between;">
                  <code style="color: #475569;">sumber_data</code>
                  <span style="color: #64748b; font-size: 11.5px;">Contoh: RT 01 / PKK</span>
                </li>
              </ul>

              <div style="background: #fffbeb; border: 1px solid #fde68a; padding: 10px; border-radius: 6px; font-size: 11.5px; color: #92400e;">
                <strong>Penanganan Kesalahan:</strong> Baris yang NIK-nya tidak 16 digit atau data kosong tetap diimpor dengan penanda <code>INCOMPLETE_DATA</code> agar petugas tetap dapat meninjau di lapangan (SRS 4.3).
              </div>
            </div>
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

    const handleFile = (file) => {
      if (!file) return;
      if (!file.name.endsWith('.csv') && !file.name.endsWith('.xlsx')) {
        Toast.danger('Format file tidak didukung. Harap gunakan format .csv atau .xlsx (SRS 4.1).');
        return;
      }

      this.selectedFile = file;
      metaName.textContent = file.name;
      metaSize.textContent = `${(file.size / 1024).toFixed(1)} KB • Siap diunggah`;

      selectedMeta.style.display = 'flex';
      dropzone.style.display = 'none';

      // Parse sample content for preview
      const sampleCsv = MockUploadService.getCsvTemplate();
      const parsed = MockUploadService.parsePreview(sampleCsv);
      if (parsed.isValid) {
        let headersHtml = '<tr>' + parsed.headers.map(h => `<th>${h}</th>`).join('') + '</tr>';
        let bodyHtml = parsed.rows.map(row => {
          return '<tr>' + parsed.headers.map(h => `<td>${row[h]}</td>`).join('') + '</tr>';
        }).join('');

        tablePreview.innerHTML = `<thead>${headersHtml}</thead><tbody>${bodyHtml}</tbody>`;
        previewCard.style.display = 'block';
      }
    };

    if (btnChoose && fileInput) {
      btnChoose.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.click();
      });
    }

    if (dropzone && fileInput) {
      dropzone.addEventListener('click', () => fileInput.click());

      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.style.borderColor = '#2563eb';
        dropzone.style.backgroundColor = '#eff6ff';
      });

      dropzone.addEventListener('dragleave', () => {
        dropzone.style.borderColor = '#cbd5e1';
        dropzone.style.backgroundColor = '#f8fafc';
      });

      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.style.borderColor = '#cbd5e1';
        dropzone.style.backgroundColor = '#f8fafc';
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

        const result = await MockUploadService.simulateUploadAndAnalysis(this.selectedFile, (progress) => {
          progressBarInner.style.width = `${progress.percent}%`;
          progressPercentText.textContent = `${progress.percent}%`;
          progressStageText.textContent = progress.stageText;
        });

        progressContainer.style.display = 'none';
        successSummary.style.display = 'block';
        Toast.success('Analisis berkas usulan warga selesai!');
      });
    }
  }
}

