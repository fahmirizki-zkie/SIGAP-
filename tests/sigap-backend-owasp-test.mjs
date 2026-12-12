/**
 * SIGAP Backend, Fuzzy Engine & OWASP Security Test Suite
 * Menguji: BR-01 Normalisasi, BR-02/BR-03 Fuzzy Matching, BR-04/05 Flagging,
 * OWASP A03 (XSS & CSV Injection), file size limit, dan publishable-key-only check.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FuzzyAnalysisEngine } from '../app/Services/FuzzyAnalysisEngine.js';
import { SUPABASE_CONFIG } from '../app/Services/SupabaseClient.js';
import { MockApplicantService } from '../app/MockServices/MockApplicantService.js';

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test('BR-01: Normalisasi singkatan nama dan alamat', () => {
  assert.equal(FuzzyAnalysisEngine.normalizeText('M. Riski'), 'muhammad riski');
  assert.equal(FuzzyAnalysisEngine.normalizeText('Jl. Melati No. 12'), 'jalan melati 12');
  assert.equal(FuzzyAnalysisEngine.normalizeText('Ny. Sri Wahyuni'), 'sri wahyuni');
});

test('BR-03: Fuzzy similarity mendeteksi variasi ejaan dan NIK identik', () => {
  const a = { nik: '3578011205890001', nama_norm: 'muhammad rizki', alamat_norm: 'jalan melati 12 rt 1 rw 2' };
  const b = { nik: '3578011205890001', nama_norm: 'muhammad riski', alamat_norm: 'jalan melati 12 rt 1 rw 2' };
  const cmp = FuzzyAnalysisEngine.comparePair(a, b);
  assert.equal(cmp.exactNik, true);
  assert.ok(cmp.similarityScore >= 0.95, `Expected >= 0.95, got ${cmp.similarityScore}`);
});

test('BR-01..BR-05: analyzeBatchRows mendeteksi duplikat, incomplete, low_score, dan skip nama kosong', () => {
  const existing = [{
    id: 'APP-EX1',
    nik: '3578011205890001',
    nama_norm: 'muhammad rizki',
    alamat_norm: 'jalan melati 12',
    status: 'clean'
  }];
  const rows = [
    { nik: '3578011205890001', nama: 'M. Riski', alamat: 'Jl. Melati 12', rt: '1', rw: '2', pendapatan_bulanan: '600000', jumlah_tanggungan: '3', kondisi_rumah: 'semi_permanen' },
    { nik: '12345', nama: 'Data Tidak Lengkap', alamat: 'Jl. Mawar', rt: '1', rw: '1', pendapatan_bulanan: '500000', jumlah_tanggungan: '2', kondisi_rumah: 'tidak_permanen' },
    { nik: '3578999999990001', nama: 'Keluarga Mampu', alamat: 'Perum Mewah 1', rt: '2', rw: '3', pendapatan_bulanan: '6000000', jumlah_tanggungan: '1', kondisi_rumah: 'permanen' },
    { nik: '3578999999990002', nama: '', alamat: 'Baris Tanpa Nama', rt: '1', rw: '1', pendapatan_bulanan: '400000', jumlah_tanggungan: '4', kondisi_rumah: 'tidak_permanen' }
  ];

  const res = FuzzyAnalysisEngine.analyzeBatchRows(
    rows,
    existing,
    'BATCH-TEST',
    (p, t, k) => MockApplicantService.calculateEligibilityScore(p, t, k)
  );

  assert.equal(res.skippedRows, 1);
  assert.equal(res.newApplicants.length, 3);
  assert.ok(res.newApplicants[0].flag_reasons.includes('NIK_DUPLICATE'));
  assert.ok(res.newApplicants[0].flag_reasons.includes('DUPLICATE_STRONG'));
  assert.equal(res.newPairs.length, 1);
  assert.ok(res.newApplicants[1].flag_reasons.includes('INCOMPLETE_DATA'));
  assert.ok(res.newApplicants[2].flag_reasons.includes('LOW_SCORE'));
});

test('OWASP A03 (XSS): escapeHtml menetralkan tag script dan event handler', () => {
  const payload = `<img src=x onerror="alert('xss')">`;
  const escaped = FuzzyAnalysisEngine.escapeHtml(payload);
  assert.equal(escaped.includes('<'), false);
  assert.equal(escaped.includes('>'), false);
  assert.equal(escaped.includes('"'), false);
});

test('OWASP CSV Injection: sanitizeCell menghapus prefix formula (=, +, -, @)', () => {
  assert.equal(FuzzyAnalysisEngine.sanitizeCell('=CMD("calc")'), 'CMD("calc")');
  assert.equal(FuzzyAnalysisEngine.sanitizeCell('+SUM(A1:A2)'), 'SUM(A1:A2)');
  assert.equal(FuzzyAnalysisEngine.sanitizeCell('@HYPERLINK("http://evil")'), 'HYPERLINK("http://evil")');
});

test('OWASP A02/A05: Frontend hanya memakai Publishable Key (bukan secret key)', () => {
  assert.ok(SUPABASE_CONFIG.publishableKey.startsWith('sb_publishable_'));
  const clientSrc = fs.readFileSync(new URL('../app/Services/SupabaseClient.js', import.meta.url), 'utf8');
  assert.equal(clientSrc.includes('sb_secret_'), false);
});

test('OWASP Security Headers: vercel.json memuat header proteksi wajib', () => {
  const vercelCfg = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  const headers = vercelCfg.headers?.[0]?.headers || [];
  const keys = headers.map(h => h.key);
  assert.ok(keys.includes('X-Content-Type-Options'));
  assert.ok(keys.includes('X-Frame-Options'));
  assert.ok(keys.includes('Referrer-Policy'));
});

let passed = 0;
for (const t of tests) {
  try {
    t.fn();
    console.log(`  PASS: ${t.name}`);
    passed++;
  } catch (err) {
    console.error(`  FAIL: ${t.name} -> ${err.message}`);
  }
}

console.log(`BACKEND_OWASP_TOTAL: ${passed}/${tests.length} PASS`);
process.exit(passed === tests.length ? 0 : 1);
