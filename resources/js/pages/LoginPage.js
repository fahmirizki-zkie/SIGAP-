/**
 * LoginPage Component
 * Route: /login
 * Sesuai SRS 5.2 (SRS-FR-01), 8.3
 * Demo NIP: 1987654321000001, Pass: sigap123
 */

import { MockAuthService } from '../../../app/MockServices/MockAuthService.js';
import { Toast } from '../components/Toast.js';

export class LoginPage {
  static render() {
    return `
      <div style="min-height: 100vh; background: radial-gradient(circle at top right, #1e293b 0%, #0f172a 100%); display: flex; align-items: center; justify-content: center; padding: 24px;">
        <div style="width: 100%; max-width: 440px;">
          <!-- Branding Header -->
          <div style="text-align: center; margin-bottom: 28px;">
            <div style="display: inline-flex; align-items: center; justify-content: center; width: 64px; height: 64px; border-radius: 18px; background: linear-gradient(135deg, #1d4ed8 0%, #0f172a 100%); border: 2px solid #f59e0b; box-shadow: 0 10px 25px rgba(0,0,0,0.4); margin-bottom: 16px;">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
            </div>
            <h1 style="color: #ffffff; font-size: 26px; font-weight: 800; letter-spacing: -0.02em; margin-bottom: 6px;">
              SIGAP <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background-color: #f59e0b;"></span>
            </h1>
            <p style="color: #94a3b8; font-size: 13.5px; line-height: 1.4; max-width: 360px; margin: 0 auto;">
              Sistem Deteksi Data Ganda & Verifikasi Kelayakan Penerima Bantuan Sosial
            </p>
          </div>

          <!-- Login Card -->
          <div class="card" style="border: 1px solid rgba(255, 255, 255, 0.1); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3); border-radius: 16px;">
            <div style="padding: 28px 28px 24px;">
              <div style="margin-bottom: 20px;">
                <h2 style="font-size: 17px; font-weight: 700; color: #0f172a;">Masuk ke Portal Petugas</h2>
                <p style="font-size: 12.5px; color: #64748b; margin-top: 2px;">Gunakan NIP dan kata sandi yang telah terdaftar.</p>
              </div>

              <!-- Error Alert Container -->
              <div id="login-error-alert" style="display: none; padding: 12px 14px; background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; color: #991b1b; font-size: 12.5px; margin-bottom: 16px; line-height: 1.4;">
                <div style="display: flex; gap: 8px; align-items: flex-start;">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2" style="margin-top: 2px; flex-shrink: 0;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                  <span id="login-error-text"></span>
                </div>
              </div>

              <form id="form-login">
                <!-- NIP Input -->
                <div class="form-group">
                  <label class="form-label" for="login-nip">Nomor Induk Pegawai (NIP)</label>
                  <div style="position: relative;">
                    <span style="position: absolute; left: 12px; top: 11px; color: #94a3b8;">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                    </span>
                    <input type="text" id="login-nip" class="form-input" style="padding-left: 38px;" placeholder="Contoh: 1987654321000001" value="1987654321000001" required autocomplete="username">
                  </div>
                </div>

                <!-- Password Input with Show/Hide toggle -->
                <div class="form-group" style="margin-bottom: 24px;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                    <label class="form-label" for="login-password" style="margin-bottom: 0;">Kata Sandi</label>
                  </div>
                  <div style="position: relative;">
                    <span style="position: absolute; left: 12px; top: 11px; color: #94a3b8;">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                    </span>
                    <input type="password" id="login-password" class="form-input" style="padding-left: 38px; padding-right: 42px;" placeholder="Masukkan kata sandi" value="sigap123" required autocomplete="current-password">
                    <button type="button" id="btn-toggle-password" style="position: absolute; right: 10px; top: 9px; background: none; border: none; color: #64748b; cursor: pointer; padding: 4px;">
                      <svg id="eye-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    </button>
                  </div>
                </div>

                <!-- Submit Button -->
                <button type="submit" id="btn-submit-login" class="btn btn-primary" style="width: 100%; padding: 11px 16px; font-size: 14px; font-weight: 600; justify-content: center;">
                  <span id="login-btn-text">Masuk ke Sistem</span>
                  <span id="login-btn-spinner" style="display: none; width: 16px; height: 16px; border: 2px solid #ffffff; border-top-color: transparent; border-radius: 50%; animation: spin 0.8s linear infinite;"></span>
                </button>
              </form>

              <!-- Quick Demo Account Fill -->
              <div style="margin-top: 18px; padding-top: 16px; border-top: 1px dashed #e2e8f0; text-align: center;">
                <button type="button" id="btn-demo-credentials" style="background: none; border: none; color: #2563eb; font-size: 12px; cursor: pointer; font-weight: 600; text-decoration: underline;">
                  Isi Otomatis Akun Demo Operator
                </button>
              </div>
            </div>

            <!-- Card Footer: Security Policy -->
            <div style="padding: 12px 24px; background: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; text-align: center; border-bottom-left-radius: 16px; border-bottom-right-radius: 16px;">
              Aman & Rahasia • Dilindungi Kebijakan Perlindungan Data NIK (NFR-05)
            </div>
          </div>

          <div style="text-align: center; margin-top: 24px; font-size: 12px; color: #64748b;">
            Program Studi Teknik Informatika, Fakultas Vokasi<br>Universitas Airlangga © 2026
          </div>
        </div>
      </div>
      <style>
        @keyframes spin { to { transform: rotate(360deg); } }
      </style>
    `;
  }

  static attachEvents() {
    const form = document.getElementById('form-login');
    const inputNip = document.getElementById('login-nip');
    const inputPass = document.getElementById('login-password');
    const btnToggle = document.getElementById('btn-toggle-password');
    const btnSubmit = document.getElementById('btn-submit-login');
    const btnText = document.getElementById('login-btn-text');
    const btnSpinner = document.getElementById('login-btn-spinner');
    const alertBox = document.getElementById('login-error-alert');
    const alertText = document.getElementById('login-error-text');
    const btnDemo = document.getElementById('btn-demo-credentials');

    if (btnToggle && inputPass) {
      btnToggle.addEventListener('click', () => {
        const isPass = inputPass.type === 'password';
        inputPass.type = isPass ? 'text' : 'password';
        btnToggle.innerHTML = isPass
          ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path><line x1="2" y1="2" x2="22" y2="22"></line></svg>`
          : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
      });
    }

    if (btnDemo) {
      btnDemo.addEventListener('click', () => {
        inputNip.value = '1987654321000001';
        inputPass.value = 'sigap123';
        Toast.info('Kredensial demo operator diisikan otomatis.');
      });
    }

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        alertBox.style.display = 'none';

        btnSubmit.disabled = true;
        btnText.style.display = 'none';
        btnSpinner.style.display = 'inline-block';

        // Simulasi delay autentikasi
        await new Promise(r => setTimeout(r, 600));

        const result = MockAuthService.login(inputNip.value, inputPass.value);

        btnSubmit.disabled = false;
        btnText.style.display = 'inline-block';
        btnSpinner.style.display = 'none';

        if (result.success) {
          Toast.success('Selamat datang kembali, Petugas!');
          window.location.hash = '#/dashboard';
        } else {
          alertText.textContent = result.message;
          alertBox.style.display = 'block';
          Toast.danger(result.message);
        }
      });
    }
  }
}

