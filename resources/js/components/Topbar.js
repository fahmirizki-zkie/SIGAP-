/**
 * Topbar Component
 * Menampilkan breadcrumb, nama halaman, info operator, tombol reset simulasi, dan logout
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

    const breadcrumbsHtml = breadcrumbs
      .map((crumb, idx) => {
        const isLast = idx === breadcrumbs.length - 1;
        if (isLast) {
          return `<span class="app-crumb-current">${crumb.label}</span>`;
        }
        return `
          <a href="#${crumb.path}" class="app-crumb-link">${crumb.label}</a>
          <span class="app-crumb-sep" aria-hidden="true">/</span>
        `;
      })
      .join('');

    return `
      <header class="app-topbar">
        <!-- Left: Page Title & Breadcrumb -->
        <div class="app-topbar-left">
          <div class="app-breadcrumbs">${breadcrumbsHtml}</div>
          <h1 class="app-page-title">${pageTitle}</h1>
        </div>

        <!-- Right: Actions & Operator Profile -->
        <div class="app-topbar-right">
          <button id="btn-topbar-reset" type="button" class="app-reset-btn" title="Kembalikan dummy data ke kondisi awal">
            <iconify-icon icon="solar:refresh-circle-bold-duotone" width="17" height="17" aria-hidden="true"></iconify-icon>
            <span>Reset Simulasi</span>
          </button>

          <div class="app-topbar-divider" aria-hidden="true"></div>

          <!-- Operator Profile -->
          <div class="app-operator-chip">
            <img
              src="./resources/img/operator-micah.svg"
              alt="Avatar operator ${user.name}"
              width="38"
              height="38"
              class="app-operator-avatar"
            />
            <div class="app-operator-meta">
              <strong>${user.name}</strong>
              <span>NIP: ${user.nip}</span>
            </div>
          </div>

          <!-- Logout Button -->
          <button id="btn-topbar-logout" type="button" class="app-logout-btn" title="Keluar dari sistem" aria-label="Keluar dari sistem">
            <iconify-icon icon="solar:logout-2-bold-duotone" width="20" height="20" aria-hidden="true"></iconify-icon>
          </button>
        </div>
      </header>
    `;
  }

  static openConfirmDialog({ title, message, confirmLabel, tone = 'danger', icon, onConfirm }) {
    const existing = document.getElementById('sigap-confirm-modal');
    if (existing) existing.remove();

    const isDanger = tone === 'danger';
    const iconBg = isDanger ? '#fef2f2' : '#eff6ff';
    const iconColor = isDanger ? '#dc2626' : '#1554c0';
    const btnBg = isDanger ? '#dc2626' : '#1554c0';

    const overlay = document.createElement('div');
    overlay.id = 'sigap-confirm-modal';
    overlay.className = 'vt-modal-backdrop';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `
      <div class="vt-modal-card" style="max-width: 410px; padding: 26px 26px 22px;">
        <div style="display: flex; align-items: flex-start; gap: 14px; margin-bottom: 20px;">
          <div style="width: 46px; height: 46px; border-radius: 14px; background: ${iconBg}; color: ${iconColor}; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">
            <iconify-icon icon="${icon}" width="24" height="24" aria-hidden="true"></iconify-icon>
          </div>
          <div>
            <h3 style="font-size: 17px; font-weight: 800; color: #111827; margin-bottom: 5px; line-height: 1.25;">${title}</h3>
            <p style="font-size: 13px; color: #4b5563; line-height: 1.5; margin: 0;">${message}</p>
          </div>
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 10px;">
          <button type="button" id="sigap-confirm-cancel" class="vt-btn-sec">Batal</button>
          <button type="button" id="sigap-confirm-ok" class="vt-btn-pri" style="background: ${btnBg};">${confirmLabel}</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const close = () => {
      overlay.remove();
      window.removeEventListener('keydown', onKey);
    };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);

    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    overlay.querySelector('#sigap-confirm-cancel').addEventListener('click', close);
    overlay.querySelector('#sigap-confirm-ok').addEventListener('click', () => {
      close();
      onConfirm();
    });
  }

  static attachEvents() {
    const btnLogout = document.getElementById('btn-topbar-logout');
    if (btnLogout) {
      btnLogout.addEventListener('click', () => {
        this.openConfirmDialog({
          title: 'Keluar dari SIGAP?',
          message: 'Sesi operator Anda akan diakhiri. Anda perlu masuk kembali dengan NIP dan kata sandi untuk mengakses dashboard.',
          confirmLabel: 'Ya, Keluar',
          tone: 'danger',
          icon: 'solar:logout-2-bold-duotone',
          onConfirm: () => {
            MockAuthService.logout();
            Toast.info('Anda telah berhasil keluar dari akun.');
            window.location.hash = '#/login';
          }
        });
      });
    }

    const btnReset = document.getElementById('btn-topbar-reset');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.openConfirmDialog({
          title: 'Reset Data Simulasi?',
          message: 'Seluruh data simulasi lokal akan dikembalikan ke kondisi awal default.',
          confirmLabel: 'Ya, Reset',
          tone: 'cobalt',
          icon: 'solar:refresh-circle-bold-duotone',
          onConfirm: () => {
            MockApplicantService.resetToDefault();
            Toast.success('Seluruh data simulasi berhasil direset ke status awal.');
            window.location.reload();
          }
        });
      });
    }
  }
}
