/**
 * MockApplicantService
 * Service untuk mengelola dataset calon penerima bansos,
 * aturan skoring, masking NIK, filter, pencarian, dan paginasi.
 * Sesuai SRS Revisi 1.1 (BR-01 s/d BR-04, 3.2, 3.3, 8.4)
 */

import { INITIAL_APPLICANTS, INITIAL_DUPLICATE_PAIRS, INITIAL_VERIFICATION_LOGS, MOCK_BATCHES } from '../Data/mockDataset.js';
import { SupabaseClient } from '../Services/SupabaseClient.js';

const STORAGE_KEY_APPLICANTS = 'sigap_applicants_data';
const STORAGE_KEY_PAIRS = 'sigap_duplicate_pairs_data';
const STORAGE_KEY_BATCHES = 'sigap_batches_data';

export class MockApplicantService {
  /**
   * Format waktu ke zona lokal browser (YYYY-MM-DD HH:mm:ss, mis. WIB).
   * String ISO UTC (mengandung T / Z / +00) dikonversi otomatis ke waktu lokal.
   */
  static formatLocalTimestamp(input = new Date()) {
    if (!input) return '';
    if (typeof input === 'string' && !/[TZ+]/i.test(input) && /^\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2}/.test(input.trim())) {
      return input.trim().substring(0, 19);
    }
    const d = input instanceof Date ? input : new Date(input);
    if (Number.isNaN(d.getTime())) return String(input).replace('T', ' ').substring(0, 19);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  /**
   * Sinkronisasi awal dari Supabase PostgreSQL ke cache lokal (Hybrid Sync).
   * Otomatis dilewati saat dijalankan di Node unit test.
   */
  static async syncFromSupabase() {
    if (!SupabaseClient.isEnabled()) return false;
    try {
      const [batches, applicants, pairs, logs] = await Promise.all([
        SupabaseClient.select('import_batches', 'select=*&order=created_at.desc'),
        SupabaseClient.select('applicants', 'select=*&order=row_number.asc'),
        SupabaseClient.select('duplicate_pairs', 'select=*'),
        SupabaseClient.select('verification_logs', 'select=*&order=created_at.desc')
      ]);

      if (Array.isArray(batches) && batches.length > 0) {
        const mappedBatches = batches.map(b => ({
          ...b,
          name: b.name || b.file_name,
          created_at: this.formatLocalTimestamp(b.created_at)
        }));
        localStorage.setItem(STORAGE_KEY_BATCHES, JSON.stringify(mappedBatches));
      }
      if (Array.isArray(applicants) && applicants.length > 0) {
        const mappedApps = applicants.map(a => ({
          ...a,
          similarity_score: a.similarity_score != null ? Number(a.similarity_score) : 0,
          flag_reasons: Array.isArray(a.flag_reasons) ? a.flag_reasons : [],
          score_breakdown: a.score_breakdown || {}
        }));
        localStorage.setItem(STORAGE_KEY_APPLICANTS, JSON.stringify(mappedApps));
      }
      if (Array.isArray(pairs)) {
        const mappedPairs = pairs.map(p => ({
          ...p,
          score_nik: Number(p.score_nik) || 0,
          score_nama: Number(p.score_nama) || 0,
          score_alamat: Number(p.score_alamat) || 0,
          similarity_score: Number(p.similarity_score) || 0
        }));
        localStorage.setItem(STORAGE_KEY_PAIRS, JSON.stringify(mappedPairs));
      }
      if (Array.isArray(logs)) {
        const mappedLogs = logs.map(l => ({
          ...l,
          before: l.before_data || l.before || {},
          after: l.after_data || l.after || {},
          created_at: this.formatLocalTimestamp(l.created_at)
        }));
        localStorage.setItem('sigap_verification_logs', JSON.stringify(mappedLogs));
      }

      window.dispatchEvent(new CustomEvent('sigap-rerender'));
      return true;
    } catch (err) {
      console.warn('[SIGAP] Supabase sync fallback ke cache lokal:', err.message);
      return false;
    }
  }

