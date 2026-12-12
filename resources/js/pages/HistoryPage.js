/**
 * HistoryPage Component
 * Route: /history
 * Sesuai SRS 5.2 (SRS-FR-12, NFR-06), 8.3
 */

import { MockVerificationService } from '../../../app/MockServices/MockVerificationService.js';
import { MockApplicantService } from '../../../app/MockServices/MockApplicantService.js';
import { FuzzyAnalysisEngine } from '../../../app/Services/FuzzyAnalysisEngine.js';
import { Modals } from '../components/Modals.js';
import { EmptyState } from '../components/EmptyState.js';

export class HistoryPage {
  static filterState = {
    search: '',
    action: 'all',
    operator: 'all',
    startDate: '',
    endDate: '',
    page: 1,
    perPage: 10
  };

  static restoreSearchFocus = false;

  static hasActiveFilters() {
    const f = this.filterState;
    return f.search.trim() !== '' || f.action !== 'all' || f.startDate !== '';
  }

  static render() {
    const result = MockVerificationService.queryLogs(this.filterState);
    const { data, pagination } = result;
    const isFiltered = this.hasActiveFilters();

    let rowsHtml = '';
    if (data.length === 0) {
      rowsHtml = `
        <tr>
          <td colspan="5" style="padding: 0;">
            ${EmptyState.render({
              title: 'Riwayat Audit Kosong',
              message: 'Belum ada catatan aktivitas verifikasi yang cocok dengan filter yang dipilih.',
              actionBtn: isFiltered
                ? `<button id="btn-hist-reset-empty" type="button" class="ref-seg-btn ref-seg-sm">Reset Filter</button>`
                : ''
            })}
          </td>
        </tr>
      `;
    } else {
      rowsHtml = data.map(log => {
        let actionBadge = '<span class="badge badge-success">Persetujuan</span>';
        if (log.action === 'delete') {
          actionBadge = '<span class="badge badge-danger">Penghapusan</span>';
        } else if (log.action === 'merge') {
          actionBadge = '<span class="badge badge-info">Penggabungan</span>';
        }

        return `
          <tr class="history-log-row hs-row" data-id="${log.id}" title="Klik untuk melihat detail perbandingan sebelum dan sesudah">
            <td>
              <div class="hs-time">${log.created_at}</div>
              <div class="hs-op-name">${log.operator_name}</div>
              <div class="hs-op-nip">NIP: ${log.user_id}</div>
            </td>
            <td>
              <div class="dash-person-name">${log.applicant_name}</div>
              <div class="dash-nik-mono">${MockApplicantService.maskNik(log.applicant_nik)}</div>
            </td>
            <td>
              <div class="ap-score-status">
                ${actionBadge}
                <span class="badge badge-pending">Status: ${log.after?.status || log.action}</span>
              </div>
            </td>
            <td>
              <div class="hs-reason">${FuzzyAnalysisEngine.escapeHtml(log.reason)}</div>
            </td>
            <td style="text-align: right; white-space: nowrap;">
              <button type="button" class="dash-row-action btn-view-diff" data-id="${log.id}">
                <span>Audit Diff</span>
                <iconify-icon icon="solar:arrow-right-linear" width="15" height="15" aria-hidden="true"></iconify-icon>
              </button>
            </td>
          </tr>
        `;
      }).join('');
    }

    return `
      <!-- Audit Integrity Strip (Read-Only NFR-06) -->
      <section class="hs-notice" aria-label="Informasi Audit Trail">
        <div class="hs-notice-icon" aria-hidden="true">
          <iconify-icon icon="solar:shield-check-bold-duotone" width="20" height="20"></iconify-icon>
        </div>
        <div class="hs-notice-text">
          <strong>Audit Trail Permanen (NFR-06 · Read-Only):</strong>
          Seluruh keputusan manual operator (Hapus, Gabung, Setujui) tercatat permanen dan tidak dapat diubah. Klik baris mana pun untuk membuka snapshot <em>before</em> &amp; <em>after</em>.
        </div>
      </section>

      <!-- Main History Card -->
      <div class="card hs-card">
        <div class="hs-toolbar">
          <div class="ap-search-wrap">
            <iconify-icon icon="solar:magnifer-linear" width="18" height="18" class="ap-search-icon" aria-hidden="true"></iconify-icon>
            <input
              type="text"
              id="history-search"
              class="ap-search-input"
              placeholder="Cari nama warga, NIK, atau catatan alasan verifikasi..."
              value="${this.filterState.search}"
              aria-label="Cari riwayat verifikasi"
            >
          </div>

          <div class="hs-filter-controls">
            <select id="history-action-filter" class="ap-select hs-select" aria-label="Filter jenis tindakan">
              <option value="all" ${this.filterState.action === 'all' ? 'selected' : ''}>Semua Jenis Tindakan</option>
              <option value="approve" ${this.filterState.action === 'approve' ? 'selected' : ''}>Persetujuan (Approve)</option>
              <option value="merge" ${this.filterState.action === 'merge' ? 'selected' : ''}>Penggabungan (Merge)</option>
              <option value="delete" ${this.filterState.action === 'delete' ? 'selected' : ''}>Penghapusan (Delete)</option>
            </select>

            <input
              type="date"
              id="history-start-date"
              class="ap-select hs-date"
              value="${this.filterState.startDate}"
              title="Filter Tanggal Mulai"
              aria-label="Filter tanggal mulai"
            >

            ${isFiltered ? `
              <button type="button" id="btn-hist-reset" class="ap-reset-chip hs-reset-btn">
                <iconify-icon icon="solar:restart-bold-duotone" width="15" height="15" aria-hidden="true"></iconify-icon>
                <span>Reset</span>
              </button>
            ` : ''}
          </div>
        </div>

        <!-- 5-Column Zero-Horizontal-Scroll Audit Table -->
        <div class="card-body" style="padding: 0;">
          <table class="custom-table dash-queue-table hs-table">
            <thead>
              <tr>
                <th style="width: 22%;">Waktu &amp; Operator</th>
                <th style="width: 21%;">Calon Penerima</th>
                <th style="width: 18%;">Tindakan &amp; Status</th>
                <th style="width: 26%;">Alasan &amp; Pertimbangan</th>
                <th style="width: 13%; text-align: right;">Snapshot</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>

        <!-- Pagination Bar -->
        <div class="ap-pagination">
          <div class="ap-page-info">
            Total <strong>${pagination.total}</strong> entri audit tercatat permanen
          </div>
          <div class="ap-page-controls">
            <button id="btn-hist-prev" type="button" class="ap-page-btn" ${pagination.page <= 1 ? 'disabled' : ''}>
              <iconify-icon icon="solar:arrow-left-linear" width="15" height="15" aria-hidden="true"></iconify-icon>
              <span>Sebelumnya</span>
            </button>
            <span class="ap-page-pill">${pagination.page} / ${pagination.totalPages}</span>
            <button id="btn-hist-next" type="button" class="ap-page-btn" ${pagination.page >= pagination.totalPages ? 'disabled' : ''}>
              <span>Berikutnya</span>
              <iconify-icon icon="solar:arrow-right-linear" width="15" height="15" aria-hidden="true"></iconify-icon>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  static attachEvents() {
    const triggerUpdate = () => {
      window.dispatchEvent(new CustomEvent('sigap-rerender'));
    };

    const searchInput = document.getElementById('history-search');
    const actionSelect = document.getElementById('history-action-filter');
    const dateInput = document.getElementById('history-start-date');
    const btnPrev = document.getElementById('btn-hist-prev');
    const btnNext = document.getElementById('btn-hist-next');
    const btnReset = document.getElementById('btn-hist-reset');
    const btnResetEmpty = document.getElementById('btn-hist-reset-empty');

    if (searchInput) {
      if (this.restoreSearchFocus) {
        this.restoreSearchFocus = false;
        searchInput.focus();
        const len = searchInput.value.length;
        searchInput.setSelectionRange(len, len);
      }

      searchInput.addEventListener('input', (e) => {
        this.filterState.search = e.target.value;
        this.filterState.page = 1;
        this.restoreSearchFocus = true;
        triggerUpdate();
      });
    }

    if (actionSelect) {
      actionSelect.addEventListener('change', (e) => {
        this.filterState.action = e.target.value;
        this.filterState.page = 1;
        triggerUpdate();
      });
    }

    if (dateInput) {
      dateInput.addEventListener('change', (e) => {
        this.filterState.startDate = e.target.value;
        this.filterState.page = 1;
        triggerUpdate();
      });
    }

    if (btnPrev) {
      btnPrev.addEventListener('click', () => {
        if (this.filterState.page > 1) {
          this.filterState.page--;
          triggerUpdate();
        }
      });
    }

    if (btnNext) {
      btnNext.addEventListener('click', () => {
        this.filterState.page++;
        triggerUpdate();
      });
    }

    const handleReset = () => {
      this.filterState = {
        search: '',
        action: 'all',
        operator: 'all',
        startDate: '',
        endDate: '',
        page: 1,
        perPage: 10
      };
      triggerUpdate();
    };

    if (btnReset) btnReset.addEventListener('click', handleReset);
    if (btnResetEmpty) btnResetEmpty.addEventListener('click', handleReset);

    // Row clicks & diff buttons
    document.querySelectorAll('.history-log-row').forEach(row => {
      row.addEventListener('click', () => {
        const id = row.getAttribute('data-id');
        const log = MockVerificationService.getLogs().find(l => l.id === id);
        if (log) {
          Modals.openHistoryDetailModal(log);
        }
      });
    });
  }
}
