/**
 * MockUploadService
 * Simulasi unggah berkas usulan bansos (CSV/XLSX),
 * validasi skema kolom, simulasi proses 2-tahap, dan pembuatan batch baru.
 * Sesuai SRS 4.1, 4.2, 4.3, 8.3
 */

import { MockApplicantService } from './MockApplicantService.js';
import { MOCK_CSV_TEMPLATE } from '../Data/mockDataset.js';

export class MockUploadService {
  static getCsvTemplate() {
    return MOCK_CSV_TEMPLATE;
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
    const rawHeaders = headerLine.split(delimiter).map(h => h.trim().replace(/^["']|["']$/g, '').toLowerCase());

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
      const values = lines[i].split(delimiter).map(v => v.trim().replace(/^["']|["']$/g, ''));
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

    // Generate batch baru ke local storage
    const newBatchId = `BATCH-${new Date().getFullYear()}-${Date.now().toString().slice(-3)}`;
    const batches = MockApplicantService.getAllBatches();
    const newBatch = {
      id: newBatchId,
      name: `Unggahan Mandiri: ${file.name}`,
      file_name: file.name,
      file_size: `${(file.size / 1024).toFixed(1)} KB`,
      total_rows: 5,
      imported_rows: 5,
      skipped_rows: 0,
      created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
      status: 'completed'
    };
    batches.unshift(newBatch);
    localStorage.setItem('sigap_batches_data', JSON.stringify(batches));

    // Menambahkan beberapa data sample hasil upload agar interaktif
    const applicants = MockApplicantService.getAllApplicants();
    const simulatedNewItems = [
      {
        id: `APP-NEW-${Date.now().toString().slice(-3)}-1`,
        batch_id: newBatchId,
        row_number: 1,
        nik: '3578161102930016',
        nama: 'Kuswanto Basuki',
        nama_norm: 'kuswanto basuki',
        alamat: 'Jl. Wonokromo No. 14 RT 03 RW 02',
        alamat_norm: 'jalan wonokromo 14 rt 3 rw 2',
        rt: '03',
        rw: '02',
        no_kk: '3578160000000016',
        pendapatan_bulanan: 500000,
        jumlah_tanggungan: 3,
        kondisi_rumah: 'tidak_permanen',
        sumber_data: 'Unggahan Baru',
        eligibility_score: 90,
        score_breakdown: {
          pendapatan: { score: 40, max: 40, detail: 'Rp 500.000 (<= 500rb: 40 poin)' },
          tanggungan: { score: 15, max: 25, detail: '3 Tanggungan: 15 poin' },
          rumah: { score: 35, max: 35, detail: 'Tidak Permanen: 35 poin' }
        },
        flag_reasons: [],
        status: 'clean',
        duplicate_with_id: null,
        similarity_score: 0,
        merged_into_id: null,
        created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
      },
      {
        id: `APP-NEW-${Date.now().toString().slice(-3)}-2`,
        batch_id: newBatchId,
        row_number: 2,
        nik: '3578171102930017',
        nama: 'Kuswanto B.',
        nama_norm: 'kuswanto basuki',
        alamat: 'Jalan Wonokromo 14 RT 3 RW 2',
        alamat_norm: 'jalan wonokromo 14 rt 3 rw 2',
        rt: '03',
        rw: '02',
        no_kk: '3578160000000016',
        pendapatan_bulanan: 500000,
        jumlah_tanggungan: 3,
        kondisi_rumah: 'tidak_permanen',
        sumber_data: 'Unggahan Baru',
        eligibility_score: 90,
        score_breakdown: {
          pendapatan: { score: 40, max: 40, detail: 'Rp 500.000: 40 poin' },
          tanggungan: { score: 15, max: 25, detail: '3 Tanggungan: 15 poin' },
          rumah: { score: 35, max: 35, detail: 'Tidak Permanen: 35 poin' }
        },
        flag_reasons: ['DUPLICATE_STRONG'],
        status: 'flagged',
        duplicate_with_id: `APP-NEW-${Date.now().toString().slice(-3)}-1`,
        similarity_score: 0.91,
        merged_into_id: null,
        created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
      }
    ];

    simulatedNewItems.forEach(item => applicants.unshift(item));
    MockApplicantService.saveApplicants(applicants);

    return {
      success: true,
      batchId: newBatchId,
      totalRows: 5,
      importedRows: 5,
      skippedRows: 0,
      flaggedCount: 1,
      cleanCount: 4,
      message: 'Unggah dan analisis dataset berhasil diselesaikan.'
    };
  }
}

