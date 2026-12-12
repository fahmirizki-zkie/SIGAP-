/**
 * Sidebar Component
 * Navigasi menu utama SIGAP sesuai spesifikasi SRS 8.2
 * Gaya: Putih Bersih + Active Solid Cobalt Pill + Kartu HITL Cobalt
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
        icon: `<iconify-icon icon="solar:widget-5-bold-duotone" width="20" height="20" aria-hidden="true"></iconify-icon>`
      },
      {
        path: '/upload',
        label: 'Upload Data',
        icon: `<iconify-icon icon="solar:cloud-upload-bold-duotone" width="20" height="20" aria-hidden="true"></iconify-icon>`
      },
      {
        path: '/applicants',
        label: 'Data Calon Penerima',
        icon: `<iconify-icon icon="solar:users-group-two-rounded-bold-duotone" width="20" height="20" aria-hidden="true"></iconify-icon>`
      },
      {
        path: '/verification',
        label: 'Verifikasi',
        badge: flaggedCount > 0 ? flaggedCount : null,
        icon: `<iconify-icon icon="solar:checklist-minimalistic-bold-duotone" width="20" height="20" aria-hidden="true"></iconify-icon>`
      },
      {
        path: '/history',
        label: 'Riwayat Verifikasi',
        icon: `<iconify-icon icon="solar:history-bold-duotone" width="20" height="20" aria-hidden="true"></iconify-icon>`
      },
      {
        path: '/export',
        label: 'Ekspor Hasil',
        icon: `<iconify-icon icon="solar:document-text-bold-duotone" width="20" height="20" aria-hidden="true"></iconify-icon>`
      }
    ];

    const navHtml = navItems
      .map((item) => {
        const isActive =
          currentRoute === item.path ||
          (item.path !== '/dashboard' && currentRoute.startsWith(item.path));

        return `
          <a href="#${item.path}" class="app-nav-item ${isActive ? 'is-active' : ''}">
            <span class="app-nav-left">
              <span class="app-nav-icon">${item.icon}</span>
              <span>${item.label}</span>
            </span>
            ${item.badge ? `<span class="app-nav-badge">${item.badge}</span>` : ''}
          </a>
        `;
      })
      .join('');

    return `
      <aside id="app-sidebar" class="app-sidebar">
        <!-- Logo & Branding -->
        <div class="app-sidebar-head">
          <a href="#/dashboard" class="app-sidebar-brand">
            <img src="./resources/img/sigap-logo.svg" alt="Logo SIGAP" width="38" height="38" style="border-radius: 10px; flex-shrink: 0;">
            <div>
              <div class="app-brand-title">SIGAP.</div>
              <div class="app-brand-sub">Verifikasi Bantuan Sosial</div>
            </div>
          </a>
        </div>

        <!-- Navigation Menu -->
        <nav class="app-sidebar-nav" aria-label="Menu utama operator">
          <div class="app-nav-section-label">Menu Utama</div>
          ${navHtml}
        </nav>

        <!-- Human-in-the-Loop Cobalt Card -->
        <div class="app-sidebar-promo">
          <div class="app-promo-medallion" aria-hidden="true">
            <iconify-icon icon="solar:user-check-rounded-bold-duotone" width="22" height="22"></iconify-icon>
          </div>
          <div class="app-promo-title">Human-in-the-Loop</div>
          <p class="app-promo-desc">Keputusan akhir bansos tetap di tangan operator desa.</p>
          <a href="#/verification" class="app-promo-btn">
            Mulai Verifikasi${flaggedCount > 0 ? ` (${flaggedCount})` : ''}
          </a>
        </div>

        <!-- Footer Info -->
        <div class="app-sidebar-foot">
          <strong>SIGAP MVP v1.1</strong>
          <span>Kelompok 8, C2 · UNAIR 2026</span>
        </div>
      </aside>
    `;
  }
}
