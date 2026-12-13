/**
 * MockUploadService
 * Simulasi unggah berkas usulan bansos (CSV/XLSX),
 * validasi skema kolom, simulasi proses 2-tahap, dan pembuatan batch baru.
 * Sesuai SRS 4.1, 4.2, 4.3, 8.3
 */

import { MockApplicantService } from './MockApplicantService.js';
import { MOCK_CSV_TEMPLATE } from '../Data/mockDataset.js';
import { FuzzyAnalysisEngine } from '../Services/FuzzyAnalysisEngine.js';
import { SupabaseClient } from '../Services/SupabaseClient.js';

export class MockUploadService {
  static _xlsxModule = null;

  static getCsvTemplate() {
    return MOCK_CSV_TEMPLATE;
  }

  /**
   * Lazy-load SheetJS ESM hanya saat dibutuhkan untuk membaca file .xlsx
   */
  static async loadXlsxLib() {
    if (!this._xlsxModule) {
      this._xlsxModule = await import('https://cdn.sheetjs.com/xlsx-0.20.3/package/xlsx.mjs');
    }
    return this._xlsxModule;
  }

  /**
   * Ekstrak teks CSV asli dari berkas .csv atau .xlsx (Sheet 1).
   * Tidak pernah fallback ke template agar file acak selalu ditolak oleh validasi skema.
   */
  static async extractTabularText(file) {
    if (!file) throw new Error('Berkas tidak ditemukan.');
    const fileName = String(file.name || '').toLowerCase();

    if (fileName.endsWith('.csv')) {
      if (typeof file.text !== 'function') {
        throw new Error('Browser tidak mendukung pembacaan berkas CSV.');
      }
      const txt = await file.text();
      if (!txt || !txt.trim()) {
        throw new Error('File CSV kosong dan tidak dapat diproses.');
      }
      return txt;
    }

    if (fileName.endsWith('.xlsx')) {
      if (typeof file.arrayBuffer !== 'function') {
        throw new Error('Browser tidak mendukung pembacaan berkas XLSX.');
      }
      const buffer = await file.arrayBuffer();
      const XLSX = await this.loadXlsxLib();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames && workbook.SheetNames[0];
      if (!firstSheetName) {
        throw new Error('File XLSX tidak memiliki lembar kerja (sheet) yang dapat dibaca.');
      }
      const sheet = workbook.Sheets[firstSheetName];
      const csvText = XLSX.utils.sheet_to_csv(sheet, { blankrows: false });
      if (!csvText || !csvText.trim()) {
        throw new Error('Sheet pertama pada file XLSX kosong.');
      }
      return csvText;
    }

    throw new Error('Format file tidak didukung. Harap gunakan format .csv atau .xlsx (SRS 4.1).');
  }

