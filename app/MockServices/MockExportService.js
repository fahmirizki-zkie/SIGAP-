/**
 * MockExportService
 * Menangani simulasi ekspor data tervalidasi ke format PDF & XLSX.
 * Sesuai SRS Revisi 1.1 (FR-13, 8.3, NFR-05)
 */

import { MockApplicantService } from './MockApplicantService.js';
import { MOCK_OPERATOR } from '../Data/mockDataset.js';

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
   * Download file CSV/XLSX
   */
  static downloadXlsx(scope = 'all_validated') {
    const data = this.getExportDataset(scope);
    const headers = ['No', 'NIK', 'Nama Lengkap', 'Alamat', 'RT', 'RW', 'No KK', 'Pendapatan', 'Tanggungan', 'Kondisi Rumah', 'Skor Kelayakan', 'Status'];
    
    const rows = data.map((item, index) => [
      index + 1,
      `'${MockApplicantService.maskNik(item.nik)}'`,
      `"${item.nama.replace(/"/g, '""')}"`,
      `"${item.alamat.replace(/"/g, '""')}"`,
      item.rt,
      item.rw,
      `'${MockApplicantService.maskNik(item.no_kk)}'`,
      item.pendapatan_bulanan,
      item.jumlah_tanggungan,
      item.kondisi_rumah,
      item.eligibility_score,
      MockApplicantService.getStatusMeta(item.status).label
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const dateStr = new Date().toISOString().substring(0, 10);
    link.download = `SIGAP_Rekap_Penerima_Bansos_${scope}_${dateStr}.csv`;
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

    const tableRows = data.map((item, idx) => `
      <tr>
        <td style="text-align: center; border: 1px solid #cbd5e1; padding: 6px;">${idx + 1}</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; font-family: monospace;">${MockApplicantService.maskNik(item.nik)}</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; font-weight: 600;">${item.nama}</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px;">${item.alamat} (RT ${item.rt}/RW ${item.rw})</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: right;">${MockApplicantService.formatRupiah(item.pendapatan_bulanan)}</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center;">${item.jumlah_tanggungan} org</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; font-weight: bold; color: #1e3a8a;">${item.eligibility_score}</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center;">
          <span style="display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; background: #dcfce7; color: #166534; font-weight: 600;">
            ${MockApplicantService.getStatusMeta(item.status).label}
          </span>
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
          .kop-header h3 { margin: 4px 0; font-size: 15px; color: #1e3a8a; }
          .kop-header p { margin: 2px 0; font-size: 12px; color: #475569; }
          .meta-info { display: flex; justify-content: space-between; margin-bottom: 15px; font-size: 12px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 25px; }
          th { background-color: #0f172a; color: #ffffff; border: 1px solid #0f172a; padding: 8px 6px; text-align: left; }
          .footer-sign { display: flex; justify-content: flex-end; margin-top: 30px; font-size: 12px; }
          .sign-box { text-align: center; width: 220px; }
          @media print {
            .no-print { display: none; }
            body { margin: 15mm; }
          }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 15px; background: #e0f2fe; padding: 10px; border-radius: 6px; display: flex; justify-content: space-between; align-items: center;">
          <span>Pratinjau cetak dokumen PDF resmi bansos SIGAP.</span>
          <button onclick="window.print()" style="background: #0f172a; color: white; border: none; padding: 6px 14px; border-radius: 4px; cursor: pointer; font-weight: bold;">Cetak / Simpan PDF</button>
        </div>

        <div class="kop-header">
          <h2>PEMERINTAH KABUPATEN SURABAYA</h2>
          <h3>KECAMATAN WONOKROMO — DESA SUKAMAJU</h3>
          <p>Jl. Raya Sukamaju No. 01 Telp. (031) 87654321 Surabaya 60241</p>
          <p style="font-weight: bold; margin-top: 8px;">BERITA ACARA HASIL VERIFIKASI KELAYAKAN CALON PENERIMA BANTUAN SOSIAL</p>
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