  static toDbApplicant(a) {
    return {
      id: a.id,
      batch_id: a.batch_id || 'BATCH-2026-001',
      row_number: Number(a.row_number) || 1,
      nik: String(a.nik || ''),
      nama: String(a.nama || ''),
      alamat: String(a.alamat || ''),
      rt: String(a.rt || '01'),
      rw: String(a.rw || '01'),
      no_kk: a.no_kk || null,
      pendapatan_bulanan: Math.max(0, Number(a.pendapatan_bulanan) || 0),
      jumlah_tanggungan: Math.max(0, Number(a.jumlah_tanggungan) || 0),
      kondisi_rumah: ['permanen', 'semi_permanen', 'tidak_permanen'].includes(a.kondisi_rumah)
        ? a.kondisi_rumah
        : 'permanen',
      sumber_data: String(a.sumber_data || 'Usulan RT'),
      nama_norm: String(a.nama_norm || a.nama || '').toLowerCase(),
      alamat_norm: String(a.alamat_norm || a.alamat || '').toLowerCase(),
      eligibility_score: Math.min(100, Math.max(0, Number(a.eligibility_score) || 0)),
      score_breakdown: a.score_breakdown || {},
      flag_reasons: Array.isArray(a.flag_reasons) ? a.flag_reasons : [],
      similarity_score: a.similarity_score != null ? Number(a.similarity_score) : null,
      duplicate_with_id: a.duplicate_with_id || null,
      status: a.status || 'pending',
      merged_into_id: a.merged_into_id || null,
      deleted_at: a.deleted_at ? new Date(String(a.deleted_at).replace(' ', 'T')).toISOString() : null
    };
  }

  static syncApplicantsToSupabase(list) {
    if (!SupabaseClient.isEnabled() || !Array.isArray(list) || list.length === 0) return;
    SupabaseClient.upsert('applicants', list.map(a => this.toDbApplicant(a)))
      .catch(err => console.warn('[SIGAP] Gagal sync applicants:', err.message));
  }

  static syncPairsToSupabase(pairs) {
    if (!SupabaseClient.isEnabled() || !Array.isArray(pairs) || pairs.length === 0) return;
    const rows = pairs.map(p => ({
      id: p.id,
      batch_id: p.batch_id || 'BATCH-2026-001',
      applicant_a_id: p.applicant_a_id,
      applicant_b_id: p.applicant_b_id,
      score_nik: Number(p.score_nik) || 0,
      score_nama: Number(p.score_nama) || 0,
      score_alamat: Number(p.score_alamat) || 0,
      similarity_score: Number(p.similarity_score) || 0,
      level: p.level === 'possible' ? 'possible' : 'strong',
      status: p.status === 'resolved' ? 'resolved' : 'open'
    }));
    SupabaseClient.upsert('duplicate_pairs', rows)
      .catch(err => console.warn('[SIGAP] Gagal sync duplicate_pairs:', err.message));
  }
  /**
   * Mengambil semua applicants dari local storage / fallback ke initial
   */
  static getAllApplicants() {
    try {
      const data = localStorage.getItem(STORAGE_KEY_APPLICANTS);
      if (!data) {
        this.saveApplicants(INITIAL_APPLICANTS);
        return [...INITIAL_APPLICANTS];
      }
      return JSON.parse(data);
    } catch (e) {
      console.error('Failed to load applicants', e);
      return [...INITIAL_APPLICANTS];
    }
  }

  static saveApplicants(list) {
    localStorage.setItem(STORAGE_KEY_APPLICANTS, JSON.stringify(list));
  }

  static getAllDuplicatePairs() {
    try {
      const data = localStorage.getItem(STORAGE_KEY_PAIRS);
      if (!data) {
        this.saveDuplicatePairs(INITIAL_DUPLICATE_PAIRS);
        return [...INITIAL_DUPLICATE_PAIRS];
      }
      return JSON.parse(data);
    } catch (e) {
      return [...INITIAL_DUPLICATE_PAIRS];
    }
  }

  static saveDuplicatePairs(pairs) {
    localStorage.setItem(STORAGE_KEY_PAIRS, JSON.stringify(pairs));
  }

  static getAllBatches() {
    try {
      const data = localStorage.getItem(STORAGE_KEY_BATCHES);
      if (!data) {
        localStorage.setItem(STORAGE_KEY_BATCHES, JSON.stringify(MOCK_BATCHES));
        return [...MOCK_BATCHES];
      }
      return JSON.parse(data);
    } catch (e) {
      return [...MOCK_BATCHES];
    }
  }

