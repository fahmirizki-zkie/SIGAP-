/**
 * ApplicantsPage Component
 * Route: /applicants
 * Sesuai SRS 5.2 (SRS-FR-04), 8.3
 */

import { MockApplicantService } from '../../../app/MockServices/MockApplicantService.js';
import { StatusBadge } from '../components/StatusBadge.js';
import { ScoreIndicator } from '../components/ScoreIndicator.js';
import { EmptyState } from '../components/EmptyState.js';

export class ApplicantsPage {
  static filterState = {
    search: '',
    batchId: 'all',
    status: 'all',
    rt: 'all',
    rw: 'all',
    scoreRange: 'all',
    sortBy: 'row_number',
    sortOrder: 'asc',
    page: 1,
    perPage: 10
  };

  static restoreSearchFocus = false;

  static hasActiveFilters() {
    const f = this.filterState;
    return (
      f.search.trim() !== '' ||
      f.batchId !== 'all' ||
      f.status !== 'all' ||
      f.scoreRange !== 'all' ||
      f.sortBy !== 'row_number'
    );
  }

  static resetAllFilters() {
    this.filterState = {
      search: '',
      batchId: 'all',
      status: 'all',
      rt: 'all',
      rw: 'all',
      scoreRange: 'all',
      sortBy: 'row_number',
      sortOrder: 'asc',
      page: 1,
      perPage: 10
    };
  }

