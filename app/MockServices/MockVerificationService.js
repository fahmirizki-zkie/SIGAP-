/**
 * MockVerificationService
 * Service untuk menangani alur verifikasi manual (Hapus, Gabung, Setujui)
 * dan audit trail riwayat verifikasi sesuai SRS Revisi 1.1 (FR-11, FR-12, BR-05, BR-06, BR-07)
 */

import { MockApplicantService } from './MockApplicantService.js';
import { MockAuthService } from './MockAuthService.js';
import { INITIAL_VERIFICATION_LOGS } from '../Data/mockDataset.js';
import { SupabaseClient } from '../Services/SupabaseClient.js';

const STORAGE_KEY_LOGS = 'sigap_verification_logs';

export class MockVerificationService {
  static getLogs() {
    try {
      const data = localStorage.getItem(STORAGE_KEY_LOGS);
      if (!data) {
        localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(INITIAL_VERIFICATION_LOGS));
        return [...INITIAL_VERIFICATION_LOGS];
      }
      return JSON.parse(data);
    } catch (e) {
      return [...INITIAL_VERIFICATION_LOGS];
    }
  }

  static saveLogs(logs) {
    localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(logs));
  }

  static recordLog({ action, applicantId, applicantName, applicantNik, reason, before, after }) {
    const logs = this.getLogs();
    const currentUser = MockAuthService.getCurrentUser() || {
      nip: '1987654321000001',
      name: 'Ahmad Fauzi, S.Kom'
    };

    const newLog = {
      id: `LOG-${Date.now().toString().slice(-4)}`,
      user_id: currentUser.nip,
      operator_name: currentUser.name,
      applicant_id: applicantId,
      applicant_name: applicantName,
      applicant_nik: applicantNik,
      action, // 'approve' | 'merge' | 'delete'
      reason: reason || 'Verifikasi langsung oleh operator desa.',
      before,
      after,
      created_at: MockApplicantService.formatLocalTimestamp(new Date())
    };

    logs.unshift(newLog); // log terbaru paling atas
    this.saveLogs(logs);

    if (SupabaseClient.isEnabled()) {
      SupabaseClient.insert('verification_logs', [{
        id: newLog.id,
        user_id: newLog.user_id,
        operator_name: newLog.operator_name,
        applicant_id: newLog.applicant_id,
        applicant_name: newLog.applicant_name,
        applicant_nik: newLog.applicant_nik,
        action: newLog.action,
        reason: newLog.reason,
        before_data: newLog.before || {},
        after_data: newLog.after || {}
      }]).catch(err => console.warn('[SIGAP] Gagal simpan audit log:', err.message));
    }

    return newLog;
  }

  /**
   * Mengambil antrean verifikasi dengan urutan prioritas (SRS BR-05)
   * 1. DUPLICATE_STRONG / NIK_DUPLICATE
   * 2. DUPLICATE_POSSIBLE
   * 3. INCOMPLETE_DATA
   * 4. LOW_SCORE
   */
  static getVerificationQueue(tab = 'all', batchId = 'all') {
    let all = MockApplicantService.getAllApplicants();
    if (batchId && batchId !== 'all') {
      all = all.filter(a => a.batch_id === batchId);
    }
    let queue = [];

    if (tab === 'all') {
      queue = all.filter(a => a.status === 'flagged');
    } else if (tab === 'duplicate') {
      queue = all.filter(a => 
        a.status === 'flagged' && 
        a.flag_reasons.some(r => ['DUPLICATE_STRONG', 'DUPLICATE_POSSIBLE', 'NIK_DUPLICATE'].includes(r))
      );
    } else if (tab === 'low_score') {
      queue = all.filter(a => 
        a.status === 'flagged' && a.flag_reasons.includes('LOW_SCORE')
      );
    } else if (tab === 'pending') {
      queue = all.filter(a => a.status === 'pending');
    }

    // Urutkan prioritas (BR-05)
    const priorityWeight = (item) => {
      const reasons = item.flag_reasons || [];
      if (reasons.includes('DUPLICATE_STRONG') || reasons.includes('NIK_DUPLICATE')) return 1;
      if (reasons.includes('DUPLICATE_POSSIBLE')) return 2;
      if (reasons.includes('INCOMPLETE_DATA')) return 3;
      if (reasons.includes('LOW_SCORE')) return 4;
      return 5;
    };

    const batchOrder = new Map(
      MockApplicantService.getAllBatches().map((b, idx) => [b.id, idx])
    );

    queue.sort((a, b) => {
      const pA = priorityWeight(a);
      const pB = priorityWeight(b);
      if (pA !== pB) return pA - pB;
      // Jika prioritas sama, urutkan skor kemiripan tertinggi jika ada
      const simDiff = (b.similarity_score || 0) - (a.similarity_score || 0);
      if (simDiff !== 0) return simDiff;
      // Tie-breaker: batch paling baru tampil di paling atas
      const bA = batchOrder.has(a.batch_id) ? batchOrder.get(a.batch_id) : 9999;
      const bB = batchOrder.has(b.batch_id) ? batchOrder.get(b.batch_id) : 9999;
      if (bA !== bB) return bA - bB;
      return String(b.created_at || '').localeCompare(String(a.created_at || ''));
    });

    return queue;
  }

  /**
   * Tindakan 1: Hapus Data (Soft Delete) - SRS BR-07
   * Operator wajib mengisi alasan.
   */
  static deleteApplicant(applicantId, reason, notes = '') {
    if (!reason || !reason.trim()) {
      throw new Error('Alasan penghapusan data wajib diisi.');
    }

    const applicants = MockApplicantService.getAllApplicants();
    const index = applicants.findIndex(a => a.id === applicantId);
    if (index === -1) throw new Error('Data calon penerima tidak ditemukan.');

    const target = applicants[index];
    const beforeState = {
      status: target.status,
      flag_reasons: [...target.flag_reasons]
    };

    target.status = 'deleted';
    target.deleted_at = MockApplicantService.formatLocalTimestamp(new Date());

    applicants[index] = target;
    MockApplicantService.saveApplicants(applicants);
    MockApplicantService.syncApplicantsToSupabase([target]);

    // Update pair jika ada
    if (target.duplicate_with_id) {
      const pairs = MockApplicantService.getAllDuplicatePairs();
      const changed = [];
      pairs.forEach(p => {
        if (p.applicant_a_id === applicantId || p.applicant_b_id === applicantId) {
          p.status = 'resolved';
          changed.push(p);
        }
      });
      MockApplicantService.saveDuplicatePairs(pairs);
      MockApplicantService.syncPairsToSupabase(changed);
    }

    // Catat log
    const fullReason = notes.trim() ? `${reason} (Catatan: ${notes.trim()})` : reason;
    this.recordLog({
      action: 'delete',
      applicantId: target.id,
      applicantName: target.nama,
      applicantNik: target.nik,
      reason: fullReason,
      before: beforeState,
      after: { status: 'deleted', deleted_at: target.deleted_at }
    });

    return target;
  }

  /**
   * Tindakan 2: Setujui Data (Bypass / Kelulusan Manual) - SRS BR-07
   * Operator menyetujui data meskipun sistem memberi flag.
   */
  static approveApplicant(applicantId, notes = '') {
    const applicants = MockApplicantService.getAllApplicants();
    const index = applicants.findIndex(a => a.id === applicantId);
    if (index === -1) throw new Error('Data calon penerima tidak ditemukan.');

    const target = applicants[index];
    const beforeState = {
      status: target.status,
      flag_reasons: [...target.flag_reasons]
    };

    target.status = 'approved';
    target.approved_at = MockApplicantService.formatLocalTimestamp(new Date());

    applicants[index] = target;
    MockApplicantService.saveApplicants(applicants);
    MockApplicantService.syncApplicantsToSupabase([target]);

    // Update pair jika ada
    if (target.duplicate_with_id) {
      const pairs = MockApplicantService.getAllDuplicatePairs();
      const changed = [];
      pairs.forEach(p => {
        if (p.applicant_a_id === applicantId || p.applicant_b_id === applicantId) {
          p.status = 'resolved';
          changed.push(p);
        }
      });
      MockApplicantService.saveDuplicatePairs(pairs);
      MockApplicantService.syncPairsToSupabase(changed);
    }

    // Catat log
    const reasonText = notes.trim() 
      ? `Disetujui operator setelah verifikasi: ${notes.trim()}`
      : 'Disetujui operator setelah pengecekan kelayakan dokumen dan lapangan.';

    this.recordLog({
      action: 'approve',
      applicantId: target.id,
      applicantName: target.nama,
      applicantNik: target.nik,
      reason: reasonText,
      before: beforeState,
      after: { status: 'approved', approved_at: target.approved_at }
    });

    return target;
  }

  /**
   * Tindakan 3: Gabung Data (Merge Records) - SRS BR-06
   * Operator memilih record utama dan nilai tiap field bentrok.
   * Record kedua menjadi 'merged' dan skor kelayakan dihitung ulang.
   */
  static mergeApplicants({
    primaryId,
    duplicateId,
    resolvedFields, // { nama, nik, alamat, rt, rw, no_kk, pendapatan_bulanan, jumlah_tanggungan, kondisi_rumah }
    reason,
    notes = ''
  }) {
    if (!reason || !reason.trim()) {
      throw new Error('Alasan penggabungan data wajib diisi.');
    }

    const applicants = MockApplicantService.getAllApplicants();
    const primaryIndex = applicants.findIndex(a => a.id === primaryId);
    const duplicateIndex = applicants.findIndex(a => a.id === duplicateId);

    if (primaryIndex === -1 || duplicateIndex === -1) {
      throw new Error('Data calon penerima tidak lengkap untuk dilakukan penggabungan.');
    }

    const primaryRecord = applicants[primaryIndex];
    const duplicateRecord = applicants[duplicateIndex];

    const beforePrimary = {
      nama: primaryRecord.nama,
      nik: primaryRecord.nik,
      alamat: primaryRecord.alamat,
      status: primaryRecord.status,
      eligibility_score: primaryRecord.eligibility_score
    };

    const beforeDuplicate = {
      nama: duplicateRecord.nama,
      nik: duplicateRecord.nik,
      status: duplicateRecord.status
    };

    // Update field pada record utama
    Object.assign(primaryRecord, resolvedFields);

    // Hitung ulang skor kelayakan record utama (BR-06 poin 3)
    const scoreResult = MockApplicantService.calculateEligibilityScore(
      primaryRecord.pendapatan_bulanan,
      primaryRecord.jumlah_tanggungan,
      primaryRecord.kondisi_rumah
    );
    primaryRecord.eligibility_score = scoreResult.total;
    primaryRecord.score_breakdown = scoreResult.breakdown;
    primaryRecord.status = 'clean'; // Dianggap bersih setelah rekonsiliasi nilai
    primaryRecord.flag_reasons = primaryRecord.flag_reasons.filter(r => !['DUPLICATE_STRONG', 'DUPLICATE_POSSIBLE', 'NIK_DUPLICATE'].includes(r));

    // Tandai record duplikat sebagai 'merged'
    duplicateRecord.status = 'merged';
    duplicateRecord.merged_into_id = primaryId;
    duplicateRecord.merged_at = MockApplicantService.formatLocalTimestamp(new Date());

    applicants[primaryIndex] = primaryRecord;
    applicants[duplicateIndex] = duplicateRecord;
    MockApplicantService.saveApplicants(applicants);
    MockApplicantService.syncApplicantsToSupabase([primaryRecord, duplicateRecord]);

    // Resolusi pasangan di duplicate_pairs
    const pairs = MockApplicantService.getAllDuplicatePairs();
    const resolvedPairs = [];
    pairs.forEach(p => {
      if (
        (p.applicant_a_id === primaryId && p.applicant_b_id === duplicateId) ||
        (p.applicant_b_id === primaryId && p.applicant_a_id === duplicateId)
      ) {
        p.status = 'resolved';
        resolvedPairs.push(p);
      }
    });
    MockApplicantService.saveDuplicatePairs(pairs);
    MockApplicantService.syncPairsToSupabase(resolvedPairs);

    // Catat log untuk aksi merge
    const fullReason = notes.trim() 
      ? `${reason} (Catatan: ${notes.trim()})`
      : reason;

    this.recordLog({
      action: 'merge',
      applicantId: duplicateRecord.id,
      applicantName: `${duplicateRecord.nama} -> ${primaryRecord.nama}`,
      applicantNik: duplicateRecord.nik,
      reason: fullReason,
      before: {
        primary: beforePrimary,
        mergedRecord: beforeDuplicate
      },
      after: {
        primary_id: primaryRecord.id,
        new_score: primaryRecord.eligibility_score,
        merged_into: primaryRecord.id
      }
    });

    return {
      primaryRecord,
      duplicateRecord
    };
  }

  /**
   * Filter Riwayat Verifikasi
   */
  static queryLogs({
    search = '',
    action = 'all',
    operator = 'all',
    startDate = '',
    endDate = '',
    page = 1,
    perPage = 10
  }) {
    let logs = this.getLogs();

    // 1. Search
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      logs = logs.filter(l => 
        (l.applicant_name && l.applicant_name.toLowerCase().includes(q)) ||
        (l.applicant_nik && l.applicant_nik.includes(q)) ||
        (l.reason && l.reason.toLowerCase().includes(q))
      );
    }

    // 2. Action filter
    if (action && action !== 'all') {
      logs = logs.filter(l => l.action === action);
    }

    // 3. Operator filter
    if (operator && operator !== 'all') {
      logs = logs.filter(l => l.operator_name.toLowerCase().includes(operator.toLowerCase()));
    }

    // 4. Date range filter
    if (startDate) {
      logs = logs.filter(l => l.created_at.substring(0, 10) >= startDate);
    }
    if (endDate) {
      logs = logs.filter(l => l.created_at.substring(0, 10) <= endDate);
    }

    const total = logs.length;
    const totalPages = Math.ceil(total / perPage) || 1;
    const currentPage = Math.max(1, Math.min(page, totalPages));
    const startIndex = (currentPage - 1) * perPage;
    const paginated = logs.slice(startIndex, startIndex + perPage);

    return {
      data: paginated,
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
}

