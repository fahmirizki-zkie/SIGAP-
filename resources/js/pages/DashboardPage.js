/**
 * DashboardPage Component
 * Route: /dashboard
 * Sesuai SRS 5.2 (SRS-FR-09), 8.3
 */

import { MockApplicantService } from '../../../app/MockServices/MockApplicantService.js';
import { StatCard } from '../components/StatCard.js';
import { ChartWidgets } from '../components/ChartWidgets.js';
import { StatusBadge } from '../components/StatusBadge.js';
import { ScoreIndicator } from '../components/ScoreIndicator.js';

export class DashboardPage {
  static render() {
    const stats = MockApplicantService.getDashboardStats();
    const applicants = MockApplicantService.getAllApplicants();

    // Priority flagged applicants for the priority verification section (max 6 items)
    const priorityWeight = (item) => {
      const reasons = item.flag_reasons || [];
      if (reasons.includes('DUPLICATE_STRONG') || reasons.includes('NIK_DUPLICATE')) return 1;
      if (reasons.includes('DUPLICATE_POSSIBLE')) return 2;
      if (reasons.includes('INCOMPLETE_DATA')) return 3;
      if (reasons.includes('LOW_SCORE')) return 4;
      return 5;
    };

    const priorityItems = applicants
      .filter(a => a.status === 'flagged')
      .sort((a, b) => {
        const pA = priorityWeight(a);
        const pB = priorityWeight(b);
        if (pA !== pB) return pA - pB;
        return (b.similarity_score || 0) - (a.similarity_score || 0);
      })
      .slice(0, 6);

    const priorityRows = priorityItems.map(item => {
      const pLevel = priorityWeight(item);
      let pBadge = '<span class="badge badge-danger">Tinggi</span>';
      if (pLevel === 2) pBadge = '<span class="badge badge-accent">Sedang</span>';
      else if (pLevel >= 3) pBadge = '<span class="badge badge-warning">Rendah</span>';

      return `
        <tr>
          <td>
            <div style="font-weight: 700; color: #0f172a;">${item.nama}</div>
            <div style="font-size: 11px; color: #64748b;">RT ${item.rt} / RW ${item.rw}</div>
          </td>
          <td style="font-family: monospace; font-size: 12.5px;">${MockApplicantService.maskNik(item.nik)}</td>
          <td>${StatusBadge.renderFlags(item.flag_reasons)}</td>
          <td>${ScoreIndicator.renderPill(item.eligibility_score)}</td>
          <td>${item.similarity_score ? StatusBadge.renderSimilarityBadge(item.similarity_score) : '<span style="color:#94a3b8;">-</span>'}</td>
          <td>${pBadge}</td>
          <td style="text-align: right;">
            <a href="#/applicants/${item.id}" class="btn btn-outline btn-sm">
              Periksa Detail
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </a>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <!-- Human-in-the-Loop Header Banner -->
      <div class="hitl-banner">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" style="flex-shrink:0;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
        <div style="flex: 1;">
          <strong>Sistem Pendukung Keputusan (Human-in-the-Loop):</strong> SIGAP menggunakan algoritma pencocokan kemiripan string dan penilaian kelayakan sosial-ekonomi untuk menandai data bermasalah. Seluruh keputusan kelayakan definitif dan penetapan akhir bansos tetap berada pada kewenangan petugas desa.
        </div>
      </div>

      <!-- Quick Actions Header -->
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 12px;">
        <div>
          <h2 style="font-size: 20px; font-weight: 800; color: #0f172a;">Ringkasan Pendataan & Analisis Bansos</h2>
          <p style="font-size: 13px; color: #64748b;">Pantau metrik verifikasi, integritas data, dan status rekomendasi usulan warga.</p>
        </div>
        <div style="display: flex; gap: 10px;">
          <a href="#/verification" class="btn btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 11 3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>
            Mulai Verifikasi (${stats.flagged})
          </a>
          <a href="#/upload" class="btn btn-blue">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
            Upload Data Baru
          </a>
          <a href="#/applicants" class="btn btn-outline">
            Lihat Seluruh Data (${stats.total})
          </a>
        </div>
      </div>

      <!-- 5 Statistical Cards -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 24px;">
        ${StatCard.render({
          title: 'Total Data Usulan',
          value: stats.total,
          subtitle: 'Calon penerima terdata',
          iconSvg: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
          colorTheme: 'blue',
          trendText: '100% Tercakup'
        })}

        ${StatCard.render({
          title: 'Data Bersih (Lolos)',
          value: stats.clean,
          subtitle: 'Tanpa anomali sistem',
          iconSvg: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
          colorTheme: 'emerald',
          trendText: 'Clean Record'
        })}

        ${StatCard.render({
          title: 'Perlu Ditinjau (Flagged)',
          value: stats.flagged,
          subtitle: 'Memerlukan verifikasi',
          iconSvg: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
          colorTheme: 'rose',
          trendText: 'Prioritas Tindakan'
        })}

        ${StatCard.render({
          title: 'Pasangan Duplikat',
          value: stats.openPairs,
          subtitle: 'Indikasi ganda aktif',
          iconSvg: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`,
          colorTheme: 'amber',
          trendText: 'Fuzzy Match'
        })}

        ${StatCard.render({
          title: 'Sudah Tervalidasi',
          value: stats.tervalidasi,
          subtitle: 'Clean + Disetujui + Digabung',
          iconSvg: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
          colorTheme: 'indigo',
          trendText: 'Siap Ekspor'
        })}
      </div>

      <!-- Charts Section: 3 Charts Grid -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 20px; margin-bottom: 28px;">
        ${ChartWidgets.renderScoreDistribution(stats.scoreBuckets)}
        ${ChartWidgets.renderStatusComposition(stats)}
        ${ChartWidgets.renderFlaggedByRtRw(stats.flaggedByRtRw)}
      </div>

      <!-- Priority Verification Section -->
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header">
          <div>
            <div class="card-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 14 14"></polyline></svg>
              Antrean Verifikasi Prioritas Tinggi (Priority Verification Queue)
            </div>
            <p style="font-size: 12px; color: #64748b; margin-top: 2px;">
              Data yang membutuhkan peninjauan segera, diurutkan berdasarkan tingkat keparahan (Duplikat Kuat/NIK &gt; Kemungkinan &gt; Kelengkapan &gt; Skor).
            </p>
          </div>
          <a href="#/verification" class="btn btn-outline btn-sm">
            Buka Antrean Lengkap (${stats.flagged})
          </a>
        </div>
        <div class="card-body" style="padding: 0;">
          <div class="table-responsive">
            <table class="custom-table">
              <thead>
                <tr>
                  <th>Nama & Wilayah</th>
                  <th>NIK (Masked)</th>
                  <th>Jenis Permasalahan</th>
                  <th>Skor Kelayakan</th>
                  <th>Skor Kemiripan</th>
                  <th>Tingkat Prioritas</th>
                  <th style="text-align: right;">Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${priorityRows || `
                  <tr>
                    <td colspan="7" style="text-align: center; padding: 32px; color: #64748b;">
                      Seluruh antrean verifikasi prioritas telah diselesaikan oleh operator.
                    </td>
                  </tr>
                `}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  static attachEvents() {
    // Events attached if necessary
  }
}

