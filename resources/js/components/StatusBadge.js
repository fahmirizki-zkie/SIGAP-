/**
 * StatusBadge Component
 * Render badge status dan flag reasons sesuai SRS Revisi 1.1 Tabel 3.2 & 3.3
 */

import { MockApplicantService } from '../../../app/MockServices/MockApplicantService.js';

export class StatusBadge {
  /**
   * Render badge status database (clean, flagged, approved, merged, deleted, pending)
   */
  static renderStatus(status) {
    const meta = MockApplicantService.getStatusMeta(status);
    let iconSvg = '';

    switch (status) {
      case 'clean':
        iconSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`;
        break;
      case 'flagged':
        iconSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`;
        break;
      case 'approved':
        iconSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`;
        break;
      case 'merged':
        iconSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="18" cy="18" r="3"></circle><circle cx="6" cy="6" r="3"></circle><path d="M6 21V9a9 9 0 0 0 9 9"></path></svg>`;
        break;
      case 'deleted':
        iconSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`;
        break;
      case 'pending':
      default:
        iconSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`;
        break;
    }

    return `
      <span class="badge ${meta.badgeClass}" title="${meta.description}">
        ${iconSvg}
        <span>${meta.label}</span>
      </span>
    `;
  }

  /**
   * Render badge alasan flag (DUPLICATE_STRONG, DUPLICATE_POSSIBLE, NIK_DUPLICATE, LOW_SCORE, INCOMPLETE_DATA)
   */
  static renderFlagReason(flagCode) {
    const meta = MockApplicantService.getFlagReasonMeta(flagCode);
    let badgeClass = 'badge-warning';

    if (flagCode === 'DUPLICATE_STRONG' || flagCode === 'NIK_DUPLICATE') {
      badgeClass = 'badge-danger';
    } else if (flagCode === 'DUPLICATE_POSSIBLE') {
      badgeClass = 'badge-accent';
    } else if (flagCode === 'LOW_SCORE') {
      badgeClass = 'badge-warning';
    } else if (flagCode === 'INCOMPLETE_DATA') {
      badgeClass = 'badge-pending';
    }

    return `
      <span class="badge ${badgeClass}" title="${meta.description}" style="font-size: 11px; padding: 2px 7px;">
        ${meta.label}
      </span>
    `;
  }

  /**
   * Render badge kumpulan flag
   */
  static renderFlags(flagReasons = []) {
    if (!flagReasons || flagReasons.length === 0) return '';
    return `
      <div style="display: flex; flex-wrap: wrap; gap: 4px;">
        ${flagReasons.map(r => this.renderFlagReason(r)).join('')}
      </div>
    `;
  }

  /**
   * Render badge similarity score percentage
   */
  static renderSimilarityBadge(score) {
    if (!score) return '-';
    const percent = Math.round(score * 100);
    let colorClass = 'badge-danger';
    if (percent < 85) colorClass = 'badge-warning';

    return `
      <span class="badge ${colorClass}" style="font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-weight: 700;">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
        ${percent}% Kemiripan
      </span>
    `;
  }
}

