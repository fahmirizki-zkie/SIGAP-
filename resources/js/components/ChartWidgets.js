/**
 * ChartWidgets Component
 * Menampilkan 3 grafik visualisasi data dashboard tanpa ketergantungan library eksternal.
 * 1. Distribusi Skor Kelayakan (BR-04) - SVG Smooth Area Chart + 3 Ringkasan Kategori
 * 2. Komposisi Status Data (Donut SVG)
 * 3. Jumlah Flagged per RT/RW
 */

export class ChartWidgets {
  static renderScoreDistribution({ sangatLayak, layakDipertimbangkan, perluDitinjau }, applicants = []) {
    const total = (sangatLayak + layakDipertimbangkan + perluDitinjau) || 1;
    const pSangat = Math.round((sangatLayak / total) * 100);
    const pLayak = Math.round((layakDipertimbangkan / total) * 100);
    const pTinjau = Math.round((perluDitinjau / total) * 100);

    // 6 bins aligned exactly with BR-04 thresholds (<40, 40-69, 70-100)
    const bins = [
      { label: '0-19',   tier: 'Perlu Ditinjau',       color: '#f59e0b', track: '#fef3c7', count: 0 },
      { label: '20-39',  tier: 'Perlu Ditinjau',       color: '#d97706', track: '#fef3c7', count: 0 },
      { label: '40-54',  tier: 'Layak Dipertimbangkan', color: '#3b82f6', track: '#dbeafe', count: 0 },
      { label: '55-69',  tier: 'Layak Dipertimbangkan', color: '#1554c0', track: '#dbeafe', count: 0 },
      { label: '70-84',  tier: 'Sangat Layak',         color: '#10b981', track: '#d1fae5', count: 0 },
      { label: '85-100', tier: 'Sangat Layak',         color: '#059669', track: '#d1fae5', count: 0 }
    ];

    if (Array.isArray(applicants) && applicants.length > 0) {
      applicants.forEach((a) => {
        const s = Number(a.eligibility_score) || 0;
        if (s < 20) bins[0].count++;
        else if (s < 40) bins[1].count++;
        else if (s < 55) bins[2].count++;
        else if (s < 70) bins[3].count++;
        else if (s < 85) bins[4].count++;
        else bins[5].count++;
      });
    } else {
      bins[0].count = Math.floor(perluDitinjau / 2);
      bins[1].count = perluDitinjau - bins[0].count;
      bins[2].count = Math.ceil(layakDipertimbangkan * 0.5);
      bins[3].count = layakDipertimbangkan - bins[2].count;
      bins[4].count = Math.floor(sangatLayak / 2);
      bins[5].count = sangatLayak - bins[4].count;
    }

    const maxBin = Math.max(...bins.map(b => b.count), 4);
    const yMax = Math.ceil(maxBin / 2) * 2;
    const yMid = Math.round(yMax / 2);

    const barsHtml = bins.map((b) => {
      const pctOfMax = Math.round((b.count / yMax) * 100);
      const pctOfTotal = Math.round((b.count / total) * 100);
      const barHeight = b.count > 0 ? Math.max(pctOfMax, 10) : 3;

      return `
        <div class="cw-vbar-col" tabindex="0" aria-label="Skor ${b.label}: ${b.count} warga (${pctOfTotal}%), ${b.tier}">
          <div class="cw-vbar-stage">
            <div class="cw-vbar-bar" style="height: ${barHeight}%; background: ${b.color};">
              <div class="cw-vbar-tooltip" role="tooltip">
                <strong>${b.count} Warga</strong>
                <span>${pctOfTotal}% · Skor ${b.label}</span>
              </div>
            </div>
          </div>
          <span class="cw-vbar-xlabel">${b.label}</span>
        </div>
      `;
    }).join('');

    const summaryCards = [
      { label: 'Sangat Layak', range: '70 - 100', count: sangatLayak, pct: pSangat, color: '#059669', bg: '#ecfdf5' },
      { label: 'Layak Dipertimbangkan', range: '40 - 69', count: layakDipertimbangkan, pct: pLayak, color: '#1554c0', bg: '#eff6ff' },
      { label: 'Perlu Ditinjau', range: '< 40', count: perluDitinjau, pct: pTinjau, color: '#d97706', bg: '#fffbeb' }
    ].map((c) => `
      <div class="cw-tier-box" style="background: ${c.bg};">
        <div class="cw-tier-top">
          <span class="cw-dot" style="background: ${c.color};"></span>
          <span class="cw-tier-name">${c.label}</span>
        </div>
        <div class="cw-tier-nums">
          <strong class="cw-mono" style="color: ${c.color};">${c.count}</strong>
          <span class="cw-tier-meta">${c.pct}% · Skor ${c.range}</span>
        </div>
      </div>
    `).join('');

    return `
      <div class="card cw-card">
        <div class="card-header">
          <div>
            <div class="card-title">
              <iconify-icon icon="solar:chart-2-bold-duotone" width="20" height="20" style="color: #1554c0;" aria-hidden="true"></iconify-icon>
              Distribusi Skor Kelayakan
            </div>
            <p class="cw-subtitle">Jumlah warga pada tiap rentang skor BR-04 (arahkan kursor ke batang untuk detail)</p>
          </div>
          <span class="cw-chip">BR-04 Rule-Based</span>
        </div>
        <div class="card-body cw-body">
          <!-- Interactive Vertical Bar Chart -->
          <div class="cw-vchart">
            <div class="cw-vy-axis" aria-hidden="true">
              <span>${yMax}</span>
              <span>${yMid}</span>
              <span>0</span>
            </div>
            <div class="cw-vchart-plot">
              <div class="cw-vgrid" aria-hidden="true">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <div class="cw-vbars-row">
                ${barsHtml}
              </div>
            </div>
          </div>

          <!-- 3 BR-04 Category Breakdown Cards -->
          <div class="cw-tier-grid">
            ${summaryCards}
          </div>

          <p class="cw-note">
            Ambang batas tinjauan diset pada skor 40. Data di bawah 40 otomatis ditandai untuk verifikasi operator.
          </p>
        </div>
      </div>
    `;
  }

