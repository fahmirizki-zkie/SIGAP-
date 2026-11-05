/**
 * Topbar Component
 * Menampilkan breadcrumb, nama halaman, info operator, dan tombol logout
 * Sesuai SRS 8.2
 */

import { MockAuthService } from '../../../app/MockServices/MockAuthService.js';
import { MockApplicantService } from '../../../app/MockServices/MockApplicantService.js';
import { Toast } from './Toast.js';

export class Topbar {
  static render(pageTitle, breadcrumbs = []) {
    const user = MockAuthService.getCurrentUser() || {
      name: 'Ahmad Fauzi, S.Kom',
      nip: '1987654321000001',
      role: 'Operator Desa',
      village: 'Desa Sukamaju'
    };

    const breadcrumbsHtml = breadcrumbs.map((crumb, idx) => {
      const isLast = idx === breadcrumbs.length - 1;
      if (isLast) {
        return `<span style="color: #0f172a; font-weight: 600;">${crumb.label}</span>`;
      }
      return `
        <a href="#${crumb.path}" style="color: #64748b; text-decoration: none;">${crumb.label}</a>
        <span style="color: #cbd5e1; margin: 0 4px;">/</span>
      `;
    }).join('');

    return `
      <header style="background: #ffffff; border-bottom: 1px solid #e2e8f0; height: 68px; padding: 0 32px; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 90;">
        <!-- Left: Page Title & Breadcrumb -->
        <div>
          <div style="font-size: 11.5px; color: #64748b; display: flex; align-items: center; margin-bottom: 2px;">
            ${breadcrumbsHtml}
          </div>
          <h1 style="font-size: 19px; font-weight: 700; color: #0f172a; line-height: 1.2;">${pageTitle}</h1>
        </div>

        <!-- Right: Actions & Operator Profile -->
        <div style="display: flex; align-items: center; gap: 16px;">
          <!-- Reset Simulation Button -->
          <button id="btn-topbar-reset" title="Kembalikan dummy data ke kondisi awal" style="display: flex; align-items: center; gap: 6px; padding: 6px 12px; font-size: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; color: #64748b; cursor: pointer; transition: all 0.15s ease;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"></polyline><polyline points="23 20 23 14 17 14"></polyline><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"></path></svg>
            Reset Simulasi
          </button>

          <div style="height: 24px; width: 1px; background: #e2e8f0;"></div>

          <!-- Operator Profile -->
          <div style="display: flex; align-items: center; gap: 12px;">
            <!-- Avatar Initial -->
            <div style="width: 38px; height: 38px; border-radius: 50%; background: #0f172a; color: #f59e0b; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; border: 2px solid #e2e8f0;">
              AF
            </div>
            <div style="line-height: 1.3;">
              <div style="font-size: 13.5px; font-weight: 700; color: #0f172a;">${user.name}</div>
              <div style="font-size: 11px; color: #64748b; font-family: monospace;">NIP: ${user.nip}</div>
            </div>
          </div>

          <!-- Logout Button -->
          <button id="btn-topbar-logout" title="Keluar dari sistem" style="background: none; border: 1px solid #e2e8f0; border-radius: 8px; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; color: #ef4444; cursor: pointer; transition: background 0.15s ease;">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
          </button>
        </div>
      </header>
    `;
  }

  static attachEvents() {
    const btnLogout = document.getElementById('btn-topbar-logout');
    if (btnLogout) {
      btnLogout.addEventListener('click', () => {
        if (confirm('Apakah Anda yakin ingin keluar dari SIGAP?')) {
          MockAuthService.logout();
          Toast.info('Anda telah berhasil keluar dari akun.');
          window.location.hash = '#/login';
        }
      });
    }

    const btnReset = document.getElementById('btn-topbar-reset');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        if (confirm('Reset seluruh mock data kembali ke kondisi default awal?')) {
          MockApplicantService.resetToDefault();
          Toast.success('Seluruh data simulasi berhasil direset ke status awal.');
          window.location.reload();
        }
      });
    }
  }
}

