/**
 * SIGAP Router & App Shell Controller
 * Menangani client-side SPA routing, auth guard, dan perenderan layout.
 */

import { MockAuthService } from '../../app/MockServices/MockAuthService.js';
import { Sidebar } from './components/Sidebar.js';
import { Topbar } from './components/Topbar.js';

import { LandingPage } from './pages/LandingPage.js';
import { LoginPage } from './pages/LoginPage.js';
import { DashboardPage } from './pages/DashboardPage.js';
import { UploadPage } from './pages/UploadPage.js';
import { ApplicantsPage } from './pages/ApplicantsPage.js';
import { ApplicantDetailPage } from './pages/ApplicantDetailPage.js';
import { VerificationPage } from './pages/VerificationPage.js';
import { HistoryPage } from './pages/HistoryPage.js';
import { ExportPage } from './pages/ExportPage.js';

export class Router {
  static init() {
    window.addEventListener('hashchange', () => this.handleRoute());
    window.addEventListener('sigap-rerender', () => this.handleRoute());
    this.handleRoute();
  }

  static handleRoute() {
    const rawHash = window.location.hash.slice(1) || '/';
    const isAuth = MockAuthService.isAuthenticated();
    const isPublicLanding = rawHash === '/' || rawHash === '/home';

    // Auth Guard: rute terproteksi tetap wajib login
    if (!isAuth && !isPublicLanding && rawHash !== '/login') {
      window.location.hash = '#/login';
      return;
    }

    if (isAuth && rawHash === '/login') {
      window.location.hash = '#/dashboard';
      return;
    }

    const appRoot = document.getElementById('app');
    if (!appRoot) return;

    // Public Landing Route: standalone view tanpa sidebar
    if (isPublicLanding) {
      appRoot.innerHTML = LandingPage.render();
      LandingPage.attachEvents();
      return;
    }

    // Login Route: standalone view tanpa sidebar
    if (rawHash === '/login') {
      appRoot.innerHTML = LoginPage.render();
      LoginPage.attachEvents();
      return;
    }

    // Protected Routes with Sidebar & Topbar Shell
    let pageTitle = 'Dashboard';
    let breadcrumbs = [{ label: 'SIGAP', path: '/dashboard' }];
    let pageContentHtml = '';
    let pageAttachFn = null;

    if (rawHash === '/dashboard') {
      pageTitle = 'Dashboard Verifikasi Bantuan Sosial';
      breadcrumbs.push({ label: 'Dashboard', path: '/dashboard' });
      pageContentHtml = DashboardPage.render();
      pageAttachFn = () => DashboardPage.attachEvents();
    } else if (rawHash === '/upload') {
      pageTitle = 'Upload & Import Dataset Usulan';
      breadcrumbs.push({ label: 'Upload Data', path: '/upload' });
      pageContentHtml = UploadPage.render();
      pageAttachFn = () => UploadPage.attachEvents();
    } else if (rawHash === '/applicants') {
      pageTitle = 'Data Calon Penerima Bantuan Sosial';
      breadcrumbs.push({ label: 'Calon Penerima', path: '/applicants' });
      pageContentHtml = ApplicantsPage.render();
      pageAttachFn = () => ApplicantsPage.attachEvents();
    } else if (rawHash.startsWith('/applicants/')) {
      const applicantId = rawHash.replace('/applicants/', '').split('?')[0];
      pageTitle = 'Detail & Verifikasi Calon Penerima';
      breadcrumbs.push({ label: 'Calon Penerima', path: '/applicants' });
      breadcrumbs.push({ label: applicantId, path: rawHash });
      pageContentHtml = ApplicantDetailPage.render(applicantId);
      pageAttachFn = () => ApplicantDetailPage.attachEvents();
    } else if (rawHash === '/verification') {
      pageTitle = 'Antrean Verifikasi Manual Calon Penerima';
      breadcrumbs.push({ label: 'Verifikasi', path: '/verification' });
      pageContentHtml = VerificationPage.render();
      pageAttachFn = () => VerificationPage.attachEvents();
    } else if (rawHash === '/history') {
      pageTitle = 'Riwayat & Audit Trail Verifikasi';
      breadcrumbs.push({ label: 'Riwayat Verifikasi', path: '/history' });
      pageContentHtml = HistoryPage.render();
      pageAttachFn = () => HistoryPage.attachEvents();
    } else if (rawHash === '/export') {
      pageTitle = 'Ekspor Hasil Rekomendasi Bantuan Sosial';
      breadcrumbs.push({ label: 'Ekspor Hasil', path: '/export' });
      pageContentHtml = ExportPage.render();
      pageAttachFn = () => ExportPage.attachEvents();
    } else {
      // Fallback 404 / redirect
      window.location.hash = '#/dashboard';
      return;
    }

    appRoot.innerHTML = `
      <div class="app-container">
        ${Sidebar.render(rawHash)}
        <div class="main-content-wrapper">
          ${Topbar.render(pageTitle, breadcrumbs)}
          <main class="page-body">
            ${pageContentHtml}
          </main>
        </div>
      </div>
    `;

    Topbar.attachEvents();
    if (pageAttachFn) pageAttachFn();
  }
}