  static renderStatusComposition({ clean, flagged, approved, merged, deleted, pending }) {
    const total = (clean + flagged + approved + merged + deleted + pending) || 1;

    const items = [
      { key: 'clean',    label: 'Bersih (Clean)',   count: clean,    color: '#10b981' },
      { key: 'flagged',  label: 'Perlu Ditinjau',   count: flagged,  color: '#dc2626' },
      { key: 'approved', label: 'Disetujui',        count: approved, color: '#0d9488' },
      { key: 'merged',   label: 'Digabung',         count: merged,   color: '#1554c0' },
      { key: 'deleted',  label: 'Dihapus',          count: deleted,  color: '#6b7280' },
      { key: 'pending',  label: 'Belum Verifikasi', count: pending,  color: '#9ca3af' }
    ].filter(i => i.count > 0);

    let accumulatedOffset = 0;
    const circumference = 2 * Math.PI * 44;

    const circlesHtml = items.map(item => {
      const percent = item.count / total;
      const pctLabel = Math.round(percent * 100);
      const strokeDash = `${Math.max(percent * circumference - 2, 0)} ${circumference}`;
      const offset = -accumulatedOffset * circumference;
      accumulatedOffset += percent;

      return `
        <circle
          cx="60" cy="60" r="44"
          fill="none"
          stroke="${item.color}"
          stroke-width="14"
          stroke-dasharray="${strokeDash}"
          stroke-dashoffset="${offset}"
          class="cw-donut-seg"
          data-key="${item.key}"
          data-label="${item.label}"
          data-count="${item.count}"
          data-pct="${pctLabel}%"
          data-color="${item.color}"
          tabindex="0"
          role="button"
          aria-label="${item.label}: ${item.count} data (${pctLabel}%)"
        />
      `;
    }).join('');

    const legendHtml = items.map(item => {
      const p = Math.round((item.count / total) * 100);
      return `
        <div
          class="cw-legend-row"
          data-key="${item.key}"
          data-label="${item.label}"
          data-count="${item.count}"
          data-pct="${p}%"
          data-color="${item.color}"
          tabindex="0"
        >
          <div class="cw-legend-left">
            <span class="cw-dot" style="background: ${item.color};"></span>
            <span>${item.label}</span>
          </div>
          <div class="cw-legend-val">
            <span class="cw-mono">${item.count}</span>
            <span class="cw-pct">${p}%</span>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="card cw-card" id="cw-status-donut-card" data-total="${total}">
        <div class="card-header">
          <div class="card-title">
            <iconify-icon icon="solar:pie-chart-2-bold-duotone" width="20" height="20" style="color: #1554c0;" aria-hidden="true"></iconify-icon>
            Komposisi Status Data
          </div>
          <span class="cw-chip">Database Aktif</span>
        </div>
        <div class="card-body cw-donut-body">
          <div class="cw-donut-wrap">
            <svg viewBox="0 0 120 120" class="cw-donut-svg">
              <circle cx="60" cy="60" r="44" fill="none" stroke="#f3f4f6" stroke-width="14" />
              ${circlesHtml}
            </svg>
            <div class="cw-donut-center">
              <span class="cw-donut-num" id="cw-donut-center-num">${total}</span>
              <span class="cw-donut-sub" id="cw-donut-center-sub">Total Data</span>
            </div>
          </div>
          <div class="cw-legend">${legendHtml}</div>
        </div>
      </div>
    `;
  }

  static attachEvents() {
    const card = document.getElementById('cw-status-donut-card');
    if (!card) return;

    const total = card.getAttribute('data-total') || '0';
    const centerNum = document.getElementById('cw-donut-center-num');
    const centerSub = document.getElementById('cw-donut-center-sub');
    const segs = card.querySelectorAll('.cw-donut-seg');
    const rows = card.querySelectorAll('.cw-legend-row');

    const activate = (el) => {
      const key = el.getAttribute('data-key');
      const label = el.getAttribute('data-label');
      const count = el.getAttribute('data-count');
      const pct = el.getAttribute('data-pct');
      const color = el.getAttribute('data-color');

      card.classList.add('is-hovering');
      segs.forEach(s => s.classList.toggle('is-active', s.getAttribute('data-key') === key));
      rows.forEach(r => r.classList.toggle('is-active', r.getAttribute('data-key') === key));

      if (centerNum) {
        centerNum.textContent = count;
        centerNum.style.color = color;
      }
      if (centerSub) {
        centerSub.textContent = `${pct} · ${label.split(' ')[0]}`;
      }
    };

    const reset = () => {
      card.classList.remove('is-hovering');
      segs.forEach(s => s.classList.remove('is-active'));
      rows.forEach(r => r.classList.remove('is-active'));

      if (centerNum) {
        centerNum.textContent = total;
        centerNum.style.color = '#111827';
      }
      if (centerSub) {
        centerSub.textContent = 'Total Data';
      }
    };

    [...segs, ...rows].forEach((el) => {
      el.addEventListener('mouseenter', () => activate(el));
      el.addEventListener('focus', () => activate(el));
      el.addEventListener('mouseleave', reset);
      el.addEventListener('blur', reset);
    });
  }

  static renderFlaggedByRtRw(flaggedByRtRw) {
    const entries = Object.entries(flaggedByRtRw).sort((a, b) => b[1] - a[1]);
    if (entries.length === 0) {
      return `
        <div class="card cw-card">
          <div class="card-header">
            <div class="card-title">
              <iconify-icon icon="solar:map-point-bold-duotone" width="20" height="20" style="color: #1554c0;" aria-hidden="true"></iconify-icon>
              Sebaran per RT/RW
            </div>
          </div>
          <div class="card-body cw-empty">
            Tidak ada data berstatus flagged. Seluruh wilayah sudah bersih atau tervalidasi.
          </div>
        </div>
      `;
    }

    const maxCount = Math.max(...entries.map(e => e[1])) || 1;
    const topEntries = entries.slice(0, 5);
    const remaining = entries.length - topEntries.length;

    const barsHtml = topEntries.map(([area, count]) => {
      const percent = Math.round((count / maxCount) * 100);
      return `
        <div class="cw-area-row">
          <div class="cw-area-head">
            <span class="cw-area-name">${area}</span>
            <span class="cw-area-count">${count} kasus</span>
          </div>
          <div class="cw-track cw-track-rose">
            <div class="cw-fill cw-fill-rose" style="width: ${percent}%;"></div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="card cw-card">
        <div class="card-header">
          <div class="card-title">
            <iconify-icon icon="solar:map-point-bold-duotone" width="20" height="20" style="color: #1554c0;" aria-hidden="true"></iconify-icon>
            Sebaran per RT/RW
          </div>
          <span class="cw-chip">Prioritas Lokasi</span>
        </div>
        <div class="card-body cw-body cw-area-body">
          <div class="cw-area-list">${barsHtml}</div>
          <div class="ref-valid-foot">
            <span class="ref-valid-meta">${remaining > 0 ? `+${remaining} wilayah RT/RW lainnya` : 'Seluruh wilayah anomali'}</span>
            <a href="#/verification" class="ref-see-all">
              Buka Antrean
              <iconify-icon icon="solar:arrow-right-linear" width="15" height="15" aria-hidden="true"></iconify-icon>
            </a>
          </div>
        </div>
      </div>
    `;
  }
}
