/**
 * SIGAP - Sistem Deteksi Data Ganda dan Verifikasi Kelayakan Penerima Bantuan Sosial
 * Mock Dataset sesuai SRS Revisi 1.1 & FSD SIGAP
 * 
 * Data fiktif penduduk untuk simulasi frontend tanpa backend / database.
 */

export const MOCK_OPERATOR = {
  nip: '1987654321000001',
  name: 'Ahmad Fauzi, S.Kom',
  role: 'Operator Pendataan Desa',
  village: 'Desa Sukamaju, Kec. Wonokromo',
  regency: 'Kabupaten Surabaya',
  avatarUrl: null
};

export const MOCK_BATCHES = [
  {
    id: 'BATCH-2026-001',
    name: 'Usulan Warga RW 01 - RW 03 (Tahap 1)',
    file_name: 'usulan_bansos_rw01_03.csv',
    file_size: '1.2 MB',
    total_rows: 15,
    imported_rows: 15,
    skipped_rows: 0,
    created_at: '2026-11-01 08:30:00',
    status: 'completed'
  },
  {
    id: 'BATCH-2026-002',
    name: 'Usulan Susulan Warga RW 04 - RW 05 (Tahap 2)',
    file_name: 'usulan_susulan_rw04_05.xlsx',
    file_size: '850 KB',
    total_rows: 4,
    imported_rows: 4,
    skipped_rows: 0,
    created_at: '2026-11-03 14:15:00',
    status: 'completed'
  }
];

