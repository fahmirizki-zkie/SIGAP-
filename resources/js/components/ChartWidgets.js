/**
 * ChartWidgets Component
 * Menampilkan 3 grafik visualisasi data dashboard tanpa ketergantungan library eksternal.
 * Menggunakan clean responsive SVG & HTML5 progress bars.
 * 1. Distribusi Skor Kelayakan
 * 2. Komposisi Status Data
 * 3. Jumlah Flagged per RT/RW
 */

export class ChartWidgets {
  /**
   * Chart 1: Distribusi Skor Kelayakan (Sangat Layak, Layak Dipertimbangkan, Perlu Ditinjau)
   */
  static renderScoreDistribution({ sangatLayak, layakDipertimbangkan, perluDitinjau }) {
    const total = (sangatLayak + layakDipertimbangkan + perluDitinjau) || 1;
    const pSangat = Math.round((sangatLayak / total) * 100);
    const pLayak = Math.round((layakDipertimbangkan / total) * 100);
    const pTinjau = Math.round((perluDitinjau / total) * 100);

    return `
      <div class="card" style="height: 100%; display: flex; flex-direction: column;">
        <div class="card-header">
          <div class="card-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
            Distribusi Skor Kelayakan
          </div>
          <span style="font-size: 11px; color: #64748b; background: #f1f5f9; padding: 2px 8px; border-radius: 4px;">BR-04 Rule-Based</span>
        </div>
        <div class="card-body" style="flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 18px;">
          <!-- Kategori 1: Sangat Layak -->
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="width: 10px; height: 10px; border-radius: 50%; background: #10b981;"></span>
                <span style="font-weight: 600; color: #1e293b;">Sangat Layak (70 - 100)</span>
              </div>
              <div style="font-weight: 700; color: #0f172a;">${sangatLayak} Data <span style="font-weight: normal; color: #64748b;">(${pSangat}%)</span></div>
            </div>
            <div style="height: 10px; background: #e2e8f0; border-radius: 9999px; overflow: hidden;">
              <div style="height: 100%; width: ${pSangat}%; background: #10b981; border-radius: 9999px; transition: width 0.5s ease;"></div>
            </div>
          </div>

          <!-- Kategori 2: Layak Dipertimbangkan -->
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px;">
              <div style="display: align-items: center; gap: 8px; display: flex;">
                <span style="width: 10px; height: 10px; border-radius: 50%; background: #3b82f6;"></span>
                <span style="font-weight: 600; color: #1e293b;">Layak Dipertimbangkan (40 - 69)</span>
              </div>
              <div style="font-weight: 700; color: #0f172a;">${layakDipertimbangkan} Data <span style="font-weight: normal; color: #64748b;">(${pLayak}%)</span></div>
            </div>
            <div style="height: 10px; background: #e2e8f0; border-radius: 9999px; overflow: hidden;">
              <div style="height: 100%; width: ${pLayak}%; background: #3b82f6; border-radius: 9999px; transition: width 0.5s ease;"></div>
            </div>
          </div>

          <!-- Kategori 3: Perlu Ditinjau -->
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="width: 10px; height: 10px; border-radius: 50%; background: #f59e0b;"></span>
                <span style="font-weight: 600; color: #1e293b;">Perlu Ditinjau (&lt; 40)</span>
              </div>
              <div style="font-weight: 700; color: #0f172a;">${perluDitinjau} Data <span style="font-weight: normal; color: #64748b;">(${pTinjau}%)</span></div>
            </div>
            <div style="height: 10px; background: #e2e8f0; border-radius: 9999px; overflow: hidden;">
              <div style="height: 100%; width: ${pTinjau}%; background: #f59e0b; border-radius: 9999px; transition: width 0.5s ease;"></div>
            </div>
          </div>

          <div style="font-size: 11px; color: #64748b; background: #f8fafc; padding: 8px 12px; border-radius: 6px; border: 1px solid #e2e8f0; margin-top: 4px;">
            Ambang batas tinjauan default diset pada skor 40 poin. Data di bawah 40 otomatis ditandai (flagged).
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Chart 2: Komposisi Status Data (Donut Chart SVG)
   */
  static renderStatusComposition({ clean, flagged, approved, merged, deleted, pending }) {
    const total = (clean + flagged + approved + merged + deleted + pending) || 1;

    // Hitung perbandingan untuk segmen visual
    const items = [
      { label: 'Tervalidasi (Clean)', count: clean, color: '#10b981' },
      { label: 'Perlu Ditinjau (Flagged)', count: flagged, color: '#ef4444' },
      { label: 'Disetujui (Approved)', count: approved, color: '#059669' },
      { label: 'Digabung (Merged)', count: merged, color: '#2563eb' },
      { label: 'Dihapus (Deleted)', count: deleted, color: '#94a3b8' },
      { label: 'Belum Diverifikasi', count: pending, color: '#cbd5e1' }
    ].filter(i => i.count > 0);

    // Render SVG Conic / Multi-bar or Donut
    let accumulatedOffset = 0;
    const circumference = 2 * Math.PI * 45; // radius 45

    const circlesHtml = items.map(item => {
      const percent = item.count / total;
      const strokeDash = `${percent * circumference} ${circumference}`;
      const offset = -accumulatedOffset * circumference;
      accumulatedOffset += percent;

      return `
        <circle cx="60" cy="60" r="45" fill="none" stroke="${item.color}" stroke-width="18"
          stroke-dasharray="${strokeDash}" stroke-dashoffset="${offset}"
          style="transition: all 0.5s ease;" />
      `;
    }).join('');

    const legendHtml = items.map(item => {
      const p = Math.round((item.count / total) * 100);
      return `
        <div style="display: flex; align-items: center; justify-content: space-between; font-size: 12px; margin-bottom: 4px;">
          <div style="display: flex; align-items: center; gap: 6px;">
            <span style="width: 8px; height: 8px; border-radius: 2px; background: ${item.color};"></span>
            <span style="color: #334155;">${item.label}</span>
          </div>
          <span style="font-weight: 700; color: #0f172a;">${item.count} <span style="font-weight: normal; color: #64748b;">(${p}%)</span></span>
        </div>
      `;
    }).join('');

    return `
      <div class="card" style="height: 100%; display: flex; flex-direction: column;">
        <div class="card-header">
          <div class="card-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a10 10 0 0 1 10 10h-10z"></path></svg>
            Komposisi Status Data
          </div>
          <span style="font-size: 11px; color: #64748b; background: #f1f5f9; padding: 2px 8px; border-radius: 4px;">Status Database</span>
        </div>
        <div class="card-body" style="flex: 1; display: flex; flex-direction: column; justify-content: center;">
          <div style="display: flex; align-items: center; justify-content: space-around; gap: 16px; margin-bottom: 12px;">
            <div style="position: relative; width: 120px; height: 120px; flex-shrink: 0;">
              <svg viewBox="0 0 120 120" style="transform: rotate(-90deg); width: 100%; height: 100%;">
                ${circlesHtml}
              </svg>
              <div style="position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none;">
                <span style="font-size: 18px; font-weight: 800; color: #0f172a; line-height: 1;">${total}</span>
                <span style="font-size: 9px; color: #64748b; text-transform: uppercase;">Total</span>
              </div>
            </div>
            <div style="flex: 1; min-width: 0;">
              ${legendHtml}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Chart 3: Jumlah Flagged per RT/RW
   */
  static renderFlaggedByRtRw(flaggedByRtRw) {
    const entries = Object.entries(flaggedByRtRw);
    if (entries.length === 0) {
      return `
        <div class="card" style="height: 100%;">
          <div class="card-header">
            <div class="card-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              Sebaran Flagged per Wilayah RT/RW
            </div>
          </div>
          <div class="card-body" style="text-align: center; color: #64748b; padding: 40px;">
            Tidak ada data berstatus flagged (seluruh data bersih atau telah tervalidasi).
          </div>
        </div>
      `;
    }

    const maxCount = Math.max(...entries.map(e => e[1])) || 1;

    const barsHtml = entries.map(([area, count]) => {
      const percent = Math.round((count / maxCount) * 100);
      return `
        <div style="margin-bottom: 12px;">
          <div style="display: flex; justify-content: space-between; font-size: 12.5px; margin-bottom: 4px;">
            <span style="font-weight: 600; color: #334155;">Wilayah ${area}</span>
            <span style="font-weight: 700; color: #dc2626;">${count} Data Perlu Ditinjau</span>
          </div>
          <div style="height: 8px; background: #fee2e2; border-radius: 9999px; overflow: hidden;">
            <div style="height: 100%; width: ${percent}%; background: #ef4444; border-radius: 9999px;"></div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="card" style="height: 100%; display: flex; flex-direction: column;">
        <div class="card-header">
          <div class="card-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            Sebaran Flagged per Wilayah RT/RW
          </div>
          <span style="font-size: 11px; color: #64748b; background: #f1f5f9; padding: 2px 8px; border-radius: 4px;">Prioritas Lokasi</span>
        </div>
        <div class="card-body" style="flex: 1; display: flex; flex-direction: column; justify-content: center;">
          ${barsHtml}
          <div style="font-size: 11px; color: #64748b; margin-top: 6px; font-style: italic;">
            Membantu petugas memprioritaskan penelusuran lapangan berdasarkan konsentrasi data anomali per wilayah rukun tetangga.
          </div>
        </div>
      </div>
    `;
  }
}

