/**
 * VerificationPage Component
 * Route: /verification
 * Sesuai SRS 5.2 (SRS-FR-11, BR-05, BR-06, BR-07), 8.3
 */

import { MockVerificationService } from '../../../app/MockServices/MockVerificationService.js';
import { MockApplicantService } from '../../../app/MockServices/MockApplicantService.js';
import { FuzzyAnalysisEngine } from '../../../app/Services/FuzzyAnalysisEngine.js';
import { StatusBadge } from '../components/StatusBadge.js';
import { ScoreIndicator } from '../components/ScoreIndicator.js';
import { Modals } from '../components/Modals.js';
import { EmptyState } from '../components/EmptyState.js';
import { VerificationTour } from '../components/VerificationTour.js';

export class VerificationPage {
  static currentTab = 'all';
  static currentBatch = 'all';
  static userPickedBatch = false;

  static render() {
    const batches = MockApplicantService.getAllBatches();
    const allApplicantsRaw = MockApplicantService.getAllApplicants();
    const batchMap = new Map(batches.map(b => [b.id, b]));

    // Cari batch paling baru yang benar-benar memiliki item di antrean Verifikasi (flagged/pending)
    const activeQueueBatchIds = new Set(
      allApplicantsRaw
        .filter(a => a.status === 'flagged' || a.status === 'pending')
        .map(a => a.batch_id)
    );
    const latestBatchId =
      batches.find(b => activeQueueBatchIds.has(b.id))?.id || batches[0]?.id || null;

    // Reset filter batch jika batch terpilih sudah tidak ada atau kosong saat bukan pilihan manual dropdown
    if (this.currentBatch !== 'all' && !batchMap.has(this.currentBatch)) {
      this.currentBatch = 'all';
      this.userPickedBatch = false;
    } else if (
      this.currentBatch !== 'all' &&
      !this.userPickedBatch &&
      !activeQueueBatchIds.has(this.currentBatch) &&
      activeQueueBatchIds.size > 0
    ) {
      this.currentBatch = 'all';
    }

    const queue = MockVerificationService.getVerificationQueue(this.currentTab, this.currentBatch);
    const allApplicants = this.currentBatch === 'all'
      ? allApplicantsRaw
      : allApplicantsRaw.filter(a => a.batch_id === this.currentBatch);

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
          <td colspan="4" style="padding: 0;">
            ${EmptyState.render({
              title: 'Antrean Verifikasi Bersih!',
              message: 'Tidak ada data usulan calon penerima pada tab ini yang membutuhkan tindakan verifikasi operator saat ini.',
              actionBtn: `<a href="#/dashboard" class="ref-seg-btn is-primary ref-seg-sm">Kembali ke Dashboard</a>`
            })}
          </td>
        </tr>
      `;
    } else {
      rowsHtml = queue.map(item => {
        const duplicatePartner = item.duplicate_with_id
          ? MockApplicantService.getApplicantById(item.duplicate_with_id)?.applicant
          : null;
        const itemBatch = batchMap.get(item.batch_id);
        const isNewestBatch = latestBatchId && item.batch_id === latestBatchId;
        const esc = FuzzyAnalysisEngine.escapeHtml;
        const batchLabel = itemBatch?.file_name || item.batch_id || '';

        return `
          <tr>
            <td>
              <div class="dash-person-name" style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                <span>${esc(item.nama)}</span>
                ${isNewestBatch ? '<span class="vr-new-badge">Baru</span>' : ''}
              </div>
              <div class="dash-person-meta">
                <span class="dash-nik-mono">${MockApplicantService.maskNik(item.nik)}</span>
                <span class="dash-dot" aria-hidden="true"></span>
                <span>RT ${esc(item.rt)} / RW ${esc(item.rw)}</span>
              </div>
              <div class="vr-source">Sumber: ${esc(item.sumber_data || 'Usulan RT')}${batchLabel ? ` &middot; ${esc(batchLabel)}` : ''}</div>
            </td>
            <td>
              <div class="dash-flag-stack">
                ${StatusBadge.renderFlags(item.flag_reasons)}
                ${item.similarity_score ? StatusBadge.renderSimilarityBadge(item.similarity_score) : ''}
              </div>
            </td>
            <td>
              <div class="ap-score-status">
                ${ScoreIndicator.renderPill(item.eligibility_score)}
                ${StatusBadge.renderStatus(item.status)}
              </div>
            </td>
            <td style="text-align: right;">
              <div class="vr-actions">
                <button type="button" class="vr-btn vr-btn-neutral btn-row-detail" data-id="${item.id}" title="Periksa Detail Lengkap">
                  <iconify-icon icon="solar:eye-bold-duotone" width="14" height="14" aria-hidden="true"></iconify-icon>
                  <span>Detail</span>
                </button>
                <button type="button" class="vr-btn vr-btn-danger btn-row-delete" data-id="${item.id}" title="Hapus Data (Soft Delete)">
                  <iconify-icon icon="solar:trash-bin-trash-bold-duotone" width="14" height="14" aria-hidden="true"></iconify-icon>
                  <span>Hapus</span>
                </button>
                ${duplicatePartner ? `
                  <button type="button" class="vr-btn vr-btn-cobalt btn-row-merge" data-id="${item.id}" data-partner-id="${duplicatePartner.id}" title="Gabungkan Rekaman Ganda">
                    <iconify-icon icon="solar:git-merge-bold-duotone" width="14" height="14" aria-hidden="true"></iconify-icon>
                    <span>Gabung</span>
                  </button>
                ` : ''}
                <button type="button" class="vr-btn vr-btn-emerald btn-row-approve" data-id="${item.id}" title="Setujui Data">
                  <iconify-icon icon="solar:check-circle-bold-duotone" width="14" height="14" aria-hidden="true"></iconify-icon>
                  <span>Setujui</span>
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');
    }