export const INITIAL_APPLICANTS = [
  {
    id: 'APP-001',
    batch_id: 'BATCH-2026-001',
    row_number: 1,
    nik: '3578011205890001',
    nama: 'Muhammad Rizki',
    nama_norm: 'muhammad rizki',
    alamat: 'Jl. Melati No. 12 RT 01 RW 02',
    alamat_norm: 'jalan melati 12 rt 1 rw 2',
    rt: '01',
    rw: '02',
    no_kk: '3578010101900001',
    pendapatan_bulanan: 600000,
    jumlah_tanggungan: 3,
    kondisi_rumah: 'semi_permanen',
    sumber_data: 'Ketua RW 02',
    eligibility_score: 67,
    score_breakdown: {
      pendapatan: { score: 32, max: 40, detail: 'Rp 600.000/bln (Rentang 500rb - 1jt)' },
      tanggungan: { score: 15, max: 25, detail: '3 Orang tanggungan' },
      rumah: { score: 20, max: 35, detail: 'Semi Permanen (Dinding bata setengah, lantai semen)' }
    },
    flag_reasons: ['DUPLICATE_STRONG', 'NIK_DUPLICATE'],
    status: 'flagged',
    duplicate_with_id: 'APP-002',
    similarity_score: 0.96,
    merged_into_id: null,
    created_at: '2026-11-01 08:31:00'
  },
  {
    id: 'APP-002',
    batch_id: 'BATCH-2026-001',
    row_number: 2,
    nik: '3578011205890001',
    nama: 'M. Riski',
    nama_norm: 'muhammad rizki',
    alamat: 'Jalan Melati 12 RT 1 RW 2',
    alamat_norm: 'jalan melati 12 rt 1 rw 2',
    rt: '01',
    rw: '02',
    no_kk: '3578010101900001',
    pendapatan_bulanan: 650000,
    jumlah_tanggungan: 3,
    kondisi_rumah: 'semi_permanen',
    sumber_data: 'Pengurus RT 01',
    eligibility_score: 67,
    score_breakdown: {
      pendapatan: { score: 32, max: 40, detail: 'Rp 650.000/bln (Rentang 500rb - 1jt)' },
      tanggungan: { score: 15, max: 25, detail: '3 Orang tanggungan' },
      rumah: { score: 20, max: 35, detail: 'Semi Permanen' }
    },
    flag_reasons: ['DUPLICATE_STRONG', 'NIK_DUPLICATE'],
    status: 'flagged',
    duplicate_with_id: 'APP-001',
    similarity_score: 0.96,
    merged_into_id: null,
    created_at: '2026-11-01 08:31:05'
  },
  {
    id: 'APP-003',
    batch_id: 'BATCH-2026-001',
    row_number: 3,
    nik: '3578024508920003',
    nama: 'Siti Aminah',
    nama_norm: 'siti aminah',
    alamat: 'Dusun Krajan RT 03 RW 01',
    alamat_norm: 'dusun krajan rt 3 rw 1',
    rt: '03',
    rw: '01',
    no_kk: '3578020202910002',
    pendapatan_bulanan: 450000,
    jumlah_tanggungan: 4,
    kondisi_rumah: 'tidak_permanen',
    sumber_data: 'PKK RW 01',
    eligibility_score: 95,
    score_breakdown: {
      pendapatan: { score: 40, max: 40, detail: 'Rp 450.000/bln (<= 500rb)' },
      tanggungan: { score: 20, max: 25, detail: '4 Orang tanggungan' },
      rumah: { score: 35, max: 35, detail: 'Tidak Permanen (Dinding anyaman bambu, lantai tanah)' }
    },
    flag_reasons: ['DUPLICATE_STRONG'],
    status: 'flagged',
    duplicate_with_id: 'APP-004',
    similarity_score: 0.89,
    merged_into_id: null,
    created_at: '2026-11-01 08:31:10'
  },
  {
    id: 'APP-004',
    batch_id: 'BATCH-2026-001',
    row_number: 4,
    nik: '3578024508920008', // 1 digit beda
    nama: 'Siti Amynah',
    nama_norm: 'siti aminah',
    alamat: 'Dsn. Krajan No. 8 RT 3 RW 1',
    alamat_norm: 'dusun krajan 8 rt 3 rw 1',
    rt: '03',
    rw: '01',
    no_kk: '3578020202910002',
    pendapatan_bulanan: 450000,
    jumlah_tanggungan: 4,
    kondisi_rumah: 'tidak_permanen',
    sumber_data: 'Kader Posyandu',
    eligibility_score: 95,
    score_breakdown: {
      pendapatan: { score: 40, max: 40, detail: 'Rp 450.000/bln (<= 500rb)' },
      tanggungan: { score: 20, max: 25, detail: '4 Orang tanggungan' },
      rumah: { score: 35, max: 35, detail: 'Tidak Permanen' }
    },
    flag_reasons: ['DUPLICATE_STRONG'],
    status: 'flagged',
    duplicate_with_id: 'APP-003',
    similarity_score: 0.89,
    merged_into_id: null,
    created_at: '2026-11-01 08:31:15'
  },
  {
    id: 'APP-005',
    batch_id: 'BATCH-2026-001',
    row_number: 5,
    nik: '3578031402770002',
    nama: 'Bambang Suryanto',
    nama_norm: 'bambang suryanto',
    alamat: 'Gang Mawar 4 RT 02 RW 05',
    alamat_norm: 'gang mawar 4 rt 2 rw 5',
    rt: '02',
    rw: '05',
    no_kk: '3578030303920003',
    pendapatan_bulanan: 1200000,
    jumlah_tanggungan: 2,
    kondisi_rumah: 'semi_permanen',
    sumber_data: 'Ketua RT 02',
    eligibility_score: 52,
    score_breakdown: {
      pendapatan: { score: 22, max: 40, detail: 'Rp 1.200.000/bln (Rentang 1jt - 2jt)' },
      tanggungan: { score: 10, max: 25, detail: '2 Orang tanggungan' },
      rumah: { score: 20, max: 35, detail: 'Semi Permanen' }
    },
    flag_reasons: ['DUPLICATE_POSSIBLE'],
    status: 'flagged',
    duplicate_with_id: 'APP-006',
    similarity_score: 0.81,
    merged_into_id: null,
    created_at: '2026-11-01 08:31:20'
  },
  {
    id: 'APP-006',
    batch_id: 'BATCH-2026-001',
    row_number: 6,
    nik: '3578031402770009',
    nama: 'B. Soeryanto',
    nama_norm: 'bambang suryanto',
    alamat: 'Gg Mawar IV RT 2 RW 5',
    alamat_norm: 'gang mawar 4 rt 2 rw 5',
    rt: '02',
    rw: '05',
    no_kk: '3578030303920003',
    pendapatan_bulanan: 1200000,
    jumlah_tanggungan: 2,
    kondisi_rumah: 'semi_permanen',
    sumber_data: 'Ketua RW 05',
    eligibility_score: 52,
    score_breakdown: {
      pendapatan: { score: 22, max: 40, detail: 'Rp 1.200.000/bln (Rentang 1jt - 2jt)' },
      tanggungan: { score: 10, max: 25, detail: '2 Orang tanggungan' },
      rumah: { score: 20, max: 35, detail: 'Semi Permanen' }
    },
    flag_reasons: ['DUPLICATE_POSSIBLE'],
    status: 'flagged',
    duplicate_with_id: 'APP-005',
    similarity_score: 0.81,
    merged_into_id: null,
    created_at: '2026-11-01 08:31:25'
  },
  {
    id: 'APP-007',
    batch_id: 'BATCH-2026-001',
    row_number: 7,
    nik: '3578045611850004',
    nama: 'Sri Wahyuni',
    nama_norm: 'sri wahyuni',
    alamat: 'Jl. Kenanga 10 RT 04 RW 02',
    alamat_norm: 'jalan kenanga 10 rt 4 rw 2',
    rt: '04',
    rw: '02',
    no_kk: '3578040404930004',
    pendapatan_bulanan: 1800000,
    jumlah_tanggungan: 3,
    kondisi_rumah: 'semi_permanen',
    sumber_data: 'Pengurus RT 04',
    eligibility_score: 57,
    score_breakdown: {
      pendapatan: { score: 22, max: 40, detail: 'Rp 1.800.000/bln (Rentang 1jt - 2jt)' },
      tanggungan: { score: 15, max: 25, detail: '3 Orang tanggungan' },
      rumah: { score: 20, max: 35, detail: 'Semi Permanen' }
    },
    flag_reasons: ['DUPLICATE_POSSIBLE'],
    status: 'flagged',
    duplicate_with_id: 'APP-008',
    similarity_score: 0.78,
    merged_into_id: null,
    created_at: '2026-11-01 08:31:30'
  },
  {
    id: 'APP-008',
    batch_id: 'BATCH-2026-001',
    row_number: 8,
    nik: '3578045611850014',
    nama: 'Ny. Sri Wahyuni',
    nama_norm: 'sri wahyuni',
    alamat: 'Jalan Kenanga No. 10 RT 4 RW 2',
    alamat_norm: 'jalan kenanga 10 rt 4 rw 2',
    rt: '04',
    rw: '02',
    no_kk: '3578040404930004',
    pendapatan_bulanan: 1800000,
    jumlah_tanggungan: 3,
    kondisi_rumah: 'semi_permanen',
    sumber_data: 'PKK RW 02',
    eligibility_score: 57,
    score_breakdown: {
      pendapatan: { score: 22, max: 40, detail: 'Rp 1.800.000/bln (Rentang 1jt - 2jt)' },
      tanggungan: { score: 15, max: 25, detail: '3 Orang tanggungan' },
      rumah: { score: 20, max: 35, detail: 'Semi Permanen' }
    },
    flag_reasons: ['DUPLICATE_POSSIBLE'],
    status: 'flagged',
    duplicate_with_id: 'APP-007',
    similarity_score: 0.78,
    merged_into_id: null,
    created_at: '2026-11-01 08:31:35'
  },
  {
    id: 'APP-009',
    batch_id: 'BATCH-2026-001',
    row_number: 9,
    nik: '3578052109880005',
    nama: 'Budi Santoso',
    nama_norm: 'budi santoso',
    alamat: 'Jl. Diponegoro 45 RT 01 RW 03',
    alamat_norm: 'jalan diponegoro 45 rt 1 rw 3',
    rt: '01',
    rw: '03',
    no_kk: '3578050505940005',
    pendapatan_bulanan: 0, // Incomplete data
    jumlah_tanggungan: 1,
    kondisi_rumah: 'tidak_permanen',
    sumber_data: 'Relawan Sosial',
    eligibility_score: 40,
    score_breakdown: {
      pendapatan: { score: 0, max: 40, detail: 'Field Pendapatan Kosong/Perlu Konfirmasi' },
      tanggungan: { score: 5, max: 25, detail: '1 Orang tanggungan' },
      rumah: { score: 35, max: 35, detail: 'Tidak Permanen' }
    },
    flag_reasons: ['INCOMPLETE_DATA'],
    status: 'flagged',
    duplicate_with_id: null,
    similarity_score: 0,
    merged_into_id: null,
    created_at: '2026-11-01 08:31:40'
  },
  {
    id: 'APP-010',
    batch_id: 'BATCH-2026-001',
    row_number: 10,
    nik: '3578066712900006',
    nama: 'Dewi Sartika',
    nama_norm: 'dewi sartika',
    alamat: 'Jl. Kartini No. 12 RT 05 RW 04',
    alamat_norm: 'jalan kartini 12 rt 5 rw 4',
    rt: '05',
    rw: '04',
    no_kk: '', // Incomplete KK
    pendapatan_bulanan: 900000,
    jumlah_tanggungan: 1,
    kondisi_rumah: 'semi_permanen',
    sumber_data: 'Ketua RW 04',
    eligibility_score: 57,
    score_breakdown: {
      pendapatan: { score: 32, max: 40, detail: 'Rp 900.000/bln (Rentang 500rb - 1jt)' },
      tanggungan: { score: 5, max: 25, detail: '1 Orang tanggungan' },
      rumah: { score: 20, max: 35, detail: 'Semi Permanen' }
    },
    flag_reasons: ['INCOMPLETE_DATA'],
    status: 'flagged',
    duplicate_with_id: null,
    similarity_score: 0,
    merged_into_id: null,
    created_at: '2026-11-01 08:31:45'
  },
  {
    id: 'APP-011',
    batch_id: 'BATCH-2026-001',
    row_number: 11,
    nik: '3578071804820007',
    nama: 'Hendra Wijaya',
    nama_norm: 'hendra wijaya',
    alamat: 'Perum Graha Indah Blok C-5 RT 02 RW 01',
    alamat_norm: 'perum graha indah blok c-5 rt 2 rw 1',
    rt: '02',
    rw: '01',
    no_kk: '3578070707960007',
    pendapatan_bulanan: 4500000,
    jumlah_tanggungan: 1,
    kondisi_rumah: 'permanen',
    sumber_data: 'Pengurus Lingkungan',
    eligibility_score: 5,
    score_breakdown: {
      pendapatan: { score: 0, max: 40, detail: 'Rp 4.500.000/bln (> 3jt: 0 poin)' },
      tanggungan: { score: 5, max: 25, detail: '1 Orang tanggungan: 5 poin' },
      rumah: { score: 0, max: 35, detail: 'Permanen (Tembok bata penuh, lantai keramik): 0 poin' }
    },
    flag_reasons: ['LOW_SCORE'],
    status: 'flagged',
    duplicate_with_id: null,
    similarity_score: 0,
    merged_into_id: null,
    created_at: '2026-11-01 08:31:50'
  },
  {
    id: 'APP-012',
    batch_id: 'BATCH-2026-001',
    row_number: 12,
    nik: '3578082903840008',
    nama: 'Agus Pratama',
    nama_norm: 'agus pratama',
    alamat: 'Jl. Pahlawan No. 77 RT 03 RW 03',
    alamat_norm: 'jalan pahlawan 77 rt 3 rw 3',
    rt: '03',
    rw: '03',
    no_kk: '3578080808970008',
    pendapatan_bulanan: 3200000,
    jumlah_tanggungan: 2,
    kondisi_rumah: 'permanen',
    sumber_data: 'Ketua RT 03',
    eligibility_score: 10,
    score_breakdown: {
      pendapatan: { score: 0, max: 40, detail: 'Rp 3.200.000/bln (> 3jt: 0 poin)' },
      tanggungan: { score: 10, max: 25, detail: '2 Orang tanggungan: 10 poin' },
      rumah: { score: 0, max: 35, detail: 'Permanen: 0 poin' }
    },
    flag_reasons: ['LOW_SCORE'],
    status: 'flagged',
    duplicate_with_id: null,
    similarity_score: 0,
    merged_into_id: null,
    created_at: '2026-11-01 08:31:55'
  },
  {
    id: 'APP-013',
    batch_id: 'BATCH-2026-001',
    row_number: 13,
    nik: '3578091101650009',
    nama: 'Supardi',
    nama_norm: 'supardi',
    alamat: 'Jl. Merak No. 3 RT 01 RW 01',
    alamat_norm: 'jalan merak 3 rt 1 rw 1',
    rt: '01',
    rw: '01',
    no_kk: '3578090909980009',
    pendapatan_bulanan: 400000,
    jumlah_tanggungan: 5,
    kondisi_rumah: 'tidak_permanen',
    sumber_data: 'Ketua RW 01',
    eligibility_score: 100,
    score_breakdown: {
      pendapatan: { score: 40, max: 40, detail: 'Rp 400.000/bln (<= 500rb: 40 poin)' },
      tanggungan: { score: 25, max: 25, detail: '>= 5 Orang tanggungan: 25 poin' },
      rumah: { score: 35, max: 35, detail: 'Tidak Permanen: 35 poin' }
    },
    flag_reasons: [],
    status: 'clean',
    duplicate_with_id: null,
    similarity_score: 0,
    merged_into_id: null,
    created_at: '2026-11-01 08:32:00'
  },
  {
    id: 'APP-014',
    batch_id: 'BATCH-2026-001',
    row_number: 14,
    nik: '3578105504710010',
    nama: 'Kartini',
    nama_norm: 'kartini',
    alamat: 'Dsn. Sumber RT 02 RW 02',
    alamat_norm: 'dusun sumber rt 2 rw 2',
    rt: '02',
    rw: '02',
    no_kk: '3578101010990010',
    pendapatan_bulanan: 450000,
    jumlah_tanggungan: 4,
    kondisi_rumah: 'tidak_permanen',
    sumber_data: 'PKK RW 02',
    eligibility_score: 95,
    score_breakdown: {
      pendapatan: { score: 40, max: 40, detail: 'Rp 450.000/bln (<= 500rb: 40 poin)' },
      tanggungan: { score: 20, max: 25, detail: '4 Orang tanggungan: 20 poin' },
      rumah: { score: 35, max: 35, detail: 'Tidak Permanen: 35 poin' }
    },
    flag_reasons: [],
    status: 'clean',
    duplicate_with_id: null,
    similarity_score: 0,
    merged_into_id: null,
    created_at: '2026-11-01 08:32:05'
  },
  {
    id: 'APP-015',
    batch_id: 'BATCH-2026-001',
    row_number: 15,
    nik: '3578112308690011',
    nama: 'Slamet Riyadi',
    nama_norm: 'slamet riyadi',
    alamat: 'Jl. Brantas No. 15 RT 04 RW 03',
    alamat_norm: 'jalan brantas 15 rt 4 rw 3',
    rt: '04',
    rw: '03',
    no_kk: '3578111111000011',
    pendapatan_bulanan: 750000,
    jumlah_tanggungan: 4,
    kondisi_rumah: 'tidak_permanen',
    sumber_data: 'Ketua RT 04',
    eligibility_score: 87,
    score_breakdown: {
      pendapatan: { score: 32, max: 40, detail: 'Rp 750.000/bln (Rentang 500rb - 1jt: 32 poin)' },
      tanggungan: { score: 20, max: 25, detail: '4 Orang tanggungan: 20 poin' },
      rumah: { score: 35, max: 35, detail: 'Tidak Permanen: 35 poin' }
    },
    flag_reasons: [],
    status: 'clean',
    duplicate_with_id: null,
    similarity_score: 0,
    merged_into_id: null,
    created_at: '2026-11-01 08:32:10'
  },
  {
    id: 'APP-016',
    batch_id: 'BATCH-2026-002',
    row_number: 1,
    nik: '3578120406800012',
    nama: 'Joko Susilo',
    nama_norm: 'joko susilo',
    alamat: 'Jl. Kenari No. 9 RT 03 RW 02',
    alamat_norm: 'jalan kenari 9 rt 3 rw 2',
    rt: '03',
    rw: '02',
    no_kk: '3578121212010012',
    pendapatan_bulanan: 1400000,
    jumlah_tanggungan: 3,
    kondisi_rumah: 'semi_permanen',
    sumber_data: 'Ketua RW 02',
    eligibility_score: 57,
    score_breakdown: {
      pendapatan: { score: 22, max: 40, detail: 'Rp 1.400.000/bln (Rentang 1jt - 2jt: 22 poin)' },
      tanggungan: { score: 15, max: 25, detail: '3 Orang tanggungan: 15 poin' },
      rumah: { score: 20, max: 35, detail: 'Semi Permanen: 20 poin' }
    },
    flag_reasons: ['LOW_SCORE'],
    status: 'approved', // Disetujui petugas manual
    duplicate_with_id: null,
    similarity_score: 0,
    merged_into_id: null,
    created_at: '2026-11-03 14:16:00'
  },
  {
    id: 'APP-017',
    batch_id: 'BATCH-2026-002',
    row_number: 2,
    nik: '3578131509740013',
    nama: 'Wahyudi Kusuma',
    nama_norm: 'wahyudi kusuma',
    alamat: 'Jl. Cendrawasih 8 RT 01 RW 05',
    alamat_norm: 'jalan cendrawasih 8 rt 1 rw 5',
    rt: '01',
    rw: '05',
    no_kk: '3578131313020013',
    pendapatan_bulanan: 1100000,
    jumlah_tanggungan: 2,
    kondisi_rumah: 'semi_permanen',
    sumber_data: 'Ketua RT 01',
    eligibility_score: 52,
    score_breakdown: {
      pendapatan: { score: 22, max: 40, detail: 'Rp 1.100.000/bln: 22 poin' },
      tanggungan: { score: 10, max: 25, detail: '2 Orang: 10 poin' },
      rumah: { score: 20, max: 35, detail: 'Semi Permanen: 20 poin' }
    },
    flag_reasons: ['DUPLICATE_STRONG'],
    status: 'merged', // Digabung ke APP-005
    duplicate_with_id: 'APP-005',
    similarity_score: 0.88,
    merged_into_id: 'APP-005',
    created_at: '2026-11-03 14:16:10'
  },
  {
    id: 'APP-018',
    batch_id: 'BATCH-2026-002',
    row_number: 3,
    nik: '3578142807750014',
    nama: 'Totok Subagyo',
    nama_norm: 'totok subagyo',
    alamat: 'Jl. Flamboyan No. 22 RT 05 RW 01',
    alamat_norm: 'jalan flamboyan 22 rt 5 rw 1',
    rt: '05',
    rw: '01',
    no_kk: '3578141414030014',
    pendapatan_bulanan: 5000000,
    jumlah_tanggungan: 0,
    kondisi_rumah: 'permanen',
    sumber_data: 'Pengurus Lingkungan',
    eligibility_score: 5,
    score_breakdown: {
      pendapatan: { score: 0, max: 40, detail: '> Rp 3.000.000: 0 poin' },
      tanggungan: { score: 5, max: 25, detail: '0 Tanggungan: 5 poin' },
      rumah: { score: 0, max: 35, detail: 'Permanen: 0 poin' }
    },
    flag_reasons: ['LOW_SCORE'],
    status: 'deleted', // Dihapus petugas
    duplicate_with_id: null,
    similarity_score: 0,
    merged_into_id: null,
    deleted_at: '2026-11-04 13:45:10',
    created_at: '2026-11-03 14:16:20'
  },
  {
    id: 'APP-019',
    batch_id: 'BATCH-2026-002',
    row_number: 4,
    nik: '3578151902870015',
    nama: 'Rahmat Hidayat',
    nama_norm: 'rahmat hidayat',
    alamat: 'Jl. Garuda No. 5 RT 02 RW 04',
    alamat_norm: 'jalan garuda 5 rt 2 rw 4',
    rt: '02',
    rw: '04',
    no_kk: '3578151515040015',
    pendapatan_bulanan: 800000,
    jumlah_tanggungan: 3,
    kondisi_rumah: 'semi_permanen',
    sumber_data: 'Ketua RW 04',
    eligibility_score: 67,
    score_breakdown: {
      pendapatan: { score: 32, max: 40, detail: 'Rp 800.000/bln (Rentang 500rb - 1jt: 32 poin)' },
      tanggungan: { score: 15, max: 25, detail: '3 Orang tanggungan: 15 poin' },
      rumah: { score: 20, max: 35, detail: 'Semi Permanen: 20 poin' }
    },
    flag_reasons: [],
    status: 'pending', // Belum dianalisis / verifikasi
    duplicate_with_id: null,
    similarity_score: 0,
    merged_into_id: null,
    created_at: '2026-11-03 14:16:30'
  }
];

