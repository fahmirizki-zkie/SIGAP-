/**
 * EmptyState Component
 * Menampilkan pesan informatif saat tidak ada data
 */

export class EmptyState {
  static render({ title = 'Tidak Ada Data Ditemukan', message = 'Tidak ada rekaman data yang cocok dengan kriteria pencarian atau filter Anda.', actionBtn = '' }) {
    return `
      <div style="padding: 48px 24px; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #ffffff; border-radius: 12px; border: 1px dashed #cbd5e1; margin: 16px 0;">
        <div style="width: 56px; height: 56px; border-radius: 50%; background: #f1f5f9; display: flex; align-items: center; justify-content: center; color: #94a3b8; margin-bottom: 14px;">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            <line x1="8" y1="11" x2="14" y2="11"></line>
          </svg>
        </div>
        <h4 style="font-size: 16px; font-weight: 700; color: #1e293b; margin-bottom: 6px;">${title}</h4>
        <p style="font-size: 13px; color: #64748b; max-width: 440px; margin-bottom: 18px; line-height: 1.5;">${message}</p>
        ${actionBtn}
      </div>
    `;
  }
}

