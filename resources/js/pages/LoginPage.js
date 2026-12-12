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
      <div class="lg-root">
        <header class="lg-topbar">
          <a href="#/" class="lg-back-link">
            <iconify-icon icon="solar:arrow-left-linear" width="16" height="16" aria-hidden="true"></iconify-icon>
            <span>Kembali ke Beranda</span>
          </a>
        </header>

        <main class="lg-center">
          <div class="lg-card">
            <div class="lg-brand-head">
              <a href="#/" class="lg-logo" aria-label="SIGAP Beranda">
                <img src="./resources/img/sigap-logo.svg" alt="Logo SIGAP" width="34" height="34" style="border-radius: 9px;">
                <span>SIGAP.</span>
              </a>
              <h1>Masuk ke Portal</h1>
              <p>Gunakan NIP dan kata sandi operator desa.</p>
            </div>

            <!-- Error Alert Container -->
            <div id="login-error-alert" class="lg-error-alert" role="alert" style="display: none;">
              <iconify-icon icon="solar:danger-triangle-bold-duotone" width="18" height="18" style="color: #dc2626;" aria-hidden="true"></iconify-icon>
              <span id="login-error-text"></span>
            </div>

            <form id="form-login" class="lg-form">
              <div class="lg-field">
                <label for="login-nip">Nomor Induk Pegawai (NIP)</label>
                <div class="lg-input-wrap">
                  <span class="lg-input-icon" aria-hidden="true">
                    <iconify-icon icon="solar:user-id-bold-duotone" width="19" height="19"></iconify-icon>
                  </span>
                  <input
                    type="text"
                    id="login-nip"
                    class="lg-input"
                    placeholder="1987654321000001"
                    value="1987654321000001"
                    required
                    autocomplete="username"
                  />
                </div>
              </div>

              <div class="lg-field">
                <label for="login-password">Kata Sandi</label>
                <div class="lg-input-wrap">
                  <span class="lg-input-icon" aria-hidden="true">
                    <iconify-icon icon="solar:lock-password-bold-duotone" width="19" height="19"></iconify-icon>
                  </span>
                  <input
                    type="password"
                    id="login-password"
                    class="lg-input lg-input-pass"
                    placeholder="Masukkan kata sandi"
                    value="sigap123"
                    required
                    autocomplete="current-password"
                  />
                  <button
                    type="button"
                    id="btn-toggle-password"
                    class="lg-eye-btn"
                    aria-label="Tampilkan atau sembunyikan kata sandi"
                  >
                    <iconify-icon id="eye-icon" icon="solar:eye-bold-duotone" width="19" height="19" aria-hidden="true"></iconify-icon>
                  </button>
                </div>
              </div>

              <button type="submit" id="btn-submit-login" class="lg-submit-btn">
                <span id="login-btn-text">Masuk ke Sistem</span>
                <span id="login-btn-spinner" class="lg-spinner" style="display: none;"></span>
              </button>
            </form>

            <div class="lg-demo-wrap">
              <button type="button" id="btn-demo-credentials" class="lg-demo-link">
                Isi otomatis akun demo operator
              </button>
            </div>
          </div>

          <p class="lg-foot-note">Kelompok 8, C2 · D4 Teknik Informatika UNAIR (2026)</p>
        </main>
      </div>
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
          ? `<iconify-icon icon="solar:eye-closed-bold-duotone" width="19" height="19" aria-hidden="true"></iconify-icon>`
          : `<iconify-icon icon="solar:eye-bold-duotone" width="19" height="19" aria-hidden="true"></iconify-icon>`;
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

        await new Promise((r) => setTimeout(r, 600));

        const result = MockAuthService.login(inputNip.value, inputPass.value);

        btnSubmit.disabled = false;
        btnText.style.display = 'inline-block';
        btnSpinner.style.display = 'none';

        if (result.success) {
          Toast.success('Selamat datang kembali, Petugas!');
          window.location.hash = '#/dashboard';
        } else {
          alertText.textContent = result.message;
          alertBox.style.display = 'flex';
          Toast.danger(result.message);
        }
      });
    }
  }
}