export const INITIAL_DUPLICATE_PAIRS = [
  {
    id: 'PAIR-001',
    batch_id: 'BATCH-2026-001',
    applicant_a_id: 'APP-001',
    applicant_b_id: 'APP-002',
    score_nik: 1.0,
    score_nama: 0.94,
    score_alamat: 0.90,
    similarity_score: 0.96,
    level: 'strong',
    status: 'open',
    attribute_breakdown: [
      { field: 'NIK', match: true, similarity: 1.0, note: 'NIK identik 16 digit' },
      { field: 'Nama', match: false, similarity: 0.94, note: 'Singkatan: "Muhammad Rizki" vs "M. Riski"' },
      { field: 'Alamat', match: false, similarity: 0.90, note: 'Variasi singkatan: "Jl. Melati" vs "Jalan Melati"' },
      { field: 'RT/RW', match: true, similarity: 1.0, note: 'RT 01 / RW 02 identik' },
      { field: 'Nomor KK', match: true, similarity: 1.0, note: 'No KK sama persis' },
      { field: 'Pendapatan', match: false, similarity: 0.92, note: 'Rp 600.000 vs Rp 650.000 (Selisih 50rb)' }
    ]
  },
  {
    id: 'PAIR-002',
    batch_id: 'BATCH-2026-001',
    applicant_a_id: 'APP-003',
    applicant_b_id: 'APP-004',
    score_nik: 0.8, // 1 digit beda Levenshtein
    score_nama: 0.92, // Siti Aminah vs Siti Amynah (typo i/y)
    score_alamat: 0.95, // Dusun Krajan RT 03 RW 01 vs Dsn. Krajan No. 8
    similarity_score: 0.89,
    level: 'strong',
    status: 'open',
    attribute_breakdown: [
      { field: 'NIK', match: false, similarity: 0.80, note: 'Beda 1 digit akhir: ...0003 vs ...0008 (Tipografi NIK)' },
      { field: 'Nama', match: false, similarity: 0.92, note: 'Typo vokal: "Siti Aminah" vs "Siti Amynah"' },
      { field: 'Alamat', match: false, similarity: 0.95, note: '"Dusun Krajan" vs "Dsn. Krajan No. 8"' },
      { field: 'RT/RW', match: true, similarity: 1.0, note: 'RT 03 / RW 01 identik' },
      { field: 'Nomor KK', match: true, similarity: 1.0, note: 'No KK sama persis' },
      { field: 'Pendapatan', match: true, similarity: 1.0, note: 'Rp 450.000 identik' }
    ]
  },
  {
    id: 'PAIR-003',
    batch_id: 'BATCH-2026-001',
    applicant_a_id: 'APP-005',
    applicant_b_id: 'APP-006',
    score_nik: 0.6,
    score_nama: 0.85,
    score_alamat: 0.88,
    similarity_score: 0.81,
    level: 'possible',
    status: 'open',
    attribute_breakdown: [
      { field: 'NIK', match: false, similarity: 0.60, note: 'Beda 2 digit akhir (...0002 vs ...0009)' },
      { field: 'Nama', match: false, similarity: 0.85, note: '"Bambang Suryanto" vs "B. Soeryanto" (Ejaan lama)' },
      { field: 'Alamat', match: false, similarity: 0.88, note: '"Gang Mawar 4" vs "Gg Mawar IV"' },
      { field: 'RT/RW', match: true, similarity: 1.0, note: 'RT 02 / RW 05 identik' },
      { field: 'Nomor KK', match: true, similarity: 1.0, note: 'No KK sama persis' },
      { field: 'Pendapatan', match: true, similarity: 1.0, note: 'Rp 1.200.000 identik' }
    ]
  },
  {
    id: 'PAIR-004',
    batch_id: 'BATCH-2026-001',
    applicant_a_id: 'APP-007',
    applicant_b_id: 'APP-008',
    score_nik: 0.6,
    score_nama: 0.82,
    score_alamat: 0.85,
    similarity_score: 0.78,
    level: 'possible',
    status: 'open',
    attribute_breakdown: [
      { field: 'NIK', match: false, similarity: 0.60, note: 'Beda digit penanda: ...0004 vs ...0014' },
      { field: 'Nama', match: false, similarity: 0.82, note: 'Prefix gelar: "Sri Wahyuni" vs "Ny. Sri Wahyuni"' },
      { field: 'Alamat', match: false, similarity: 0.85, note: '"Jl. Kenanga 10" vs "Jalan Kenanga No. 10"' },
      { field: 'RT/RW', match: true, similarity: 1.0, note: 'RT 04 / RW 02 identik' },
      { field: 'Nomor KK', match: true, similarity: 1.0, note: 'No KK sama persis' },
      { field: 'Pendapatan', match: true, similarity: 1.0, note: 'Rp 1.800.000 identik' }
    ]
  }
];