  /**
   * Reset data kembali ke mock data awal
   */
  static resetToDefault() {
    localStorage.setItem(STORAGE_KEY_APPLICANTS, JSON.stringify(INITIAL_APPLICANTS));
    localStorage.setItem(STORAGE_KEY_PAIRS, JSON.stringify(INITIAL_DUPLICATE_PAIRS));
    localStorage.setItem(STORAGE_KEY_BATCHES, JSON.stringify(MOCK_BATCHES));
    localStorage.setItem('sigap_verification_logs', JSON.stringify(INITIAL_VERIFICATION_LOGS));
  }

  /**
   * Masking NIK sesuai NFR-05 & SRS A10
   * 16 digit: 4 digit depan, 8 bintang, 4 digit belakang (contoh: 3578********0001)
   */
  static maskNik(nik) {
    if (!nik || typeof nik !== 'string') return '-';
    const cleanNik = nik.trim();
    if (cleanNik.length !== 16) {
      if (cleanNik.length <= 4) return '****';
      return cleanNik.slice(0, 3) + '********' + cleanNik.slice(-2);
    }
    return cleanNik.substring(0, 4) + '********' + cleanNik.substring(12);
  }

  /**
   * Format Rupiah
   */
  static formatRupiah(amount) {
    if (amount === undefined || amount === null) return 'Rp 0';
    return 'Rp ' + Number(amount).toLocaleString('id-ID');
  }

  /**
   * Hitung Skor Kelayakan berdasarkan BR-04 SRS
   * Total 100 poin: Pendapatan (max 40) + Tanggungan (max 25) + Kondisi Rumah (max 35)
   */
  static calculateEligibilityScore(pendapatan, tanggungan, kondisiRumah) {
    let scorePendapatan = 0;
    const p = Number(pendapatan) || 0;
    if (p <= 500000) scorePendapatan = 40;
    else if (p <= 1000000) scorePendapatan = 32;
    else if (p <= 2000000) scorePendapatan = 22;
    else if (p <= 3000000) scorePendapatan = 12;
    else scorePendapatan = 0;

    let scoreTanggungan = 0;
    const t = Number(tanggungan) || 0;
    if (t <= 1) scoreTanggungan = 5;
    else if (t === 2) scoreTanggungan = 10;
    else if (t === 3) scoreTanggungan = 15;
    else if (t === 4) scoreTanggungan = 20;
    else scoreTanggungan = 25;

    let scoreRumah = 0;
    const r = (kondisiRumah || '').toLowerCase();
    if (r === 'tidak_permanen') scoreRumah = 35;
    else if (r === 'semi_permanen') scoreRumah = 20;
    else scoreRumah = 0;

    const total = scorePendapatan + scoreTanggungan + scoreRumah;

    return {
      total,
      breakdown: {
        pendapatan: { score: scorePendapatan, max: 40, detail: `${this.formatRupiah(p)}/bulan` },
        tanggungan: { score: scoreTanggungan, max: 25, detail: `${t} Orang tanggungan` },
        rumah: { score: scoreRumah, max: 35, detail: this.formatKondisiRumah(r) }
      }
    };
  }

  static formatKondisiRumah(kondisi) {
    switch (kondisi) {
      case 'tidak_permanen': return 'Tidak Permanen (Kayu/Bambu, Lantai Tanah)';
      case 'semi_permanen': return 'Semi Permanen (Setengah Bata, Plester)';
      case 'permanen': return 'Permanen (Tembok Penuh, Keramik)';
      default: return kondisi || '-';
    }
  }

  /**
   * Kategori skor sesuai BR-04
   */
  static getScoreCategory(score) {
    if (score >= 70) {
      return {
        label: 'Sangat Layak',
        badgeClass: 'badge-success',
        color: 'emerald',
        description: 'Prioritas penerima bantuan sosial berdasarkan indikator ekonomi sangat mendesak.'
      };
    } else if (score >= 40) {
      return {
        label: 'Layak Dipertimbangkan',
        badgeClass: 'badge-primary',
        color: 'blue',
        description: 'Memenuhi sebagian kriteria dan dapat dipertimbangkan sesuai ketersediaan kuota.'
      };
    } else {
      return {
        label: 'Perlu Ditinjau',
        badgeClass: 'badge-warning',
        color: 'amber',
        description: 'Skor kelayakan rendah (< 40). Memerlukan peninjauan mendalam oleh petugas.'
      };
    }
  }

