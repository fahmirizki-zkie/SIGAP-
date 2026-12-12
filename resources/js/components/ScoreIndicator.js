/**
 * ScoreIndicator Component
 * Menampilkan skor kelayakan 0-100 dan visualisasi progress bar
 * Sesuai BR-04 SRS
 */

import { MockApplicantService } from '../../../app/MockServices/MockApplicantService.js';

export class ScoreIndicator {
  /**
   * Render badge ringkas skor dengan warna kategori
   */
  static renderPill(score) {
    const s = Number(score) || 0;
    const cat = MockApplicantService.getScoreCategory(s);

    let bg = '#ecfdf5';
    let text = '#065f46';
    let border = '#a7f3d0';

    if (s < 40) {
      bg = '#fef2f2';
      text = '#991b1b';
      border = '#fecaca';
    } else if (s < 70) {
      bg = '#eff6ff';
      text = '#1e40af';
      border = '#bfdbfe';
    }

    return `
      <div style="display: inline-flex; align-items: center; gap: 3px; padding: 4px 10px; border-radius: 8px; background: ${bg}; border: 1px solid ${border}; font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-size: 12.5px; font-weight: 700; color: ${text};">
        <span>${s}</span>
        <span style="opacity: 0.72;">/ 100</span>
      </div>
    `;
  }

  /**
   * Render kartu rincian skor kelayakan dengan progress bar masing-masing komponen
   */
  static renderDetailedBreakdown(applicant) {
    const s = Number(applicant.eligibility_score) || 0;
    const cat = MockApplicantService.getScoreCategory(s);
    const breakdown = applicant.score_breakdown || {
      pendapatan: { score: 0, max: 40, detail: '-' },
      tanggungan: { score: 0, max: 25, detail: '-' },
      rumah: { score: 0, max: 35, detail: '-' }
    };

    const percentPendapatan = Math.round((breakdown.pendapatan.score / breakdown.pendapatan.max) * 100);
    const percentTanggungan = Math.round((breakdown.tanggungan.score / breakdown.tanggungan.max) * 100);
    const percentRumah = Math.round((breakdown.rumah.score / breakdown.rumah.max) * 100);

    return `
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header">
          <div class="card-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
            Eligibility Scoring (Penilaian Kelayakan)
          </div>
          <span class="badge ${cat.badgeClass}">${cat.label}</span>
        </div>
        <div class="card-body">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; padding: 16px; background: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0;">
            <div>
              <div style="font-size: 12px; color: #64748b; font-weight: 600; text-transform: uppercase;">Total Skor Kelayakan</div>
              <div style="display: flex; align-items: baseline; gap: 8px; margin-top: 4px;">
                <span style="font-size: 36px; font-weight: 800; color: #0f172a; line-height: 1;">${s}</span>
                <span style="font-size: 16px; color: #64748b; font-weight: 600;">/ 100 Poin</span>
              </div>
            </div>
            <div style="text-align: right; max-width: 320px;">
              <div style="font-size: 13px; font-weight: 600; color: #0f172a;">${cat.label}</div>
              <div style="font-size: 12px; color: #64748b; margin-top: 2px;">${cat.description}</div>
            </div>
          </div>

          <!-- Komponen 1: Pendapatan -->
          <div style="margin-bottom: 16px;">
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px;">
              <span style="font-weight: 600; color: #334155;">1. Indikator Pendapatan Bulanan Rumah Tangga</span>
              <span style="font-weight: 700; color: #0f172a;">${breakdown.pendapatan.score} <span style="font-weight: normal; color: #64748b;">/ ${breakdown.pendapatan.max} poin</span></span>
            </div>
            <div style="height: 8px; background: #e2e8f0; border-radius: 9999px; overflow: hidden; margin-bottom: 4px;">
              <div style="height: 100%; width: ${percentPendapatan}%; background: #2563eb; border-radius: 9999px;"></div>
            </div>
            <div style="font-size: 11.5px; color: #64748b;">Data: ${breakdown.pendapatan.detail}</div>
          </div>

          <!-- Komponen 2: Jumlah Tanggungan -->
          <div style="margin-bottom: 16px;">
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px;">
              <span style="font-weight: 600; color: #334155;">2. Indikator Jumlah Tanggungan Keluarga</span>
              <span style="font-weight: 700; color: #0f172a;">${breakdown.tanggungan.score} <span style="font-weight: normal; color: #64748b;">/ ${breakdown.tanggungan.max} poin</span></span>
            </div>
            <div style="height: 8px; background: #e2e8f0; border-radius: 9999px; overflow: hidden; margin-bottom: 4px;">
              <div style="height: 100%; width: ${percentTanggungan}%; background: #059669; border-radius: 9999px;"></div>
            </div>
            <div style="font-size: 11.5px; color: #64748b;">Data: ${breakdown.tanggungan.detail}</div>
          </div>

          <!-- Komponen 3: Kondisi Rumah -->
          <div style="margin-bottom: 16px;">
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px;">
              <span style="font-weight: 600; color: #334155;">3. Indikator Fisik Kondisi Tempat Tinggal</span>
              <span style="font-weight: 700; color: #0f172a;">${breakdown.rumah.score} <span style="font-weight: normal; color: #64748b;">/ ${breakdown.rumah.max} poin</span></span>
            </div>
            <div style="height: 8px; background: #e2e8f0; border-radius: 9999px; overflow: hidden; margin-bottom: 4px;">
              <div style="height: 100%; width: ${percentRumah}%; background: #d97706; border-radius: 9999px;"></div>
            </div>
            <div style="font-size: 11.5px; color: #64748b;">Data: ${breakdown.rumah.detail}</div>
          </div>

          <div style="padding: 10px 14px; background: #fffbeb; border: 1px solid #fef3c7; border-radius: 8px; display: flex; align-items: flex-start; gap: 8px; margin-top: 12px;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2" style="margin-top: 2px; flex-shrink: 0;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            <div style="font-size: 12px; color: #92400e; line-height: 1.4;">
              <strong>Prinsip Human-in-the-Loop:</strong> Skor kelayakan merupakan rekomendasi algoritma berbasis variabel sosio-ekonomi dari data usulan, bukan penetapan mutlak. Keputusan final penentuan bantuan sosial berada sepenuhnya pada musyawarah petugas desa.
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

