/**
 * MockAuthService
 * Simulasi autentikasi operator sesuai SRS-FR-01
 * NIP: 1987654321000001
 * Password: sigap123
 */

import { MOCK_OPERATOR } from '../Data/mockDataset.js';

const STORAGE_KEY_AUTH = 'sigap_auth_session';
const STORAGE_KEY_FAILS = 'sigap_auth_failures';
const STORAGE_KEY_LOCKOUT = 'sigap_auth_lockout_until';

export class MockAuthService {
  static login(nip, password) {
    const now = Date.now();
    const lockoutUntil = parseInt(localStorage.getItem(STORAGE_KEY_LOCKOUT) || '0', 10);

    if (lockoutUntil && now < lockoutUntil) {
      const remainingSeconds = Math.ceil((lockoutUntil - now) / 1000);
      const remainingMinutes = Math.ceil(remainingSeconds / 60);
      return {
        success: false,
        isLockedOut: true,
        message: `Akun terkunci sementara karena 5 kali percobaan gagal. Silakan coba lagi dalam ${remainingMinutes} menit (${remainingSeconds} detik).`
      };
    }

    // Verify credentials
    if (nip.trim() === '1987654321000001' && password === 'sigap123') {
      // Reset fail counter
      localStorage.removeItem(STORAGE_KEY_FAILS);
      localStorage.removeItem(STORAGE_KEY_LOCKOUT);

      const session = {
        user: MOCK_OPERATOR,
        token: 'sigap_mock_bearer_token_' + Date.now(),
        loginTime: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(session));
      return {
        success: true,
        user: MOCK_OPERATOR,
        message: 'Login berhasil. Mengalihkan ke dashboard...'
      };
    } else {
      // Record failure
      let fails = parseInt(localStorage.getItem(STORAGE_KEY_FAILS) || '0', 10) + 1;
      localStorage.setItem(STORAGE_KEY_FAILS, fails.toString());

      if (fails >= 5) {
        // Lock for 5 minutes (300,000 ms)
        const lockTime = now + 5 * 60 * 1000;
        localStorage.setItem(STORAGE_KEY_LOCKOUT, lockTime.toString());
        return {
          success: false,
          isLockedOut: true,
          message: 'Terlalu banyak percobaan gagal (5x). Akun terkunci selama 5 menit untuk alasan keamanan.'
        };
      }

      return {
        success: false,
        isLockedOut: false,
        message: `NIP atau kata sandi salah. Percobaan ke-${fails} dari 5 kesempatan.`
      };
    }
  }

  static logout() {
    localStorage.removeItem(STORAGE_KEY_AUTH);
    return true;
  }

  static getCurrentUser() {
    try {
      const sessionStr = localStorage.getItem(STORAGE_KEY_AUTH);
      if (!sessionStr) return null;
      const session = JSON.parse(sessionStr);
      return session.user || null;
    } catch (e) {
      return null;
    }
  }

  static isAuthenticated() {
    return this.getCurrentUser() !== null;
  }
}

