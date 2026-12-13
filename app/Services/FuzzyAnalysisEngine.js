/**
 * FuzzyAnalysisEngine
 * Implementasi algoritma SRS BR-01 s/d BR-05 (tanpa ML/LLM):
 * - BR-01: Normalisasi teks nama & alamat
 * - BR-02/BR-03: Levenshtein similarity (NIK 50%, Nama 30%, Alamat 20%)
 * - BR-04/BR-05: Skoring kelayakan & penetapan flag otomatis
 * - OWASP: escapeHtml() & CSV formula/XSS sanitization
 */

const ABBREV = {
  'jl.': 'jalan', 'jl': 'jalan', 'jln.': 'jalan', 'jln': 'jalan',
  'gg.': 'gang', 'gg': 'gang', 'dsn.': 'dusun', 'dsn': 'dusun',
  'no.': '', 'no': '', 'm.': 'muhammad', 'moh.': 'mohammad',
  'ny.': '', 'tn.': '', 'h.': '', 'hj.': ''
};

export class FuzzyAnalysisEngine {
  /** OWASP A03 (XSS): Escape untrusted text before interpolating into HTML */
  static escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** OWASP CSV Injection guard: strip leading formula triggers (=, +, -, @) */
  static sanitizeCell(value) {
    const clean = String(value ?? '').trim().replace(/^["']|["']$/g, '');
    return /^[=+\-@]/.test(clean) ? clean.slice(1).trim() : clean;
  }

  /** BR-01: Normalisasi nama & alamat */
  static normalizeText(str) {
    const tokens = String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s.]/g, ' ')
      .split(/\s+/)
      .filter(Boolean)
      .map(t => (ABBREV[t] !== undefined ? ABBREV[t] : t.replace(/\./g, '')))
      .filter(Boolean);
    return tokens.join(' ');
  }

  /** Levenshtein similarity normalized to [0..1] */
  static similarity(a, b) {
    const s1 = String(a || '');
    const s2 = String(b || '');
    if (!s1 && !s2) return 1;
    if (!s1 || !s2) return 0;
    if (s1 === s2) return 1;

    const m = s1.length;
    const n = s2.length;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    let curr = new Array(n + 1);

    for (let i = 1; i <= m; i++) {
      curr[0] = i;
      for (let j = 1; j <= n; j++) {
        const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
        curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      }
      [prev, curr] = [curr, prev];
    }
    return Number((1 - prev[n] / Math.max(m, n)).toFixed(2));
  }

  /** BR-03 (SRS 6.3): Composite duplicate score (NIK 0.40, Nama 0.40, Alamat 0.20) */
  static comparePair(a, b) {
    const scoreNik = a.nik && b.nik ? this.similarity(a.nik, b.nik) : 0;
    const scoreNama = this.similarity(a.nama_norm, b.nama_norm);
    const scoreAlamat = this.similarity(a.alamat_norm, b.alamat_norm);
    const exactNik = a.nik && a.nik.length === 16 && a.nik === b.nik;
    const weighted = exactNik
      ? Math.max(0.95, Number((0.4 * scoreNik + 0.4 * scoreNama + 0.2 * scoreAlamat).toFixed(2)))
      : Number((0.4 * scoreNik + 0.4 * scoreNama + 0.2 * scoreAlamat).toFixed(2));

    return { exactNik, scoreNik, scoreNama, scoreAlamat, similarityScore: weighted };
  }

