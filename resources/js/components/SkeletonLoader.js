/**
 * SkeletonLoader Component
 * Animasi loading shimmer sesuai kriteria Section 10 UI States
 */

export class SkeletonLoader {
  static renderTable(rows = 5, cols = 6) {
    const colWidths = ['60px', '140px', '180px', '120px', '90px', '100px'];
    let rowsHtml = '';

    for (let r = 0; r < rows; r++) {
      rowsHtml += `
        <tr>
          ${Array.from({ length: cols }).map((_, c) => `
            <td style="padding: 14px 16px;">
              <div class="skeleton" style="height: 16px; width: ${colWidths[c % colWidths.length]};"></div>
            </td>
          `).join('')}
        </tr>
      `;
    }

    return `
      <table class="custom-table">
        <thead>
          <tr>
            ${Array.from({ length: cols }).map((_, c) => `
              <th><div class="skeleton" style="height: 14px; width: 80px;"></div></th>
            `).join('')}
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    `;
  }

  static renderCards(count = 5) {
    return `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 24px;">
        ${Array.from({ length: count }).map(() => `
          <div class="card" style="padding: 20px;">
            <div class="skeleton" style="height: 14px; width: 100px; margin-bottom: 12px;"></div>
            <div class="skeleton" style="height: 32px; width: 60px; margin-bottom: 12px;"></div>
            <div class="skeleton" style="height: 12px; width: 140px;"></div>
          </div>
        `).join('')}
      </div>
    `;
  }
}