  /**
   * Metadata Status sesuai Tabel 3.2 SRS
   */
  static getStatusMeta(status) {
    switch (status) {
      case 'clean':
        return {
          code: 'clean',
          label: 'Tervalidasi',
          color: 'emerald',
          badgeClass: 'badge-success',
          icon: 'check-circle',
          description: 'Lolos analisis sistem tanpa ditemukan anomali atau data ganda.'
        };
      case 'flagged':
        return {
          code: 'flagged',
          label: 'Perlu Ditinjau',
          color: 'rose',
          badgeClass: 'badge-danger',
          icon: 'alert-triangle',
          description: 'Ditemukan indikasi data ganda, NIK bermasalah, atau skor rendah.'
        };
      case 'approved':
        return {
          code: 'approved',
          label: 'Disetujui',
          color: 'green',
          badgeClass: 'badge-approved',
          icon: 'shield-check',
          description: 'Telah diperiksa dan disetujui secara manual oleh operator desa.'
        };
      case 'merged':
        return {
          code: 'merged',
          label: 'Digabung',
          color: 'blue',
          badgeClass: 'badge-info',
          icon: 'git-merge',
          description: 'Data ganda telah digabung ke record primer yang valid.'
        };
      case 'deleted':
        return {
          code: 'deleted',
          label: 'Dihapus',
          color: 'gray',
          badgeClass: 'badge-deleted',
          icon: 'trash-2',
          description: 'Data telah dihapus dari daftar aktif calon penerima (soft-delete).'
        };
      case 'pending':
      default:
        return {
          code: 'pending',
          label: 'Belum Diverifikasi',
          color: 'slate',
          badgeClass: 'badge-pending',
          icon: 'clock',
          description: 'Data baru diunggah dan belum melalui proses verifikasi operator.'
        };
    }
  }

  /**
   * Metadata Flag Reasons sesuai 3.3 SRS
   */
  static getFlagReasonMeta(flagCode) {
    switch (flagCode) {
      case 'DUPLICATE_STRONG':
        return {
          code: 'DUPLICATE_STRONG',
          category: 'Duplikat',
          label: 'Duplikat Kuat',
          color: 'rose',
          description: 'Skor kemiripan data >= 85% dengan calon penerima lain.'
        };
      case 'DUPLICATE_POSSIBLE':
        return {
          code: 'DUPLICATE_POSSIBLE',
          category: 'Duplikat',
          label: 'Kemungkinan Duplikat',
          color: 'amber',
          description: 'Skor kemiripan data antara 70% hingga 84%.'
        };
      case 'NIK_DUPLICATE':
        return {
          code: 'NIK_DUPLICATE',
          category: 'Duplikat',
          label: 'NIK Identik',
          color: 'red',
          description: 'Ditemukan NIK persis sama pada lebih dari satu baris usulan.'
        };
      case 'LOW_SCORE':
        return {
          code: 'LOW_SCORE',
          category: 'Skor Perlu Ditinjau',
          label: 'Skor Rendah (< 40)',
          color: 'orange',
          description: 'Skor kelayakan di bawah ambang batas standar desa.'
        };
      case 'INCOMPLETE_DATA':
        return {
          code: 'INCOMPLETE_DATA',
          category: 'Data Tidak Lengkap',
          label: 'Data Tidak Lengkap',
          color: 'yellow',
          description: 'Terdapat atribut wajib seperti NIK/KK/Pendapatan yang belum lengkap.'
        };
      default:
        return {
          code: flagCode,
          category: 'Lainnya',
          label: flagCode,
          color: 'slate',
          description: 'Pemeriksaan berkas khusus.'
        };
    }
  }

  /**
   * Mengambil Detail Applicant berdasarkan ID
   */
  static getApplicantById(id) {
    const applicants = this.getAllApplicants();
    const applicant = applicants.find(a => a.id === id);
    if (!applicant) return null;

    // Cari pasangan duplikat jika ada
    let duplicatePair = null;
    let duplicateApplicant = null;

    if (applicant.duplicate_with_id) {
      duplicateApplicant = applicants.find(a => a.id === applicant.duplicate_with_id);
      const pairs = this.getAllDuplicatePairs();
      duplicatePair = pairs.find(p => 
        (p.applicant_a_id === applicant.id && p.applicant_b_id === applicant.duplicate_with_id) ||
        (p.applicant_b_id === applicant.id && p.applicant_a_id === applicant.duplicate_with_id)
      );
    }

    return {
      applicant,
      duplicateApplicant,
      duplicatePair
    };
  }

