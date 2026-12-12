/**
 * DashboardPage Component
 * Route: /dashboard
 * Sesuai SRS 5.2 (SRS-FR-09), 8.3
 * Layout: Soft Cobalt Bento Grid (Greeting + 2x2 KPI & Donut + Score Stats & 2 Side Cards + Priority Queue)
 */

import { MockApplicantService } from '../../../app/MockServices/MockApplicantService.js';
import { MockAuthService } from '../../../app/MockServices/MockAuthService.js';
import { StatCard } from '../components/StatCard.js';
import { ChartWidgets } from '../components/ChartWidgets.js';
import { StatusBadge } from '../components/StatusBadge.js';
import { ScoreIndicator } from '../components/ScoreIndicator.js';

export class DashboardPage {
  static render() {
    const stats = MockApplicantService.getDashboardStats();
    const applicants = MockApplicantService.getAllApplicants();
    const user = MockAuthService.getCurrentUser() || {
      name: 'Ahmad Fauzi, S.Kom',
      village: 'Desa Sukamaju'
    };
    const firstName = user.name.split(',')[0];
    const validPct = stats.total > 0 ? Math.round((stats.tervalidasi / stats.total) * 100) : 0;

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
      let pLabel = 'Tinggi';
      let pTone = 'high';
      if (pLevel === 2) { pLabel = 'Sedang'; pTone = 'mid'; }
      else if (pLevel >= 3) { pLabel = 'Rendah'; pTone = 'low'; }

      return `
        <tr>
          <td>
            <div class="dash-person-name">${item.nama}</div>
            <div class="dash-person-meta">
              <span class="dash-nik-mono">${MockApplicantService.maskNik(item.nik)}</span>
              <span class="dash-dot" aria-hidden="true"></span>
              <span>RT ${item.rt} / RW ${item.rw}</span>
            </div>
          </td>
          <td>
            <div class="dash-flag-stack">
              ${StatusBadge.renderFlags(item.flag_reasons)}
              ${item.similarity_score ? StatusBadge.renderSimilarityBadge(item.similarity_score) : ''}
            </div>
          </td>
          <td>
            <div class="dash-score-stack">
              ${ScoreIndicator.renderPill(item.eligibility_score)}
              <span class="dash-prio-tag dash-prio-${pTone}">Prioritas ${pLabel}</span>
            </div>
          </td>
          <td style="text-align: right;">
            <a href="#/applicants/${item.id}" class="dash-row-action">
              Periksa
              <iconify-icon icon="solar:arrow-right-linear" width="15" height="15" aria-hidden="true"></iconify-icon>
            </a>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <!-- Row 1: Greeting Bar + Quick Action Pills (Reference Style) -->
      <section class="ref-greeting-bar">
        <div class="ref-greeting-left">
          <img
            src="./resources/img/operator-micah.svg"
            alt="Avatar ${firstName}"
            width="50"
            height="50"
            class="ref-greeting-avatar"
          />
          <div>
            <h2 class="ref-greeting-title">
              <span class="ref-greeting-muted">Selamat Datang,</span>
              <strong>${firstName}</strong>
            </h2>
            <p class="ref-greeting-sub">
              <strong>Human-in-the-Loop:</strong> Skor kelayakan dan deteksi duplikat bersifat rekomendasi; keputusan akhir bansos tetap di tangan operator.
            </p>
          </div>
        </div>

        <div class="ref-action-group" role="group" aria-label="Aksi cepat dashboard">
          <a href="#/upload" class="ref-seg-btn">
            <iconify-icon icon="solar:cloud-upload-bold-duotone" width="16" height="16" aria-hidden="true"></iconify-icon>
            <span>Upload Data</span>
          </a>
          <a href="#/verification" class="ref-seg-btn is-primary">
            <iconify-icon icon="solar:checklist-minimalistic-bold-duotone" width="16" height="16" aria-hidden="true"></iconify-icon>
            <span>Mulai Verifikasi (${stats.flagged})</span>
          </a>
          <a href="#/applicants" class="ref-seg-btn">
            <span>Seluruh Data (${stats.total})</span>
          </a>
        </div>
      </section>

      <!-- Row 2: 2x2 KPI Grid (Left) + Komposisi Status Donut (Right) -->
      <section class="ref-bento-row1" aria-label="Statistik Utama dan Komposisi Status">
        <div class="ref-kpi-2x2">
          ${StatCard.render({
            title: 'Total Data Usulan',
            value: stats.total,
            subtitle: 'Tercakup sistem',
            iconSvg: `<iconify-icon icon="solar:users-group-two-rounded-bold-duotone" width="22" height="22" aria-hidden="true"></iconify-icon>`,
            colorTheme: 'amber',
            trendText: '100% Aktif'
          })}

          ${StatCard.render({
            title: 'Data Bersih (Lolos)',
            value: stats.clean,
            subtitle: 'Tanpa anomali',
            iconSvg: `<iconify-icon icon="solar:check-circle-bold-duotone" width="22" height="22" aria-hidden="true"></iconify-icon>`,
            colorTheme: 'emerald',
            trendText: 'Clean'
          })}

          ${StatCard.render({
            title: 'Perlu Ditinjau',
            value: stats.flagged,
            subtitle: 'Antrean verifikasi',
            iconSvg: `<iconify-icon icon="solar:danger-triangle-bold-duotone" width="22" height="22" aria-hidden="true"></iconify-icon>`,
            colorTheme: 'rose',
            trendText: 'Flagged'
          })}

          ${StatCard.render({
            title: 'Pasangan Duplikat',
            value: stats.openPairs,
            subtitle: 'Indikasi ganda',
            iconSvg: `<iconify-icon icon="solar:copy-bold-duotone" width="22" height="22" aria-hidden="true"></iconify-icon>`,
            colorTheme: 'indigo',
            trendText: 'Fuzzy Match'
          })}
        </div>

        <div class="ref-donut-col">
          ${ChartWidgets.renderStatusComposition(stats)}
        </div>
      </section>

      <!-- Row 3: Distribusi Skor BR-04 (Left) + 2 Stacked Cards Right (Tervalidasi KPI #5 + Sebaran RT/RW) -->
      <section class="ref-bento-row2" aria-label="Distribusi Skor dan Ringkasan Validasi">
        <div class="ref-main-chart-col">
          ${ChartWidgets.renderScoreDistribution(stats.scoreBuckets, applicants)}
        </div>

        <div class="ref-side-stack">
          <!-- KPI #5: Sudah Tervalidasi (Reference "Total user" Card Style) -->
          <div class="card ref-valid-card">
            <div class="ref-valid-head">
              <span class="ref-valid-label">Sudah Tervalidasi</span>
              <span class="ref-valid-pct">${validPct}%</span>
            </div>
            <div class="ref-valid-num">${stats.tervalidasi} <span class="ref-valid-unit">Warga</span></div>
            <div class="ref-valid-bar">
              <div class="ref-valid-fill" style="width: ${validPct}%;"></div>
            </div>
            <div class="ref-valid-foot">
              <span class="ref-valid-meta">Clean, Disetujui &amp; Digabung</span>
              <a href="#/applicants" class="ref-see-all">
                Lihat Semua
                <iconify-icon icon="solar:arrow-right-linear" width="15" height="15" aria-hidden="true"></iconify-icon>
              </a>
            </div>
          </div>

          <!-- Chart #3: Sebaran Flagged per RT/RW -->
          ${ChartWidgets.renderFlaggedByRtRw(stats.flaggedByRtRw)}
        </div>
      </section>

      <!-- Row 4: Priority Verification Queue Table (BR-05) -->
      <section class="ref-queue-section" aria-label="Antrean Verifikasi Prioritas Tinggi">
        <div class="card dash-queue-card">
          <div class="card-header">
            <div>
              <div class="card-title">
                <iconify-icon icon="solar:danger-circle-bold-duotone" width="20" height="20" style="color: #dc2626;" aria-hidden="true"></iconify-icon>
                Antrean Verifikasi Prioritas Tinggi
              </div>
              <p class="dash-queue-sub">
                Urutan otomatis BR-05: Duplikat Kuat &amp; NIK &gt; Kemungkinan &gt; Kelengkapan &gt; Skor &lt; 40.
              </p>
            </div>
            <a href="#/verification" class="ref-seg-btn is-primary ref-seg-sm">
              Semua Antrean (${stats.flagged})
            </a>
          </div>
          <div class="card-body" style="padding: 0;">
            <div class="table-responsive">
              <table class="custom-table dash-queue-table">
                <thead>
                  <tr>
                    <th>Calon Penerima</th>
                    <th>Indikasi &amp; Kemiripan</th>
                    <th>Skor &amp; Prioritas</th>
                    <th style="text-align: right;">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  ${priorityRows || `
                    <tr>
                      <td colspan="4" class="dash-empty-row">
                        Seluruh antrean verifikasi prioritas telah diselesaikan oleh operator.
                      </td>
                    </tr>
                  `}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  static attachEvents() {
    ChartWidgets.attachEvents();
  }
}
