/**
 * SIGAP Automated Test Suite
 * Memverifikasi seluruh aturan bisnis (BR-01 s/d BR-07) dan kriteria penerimaan SRS v1.1
 */

// Mock localStorage for Node environment
const storage = new Map();
global.localStorage = {
  getItem: (key) => storage.get(key) || null,
  setItem: (key, val) => storage.set(key, String(val)),
  removeItem: (key) => storage.delete(key),
  clear: () => storage.clear()
};

import { MockApplicantService } from '../app/MockServices/MockApplicantService.js';
import { MockAuthService } from '../app/MockServices/MockAuthService.js';
import { MockVerificationService } from '../app/MockServices/MockVerificationService.js';
import { MockUploadService } from '../app/MockServices/MockUploadService.js';
import { MockExportService } from '../app/MockServices/MockExportService.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  }
}

console.log('\n======================================================');
console.log('  MEMULAI PENGUJIAN OTOMATIS FRONTEND SIGAP MVP v1.1');
console.log('======================================================\n');

// Test 1: NIK Masking (NFR-05 & SRS A10)
console.log('[1. Uji Masking NIK (NFR-05)]');
const rawNik = '3578011205890001';
const masked = MockApplicantService.maskNik(rawNik);
assert(masked === '3578********0001', 'NIK 16 digit dimasking menjadi 4 digit awal + 8 asterisk + 4 digit akhir');
assert(!masked.includes('120589'), 'Digit tengah NIK tidak bocor');

// Test 2: Perhitungan Skor Kelayakan (BR-04)
console.log('\n[2. Uji Aturan Skoring Kelayakan (BR-04)]');
// Kasus 1: Sangat Layak (100 poin)
const score100 = MockApplicantService.calculateEligibilityScore(400000, 5, 'tidak_permanen');
assert(score100.total === 100, `Pendapatan <=500rb, tanggungan >=5, tidak permanen -> Total Skor = 100 (Dapat: ${score100.total})`);
assert(score100.breakdown.pendapatan.score === 40, 'Poin pendapatan <= 500rb adalah 40');
assert(score100.breakdown.tanggungan.score === 25, 'Poin tanggungan >= 5 adalah 25');
assert(score100.breakdown.rumah.score === 35, 'Poin rumah tidak permanen adalah 35');

// Kasus 2: Rendah / Perlu Ditinjau (< 40 poin)
const scoreLow = MockApplicantService.calculateEligibilityScore(4500000, 1, 'permanen');
assert(scoreLow.total === 5, `Pendapatan >3jt, tanggungan 1, rumah permanen -> Total Skor = 5 (Dapat: ${scoreLow.total})`);
const catLow = MockApplicantService.getScoreCategory(scoreLow.total);
assert(catLow.label === 'Perlu Ditinjau', 'Skor < 40 tergolong kategori "Perlu Ditinjau"');

// Test 3: Simulasi Autentikasi Operator (SRS-FR-01)
console.log('\n[3. Uji Autentikasi Operator (SRS-FR-01)]');
// Kredensial benar
const authSuccess = MockAuthService.login('1987654321000001', 'sigap123');
assert(authSuccess.success === true, 'Login dengan NIP dan kata sandi benar berhasil');
assert(MockAuthService.isAuthenticated() === true, 'Status sesi autentikasi tersimpan');

// Kredensial salah
MockAuthService.logout();
const authFail = MockAuthService.login('1987654321000001', 'wrongpass');
assert(authFail.success === false, 'Login dengan kata sandi salah ditolak');

// Test 4: Antrean Verifikasi & Urutan Prioritas (SRS BR-05)
console.log('\n[4. Uji Antrean Verifikasi & Prioritas (BR-05)]');
MockApplicantService.resetToDefault();
const queue = MockVerificationService.getVerificationQueue('all');
assert(queue.length > 0, `Antrean verifikasi memuat ${queue.length} item flagged`);
// Item pertama harus memiliki prioritas tertinggi (DUPLICATE_STRONG / NIK_DUPLICATE)
const firstItem = queue[0];
const hasTopPriority = firstItem.flag_reasons.includes('DUPLICATE_STRONG') || firstItem.flag_reasons.includes('NIK_DUPLICATE');
assert(hasTopPriority, `Item teratas antrean memiliki flag prioritas tertinggi: [${firstItem.flag_reasons.join(', ')}]`);

