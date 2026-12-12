/**
 * StatCard Component
 * Gaya kartu KPI modern (referensi Bento 2x2): ikon lingkaran pastel, angka besar, pill tren lembut
 */

export class StatCard {
  static render({ title, value, subtitle, iconSvg, colorTheme = 'blue', trendText = '' }) {
    const themes = {
      blue:    { circleBg: '#1554c0', circleColor: '#ffffff', pillBg: '#dbeafe', pillColor: '#1554c0' },
      emerald: { circleBg: '#10b981', circleColor: '#ffffff', pillBg: '#d1fae5', pillColor: '#047857' },
      rose:    { circleBg: '#ef4444', circleColor: '#ffffff', pillBg: '#fee2e2', pillColor: '#b91c1c' },
      amber:   { circleBg: '#f59e0b', circleColor: '#ffffff', pillBg: '#fef3c7', pillColor: '#b45309' },
      indigo:  { circleBg: '#4f46e5', circleColor: '#ffffff', pillBg: '#e0e7ff', pillColor: '#3730a3' }
    };

    const t = themes[colorTheme] || themes.blue;

    return `
      <div class="card ref-kpi-card">
        <div class="ref-kpi-top">
          <div class="ref-kpi-circle" style="background: ${t.circleBg}; color: ${t.circleColor};">
            ${iconSvg}
          </div>
          <div class="ref-kpi-info">
            <div class="ref-kpi-value">${value}</div>
            <div class="ref-kpi-label">${title}</div>
          </div>
        </div>
        <div class="ref-kpi-foot">
          ${trendText ? `<span class="ref-kpi-pill" style="background: ${t.pillBg}; color: ${t.pillColor};">${trendText}</span>` : ''}
          <span class="ref-kpi-sub">${subtitle}</span>
        </div>
      </div>
    `;
  }
}