  /**
   * Query & filter applicants dengan paginasi dan sorting
   */
  static queryApplicants({
    search = '',
    batchId = 'all',
    status = 'all',
    rt = 'all',
    rw = 'all',
    scoreRange = 'all', // 'all', 'high' (70-100), 'mid' (40-69), 'low' (<40)
    sortBy = 'id',
    sortOrder = 'asc',
    page = 1,
    perPage = 10
  }) {
    let items = this.getAllApplicants();

    // 1. Search (Nama, NIK, No KK, Alamat)
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(a => 
        (a.nama && a.nama.toLowerCase().includes(q)) ||
        (a.nik && a.nik.includes(q)) ||
        (a.no_kk && a.no_kk.includes(q)) ||
        (a.alamat && a.alamat.toLowerCase().includes(q))
      );
    }

    // 2. Filter Batch
    if (batchId && batchId !== 'all') {
      items = items.filter(a => a.batch_id === batchId);
    }

    // 3. Filter Status
    if (status && status !== 'all') {
      items = items.filter(a => a.status === status);
    }

    // 4. Filter RT/RW
    if (rt && rt !== 'all') {
      items = items.filter(a => a.rt === rt || a.rt === rt.padStart(2, '0'));
    }
    if (rw && rw !== 'all') {
      items = items.filter(a => a.rw === rw || a.rw === rw.padStart(2, '0'));
    }

    // 5. Filter Rentang Skor
    if (scoreRange === 'high') {
      items = items.filter(a => a.eligibility_score >= 70);
    } else if (scoreRange === 'mid') {
      items = items.filter(a => a.eligibility_score >= 40 && a.eligibility_score < 70);
    } else if (scoreRange === 'low') {
      items = items.filter(a => a.eligibility_score < 40);
    }

    // 6. Sorting
    items.sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];

      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    // 7. Pagination
    const total = items.length;
    const totalPages = Math.ceil(total / perPage) || 1;
    const currentPage = Math.max(1, Math.min(page, totalPages));
    const startIndex = (currentPage - 1) * perPage;
    const paginatedItems = items.slice(startIndex, startIndex + perPage);

    return {
      data: paginatedItems,
      pagination: {
        total,
        page: currentPage,
        perPage,
        totalPages,
        from: total > 0 ? startIndex + 1 : 0,
        to: Math.min(startIndex + perPage, total)
      }
    };
  }

  /**
   * Hitung Statistik Dashboard
   */
  static getDashboardStats() {
    const applicants = this.getAllApplicants();
    const pairs = this.getAllDuplicatePairs();

    const total = applicants.length;
    const clean = applicants.filter(a => a.status === 'clean').length;
    const flagged = applicants.filter(a => a.status === 'flagged').length;
    const approved = applicants.filter(a => a.status === 'approved').length;
    const merged = applicants.filter(a => a.status === 'merged').length;
    const deleted = applicants.filter(a => a.status === 'deleted').length;
    const pending = applicants.filter(a => a.status === 'pending').length;

    // Pasangan duplikat yang berstatus open
    const openPairs = pairs.filter(p => p.status === 'open').length;

    // Data Tervalidasi = clean + approved + merged (record utama)
    const tervalidasi = clean + approved + merged;

    // Distribusi Skor Kelayakan
    const scoreBuckets = {
      sangatLayak: applicants.filter(a => a.eligibility_score >= 70).length,
      layakDipertimbangkan: applicants.filter(a => a.eligibility_score >= 40 && a.eligibility_score < 70).length,
      perluDitinjau: applicants.filter(a => a.eligibility_score < 40).length
    };

    // Flagged per RT/RW
    const flaggedByRtRw = {};
    applicants.filter(a => a.status === 'flagged').forEach(a => {
      const key = `RT ${a.rt} / RW ${a.rw}`;
      flaggedByRtRw[key] = (flaggedByRtRw[key] || 0) + 1;
    });

    return {
      total,
      clean,
      flagged,
      openPairs,
      tervalidasi,
      approved,
      merged,
      deleted,
      pending,
      scoreBuckets,
      flaggedByRtRw
    };
  }
}