export const INITIAL_VERIFICATION_LOGS = [
  {
    id: 'LOG-001',
    user_id: '1987654321000001',
    operator_name: 'Ahmad Fauzi, S.Kom',
    applicant_id: 'APP-016',
    applicant_name: 'Joko Susilo',
    applicant_nik: '3578120406800012',
    action: 'approve',
    reason: 'Verifikasi lapangan membuktikan warga lansia hidup sendiri dan tidak memiliki penghasilan tetap.',
    before: { status: 'flagged', flag_reasons: ['LOW_SCORE'] },
    after: { status: 'approved', notes: 'Disetujui bypass ambang batas skor oleh operator.' },
    created_at: '2026-11-04 10:15:20'
  },
  {
    id: 'LOG-002',
    user_id: '1987654321000001',
    operator_name: 'Ahmad Fauzi, S.Kom',
    applicant_id: 'APP-017',
    applicant_name: 'Wahyudi Kusuma',
    applicant_nik: '3578131509740013',
    action: 'merge',
    reason: 'Data terdaftar ganda di RT 01 dan RW 05 pengusulan warga. Disatukan ke record utama.',
    before: { status: 'flagged', merged_into_id: null },
    after: { status: 'merged', merged_into_id: 'APP-005' },
    created_at: '2026-11-04 11:30:45'
  },
  {
    id: 'LOG-003',
    user_id: '1987654321000001',
    operator_name: 'Ahmad Fauzi, S.Kom',
    applicant_id: 'APP-018',
    applicant_name: 'Totok Subagyo',
    applicant_nik: '3578142807750014',
    action: 'delete',
    reason: 'Keluarga tergolong mampu, memiliki kendaraan roda 4 dan rumah tingkat permanen.',
    before: { status: 'flagged', deleted_at: null },
    after: { status: 'deleted', deleted_at: '2026-11-04 13:45:10' },
    created_at: '2026-11-04 13:45:10'
  }
];

export const MOCK_CSV_TEMPLATE = `nik,nama,alamat,rt,rw,pendapatan_bulanan,jumlah_tanggungan,kondisi_rumah,no_kk,sumber_data
3578012345670001,Slamet Rahardjo,Jl. Mangga No. 15,01,02,450000,4,tidak_permanen,3578010000000001,Ketua RT 01
3578012345670002,Endang Sulastri,Jl. Mawar Gg. 2 No. 8,02,02,800000,3,semi_permanen,3578010000000002,Ketua RT 02
3578012345670003,Agus Salim,Dsn. Sumber Rejo RT 3 RW 1,03,01,1200000,2,semi_permanen,3578010000000003,Kader Posyandu
3578012345670004,Siti Nurhaliza,Jl. Kenanga No. 24,04,03,350000,5,tidak_permanen,3578010000000004,Ketua RW 03
3578012345670005,Bambang Hermanto,Perum Indah Blok B-3,01,04,3500000,1,permanen,3578010000000005,Pengurus RT 01`;

