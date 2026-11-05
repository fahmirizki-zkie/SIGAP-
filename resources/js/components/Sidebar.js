/**
 * Sidebar Component
 * Navigasi menu utama SIGAP sesuai spesifikasi SRS 8.2
 */

import { MockApplicantService } from '../../../app/MockServices/MockApplicantService.js';

export class Sidebar {
  static render(currentRoute) {
    const stats = MockApplicantService.getDashboardStats();
    const flaggedCount = stats.flagged || 0;

    const navItems = [
      {
        path: '/dashboard',
        label: 'Dashboard',
        icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>`
      },
      {
        path: '/upload',
        label: 'Upload Data',
        icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>`
      },
      {
        path: '/applicants',
        label: 'Data Calon Penerima',
        icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`
      },
      {
        path: '/verification',
        label: 'Verifikasi',
        badge: flaggedCount > 0 ? flaggedCount : null,
        badgeType: 'danger',
        icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 11 3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>`
      },
      {
        path: '/history',
        label: 'Riwayat Verifikasi',
        icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline><path d="M3.05 11a9 9 0 0 1 .5-2m1.9-3.5A9 9 0 0 1 12 3"></path></svg>`
      },
      {
        path: '/export',
        label: 'Ekspor Hasil',
        icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>`
      }
    ];

    const navHtml = navItems.map(item => {
      const isActive = currentRoute === item.path || (item.path !== '/dashboard' && currentRoute.startsWith(item.path));
      const activeClass = isActive 
        ? 'background-color: #1e293b; color: #ffffff; border-left: 3px solid #f59e0b; font-weight: 600;' 
        : 'color: #94a3b8; hover:color: #ffffff;';

      return `
        <a href="#${item.path}" class="sidebar-nav-link" style="display: flex; align-items: center; justify-content: space-between; padding: 11px 16px; border-radius: 8px; margin-bottom: 4px; text-decoration: none; font-size: 13.5px; transition: all 0.15s ease; ${activeClass}">
          <div style="display: flex; align-items: center; gap: 12px;">
            <span style="display: flex; align-items: center; flex-shrink: 0;">${item.icon}</span>
            <span>${item.label}</span>
          </div>
          ${item.badge ? `<span style="background: #ef4444; color: #ffffff; font-size: 11px; font-weight: 700; padding: 1px 7px; border-radius: 9999px;">${item.badge}</span>` : ''}
        </a>
      `;
    }).join('');

    return `
      <aside id="app-sidebar" style="width: 260px; background-color: #0f172a; color: #ffffff; display: flex; flex-direction: column; flex-shrink: 0; min-height: 100vh; border-right: 1px solid #1e293b; transition: width 0.2s ease;">
        <!-- Logo & Branding -->
        <div style="padding: 24px 20px; border-bottom: 1px solid #1e293b; display: flex; align-items: center; gap: 12px;">
          <div style="width: 40px; height: 40px; border-radius: 10px; background: linear-gradient(135deg, #1d4ed8 0%, #0f172a 100%); border: 1.5px solid #f59e0b; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.3);">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
          </div>
          <div>
            <div style="font-size: 19px; font-weight: 800; letter-spacing: 0.5px; color: #ffffff; display: flex; align-items: center; gap: 4px;">
              SIGAP <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background-color: #f59e0b;"></span>
            </div>
            <div style="font-size: 11px; color: #94a3b8; font-weight: 500;">Verifikasi Bantuan Sosial</div>
          </div>
        </div>

        <!-- System Pill Info -->
        <div style="margin: 16px 16px 8px; padding: 10px 12px; background: rgba(30, 41, 59, 0.7); border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.05); font-size: 11px; color: #94a3b8;">
          <div style="display: flex; align-items: center; gap: 6px; color: #f59e0b; font-weight: 600; margin-bottom: 2px;">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            Human-in-the-Loop
          </div>
          Keputusan akhir tetap di tangan operator desa.
        </div>

        <!-- Navigation Menu -->
        <nav style="flex: 1; padding: 12px 14px; overflow-y: auto;">
          <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.08em; padding: 8px 12px 6px;">
            Menu Navigasi
          </div>
          ${navHtml}
        </nav>

        <!-- Footer Info: Kelompok 8 - C2 UNAIR -->
        <div style="padding: 16px 20px; border-top: 1px solid #1e293b; font-size: 11px; color: #64748b;">
          <div style="font-weight: 600; color: #cbd5e1;">SIGAP MVP v1.1</div>
          <div style="margin-top: 2px;">Kelompok 8 – C2 • UNAIR 2026</div>
        </div>
      </aside>
    `;
  }
}

