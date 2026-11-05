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

  static render() {
    const stats = MockApplicantService.getDashboardStats();
    const batches = MockApplicantService.getAllBatches();
    const queryResult = MockApplicantService.queryApplicants(this.filterState);
    const { data, pagination } = queryResult;

    const batchOptions = batches.map(b => `
      <option value="${b.id}" ${this.filterState.batchId === b.id ? 'selected' : ''}>${b.name}</option>
    `).join('');

    let tableRows = '';
    if (data.length === 0) {
      tableRows = `
        <tr>
          <td colspan="11" style="padding: 0;">
            ${EmptyState.render({
              title: 'Tidak Ada Data Ditemukan',
              message: 'Tidak ada data calon penerima yang cocok dengan kata kunci atau kombinasi filter saat ini.',
              actionBtn: `<button id="btn-reset-filters" class="btn btn-outline btn-sm">Reset Seluruh Filter</button>`
            })}
          </td>
        </tr>
      `;
    } else {
      tableRows = data.map((item, idx) => {
        const no = pagination.from + idx;
        return `
          <tr>
            <td style="text-align: center; color: #64748b; font-size: 12px;">${no}</td>
            <td style="font-family: monospace; font-size: 13px; font-weight: 600; color: #0f172a;">
              ${MockApplicantService.maskNik(item.nik)}
            </td>
            <td>
              <div style="font-weight: 700; color: #0f172a;">${item.nama}</div>
              ${item.flag_reasons.length > 0 ? StatusBadge.renderFlags(item.flag_reasons) : ''}
            </td>
            <td style="font-size: 13px; color: #334155; max-width: 200px;">
              ${item.alamat}
            </td>
            <td style="font-size: 12.5px; font-weight: 600; color: #475569;">
              RT ${item.rt} / RW ${item.rw}
            </td>
            <td style="text-align: right; font-size: 13px; font-weight: 600; color: #0f172a;">
              ${MockApplicantService.formatRupiah(item.pendapatan_bulanan)}
            </td>
            <td style="text-align: center; font-size: 13px; color: #334155;">
              ${item.jumlah_tanggungan} Jiwa
            </td>
            <td style="font-size: 12px; color: #475569;">
              ${item.kondisi_rumah === 'tidak_permanen' ? 'Tidak Permanen' : (item.kondisi_rumah === 'semi_permanen' ? 'Semi Permanen' : 'Permanen')}
            </td>
            <td style="text-align: center;">
              ${ScoreIndicator.renderPill(item.eligibility_score)}
            </td>
            <td>
              ${StatusBadge.renderStatus(item.status)}
            </td>
            <td style="text-align: right; white-space: nowrap;">
              <a href="#/applicants/${item.id}" class="btn btn-outline btn-sm" title="Lihat detail & verifikasi">
                Detail
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </a>
            </td>
          </tr>
        `;
      }).join('');
    }

    return `
      <!-- Summary Metric Strip -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-bottom: 20px;">
        <div class="card" style="padding: 14px 18px; display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div style="font-size: 11px; color: #64748b; font-weight: 600; text-transform: uppercase;">Total Calon Penerima</div>
            <div style="font-size: 24px; font-weight: 800; color: #0f172a; margin-top: 2px;">${stats.total}</div>
          </div>
          <div style="width: 36px; height: 36px; border-radius: 8px; background: #eff6ff; color: #2563eb; display: flex; align-items: center; justify-content: center;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>
          </div>
        </div>

        <div class="card" style="padding: 14px 18px; display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div style="font-size: 11px; color: #64748b; font-weight: 600; text-transform: uppercase;">Data Tervalidasi</div>
            <div style="font-size: 24px; font-weight: 800; color: #166534; margin-top: 2px;">${stats.tervalidasi}</div>
          </div>
          <div style="width: 36px; height: 36px; border-radius: 8px; background: #f0fdf4; color: #166534; display: flex; align-items: center; justify-content: center;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          </div>
        </div>

        <div class="card" style="padding: 14px 18px; display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div style="font-size: 11px; color: #64748b; font-weight: 600; text-transform: uppercase;">Perlu Ditinjau (Flagged)</div>
            <div style="font-size: 24px; font-weight: 800; color: #dc2626; margin-top: 2px;">${stats.flagged}</div>
          </div>
          <div style="width: 36px; height: 36px; border-radius: 8px; background: #fef2f2; color: #dc2626; display: flex; align-items: center; justify-content: center;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path></svg>
          </div>
        </div>

        <div class="card" style="padding: 14px 18px; display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div style="font-size: 11px; color: #64748b; font-weight: 600; text-transform: uppercase;">Sudah Disetujui</div>
            <div style="font-size: 24px; font-weight: 800; color: #2563eb; margin-top: 2px;">${stats.approved}</div>
          </div>
          <div style="width: 36px; height: 36px; border-radius: 8px; background: #eff6ff; color: #2563eb; display: flex; align-items: center; justify-content: center;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
          </div>
        </div>
      </div>

      <!-- Main Table Card with Search & Filters -->
      <div class="card">
        <div style="padding: 18px 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff;">
          <!-- Top Row: Search and Quick Buttons -->
          <div style="display: flex; gap: 12px; margin-bottom: 14px; flex-wrap: wrap;">
            <div style="flex: 1; min-width: 260px; position: relative;">
              <span style="position: absolute; left: 12px; top: 11px; color: #94a3b8;">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              </span>
              <input type="text" id="filter-search" class="form-input" style="padding-left: 38px;" placeholder="Cari nama, NIK (16 digit), No. KK, atau alamat..." value="${this.filterState.search}">
            </div>

            <div style="display: flex; gap: 10px;">
              <a href="#/upload" class="btn btn-blue btn-sm">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                Unggah Tambahan
              </a>
            </div>
          </div>

          <!-- Bottom Row: Filter Dropdowns -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px;">
            <div>
              <label style="font-size: 11px; font-weight: 600; color: #64748b; margin-bottom: 4px; display: block;">Berkas / Batch</label>
              <select id="filter-batch" class="form-select" style="font-size: 12.5px; padding: 6px 10px;">
                <option value="all">Semua Batch Usulan</option>
                ${batchOptions}
              </select>
            </div>

            <div>
              <label style="font-size: 11px; font-weight: 600; color: #64748b; margin-bottom: 4px; display: block;">Status Data</label>
              <select id="filter-status" class="form-select" style="font-size: 12.5px; padding: 6px 10px;">
                <option value="all" ${this.filterState.status === 'all' ? 'selected' : ''}>Semua Status</option>
                <option value="clean" ${this.filterState.status === 'clean' ? 'selected' : ''}>Tervalidasi (Clean)</option>
                <option value="flagged" ${this.filterState.status === 'flagged' ? 'selected' : ''}>Perlu Ditinjau (Flagged)</option>
                <option value="approved" ${this.filterState.status === 'approved' ? 'selected' : ''}>Disetujui (Approved)</option>
                <option value="merged" ${this.filterState.status === 'merged' ? 'selected' : ''}>Digabung (Merged)</option>
                <option value="deleted" ${this.filterState.status === 'deleted' ? 'selected' : ''}>Dihapus (Deleted)</option>
                <option value="pending" ${this.filterState.status === 'pending' ? 'selected' : ''}>Belum Diverifikasi</option>
              </select>
            </div>

            <div>
              <label style="font-size: 11px; font-weight: 600; color: #64748b; margin-bottom: 4px; display: block;">Rentang Skor Kelayakan</label>
              <select id="filter-score" class="form-select" style="font-size: 12.5px; padding: 6px 10px;">
                <option value="all" ${this.filterState.scoreRange === 'all' ? 'selected' : ''}>Semua Rentang Skor</option>
                <option value="high" ${this.filterState.scoreRange === 'high' ? 'selected' : ''}>Sangat Layak (70 - 100)</option>
                <option value="mid" ${this.filterState.scoreRange === 'mid' ? 'selected' : ''}>Layak Dipertimbangkan (40 - 69)</option>
                <option value="low" ${this.filterState.scoreRange === 'low' ? 'selected' : ''}>Perlu Ditinjau (&lt; 40)</option>
              </select>
            </div>

            <div>
              <label style="font-size: 11px; font-weight: 600; color: #64748b; margin-bottom: 4px; display: block;">Urutkan Berdasarkan</label>
              <select id="filter-sort" class="form-select" style="font-size: 12.5px; padding: 6px 10px;">
                <option value="row_number" ${this.filterState.sortBy === 'row_number' ? 'selected' : ''}>Urutan Asli Berkas</option>
                <option value="eligibility_score" ${this.filterState.sortBy === 'eligibility_score' ? 'selected' : ''}>Skor Kelayakan</option>
                <option value="nama" ${this.filterState.sortBy === 'nama' ? 'selected' : ''}>Nama Lengkap (A-Z)</option>
                <option value="pendapatan_bulanan" ${this.filterState.sortBy === 'pendapatan_bulanan' ? 'selected' : ''}>Pendapatan</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Table Data -->
        <div class="card-body" style="padding: 0;">
          <div class="table-responsive">
            <table class="custom-table">
              <thead>
                <tr>
                  <th style="width: 40px; text-align: center;">No</th>
                  <th>NIK (Masked)</th>
                  <th>Nama Lengkap</th>
                  <th>Alamat Domisili</th>
                  <th>RT / RW</th>
                  <th style="text-align: right;">Pendapatan</th>
                  <th style="text-align: center;">Tanggungan</th>
                  <th>Kondisi Rumah</th>
                  <th style="text-align: center;">Skor Kelayakan</th>
                  <th>Status</th>
                  <th style="text-align: right;">Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${tableRows}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Pagination Bar -->
        <div style="padding: 14px 24px; border-top: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between; font-size: 13px; color: #64748b; flex-wrap: wrap; gap: 12px; background: #fafbfc;">
          <div>
            Menampilkan <strong>${pagination.from}</strong> - <strong>${pagination.to}</strong> dari total <strong>${pagination.total}</strong> calon penerima
          </div>

          <div style="display: flex; align-items: center; gap: 6px;">
            <button id="btn-page-prev" class="btn btn-outline btn-sm" ${pagination.page <= 1 ? 'disabled' : ''}>
              &larr; Sebelumnya
            </button>
            <span style="padding: 0 8px; font-weight: 600; color: #0f172a;">
              Halaman ${pagination.page} dari ${pagination.totalPages}
            </span>
            <button id="btn-page-next" class="btn btn-outline btn-sm" ${pagination.page >= pagination.totalPages ? 'disabled' : ''}>
              Berikutnya &rarr;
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

    const triggerUpdate = () => {
      window.dispatchEvent(new CustomEvent('sigap-rerender'));
    };

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.filterState.search = e.target.value;
        this.filterState.page = 1;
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

    if (btnReset) {
      btnReset.addEventListener('click', () => {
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
        triggerUpdate();
      });
    }
  }
}