  static render() {
    const stats = MockApplicantService.getDashboardStats();
    const batches = MockApplicantService.getAllBatches();
    const queryResult = MockApplicantService.queryApplicants(this.filterState);
    const { data, pagination } = queryResult;
    const isFiltered = this.hasActiveFilters();

    const batchOptions = batches.map(b => `
      <option value="${b.id}" ${this.filterState.batchId === b.id ? 'selected' : ''}>${b.name}</option>
    `).join('');

    let tableRows = '';
    if (data.length === 0) {
      tableRows = `
        <tr>
          <td colspan="6" style="padding: 0;">
            ${EmptyState.render({
              title: 'Tidak Ada Data Ditemukan',
              message: 'Tidak ada data calon penerima yang cocok dengan kata kunci atau kombinasi filter saat ini.',
              actionBtn: `<button id="btn-reset-filters" type="button" class="ref-seg-btn ref-seg-sm">Reset Seluruh Filter</button>`
            })}
          </td>
        </tr>
      `;
    } else {
      tableRows = data.map((item, idx) => {
        const no = pagination.from + idx;
        const kondisiLabel =
          item.kondisi_rumah === 'tidak_permanen'
            ? 'Tidak Permanen'
            : item.kondisi_rumah === 'semi_permanen'
              ? 'Semi Permanen'
              : 'Permanen';

        return `
          <tr>
            <td class="ap-col-no">${no}</td>
            <td>
              <div class="dash-person-name">${item.nama}</div>
              <div class="ap-nik-row">
                <span class="dash-nik-mono">${MockApplicantService.maskNik(item.nik)}</span>
              </div>
              ${item.flag_reasons.length > 0 ? `<div class="ap-flag-wrap">${StatusBadge.renderFlags(item.flag_reasons)}</div>` : ''}
            </td>
            <td>
              <div class="ap-address">${item.alamat}</div>
              <span class="ap-rtrw-chip">RT ${item.rt} / RW ${item.rw}</span>
            </td>
            <td>
              <div class="ap-income">${MockApplicantService.formatRupiah(item.pendapatan_bulanan)}</div>
              <div class="ap-econ-meta">
                <span>${item.jumlah_tanggungan} Jiwa</span>
                <span class="dash-dot" aria-hidden="true"></span>
                <span>${kondisiLabel}</span>
              </div>
            </td>
            <td>
              <div class="ap-score-status">
                ${ScoreIndicator.renderPill(item.eligibility_score)}
                ${StatusBadge.renderStatus(item.status)}
              </div>
            </td>
            <td style="text-align: right; white-space: nowrap;">
              <a href="#/applicants/${item.id}" class="dash-row-action" title="Lihat detail dan verifikasi">
                Detail
                <iconify-icon icon="solar:arrow-right-linear" width="15" height="15" aria-hidden="true"></iconify-icon>
              </a>
            </td>
          </tr>
        `;
      }).join('');
    }

    return `
      <!-- 4 Mini Bento Metric Cards -->
      <section class="ap-metrics-grid" aria-label="Ringkasan Data Calon Penerima">
        <div class="card ap-metric-card">
          <div class="ap-metric-circle" style="background: #1554c0; color: #ffffff;">
            <iconify-icon icon="solar:users-group-two-rounded-bold-duotone" width="20" height="20" aria-hidden="true"></iconify-icon>
          </div>
          <div>
            <div class="ap-metric-val">${stats.total}</div>
            <div class="ap-metric-label">Total Calon Penerima</div>
          </div>
        </div>

        <div class="card ap-metric-card">
          <div class="ap-metric-circle" style="background: #10b981; color: #ffffff;">
            <iconify-icon icon="solar:verified-check-bold-duotone" width="20" height="20" aria-hidden="true"></iconify-icon>
          </div>
          <div>
            <div class="ap-metric-val" style="color: #047857;">${stats.tervalidasi}</div>
            <div class="ap-metric-label">Data Tervalidasi</div>
          </div>
        </div>

        <div class="card ap-metric-card">
          <div class="ap-metric-circle" style="background: #ef4444; color: #ffffff;">
            <iconify-icon icon="solar:danger-triangle-bold-duotone" width="20" height="20" aria-hidden="true"></iconify-icon>
          </div>
          <div>
            <div class="ap-metric-val" style="color: #dc2626;">${stats.flagged}</div>
            <div class="ap-metric-label">Perlu Ditinjau (Flagged)</div>
          </div>
        </div>

        <div class="card ap-metric-card">
          <div class="ap-metric-circle" style="background: #4f46e5; color: #ffffff;">
            <iconify-icon icon="solar:shield-check-bold-duotone" width="20" height="20" aria-hidden="true"></iconify-icon>
          </div>
          <div>
            <div class="ap-metric-val" style="color: #4338ca;">${stats.approved}</div>
            <div class="ap-metric-label">Sudah Disetujui</div>
          </div>
        </div>
      </section>

      <!-- Main Table Card with Search & Multi-Filter -->
      <div class="card ap-table-card">
        <div class="ap-toolbar">
          <!-- Top Row: Search + Quick Actions -->
          <div class="ap-toolbar-top">
            <div class="ap-search-wrap">
              <iconify-icon icon="solar:magnifer-linear" width="18" height="18" class="ap-search-icon" aria-hidden="true"></iconify-icon>
              <input
                type="text"
                id="filter-search"
                class="ap-search-input"
                placeholder="Cari nama, NIK (16 digit), No. KK, atau alamat..."
                value="${this.filterState.search}"
                aria-label="Cari calon penerima bantuan sosial"
              >
            </div>

            <div class="ap-toolbar-actions">
              ${isFiltered ? `
                <button id="btn-toolbar-reset-filters" type="button" class="ap-reset-chip">
                  <iconify-icon icon="solar:restart-bold-duotone" width="16" height="16" aria-hidden="true"></iconify-icon>
                  <span>Reset Filter</span>
                </button>
              ` : ''}
              <a href="#/upload" class="ref-seg-btn is-primary">
                <iconify-icon icon="solar:cloud-upload-bold-duotone" width="17" height="17" aria-hidden="true"></iconify-icon>
                <span>Unggah Tambahan</span>
              </a>
            </div>
          </div>

          <!-- Bottom Row: 4 Clean Filter Dropdowns -->
          <div class="ap-filters-grid">
            <div class="ap-filter-field">
              <label for="filter-batch">Berkas / Batch</label>
              <select id="filter-batch" class="ap-select">
                <option value="all">Semua Batch Usulan</option>
                ${batchOptions}
              </select>
            </div>

            <div class="ap-filter-field">
              <label for="filter-status">Status Data</label>
              <select id="filter-status" class="ap-select">
                <option value="all" ${this.filterState.status === 'all' ? 'selected' : ''}>Semua Status</option>
                <option value="clean" ${this.filterState.status === 'clean' ? 'selected' : ''}>Tervalidasi (Clean)</option>
                <option value="flagged" ${this.filterState.status === 'flagged' ? 'selected' : ''}>Perlu Ditinjau (Flagged)</option>
                <option value="approved" ${this.filterState.status === 'approved' ? 'selected' : ''}>Disetujui (Approved)</option>
                <option value="merged" ${this.filterState.status === 'merged' ? 'selected' : ''}>Digabung (Merged)</option>
                <option value="deleted" ${this.filterState.status === 'deleted' ? 'selected' : ''}>Dihapus (Deleted)</option>
                <option value="pending" ${this.filterState.status === 'pending' ? 'selected' : ''}>Belum Diverifikasi</option>
              </select>
            </div>

            <div class="ap-filter-field">
              <label for="filter-score">Rentang Skor Kelayakan</label>
              <select id="filter-score" class="ap-select">
                <option value="all" ${this.filterState.scoreRange === 'all' ? 'selected' : ''}>Semua Rentang Skor</option>
                <option value="high" ${this.filterState.scoreRange === 'high' ? 'selected' : ''}>Sangat Layak (70 - 100)</option>
                <option value="mid" ${this.filterState.scoreRange === 'mid' ? 'selected' : ''}>Layak Dipertimbangkan (40 - 69)</option>
                <option value="low" ${this.filterState.scoreRange === 'low' ? 'selected' : ''}>Perlu Ditinjau (&lt; 40)</option>
              </select>
            </div>

            <div class="ap-filter-field">
              <label for="filter-sort">Urutkan Berdasarkan</label>
              <select id="filter-sort" class="ap-select">
                <option value="row_number" ${this.filterState.sortBy === 'row_number' ? 'selected' : ''}>Urutan Asli Berkas</option>
                <option value="eligibility_score" ${this.filterState.sortBy === 'eligibility_score' ? 'selected' : ''}>Skor Kelayakan</option>
                <option value="nama" ${this.filterState.sortBy === 'nama' ? 'selected' : ''}>Nama Lengkap (A-Z)</option>
                <option value="pendapatan_bulanan" ${this.filterState.sortBy === 'pendapatan_bulanan' ? 'selected' : ''}>Pendapatan</option>
              </select>
            </div>
          </div>
        </div>

        <!-- 6-Column Clean Table -->
        <div class="card-body" style="padding: 0;">
          <div class="table-responsive">
            <table class="custom-table dash-queue-table ap-table">
              <thead>
                <tr>
                  <th style="width: 52px; text-align: center;">No</th>
                  <th>Calon Penerima</th>
                  <th>Alamat &amp; Wilayah</th>
                  <th>Sosial Ekonomi</th>
                  <th>Skor &amp; Status</th>
                  <th style="text-align: right;">Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${tableRows}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Modern Pagination Bar -->
        <div class="ap-pagination">
          <div class="ap-page-info">
            Menampilkan <strong>${pagination.from}</strong> - <strong>${pagination.to}</strong> dari <strong>${pagination.total}</strong> calon penerima
          </div>

          <div class="ap-page-controls">
            <button id="btn-page-prev" type="button" class="ap-page-btn" ${pagination.page <= 1 ? 'disabled' : ''}>
              <iconify-icon icon="solar:arrow-left-linear" width="15" height="15" aria-hidden="true"></iconify-icon>
              <span>Sebelumnya</span>
            </button>
            <span class="ap-page-pill">
              ${pagination.page} / ${pagination.totalPages}
            </span>
            <button id="btn-page-next" type="button" class="ap-page-btn" ${pagination.page >= pagination.totalPages ? 'disabled' : ''}>
              <span>Berikutnya</span>
              <iconify-icon icon="solar:arrow-right-linear" width="15" height="15" aria-hidden="true"></iconify-icon>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  static attachEvents() {
    const searchInput = document.getElementById('filter-search');
    const batchSelect = document.getElementById('filter-batch');
    const statusSelect = document.getElementById('filter-status');
    const scoreSelect = document.getElementById('filter-score');
    const sortSelect = document.getElementById('filter-sort');
    const btnPrev = document.getElementById('btn-page-prev');
    const btnNext = document.getElementById('btn-page-next');
    const btnReset = document.getElementById('btn-reset-filters');
    const btnToolbarReset = document.getElementById('btn-toolbar-reset-filters');

    const triggerUpdate = () => {
      window.dispatchEvent(new CustomEvent('sigap-rerender'));
    };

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

    if (batchSelect) {
      batchSelect.addEventListener('change', (e) => {
        this.filterState.batchId = e.target.value;
        this.filterState.page = 1;
        triggerUpdate();
      });
    }

    if (statusSelect) {
      statusSelect.addEventListener('change', (e) => {
        this.filterState.status = e.target.value;
        this.filterState.page = 1;
        triggerUpdate();
      });
    }

    if (scoreSelect) {
      scoreSelect.addEventListener('change', (e) => {
        this.filterState.scoreRange = e.target.value;
        this.filterState.page = 1;
        triggerUpdate();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        this.filterState.sortBy = e.target.value;
        if (e.target.value === 'eligibility_score') this.filterState.sortOrder = 'desc';
        else this.filterState.sortOrder = 'asc';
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
      this.resetAllFilters();
      triggerUpdate();
    };

    if (btnReset) btnReset.addEventListener('click', handleReset);
    if (btnToolbarReset) btnToolbarReset.addEventListener('click', handleReset);
  }
}
