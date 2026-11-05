/**
 * SideBySideDiff Component
 * Membandingkan dua record calon penerima terindikasi ganda secara berdampingan (side-by-side)
 * dengan highlight perbedaan field sesuai SRS 8.3 & FR-10
 */

import { MockApplicantService } from '../../../app/MockServices/MockApplicantService.js';
import { StatusBadge } from './StatusBadge.js';

export class SideBySideDiff {
  static render(applicantA, applicantB, duplicatePair) {
    if (!applicantA || !applicantB) {
      return `
        <div style="padding: 24px; text-align: center; color: #64748b; background: #f8fafc; border-radius: 8px;">
          Tidak ditemukan pasangan data ganda untuk calon penerima ini.
        </div>
      `;
    }

    const similarity = duplicatePair ? Math.round(duplicatePair.similarity_score * 100) : 85;
    const isLevelStrong = duplicatePair ? duplicatePair.level === 'strong' : similarity >= 85;

    // List of comparison fields
    const fields = [
      { key: 'nik', label: 'Nomor Induk Kependudukan (NIK)', isMasked: true },
      { key: 'nama', label: 'Nama Lengkap' },
      { key: 'alamat', label: 'Alamat Domisili' },
      { key: 'rt_rw', label: 'RT / RW', customRender: (item) => `RT ${item.rt} / RW ${item.rw}` },
      { key: 'no_kk', label: 'Nomor Kartu Keluarga (KK)', isMasked: true },
      { key: 'pendapatan_bulanan', label: 'Pendapatan Bulanan', customRender: (item) => MockApplicantService.formatRupiah(item.pendapatan_bulanan) },
      { key: 'jumlah_tanggungan', label: 'Jumlah Tanggungan', customRender: (item) => `${item.jumlah_tanggungan} Jiwa` },
      { key: 'kondisi_rumah', label: 'Kondisi Rumah', customRender: (item) => MockApplicantService.formatKondisiRumah(item.kondisi_rumah) },
      { key: 'sumber_data', label: 'Sumber Usulan Data' }
    ];

    const rowsHtml = fields.map(field => {
      const valA = field.customRender ? field.customRender(applicantA) : (field.isMasked ? MockApplicantService.maskNik(applicantA[field.key]) : applicantA[field.key]);
      const valB = field.customRender ? field.customRender(applicantB) : (field.isMasked ? MockApplicantService.maskNik(applicantB[field.key]) : applicantB[field.key]);

      const isDifferent = (applicantA[field.key] || '').toString().toLowerCase().trim() !== (applicantB[field.key] || '').toString().toLowerCase().trim();

      const diffClassA = isDifferent ? 'background-color: #fef2f2; border: 1px solid #fecaca; color: #991b1b; font-weight: 600;' : 'background-color: #f8fafc;';
      const diffClassB = isDifferent ? 'background-color: #eff6ff; border: 1px solid #bfdbfe; color: #1e40af; font-weight: 600;' : 'background-color: #f8fafc;';

      return `
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 12px 14px; font-weight: 600; color: #475569; width: 220px; font-size: 13px; background: #fafbfc;">
            ${field.label}
            ${isDifferent ? '<span style="display:inline-block; margin-left:6px; font-size:10px; background:#fef3c7; color:#92400e; padding:1px 6px; border-radius:4px;">Berbeda</span>' : '<span style="display:inline-block; margin-left:6px; font-size:10px; background:#f0fdf4; color:#166534; padding:1px 6px; border-radius:4px;">Cocok</span>'}
          </td>
          <td style="padding: 10px 14px; width: calc(50% - 110px);">
            <div style="padding: 8px 12px; border-radius: 6px; font-size: 13px; ${diffClassA}">
              ${valA || '<span style="color:#94a3b8; font-style:italic;">(Kosong)</span>'}
            </div>
          </td>
          <td style="padding: 10px 14px; width: calc(50% - 110px);">
            <div style="padding: 8px 12px; border-radius: 6px; font-size: 13px; ${diffClassB}">
              ${valB || '<span style="color:#94a3b8; font-style:italic;">(Kosong)</span>'}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="card" style="margin-bottom: 24px; border: 1px solid #cbd5e1;">
        <div class="card-header" style="background-color: #f8fafc;">
          <div class="card-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
            Perbandingan Data Pasangan Ganda (Duplicate Comparison)
          </div>
          <div style="display: flex; align-items: center; gap: 10px;">
            ${StatusBadge.renderSimilarityBadge(similarity / 100)}
            <span class="badge ${isLevelStrong ? 'badge-danger' : 'badge-warning'}">
              Tingkat: ${isLevelStrong ? 'Duplikat Kuat' : 'Duplikat Kemungkinan'}
            </span>
          </div>
        </div>
        <div class="card-body" style="padding: 0;">
          <div class="table-responsive">
            <table style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr style="background-color: #f1f5f9; border-bottom: 2px solid #cbd5e1;">
                  <th style="padding: 12px 14px; text-align: left; font-size: 12px; color: #475569; width: 220px;">ATRIBUT PERBANDINGAN</th>
                  <th style="padding: 12px 14px; text-align: left; font-size: 12px; color: #0f172a; width: calc(50% - 110px);">
                    <div style="display: flex; align-items: center; justify-content: space-between;">
                      <span>RECORD A (ID: ${applicantA.id})</span>
                      ${StatusBadge.renderStatus(applicantA.status)}
                    </div>
                  </th>
                  <th style="padding: 12px 14px; text-align: left; font-size: 12px; color: #0f172a; width: calc(50% - 110px);">
                    <div style="display: flex; align-items: center; justify-content: space-between;">
                      <span>RECORD B (ID: ${applicantB.id})</span>
                      ${StatusBadge.renderStatus(applicantB.status)}
                    </div>
                  </th>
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
}

