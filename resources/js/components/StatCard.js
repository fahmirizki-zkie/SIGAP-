/**
 * StatCard Component
 * Menampilkan kartu metrik statistik dashboard dengan visual hierarchy
 */

export class StatCard {
  static render({ title, value, subtitle, iconSvg, colorTheme = 'blue', trendText = '' }) {
    let bgIcon = '#eff6ff';
    let textIcon = '#2563eb';
    let borderAccent = '#bfdbfe';

    if (colorTheme === 'emerald') {
      bgIcon = '#ecfdf5';
      textIcon = '#059669';
      borderAccent = '#a7f3d0';
    } else if (colorTheme === 'rose') {
      bgIcon = '#fef2f2';
      textIcon = '#dc2626';
      borderAccent = '#fecaca';
    } else if (colorTheme === 'amber') {
      bgIcon = '#fffbeb';
      textIcon = '#d97706';
      borderAccent = '#fde68a';
    } else if (colorTheme === 'indigo') {
      bgIcon = '#eef2ff';
      textIcon = '#4f46e5';
      borderAccent = '#c7d2fe';
    }

    return `
      <div class="card" style="padding: 20px; display: flex; flex-direction: column; justify-content: space-between; border-top: 3px solid ${textIcon};">
        <div style="display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 12px;">
          <div>
            <div style="font-size: 12.5px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em;">${title}</div>
            <div style="font-size: 32px; font-weight: 800; color: #0f172a; margin-top: 4px; line-height: 1.1;">${value}</div>
          </div>
          <div style="width: 44px; height: 44px; border-radius: 10px; background: ${bgIcon}; color: ${textIcon}; display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
            ${iconSvg}
          </div>
        </div>
        <div style="display: flex; align-items: center; justify-content: space-between; font-size: 12px; color: #64748b; border-top: 1px solid #f1f5f9; padding-top: 10px; margin-top: 4px;">
          <span>${subtitle}</span>
          ${trendText ? `<span style="font-weight: 600; color: ${textIcon}; background: ${bgIcon}; padding: 2px 6px; border-radius: 4px;">${trendText}</span>` : ''}
        </div>
      </div>
    `;
  }
}

