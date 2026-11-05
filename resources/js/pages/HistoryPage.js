/**
 * HistoryPage Component
 * Route: /history
 * Sesuai SRS 5.2 (SRS-FR-12, NFR-06), 8.3
 */

import { MockVerificationService } from '../../../app/MockServices/MockVerificationService.js';
import { MockApplicantService } from '../../../app/MockServices/MockApplicantService.js';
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

  static render() {
    const result = MockVerificationService.queryLogs(this.filterState);
    const { data, pagination } = result;

    let rowsHtml = '';
    if (data.length === 0) {
      rowsHtml = `
        <tr>
          <td colspan="7" style="padding: 0;">
            ${EmptyState.render({
              title: 'Riwayat Audit Kosong',
              message: 'Belum ada catatan aktivitas verifikasi yang cocok dengan filter yang dipilih.',
              actionBtn: ''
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
          <tr class="history-log-row" data-id="${log.id}" style="cursor: pointer;" title="Klik untuk melihat detail perbandingan sebelum/sesudah">
            <td style="font-size: 12px; color: #64748b; font-family: monospace; white-space: nowrap;">
              ${log.created_at}
            </td>
            <td>
              <div style="font-weight: 700; color: #0f172a;">${log.operator_name}</div>
              <div style="font-size: 11px; color: #64748b; font-family: monospace;">NIP: ${log.user_id}</div>
            </td>
            <td>
              <div style="font-weight: 700; color: #0f172a;">${log.applicant_name}</div>
              <div style="font-size: 11px; color: #64748b; font-family: monospace;">NIK: ${MockApplicantService.maskNik(log.applicant_nik)}</div>
            </td>
            <td>${actionBadge}</td>
            <td style="font-size: 12.5px; color: #334155; max-width: 280px;">
              ${log.reason}
            </td>
            <td style="font-size: 12px; color: #475569;">
              <span class="badge badge-pending">${log.after?.status || log.action}</span>
            </td>
            <td style="text-align: right;">
              <button class="btn btn-outline btn-sm btn-view-diff" data-id="${log.id}">
                Audit Diff
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </button>
            </td>
          </tr>
        `;
      }).join('');
    }

    return `
      <!-- Audit Integrity Banner -->
      <div class="hitl-banner" style="margin-bottom: 20px;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" style="flex-shrink:0;"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
        <div>
          <strong>Audit Trail & Akuntabilitas Publik (NFR-06):</strong> Seluruh tindakan manual (Hapus, Gabung, Setujui) yang dilakukan oleh operator tercatat secara permanen dan tidak dapat diubah (immutable). Klik salah satu baris untuk melihat snapshot perubahan data sebelum dan sesudah verifikasi.
        </div>
      </div>

      <!-- Filters Card -->
      <div class="card" style="margin-bottom: 24px;">
        <div style="padding: 16px 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff;">
          <div style="display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 12px; flex-wrap: wrap;">
            <!-- Search -->
            <div style="position: relative;">
              <span style="position: absolute; left: 12px; top: 11px; color: #94a3b8;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              </span>
              <input type="text" id="history-search" class="form-input" style="padding-left: 38px;" placeholder="Cari nama warga, NIK, atau catatan alasan verifikasi..." value="${this.filterState.search}">
            </div>

            <!-- Action Type -->
            <div>
              <select id="history-action-filter" class="form-select">
                <option value="all" ${this.filterState.action === 'all' ? 'selected' : ''}>Semua Jenis Tindakan</option>
                <option value="approve" ${this.filterState.action === 'approve' ? 'selected' : ''}>Persetujuan Data (Approve)</option>
                <option value="merge" ${this.filterState.action === 'merge' ? 'selected' : ''}>Penggabungan Data (Merge)</option>
                <option value="delete" ${this.filterState.action === 'delete' ? 'selected' : ''}>Penghapusan Data (Delete)</option>
              </select>
            </div>

            <!-- Date range start -->
            <div>
              <input type="date" id="history-start-date" class="form-input" value="${this.filterState.startDate}" title="Filter Tanggal">
            </div>
          </div>
        </div>

        <!-- History Table -->
        <div class="card-body" style="padding: 0;">
          <div class="table-responsive">
            <table class="custom-table">
              <thead>
                <tr>
                  <th style="width: 150px;">Waktu Verifikasi</th>
                  <th>Petugas Operator</th>
                  <th>Calon Penerima</th>
                  <th>Jenis Tindakan</th>
                  <th>Alasan & Catatan Pertimbangan</th>
                  <th>Status Akhir</th>
                  <th style="text-align: right;">Detail</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Pagination -->
        <div style="padding: 14px 24px; border-top: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between; font-size: 13px; color: #64748b; background: #fafbfc;">
          <div>
            Total <strong>${pagination.total}</strong> entri audit tercatat
          </div>
          <div style="display: flex; gap: 6px;">
            <button id="btn-hist-prev" class="btn btn-outline btn-sm" ${pagination.page <= 1 ? 'disabled' : ''}>&larr; Prev</button>
            <span style="padding: 4px 8px; font-weight: 600; color: #0f172a;">${pagination.page} / ${pagination.totalPages}</span>
            <button id="btn-hist-next" class="btn btn-outline btn-sm" ${pagination.page >= pagination.totalPages ? 'disabled' : ''}>Next &rarr;</button>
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

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.filterState.search = e.target.value;
        this.filterState.page = 1;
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

    // Row clicks & diff buttons
    document.querySelectorAll('.history-log-row').forEach(row => {
      row.addEventListener('click', (e) => {
        const id = row.getAttribute('data-id');
        const log = MockVerificationService.getLogs().find(l => l.id === id);
        if (log) {
          Modals.openHistoryDetailModal(log);
        }
      });
    });
  }
}