// Test 5: Aksi Verifikasi Manual - Hapus (SRS BR-07)
console.log('\n[5. Uji Aksi Verifikasi Manual: Hapus Data]');
const deletedApplicant = MockVerificationService.deleteApplicant('APP-011', 'Mampu secara ekonomi', 'Catatan survei fisik');
assert(deletedApplicant.status === 'deleted', 'Status calon penerima berubah menjadi "deleted" (Dihapus)');
const logsAfterDelete = MockVerificationService.getLogs();
assert(logsAfterDelete[0].action === 'delete', 'Aksi penghapusan tercatat di urutan teratas log audit');

// Test 6: Aksi Verifikasi Manual - Setujui (SRS BR-07)
console.log('\n[6. Uji Aksi Verifikasi Manual: Setujui Data]');
const approvedApplicant = MockVerificationService.approveApplicant('APP-012', 'Disetujui bypass ambang batas skor');
assert(approvedApplicant.status === 'approved', 'Status calon penerima berubah menjadi "approved" (Disetujui)');
const logsAfterApprove = MockVerificationService.getLogs();
assert(logsAfterApprove[0].action === 'approve', 'Aksi persetujuan tercatat di log audit');

// Test 7: Aksi Verifikasi Manual - Gabung Data (SRS BR-06)
console.log('\n[7. Uji Aksi Verifikasi Manual: Gabung Data Ganda]');
const mergeResult = MockVerificationService.mergeApplicants({
  primaryId: 'APP-001',
  duplicateId: 'APP-002',
  resolvedFields: {
    nama: 'Muhammad Rizki',
    pendapatan_bulanan: 600000,
    jumlah_tanggungan: 3,
    kondisi_rumah: 'semi_permanen'
  },
  reason: 'Data terdaftar ganda antar usulan RT 01 dan RW 02'
});
assert(mergeResult.primaryRecord.status === 'clean', 'Record utama berubah status menjadi clean setelah digabung');
assert(mergeResult.duplicateRecord.status === 'merged', 'Record duplikat ditandai sebagai status "merged" (Digabung)');
assert(mergeResult.duplicateRecord.merged_into_id === 'APP-001', 'Record duplikat merujuk foreign key ke primaryRecord');

// Test 8: Validasi Filter Ekspor (SRS 8.3 & FR-13)
console.log('\n[8. Uji Cakupan Data Ekspor]');
const exportData = MockExportService.getExportDataset('all_validated');
const hasDeleted = exportData.some(a => a.status === 'deleted');
const hasSecondaryMerged = exportData.some(a => a.merged_into_id !== null && a.status === 'merged');
assert(!hasDeleted, 'Data berstatus "deleted" TIDAK dimasukkan ke dalam berkas ekspor');
assert(!hasSecondaryMerged, 'Record duplikat yang berstatus "merged" TIDAK diikutsertakan dalam ekspor');
assert(exportData.every(a => ['clean', 'approved'].includes(a.status)), 'Seluruh data ekspor berstatus sah/tervalidasi');

// Test 9: Validasi Parser Template CSV (SRS 4.2)
console.log('\n[9. Uji Validasi Kolom Unggah Berkas]');
const sampleCsv = MockUploadService.getCsvTemplate();
const parsedCsv = MockUploadService.parsePreview(sampleCsv);
assert(parsedCsv.isValid === true, 'Template CSV lolos validasi skema header kolom wajib');
assert(parsedCsv.headers.includes('nik') && parsedCsv.headers.includes('nama'), 'Header wajib NIK dan Nama terdeteksi');
assert(parsedCsv.rows.length === 5, 'Parser mengambil 5 baris pertama untuk pratinjau (preview)');

console.log('\n======================================================');
console.log(`  HASIL PENGUJIAN: ${passed} BERHASIL, ${failed} GAGAL`);
console.log('======================================================\n');

if (failed > 0) {
  process.exit(1);
} else {
  console.log('SEMUA PENGUJIAN DIVERIFIKASI MEMENUHI ACCEPTANCE CRITERIA SRS v1.1!\n');
}

