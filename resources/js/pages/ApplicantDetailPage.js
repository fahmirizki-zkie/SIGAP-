/**
 * ApplicantDetailPage Component
 * Route: /applicants/:id
 * Sesuai SRS 5.2 (SRS-FR-10, SRS-FR-11), 8.3
 */

import { MockApplicantService } from '../../../app/MockServices/MockApplicantService.js';
import { StatusBadge } from '../components/StatusBadge.js';
import { ScoreIndicator } from '../components/ScoreIndicator.js';
import { SideBySideDiff } from '../components/SideBySideDiff.js';
import { Modals } from '../components/Modals.js';

export class ApplicantDetailPage {
  static currentApplicantId = null;

  static render(applicantId) {
    this.currentApplicantId = applicantId;
    const detail = MockApplicantService.getApplicantById(applicantId);

    if (!detail || !detail.applicant) {
      return `
        <div style="padding: 40px; text-align: center;">
          <h3 style="font-size: 18px; color: #0f172a; margin-bottom: 8px;">Data Calon Penerima Tidak Ditemukan</h3>
          <p style="font-size: 13px; color: #64748b; margin-bottom: 16px;">Record data dengan ID "${applicantId}" mungkin telah dihapus atau tidak tersedia.</p>
          <a href="#/applicants" class="btn btn-primary btn-sm">&larr; Kembali ke Daftar Calon Penerima</a>
        </div>
      `;
    }

    const { applicant, duplicateApplicant, duplicatePair } = detail;
    const isFlagged = applicant.status === 'flagged';

    // Rincian flag reasons
    const flagExplanationHtml = applicant.flag_reasons.map(r => {
      const meta = MockApplicantService.getFlagReasonMeta(r);
      return `
        <div style="padding: 10px 14px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; margin-bottom: 8px; display: flex; align-items: flex-start; gap: 10px;">
          <div style="width: 24px; height: 24px; border-radius: 50%; background: #fef3c7; color: #b45309; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 12px; font-weight: bold;">!</div>
          <div>
            <div style="font-weight: 700; font-size: 13px; color: #92400e;">${meta.label} (${meta.category})</div>
            <div style="font-size: 12px; color: #78350f; margin-top: 2px;">${meta.description}</div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <!-- Top Action Bar -->
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 14px;">
        <div style="display: flex; align-items: center; gap: 14px;">
          <a href="#/applicants" class="btn btn-outline btn-sm" style="display: flex; align-items: center; gap: 6px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
            Kembali
          </a>
          <div>
            <div style="display: flex; align-items: center; gap: 10px;">
              <h2 style="font-size: 22px; font-weight: 800; color: #0f172a; line-height: 1.2;">${applicant.nama}</h2>
              ${StatusBadge.renderStatus(applicant.status)}
            </div>
            <div style="font-size: 12.5px; color: #64748b; font-family: monospace; margin-top: 2px;">
              ID: ${applicant.id} • NIK: ${MockApplicantService.maskNik(applicant.nik)} • Berkas: ${applicant.batch_id}
            </div>
          </div>
        </div>

        <!-- Verification Quick Action Buttons -->
        ${isFlagged ? `
          <div style="display: flex; align-items: center; gap: 10px;">
            <button id="btn-action-delete" class="btn btn-danger-outline btn-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              Hapus Data
            </button>
            ${duplicateApplicant ? `
              <button id="btn-action-merge" class="btn btn-blue btn-sm">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="18" r="3"></circle><circle cx="6" cy="6" r="3"></circle><path d="M6 21V9a9 9 0 0 0 9 9"></path></svg>
                Gabung Data Ganda
              </button>
            ` : ''}
            <button id="btn-action-approve" class="btn btn-success btn-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Setujui Data
            </button>
          </div>
        ` : `
          <div style="font-size: 12.5px; color: #166534; background: #f0fdf4; padding: 6px 14px; border-radius: 8px; border: 1px solid #bbf7d0; font-weight: 600;">
            Data telah berstatus ${MockApplicantService.getStatusMeta(applicant.status).label}
          </div>
        `}
      </div>

      <!-- Flag Reason Alert Banner if flagged -->
      ${isFlagged ? `
        <div class="card" style="margin-bottom: 24px; border-left: 4px solid #ef4444;">
          <div class="card-header" style="background: #fef2f2;">
            <div class="card-title" style="color: #991b1b; font-size: 14px;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path></svg>
              Perhatian: Calon Penerima Ini Memerlukan Pemeriksaan Manual Operator
            </div>
          </div>
          <div class="card-body">
            <p style="font-size: 13px; color: #475569; margin-bottom: 12px;">
              Sistem menemukan indikasi berikut yang memerlukan tinjauan berkas fisik atau pengecekan lapangan sebelum usulan dapat disahkan:
            </p>
            ${flagExplanationHtml}
          </div>
        </div>
      ` : ''}

      <!-- Grid: Identity (Section 1) & Socio-Economic (Section 2) -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px;">
        <!-- Section 1: Informasi Identitas -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
              Section 1 — Informasi Identitas Calon Penerima
            </div>
          </div>
          <div class="card-body" style="padding: 0;">
            <table class="custom-table">
              <tbody>
                <tr>
                  <td style="width: 180px; font-weight: 600; color: #64748b;">NIK (Ter-masking)</td>
                  <td style="font-family: monospace; font-size: 14px; font-weight: 700; color: #0f172a;">${MockApplicantService.maskNik(applicant.nik)}</td>
                </tr>
                <tr>
                  <td style="font-weight: 600; color: #64748b;">Nama Lengkap</td>
                  <td style="font-weight: 700; color: #0f172a;">${applicant.nama}</td>
                </tr>
                <tr>
                  <td style="font-weight: 600; color: #64748b;">Alamat Domisili</td>
                  <td>${applicant.alamat}</td>
                </tr>
                <tr>
                  <td style="font-weight: 600; color: #64748b;">Wilayah RT / RW</td>
                  <td>RT ${applicant.rt} / RW ${applicant.rw}</td>
                </tr>
                <tr>
                  <td style="font-weight: 600; color: #64748b;">Nomor KK</td>
                  <td style="font-family: monospace;">${MockApplicantService.maskNik(applicant.no_kk)}</td>
                </tr>
                <tr>
                  <td style="font-weight: 600; color: #64748b;">Sumber Usulan</td>
                  <td><span class="badge badge-info">${applicant.sumber_data}</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Section 2: Informasi Sosial Ekonomi -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
              Section 2 — Informasi Kondisi Sosial Ekonomi
            </div>
          </div>
          <div class="card-body" style="padding: 0;">
            <table class="custom-table">
              <tbody>
                <tr>
                  <td style="width: 180px; font-weight: 600; color: #64748b;">Pendapatan Bulanan</td>
                  <td style="font-size: 15px; font-weight: 700; color: #0f172a;">
                    ${MockApplicantService.formatRupiah(applicant.pendapatan_bulanan)}
                  </td>
                </tr>
                <tr>
                  <td style="font-weight: 600; color: #64748b;">Jumlah Tanggungan</td>
                  <td style="font-weight: 700; color: #0f172a;">
                    ${applicant.jumlah_tanggungan} Orang Jiwa
                  </td>
                </tr>
                <tr>
                  <td style="font-weight: 600; color: #64748b;">Kondisi Fisik Rumah</td>
                  <td>
                    <span class="badge ${applicant.kondisi_rumah === 'tidak_permanen' ? 'badge-accent' : 'badge-info'}">
                      ${MockApplicantService.formatKondisiRumah(applicant.kondisi_rumah)}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td style="font-weight: 600; color: #64748b;">Kategori Kelayakan</td>
                  <td>
                    <span class="badge ${MockApplicantService.getScoreCategory(applicant.eligibility_score).badgeClass}">
                      ${MockApplicantService.getScoreCategory(applicant.eligibility_score).label}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td style="font-weight: 600; color: #64748b;">Waktu Input Usulan</td>
                  <td style="font-size: 12px; color: #64748b;">${applicant.created_at}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Section 3: Eligibility Scoring Breakdown -->
      ${ScoreIndicator.renderDetailedBreakdown(applicant)}

      <!-- Section 4: Duplicate Comparison (jika ada pasangan duplikat) -->
      ${duplicateApplicant ? SideBySideDiff.render(applicant, duplicateApplicant, duplicatePair) : ''}
    `;
  }

  static attachEvents() {
    const detail = MockApplicantService.getApplicantById(this.currentApplicantId);
    if (!detail || !detail.applicant) return;

    const { applicant, duplicateApplicant } = detail;

    const btnDelete = document.getElementById('btn-action-delete');
    if (btnDelete) {
      btnDelete.addEventListener('click', () => {
        Modals.openDeleteModal(applicant, () => {
          window.location.reload();
        });
      });
    }

    const btnApprove = document.getElementById('btn-action-approve');
    if (btnApprove) {
      btnApprove.addEventListener('click', () => {
        Modals.openApproveModal(applicant, () => {
          window.location.reload();
        });
      });
    }

    const btnMerge = document.getElementById('btn-action-merge');
    if (btnMerge && duplicateApplicant) {
      btnMerge.addEventListener('click', () => {
        Modals.openMergeModal(applicant, duplicateApplicant, () => {
          window.location.reload();
        });
      });
    }
  }
}