    return `
      <!-- Compact BR-05 Priority Strip -->
      <section class="vr-notice" aria-label="Aturan Prioritas BR-05">
        <div class="vr-notice-icon" aria-hidden="true">
          <iconify-icon icon="solar:shield-warning-bold-duotone" width="20" height="20"></iconify-icon>
        </div>
        <div class="vr-notice-text">
          <strong>Urutan Prioritas BR-05:</strong>
          1. Duplikat Kuat &amp; NIK Identik &rarr; 2. Kemungkinan Duplikat &rarr; 3. Data Tidak Lengkap &rarr; 4. Skor &lt; 40.
          <strong>Verifikasi dilakukan individual</strong> (tanpa aksi massal) demi keadilan bantuan (SRS 5.2).
        </div>
      </section>

      <!-- Main Verification Queue Card -->
      <div class="card vr-card">
        <div class="vr-toolbar">
          <!-- Segmented Tabs -->
          <div class="vr-tabs" role="tablist" aria-label="Filter antrean verifikasi">
            <button type="button" class="vr-tab tab-btn ${this.currentTab === 'all' ? 'is-active' : ''}" data-tab="all" role="tab" aria-selected="${this.currentTab === 'all'}">
              <span>Semua Flagged</span>
              <span class="vr-tab-count">${countAll}</span>
            </button>
            <button type="button" class="vr-tab tab-btn ${this.currentTab === 'duplicate' ? 'is-active' : ''}" data-tab="duplicate" role="tab" aria-selected="${this.currentTab === 'duplicate'}">
              <iconify-icon icon="solar:copy-bold-duotone" width="15" height="15" aria-hidden="true"></iconify-icon>
              <span>Duplikat</span>
              <span class="vr-tab-count">${countDup}</span>
            </button>
            <button type="button" class="vr-tab tab-btn ${this.currentTab === 'low_score' ? 'is-active' : ''}" data-tab="low_score" role="tab" aria-selected="${this.currentTab === 'low_score'}">
              <iconify-icon icon="solar:chart-2-bold-duotone" width="15" height="15" aria-hidden="true"></iconify-icon>
              <span>Skor Rendah</span>
              <span class="vr-tab-count">${countLow}</span>
            </button>
            <button type="button" class="vr-tab tab-btn ${this.currentTab === 'pending' ? 'is-active' : ''}" data-tab="pending" role="tab" aria-selected="${this.currentTab === 'pending'}">
              <iconify-icon icon="solar:clock-circle-bold-duotone" width="15" height="15" aria-hidden="true"></iconify-icon>
              <span>Belum Diverifikasi</span>
              <span class="vr-tab-count">${countPending}</span>
            </button>
          </div>

          <div class="vr-toolbar-right">
            <select id="vr-batch-filter" class="vr-batch-select" aria-label="Filter berdasarkan batch unggahan">
              <option value="all" ${this.currentBatch === 'all' ? 'selected' : ''}>Semua Batch</option>
              ${batches.map((b, idx) => `
                <option value="${FuzzyAnalysisEngine.escapeHtml(b.id)}" ${this.currentBatch === b.id ? 'selected' : ''}>
                  ${FuzzyAnalysisEngine.escapeHtml(b.name)}${idx === 0 ? ' (Terbaru)' : ''}
                </option>
              `).join('')}
            </select>
            <div class="vr-queue-counter">
              Antrean aktif: <strong>${queue.length}</strong> kasus
            </div>
            <button type="button" id="btn-verification-guide" class="vr-guide-btn" title="Buka panduan verifikasi dan tur interaktif">
              <iconify-icon icon="solar:question-circle-bold-duotone" width="17" height="17" aria-hidden="true"></iconify-icon>
              <span>Panduan</span>
            </button>
          </div>
        </div>

        <!-- 4-Column Zero-Horizontal-Scroll Table -->
        <div class="card-body" style="padding: 0;">
          <table class="custom-table dash-queue-table vr-table">
            <thead>
              <tr>
                <th style="width: 26%;">Calon Penerima</th>
                <th style="width: 27%;">Anomali &amp; Kemiripan</th>
                <th style="width: 19%;">Skor &amp; Status</th>
                <th style="width: 28%; text-align: right;">Aksi Verifikasi Manual</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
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

    // Batch filter dropdown
    const batchSelect = document.getElementById('vr-batch-filter');
    if (batchSelect) {
      batchSelect.addEventListener('change', (e) => {
        this.currentBatch = e.target.value;
        this.userPickedBatch = this.currentBatch !== 'all';
        triggerUpdate();
      });
    }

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
    // Guide modal button & first-visit onboarding tour
    const btnGuide = document.getElementById('btn-verification-guide');
    if (btnGuide) {
      btnGuide.addEventListener('click', () => {
        VerificationTour.openHelpModal();
      });
    }

    VerificationTour.maybeAutoStart();
  }
}
