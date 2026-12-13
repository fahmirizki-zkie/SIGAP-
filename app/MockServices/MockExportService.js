/**
 * MockExportService
 * Menangani simulasi ekspor data tervalidasi ke format PDF & XLSX.
 * Sesuai SRS Revisi 1.1 (FR-13, 8.3, NFR-05)
 */

import { MockApplicantService } from './MockApplicantService.js';
import { MOCK_OPERATOR } from '../Data/mockDataset.js';
import { FuzzyAnalysisEngine } from '../Services/FuzzyAnalysisEngine.js';

export class MockExportService {
  /**
   * Mengambil data siap ekspor sesuai cakupan
   * Cakupan: 'all_validated' (clean + approved) ATAU 'approved_only' (approved)
   * Catatan: Data 'deleted' dan record sekunder 'merged' TIDAK diikutsertakan (SRS 8.3)
   */
  static getExportDataset(scope = 'all_validated') {
    const all = MockApplicantService.getAllApplicants();

    let exportable = [];
    if (scope === 'approved_only') {
      exportable = all.filter(a => a.status === 'approved');
    } else {
      // All validated = clean + approved
      // Jika merged, hanya record utama (merged_into_id == null) yang diikutsertakan
      exportable = all.filter(a => 
        (a.status === 'clean' || a.status === 'approved') && 
        !a.merged_into_id
      );
    }

    // Urutkan skor tertinggi ke terendah
    exportable.sort((a, b) => (b.eligibility_score || 0) - (a.eligibility_score || 0));

    return exportable;
  }

  /**
   * Cek apakah masih ada data flagged yang belum diverifikasi
   */
  static getPendingFlaggedCount() {
    const all = MockApplicantService.getAllApplicants();
    return all.filter(a => a.status === 'flagged').length;
  }