  /** Split satu baris CSV dengan menghormati tanda kutip (RFC 4180) */
  static splitCsvLine(line, delimiter = ',') {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  static downloadCsvTemplate() {
    const blob = new Blob([MOCK_CSV_TEMPLATE], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'template_usulan_bansos_sigap.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * Parse teks CSV menjadi preview (header & 5 baris pertama)
   */
  static parsePreview(content) {
    if (!content || !content.trim()) {
      return {
        isValid: false,
        error: 'File kosong tidak dapat diproses.'
      };
    }

    const lines = content.trim().split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length < 2) {
      return {
        isValid: false,
        error: 'File harus memiliki baris header dan minimal 1 baris data.'
      };
    }

    // Auto-detect delimiter (koma atau titik koma)
    const headerLine = lines[0];
    const delimiter = headerLine.includes(';') ? ';' : ',';
    const rawHeaders = this.splitCsvLine(headerLine, delimiter).map(h => h.replace(/^["']|["']$/g, '').toLowerCase());

    // Validasi kolom wajib (SRS 4.2)
    const requiredColumns = ['nik', 'nama', 'alamat', 'rt', 'rw', 'pendapatan_bulanan', 'jumlah_tanggungan', 'kondisi_rumah'];
    const missingColumns = requiredColumns.filter(col => !rawHeaders.includes(col));

    if (missingColumns.length > 0) {
      return {
        isValid: false,
        error: `Format kolom tidak sesuai. Kolom wajib berikut tidak ditemukan: ${missingColumns.join(', ')}`
      };
    }

    // Ambil maksimal 5 baris untuk preview
    const previewRows = [];
    const maxPreview = Math.min(6, lines.length);

    for (let i = 1; i < maxPreview; i++) {
      const values = this.splitCsvLine(lines[i], delimiter).map(v => v.replace(/^["']|["']$/g, ''));
      const rowObj = {};
      rawHeaders.forEach((col, idx) => {
        rowObj[col] = values[idx] || '';
      });
      previewRows.push(rowObj);
    }

    return {
      isValid: true,
      headers: rawHeaders,
      rows: previewRows,
      totalRows: lines.length - 1
    };
  }

  /**
   * Simulasi Proses Unggah & Analisis 2-Tahap (SRS 8.3)
   * Tahap 1: Mengunggah Data (0% - 50%)
   * Tahap 2: Menganalisis Data (50% - 100%)
   */
  static async simulateUploadAndAnalysis(file, onProgress) {
    const totalSteps = 20;
    
    // Tahap 1: Upload (0% - 50%)
    for (let i = 1; i <= 10; i++) {
      await new Promise(r => setTimeout(r, 80));
      onProgress({
        stage: 1,
        stageText: 'Tahap 1/2: Mengunggah Berkas ke Sistem...',
        percent: Math.round((i / totalSteps) * 100),
        status: 'uploading'
      });
    }

    // Tahap 2: Analisis (50% - 100%)
    const analysisSteps = [
      'Normalisasi teks nama dan pembersihan gelar (BR-01)...',
      'Normalisasi variasi penulisan jalan dan RT/RW...',
      'Pencarian kandidat data ganda (BR-02)...',
      'Kalkulasi skor kemiripan fuzzy Levenshtein & Jaro-Winkler (BR-03)...',
      'Perhitungan skor kelayakan sosial-ekonomi (BR-04)...',
      'Penetapan flag DUPLICATE, LOW_SCORE, INCOMPLETE_DATA (BR-05)...',
      'Sinkronisasi ke basis data antrean verifikasi...',
      'Finalisasi laporan batch import...'
    ];

    for (let i = 11; i <= totalSteps; i++) {
      await new Promise(r => setTimeout(r, 110));
      const stepIdx = i - 11;
      const subText = analysisSteps[stepIdx % analysisSteps.length];
      onProgress({
        stage: 2,
        stageText: `Tahap 2/2: Menganalisis Data (${subText})`,
        percent: Math.round((i / totalSteps) * 100),
        status: 'analyzing'
      });
    }

    // OWASP trust boundary: validasi ukuran file maksimal 5 MB
    const MAX_BYTES = 5 * 1024 * 1024;
    if (file && file.size > MAX_BYTES) {
      throw new Error('Ukuran file melebihi batas maksimal 5 MB (SRS 4.1).');
    }

    // Ekstrak konten asli dari .csv atau .xlsx tanpa fallback template
    const rawCsvText = await this.extractTabularText(file);
    const schemaCheck = this.parsePreview(rawCsvText);
    if (!schemaCheck.isValid) {
      throw new Error(schemaCheck.error || 'Format kolom berkas tidak sesuai skema SRS 4.2.');
    }

    const parsedAll = this.parseAllRows(rawCsvText);
    const existingApplicants = MockApplicantService.getAllApplicants();
    const newBatchId = `BATCH-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`;

    const { newApplicants, newPairs, skippedRows, skippedDetails } = FuzzyAnalysisEngine.analyzeBatchRows(
      parsedAll.rows,
      existingApplicants,
      newBatchId,
      (p, t, k) => MockApplicantService.calculateEligibilityScore(p, t, k)
    );

    const flaggedCount = newApplicants.filter(a => a.status === 'flagged').length;
    const cleanCount = newApplicants.length - flaggedCount;

    const batches = MockApplicantService.getAllBatches();
    const newBatch = {
      id: newBatchId,
      name: `Unggahan: ${FuzzyAnalysisEngine.sanitizeCell(file?.name || 'usulan.csv')}`,
      file_name: FuzzyAnalysisEngine.sanitizeCell(file?.name || 'usulan.csv'),
      file_size: `${((file?.size || 0) / 1024).toFixed(1)} KB`,
      total_rows: parsedAll.totalRows,
      imported_rows: newApplicants.length,
      skipped_rows: skippedRows,
      created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
      status: 'completed'
    };
    batches.unshift(newBatch);
    localStorage.setItem('sigap_batches_data', JSON.stringify(batches));

    const mergedApplicants = [...newApplicants, ...existingApplicants];
    MockApplicantService.saveApplicants(mergedApplicants);

    if (newPairs.length > 0) {
      const existingPairs = MockApplicantService.getAllDuplicatePairs();
      MockApplicantService.saveDuplicatePairs([...newPairs, ...existingPairs]);
    }

    // Persist ke Supabase PostgreSQL (batch -> applicants -> duplicate_pairs)
    if (SupabaseClient.isEnabled()) {
      SupabaseClient.insert('import_batches', [{
        id: newBatch.id,
        user_id: 'USR-001',
        file_name: newBatch.file_name,
        status: 'completed',
        progress: 100,
        total_rows: newBatch.total_rows,
        imported_rows: newBatch.imported_rows,
        skipped_rows: newBatch.skipped_rows,
        analyzed_at: new Date().toISOString()
      }])
        .then(() => MockApplicantService.syncApplicantsToSupabase(newApplicants))
        .then(() => MockApplicantService.syncPairsToSupabase(newPairs))
        .catch(err => console.warn('[SIGAP] Gagal simpan batch ke Supabase:', err.message));
    }

    return {
      success: true,
      batchId: newBatchId,
      totalRows: parsedAll.totalRows,
      importedRows: newApplicants.length,
      skippedRows,
      skippedDetails,
      flaggedRows: flaggedCount,
      flaggedCount,
      cleanCount,
      message: 'Unggah dan analisis dataset berhasil diselesaikan.'
    };
  }

  /** Parse seluruh baris CSV (maks 5.000 baris sesuai SRS 4.1) */
  static parseAllRows(content) {
    const lines = String(content || '').trim().split(/\r?\n/).filter(l => l.trim().length > 0);
    if (lines.length < 2) return { headers: [], rows: [], totalRows: 0 };
    const delimiter = lines[0].includes(';') ? ';' : ',';
    const headers = this.splitCsvLine(lines[0], delimiter).map(h => h.replace(/^["']|["']$/g, '').toLowerCase());
    const maxRows = Math.min(lines.length, 5001);
    const rows = [];
    for (let i = 1; i < maxRows; i++) {
      const vals = this.splitCsvLine(lines[i], delimiter).map(v => FuzzyAnalysisEngine.sanitizeCell(v));
      const obj = {};
      headers.forEach((h, idx) => { obj[h] = vals[idx] || ''; });
      rows.push(obj);
    }
    return { headers, rows, totalRows: rows.length };
  }
}