  /** Analyze parsed CSV rows against existing applicants (BR-01..BR-05) */
  static analyzeBatchRows(rows, existingApplicants, batchId, calcScoreFn) {
    const newApplicants = [];
    const newPairs = [];
    const skippedDetails = [];
    let skippedRows = 0;
    const baseNum = existingApplicants.length;

    rows.forEach((raw, idx) => {
      const nama = this.sanitizeCell(raw.nama);
      if (!nama) {
        skippedRows++;
        skippedDetails.push({
          rowNumber: idx + 2, // Baris 1 adalah header
          reason: 'Kolom nama kosong (wajib diisi)'
        });
        return; // SRS 4.3: baris tanpa nama dilewati
      }

      const nik = this.sanitizeCell(raw.nik).replace(/\D/g, '');
      const alamat = this.sanitizeCell(raw.alamat);
      const rt = this.sanitizeCell(raw.rt || '01').padStart(2, '0');
      const rw = this.sanitizeCell(raw.rw || '01').padStart(2, '0');
      const no_kk = this.sanitizeCell(raw.no_kk) || null;
      const pendapatan = Math.max(0, Number(String(raw.pendapatan_bulanan || '0').replace(/[^\d]/g, '')) || 0);
      const tanggungan = Math.max(0, parseInt(raw.jumlah_tanggungan, 10) || 0);
      const rawKondisi = this.sanitizeCell(raw.kondisi_rumah).toLowerCase();
      const isKondisiValid =
        rawKondisi.includes('tidak') ||
        rawKondisi.includes('semi') ||
        rawKondisi.includes('permanen');
      const kondisi = rawKondisi.includes('tidak')
        ? 'tidak_permanen'
        : rawKondisi.includes('semi')
          ? 'semi_permanen'
          : 'permanen';

      const scoreRes = calcScoreFn(pendapatan, tanggungan, kondisi);
      const flags = [];
      if (nik.length !== 16 || !alamat || !isKondisiValid) flags.push('INCOMPLETE_DATA');
      if (scoreRes.total < 40) flags.push('LOW_SCORE');

      const id = `APP-${Date.now().toString().slice(-4)}${String(idx + 1).padStart(2, '0')}`;
      const record = {
        id,
        batch_id: batchId,
        row_number: baseNum + idx + 1,
        nik: nik || '0000000000000000',
        nama,
        alamat,
        rt,
        rw,
        no_kk,
        pendapatan_bulanan: pendapatan,
        jumlah_tanggungan: tanggungan,
        kondisi_rumah: kondisi,
        sumber_data: this.sanitizeCell(raw.sumber_data) || 'Unggah CSV',
        nama_norm: this.normalizeText(nama),
        alamat_norm: this.normalizeText(alamat),
        eligibility_score: scoreRes.total,
        score_breakdown: scoreRes.breakdown,
        flag_reasons: flags,
        similarity_score: 0,
        duplicate_with_id: null,
        status: flags.length > 0 ? 'flagged' : 'clean'
      };

      // BR-02/BR-03: Compare against all prior records (existing + earlier rows in batch)
      const pool = [...existingApplicants, ...newApplicants].filter(
        a => a.status !== 'deleted' && a.status !== 'merged'
      );

      for (const other of pool) {
        const cmp = this.comparePair(record, other);
        if (cmp.exactNik || cmp.similarityScore >= 0.70) {
          const isStrong = cmp.exactNik || cmp.similarityScore >= 0.85;
          if (cmp.exactNik && !record.flag_reasons.includes('NIK_DUPLICATE')) {
            record.flag_reasons.push('NIK_DUPLICATE');
          }
          const dupFlag = isStrong ? 'DUPLICATE_STRONG' : 'DUPLICATE_POSSIBLE';
          if (!record.flag_reasons.includes(dupFlag)) record.flag_reasons.push(dupFlag);
          record.similarity_score = Math.max(record.similarity_score || 0, cmp.similarityScore);
          record.duplicate_with_id = other.id;
          record.status = 'flagged';

          newPairs.push({
            id: `PAIR-${Date.now().toString().slice(-4)}${newPairs.length + 1}`,
            batch_id: batchId,
            applicant_a_id: other.id,
            applicant_b_id: record.id,
            score_nik: cmp.scoreNik,
            score_nama: cmp.scoreNama,
            score_alamat: cmp.scoreAlamat,
            similarity_score: cmp.similarityScore,
            level: isStrong ? 'strong' : 'possible',
            status: 'open'
          });
          break;
        }
      }

      newApplicants.push(record);
    });

    return { newApplicants, newPairs, skippedRows, skippedDetails };
  }
}