  /**
   * Download file Spreadsheet Excel (.xls) terformat rapi (kop resmi, header tabel bergaris, lebar kolom & teks NIK aman)
   */
  static downloadXlsx(scope = 'all_validated') {
    const data = this.getExportDataset(scope);
    const esc = (v) => FuzzyAnalysisEngine.escapeHtml(FuzzyAnalysisEngine.sanitizeCell(v));
    const dateFormatted = new Date().toLocaleDateString('id-ID', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    const scopeLabel = scope === 'approved_only'
      ? 'Hanya Data Disetujui Petugas'
      : 'Seluruh Data Tervalidasi (Clean & Disetujui)';

    const rowsHtml = data.map((item, idx) => `
      <tr>
        <td style="text-align:center; vertical-align:middle; border:1px solid #94a3b8; padding:6px;">${idx + 1}</td>
        <td style="vertical-align:middle; border:1px solid #94a3b8; padding:6px; mso-number-format:'\\@'; font-family:Consolas,monospace; white-space:nowrap;">${esc(MockApplicantService.maskNik(item.nik))}</td>
        <td style="vertical-align:middle; border:1px solid #94a3b8; padding:6px; font-weight:bold; white-space:nowrap;">${esc(item.nama)}</td>
        <td style="vertical-align:middle; border:1px solid #94a3b8; padding:6px;">${esc(item.alamat)} (RT ${esc(item.rt)}/RW ${esc(item.rw)})</td>
        <td style="text-align:right; vertical-align:middle; border:1px solid #94a3b8; padding:6px; white-space:nowrap;">${MockApplicantService.formatRupiah(item.pendapatan_bulanan)}</td>
        <td style="text-align:center; vertical-align:middle; border:1px solid #94a3b8; padding:6px; white-space:nowrap;">${Number(item.jumlah_tanggungan) || 0} org</td>
        <td style="text-align:center; vertical-align:middle; border:1px solid #94a3b8; padding:6px; font-weight:bold; white-space:nowrap;">${Number(item.eligibility_score) || 0}</td>
        <td style="text-align:center; vertical-align:middle; border:1px solid #94a3b8; padding:6px; font-weight:bold; white-space:nowrap;">${esc(MockApplicantService.getStatusMeta(item.status).label)}</td>
      </tr>
    `).join('');

    const thStyle = 'background-color:#0f172a; color:#ffffff; border:1px solid #64748b; padding:8px 8px; font-weight:bold; vertical-align:middle; white-space:nowrap;';

    const excelHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:x="urn:schemas-microsoft-com:office:excel"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; color: #0f172a; }
          table { border-collapse: collapse; }
        </style>
      </head>
      <body>
        <table>
          <colgroup>
            <col width="46">
            <col width="175">
            <col width="185">
            <col width="290">
            <col width="130">
            <col width="105">
            <col width="105">
            <col width="115">
          </colgroup>
          <tr><td colspan="8" style="text-align:center; font-size:14pt; font-weight:bold;">PEMERINTAH KABUPATEN SURABAYA</td></tr>
          <tr><td colspan="8" style="text-align:center; font-size:12pt; font-weight:bold;">KECAMATAN WONOKROMO</td></tr>
          <tr><td colspan="8" style="text-align:center; font-size:12pt; font-weight:bold;">DESA SUKAMAJU</td></tr>
          <tr><td colspan="8" style="text-align:center; font-size:10pt; color:#334155;">Jl. Raya Sukamaju No. 01 Telp. (031) 87654321 Surabaya 60241</td></tr>
          <tr><td colspan="8" style="text-align:center; font-size:11pt; font-weight:bold; border-bottom:3px double #0f172a; padding-bottom:8px;">BERITA ACARA HASIL VERIFIKASI KELAYAKAN CALON PENERIMA BANTUAN SOSIAL</td></tr>
          <tr><td colspan="8" style="height:8px;"></td></tr>
          <tr>
            <td colspan="4" style="font-size:10pt;"><strong>Sistem Analisis:</strong> SIGAP v1.1 (Human-in-the-Loop)</td>
            <td colspan="4" style="font-size:10pt; text-align:right;"><strong>Tanggal Verifikasi:</strong> ${dateFormatted}</td>
          </tr>
          <tr>
            <td colspan="4" style="font-size:10pt;"><strong>Cakupan Data:</strong> ${scopeLabel}</td>
            <td colspan="4" style="font-size:10pt; text-align:right;"><strong>Operator Petugas:</strong> ${esc(MOCK_OPERATOR.name)} (NIP: ${esc(MOCK_OPERATOR.nip)})</td>
          </tr>
          <tr>
            <td colspan="4" style="font-size:10pt;"><strong>Total Rekomendasi:</strong> ${data.length} Jiwa / Calon Penerima</td>
            <td colspan="4" style="font-size:10pt; text-align:right;"><strong>Status Kerahasiaan:</strong> NIK Dimasking Terbatas (NFR-05)</td>
          </tr>
          <tr><td colspan="8" style="height:10px;"></td></tr>
          <thead>
            <tr>
              <th width="46" style="${thStyle} text-align:center;">No</th>
              <th width="175" style="${thStyle} text-align:left;">NIK (Masked)</th>
              <th width="185" style="${thStyle} text-align:left;">Nama Calon Penerima</th>
              <th width="290" style="${thStyle} text-align:left;">Alamat &amp; Wilayah</th>
              <th width="130" style="${thStyle} text-align:right;">Pendapatan</th>
              <th width="105" style="${thStyle} text-align:center;">Tanggungan</th>
              <th width="105" style="${thStyle} text-align:center;">Skor (0-100)</th>
              <th width="115" style="${thStyle} text-align:center;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
          <tr><td colspan="8" style="height:14px;"></td></tr>
          <tr><td colspan="6"></td><td colspan="2" style="text-align:center; font-size:10pt;">Sukamaju, ${dateFormatted}</td></tr>
          <tr><td colspan="6"></td><td colspan="2" style="text-align:center; font-size:10pt;">Petugas Verifikator Bansos Desa,</td></tr>
          <tr><td colspan="8" style="height:42px;"></td></tr>
          <tr><td colspan="6"></td><td colspan="2" style="text-align:center; font-size:10pt; font-weight:bold; text-decoration:underline;">${esc(MOCK_OPERATOR.name)}</td></tr>
          <tr><td colspan="6"></td><td colspan="2" style="text-align:center; font-size:10pt; color:#475569;">NIP. ${esc(MOCK_OPERATOR.nip)}</td></tr>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(['\uFEFF' + excelHtml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const dateStr = new Date().toISOString().substring(0, 10);
    link.download = `SIGAP_Rekap_Penerima_Bansos_${scope}_${dateStr}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * Generate dokumen PDF printable dengan kop resmi pemerintahan desa
   */
  static printPdfPreview(scope = 'all_validated') {
    const data = this.getExportDataset(scope);
    const dateFormatted = new Date().toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Popup blocker aktif. Izinkan popup untuk mencetak laporan PDF.');
      return;
    }

    const esc = FuzzyAnalysisEngine.escapeHtml;
    const tableRows = data.map((item, idx) => `
      <tr>
        <td style="text-align: center; border: 1px solid #cbd5e1; padding: 6px;">${idx + 1}</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; font-family: monospace;">${esc(MockApplicantService.maskNik(item.nik))}</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; font-weight: 600;">${esc(item.nama)}</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px;">${esc(item.alamat)} (RT ${esc(item.rt)}/RW ${esc(item.rw)})</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: right;">${MockApplicantService.formatRupiah(item.pendapatan_bulanan)}</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center;">${item.jumlah_tanggungan} org</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; font-weight: 700; color: #0f172a;">${item.eligibility_score}</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; font-weight: 600; color: #0f172a;">
          ${esc(MockApplicantService.getStatusMeta(item.status).label)}
        </td>
      </tr>
    `).join('');

    const html = `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <title>Daftar Calon Penerima Bantuan Sosial Tervalidasi - SIGAP</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 30px; color: #0f172a; line-height: 1.4; }
          .kop-header { text-align: center; border-bottom: 3px double #0f172a; padding-bottom: 12px; margin-bottom: 20px; }
          .kop-header h2 { margin: 0; font-size: 18px; text-transform: uppercase; letter-spacing: 0.5px; }
          .kop-header h3 { margin: 3px 0; font-size: 15px; color: #0f172a; text-transform: uppercase; letter-spacing: 0.4px; }
          .kop-header p { margin: 2px 0; font-size: 12px; color: #1e293b; }
          .meta-info { display: flex; justify-content: space-between; margin-bottom: 15px; font-size: 12px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 25px; }
          th { background-color: #0f172a; color: #ffffff; border: 1px solid #64748b; padding: 8px 6px; text-align: left; }
          .footer-sign { display: flex; justify-content: flex-end; margin-top: 30px; font-size: 12px; }
          .sign-box { text-align: center; width: 220px; }
          .no-print { margin-bottom: 15px; background: #e0f2fe; padding: 10px 14px; border-radius: 6px; display: flex; justify-content: space-between; align-items: center; }
          @media print {
            .no-print { display: none !important; }
            body { margin: 15mm; }
          }
        </style>
      </head>
      <body>
        <div class="no-print">
          <span>Pratinjau cetak dokumen PDF resmi bansos SIGAP.</span>
          <button onclick="window.print()" style="background: #0f172a; color: white; border: none; padding: 6px 14px; border-radius: 4px; cursor: pointer; font-weight: bold;">Cetak / Simpan PDF</button>
        </div>

        <div class="kop-header">
          <h2>PEMERINTAH KABUPATEN SURABAYA</h2>
          <h3>KECAMATAN WONOKROMO</h3>
          <h3>DESA SUKAMAJU</h3>
          <p>Jl. Raya Sukamaju No. 01 Telp. (031) 87654321 Surabaya 60241</p>
          <p style="font-weight: bold; margin-top: 8px; color: #0f172a;">BERITA ACARA HASIL VERIFIKASI KELAYAKAN CALON PENERIMA BANTUAN SOSIAL</p>
        </div>

        <div class="meta-info">
          <div>
            <strong>Sistem Analisis:</strong> SIGAP v1.1 (Human-in-the-Loop)<br>
            <strong>Cakupan Data:</strong> ${scope === 'approved_only' ? 'Hanya Data Disetujui Petugas' : 'Seluruh Data Tervalidasi (Clean & Disetujui)'}<br>
            <strong>Total Rekomendasi:</strong> ${data.length} Jiwa / Calon Penerima
          </div>
          <div style="text-align: right;">
            <strong>Tanggal Verifikasi:</strong> ${dateFormatted}<br>
            <strong>Operator Petugas:</strong> ${MOCK_OPERATOR.name} (NIP: ${MOCK_OPERATOR.nip})<br>
            <strong>Status Kerahasiaan:</strong> NIK Dimasking Terbatas (NFR-05)
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 30px; text-align: center;">No</th>
              <th style="width: 140px;">NIK (Masked)</th>
              <th>Nama Calon Penerima</th>
              <th>Alamat & Wilayah</th>
              <th style="text-align: right;">Pendapatan</th>
              <th style="text-align: center;">Tanggungan</th>
              <th style="text-align: center;">Skor (0-100)</th>
              <th style="text-align: center;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>

        <div style="font-size: 11px; color: #64748b; font-style: italic; margin-bottom: 20px;">
          Catatan: Hasil skoring adalah rekomendasi berbasis sistem algoritma sosial-ekonomi (Human-in-the-Loop). Penetapan penerima definitif tetap berdasarkan musyawarah desa.
        </div>

        <div class="footer-sign">
          <div class="sign-box">
            <p>Sukamaju, ${dateFormatted}</p>
            <p>Petugas Verifikator Bansos Desa,</p>
            <div style="height: 60px;"></div>
            <p style="text-decoration: underline; font-weight: bold; margin: 0;">${MOCK_OPERATOR.name}</p>
            <p style="margin: 0; color: #64748b;">NIP. ${MOCK_OPERATOR.nip}</p>
          </div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  }
}

