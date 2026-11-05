/**
 * VerificationPage Component
 * Route: /verification
 * Sesuai SRS 5.2 (SRS-FR-11, BR-05, BR-06, BR-07), 8.3
 */

import { MockVerificationService } from '../../../app/MockServices/MockVerificationService.js';
import { MockApplicantService } from '../../../app/MockServices/MockApplicantService.js';
import { StatusBadge } from '../components/StatusBadge.js';
import { ScoreIndicator } from '../components/ScoreIndicator.js';
import { Modals } from '../components/Modals.js';
import { EmptyState } from '../components/EmptyState.js';

export class VerificationPage {
  static currentTab = 'all';

  static render() {
    const queue = MockVerificationService.getVerificationQueue(this.currentTab);
    const allApplicants = MockApplicantService.getAllApplicants();

    const countAll = allApplicants.filter(a => a.status === 'flagged').length;
    const countDup = allApplicants.filter(a => 
      a.status === 'flagged' && 
      a.flag_reasons.some(r => ['DUPLICATE_STRONG', 'DUPLICATE_POSSIBLE', 'NIK_DUPLICATE'].includes(r))
    ).length;
    const countLow = allApplicants.filter(a => a.status === 'flagged' && a.flag_reasons.includes('LOW_SCORE')).length;
    const countPending = allApplicants.filter(a => a.status === 'pending').length;

    let rowsHtml = '';
    if (queue.length === 0) {
      rowsHtml = `
        <tr>
          <td colspan="8" style="padding: 0;">
            ${EmptyState.render({
              title: 'Antrean Verifikasi Bersih!',
              message: 'Tidak ada data usulan calon penerima pada tab ini yang membutuhkan tindakan verifikasi operator saat ini.',
              actionBtn: `<a href="#/dashboard" class="btn btn-primary btn-sm">Kembali ke Dashboard</a>`
            })}
          </td>
        </tr>
      `;
    } else {
      rowsHtml = queue.map(item => {
        const duplicatePartner = item.duplicate_with_id ? MockApplicantService.getApplicantById(item.duplicate_with_id)?.applicant : null;

        return `
          <tr>
            <td>
              <div style="font-weight: 700; color: #0f172a;">${item.nama}</div>
              <div style="font-size: 11px; color: #64748b;">Sumber: ${item.sumber_data || 'Usulan RT'}</div>
            </td>
            <td style="font-family: monospace; font-size: 13px; font-weight: 600;">
              ${MockApplicantService.maskNik(item.nik)}
            </td>
            <td style="font-size: 12.5px; font-weight: 600; color: #475569;">
              RT ${item.rt} / RW ${item.rw}
            </td>
            <td>
              ${StatusBadge.renderFlags(item.flag_reasons)}
            </td>
            <td style="text-align: center;">
              ${ScoreIndicator.renderPill(item.eligibility_score)}
            </td>
            <td style="text-align: center;">
              ${item.similarity_score ? StatusBadge.renderSimilarityBadge(item.similarity_score) : '<span style="color:#94a3b8;">-</span>'}
            </td>
            <td>
              ${StatusBadge.renderStatus(item.status)}
            </td>
            <td style="text-align: right; white-space: nowrap;">
              <div style="display: flex; gap: 6px; justify-content: flex-end;">
                <button class="btn btn-outline btn-sm btn-row-detail" data-id="${item.id}" title="Periksa Detail Lengkap">
                  Detail
                </button>
                <button class="btn btn-danger-outline btn-sm btn-row-delete" data-id="${item.id}" title="Hapus Data (Soft Delete)">
                  Hapus
                </button>
                ${duplicatePartner ? `
                  <button class="btn btn-blue btn-sm btn-row-merge" data-id="${item.id}" data-partner-id="${duplicatePartner.id}" title="Gabungkan Rekaman Ganda">
                    Gabung
                  </button>
                ` : ''}
                <button class="btn btn-success btn-sm btn-row-approve" data-id="${item.id}" title="Setujui Data">
                  Setujui
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');
    }

    return `
      <!-- Priority Notice Banner -->
      <div class="hitl-banner hitl-banner-warning" style="margin-bottom: 20px;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2" style="flex-shrink:0;"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
        <div>
          <strong>Urutan Prioritas Pemeriksaan (SRS BR-05):</strong> Daftar antrean diurutkan otomatis berdasarkan tingkat risiko tertinggi: 
          <em>1. Duplikat Kuat & NIK Identik &rarr; 2. Kemungkinan Duplikat &rarr; 3. Data Tidak Lengkap &rarr; 4. Skor Rendah (&lt; 40)</em>.
          Sesuai SRS 5.2, <strong>tidak diperkenankan verifikasi massal</strong>; setiap warga diverifikasi individual demi keadilan bantuan.
        </div>
      </div>

      <!-- Tab Navigation Card -->
      <div class="card">
        <div style="padding: 16px 24px; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px; background: #ffffff;">
          <!-- Tabs -->
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <button class="btn ${this.currentTab === 'all' ? 'btn-primary' : 'btn-outline'} btn-sm tab-btn" data-tab="all">
              Semua Flagged (${countAll})
            </button>
            <button class="btn ${this.currentTab === 'duplicate' ? 'btn-primary' : 'btn-outline'} btn-sm tab-btn" data-tab="duplicate">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
              Duplikat / Ganda (${countDup})
            </button>
            <button class="btn ${this.currentTab === 'low_score' ? 'btn-primary' : 'btn-outline'} btn-sm tab-btn" data-tab="low_score">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="20" x2="12" y2="10"></line><line x1="18" y1="20" x2="18" y2="4"></line><line x1="6" y1="20" x2="6" y2="16"></line></svg>
              Skor Perlu Ditinjau (${countLow})
            </button>
            <button class="btn ${this.currentTab === 'pending' ? 'btn-primary' : 'btn-outline'} btn-sm tab-btn" data-tab="pending">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              Belum Diverifikasi (${countPending})
            </button>
          </div>

          <div style="font-size: 12.5px; color: #64748b;">
            Antrean aktif: <strong>${queue.length}</strong> kasus
          </div>
        </div>

        <!-- Verification Table -->
        <div class="card-body" style="padding: 0;">
          <div class="table-responsive">
            <table class="custom-table">
              <thead>
                <tr>
                  <th>Nama Calon Penerima</th>
                  <th>NIK (Masked)</th>
                  <th>RT / RW</th>
                  <th>Alasan Anomali (Flag)</th>
                  <th style="text-align: center;">Skor Kelayakan</th>
                  <th style="text-align: center;">Kemiripan</th>
                  <th>Status</th>
                  <th style="text-align: right; width: 260px;">Aksi Verifikasi Manual</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  static attachEvents() {
    const triggerUpdate = () => {
      window.dispatchEvent(new CustomEvent('sigap-rerender'));
    };

    // Tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.currentTab = e.currentTarget.getAttribute('data-tab');
        triggerUpdate();
      });
    });

    // Detail button
    document.querySelectorAll('.btn-row-detail').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        window.location.hash = `#/applicants/${id}`;
      });
    });

    // Delete button
    document.querySelectorAll('.btn-row-delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const applicant = MockApplicantService.getAllApplicants().find(a => a.id === id);
        if (applicant) {
          Modals.openDeleteModal(applicant, triggerUpdate);
        }
      });
    });

    // Approve button
    document.querySelectorAll('.btn-row-approve').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const applicant = MockApplicantService.getAllApplicants().find(a => a.id === id);
        if (applicant) {
          Modals.openApproveModal(applicant, triggerUpdate);
        }
      });
    });

    // Merge button
    document.querySelectorAll('.btn-row-merge').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const partnerId = e.currentTarget.getAttribute('data-partner-id');
        const all = MockApplicantService.getAllApplicants();
        const appA = all.find(a => a.id === id);
        const appB = all.find(a => a.id === partnerId);
        if (appA && appB) {
          Modals.openMergeModal(appA, appB, triggerUpdate);
        }
      });
    });
  }
}

