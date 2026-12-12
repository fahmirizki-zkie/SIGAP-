/**
 * Modals Component
 * Menangani modal verifikasi: Hapus (Delete), Gabung (Merge), Setujui (Approve),
 * dan Detail Riwayat Audit Trail.
 * Sesuai SRS 5.2, 6.6, 6.7, 8.3
 */

import { MockApplicantService } from '../../../app/MockServices/MockApplicantService.js';
import { MockVerificationService } from '../../../app/MockServices/MockVerificationService.js';
import { FuzzyAnalysisEngine } from '../../../app/Services/FuzzyAnalysisEngine.js';
import { Toast } from './Toast.js';

export class Modals {
  /**
   * Menutup modal yang sedang terbuka
   */
  static close() {
    const overlay = document.getElementById('sigap-modal-overlay');
    if (overlay) overlay.remove();
  }

  /**
   * Modal 1: Hapus Data (Soft Delete) - SRS BR-07
   */
  static openDeleteModal(applicant, onSuccess) {
    this.close();

    const overlay = document.createElement('div');
    overlay.id = 'sigap-modal-overlay';
    overlay.className = 'modal-overlay';

    overlay.innerHTML = `
      <div class="modal-content" style="max-width: 520px;">
        <div class="modal-header">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 36px; height: 36px; border-radius: 8px; background: #fee2e2; display: flex; align-items: center; justify-content: center; color: #dc2626;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </div>
            <div>
              <h3>Hapus Calon Penerima Bansos</h3>
              <p style="font-size: 12px; color: #64748b;">Aksi ini akan menandai status data menjadi Dihapus (Soft Delete).</p>
            </div>
          </div>
          <button id="btn-close-modal" style="background:none; border:none; color:#94a3b8; font-size:20px; cursor:pointer;">&times;</button>
        </div>

        <div class="modal-body">
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; margin-bottom: 16px;">
            <div style="font-size: 14px; font-weight: 700; color: #0f172a;">${applicant.nama}</div>
            <div style="font-size: 12px; color: #64748b; font-family: monospace; margin-top: 2px;">
              NIK: ${MockApplicantService.maskNik(applicant.nik)} • Alamat: ${applicant.alamat} (RT ${applicant.rt}/RW ${applicant.rw})
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Alasan Penghapusan <span style="color:#ef4444;">*</span></label>
            <select id="delete-reason-select" class="form-select">
              <option value="">-- Pilih Alasan Resmi Penghapusan --</option>
              <option value="Mampu secara ekonomi / tidak memenuhi syarat kriteria bansos">Mampu secara ekonomi / tidak memenuhi syarat kriteria bansos</option>
              <option value="NIK terkonfirmasi ganda fiktif setelah pengecekan lapangan">NIK terkonfirmasi ganda fiktif setelah pengecekan lapangan</option>
              <option value="Warga yang bersangkutan telah meninggal dunia">Warga yang bersangkutan telah meninggal dunia</option>
              <option value="Warga telah pindah domisili ke luar desa/kelurahan">Warga telah pindah domisili ke luar desa/kelurahan</option>
              <option value="Duplikasi usulan dari sumber RT/RW yang tidak valid">Duplikasi usulan dari sumber RT/RW yang tidak valid</option>
              <option value="Lainnya">Alasan Lainnya (Tuliskan di catatan)</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Catatan Verifikator (Opsional)</label>
            <textarea id="delete-notes" class="form-textarea" rows="3" placeholder="Masukkan catatan temuan verifikasi fisik di lapangan atau nomor surat keterangan..."></textarea>
          </div>

          <div style="font-size: 11.5px; color: #64748b; background: #fffbeb; padding: 10px; border-radius: 6px; border: 1px solid #fef3c7;">
            Catatan: Penghapusan data dapat ditelusuri kembali pada menu Riwayat Verifikasi dan dapat dipulihkan oleh Administrator jika terjadi kekeliruan.
          </div>
        </div>

        <div class="modal-footer">
          <button id="btn-cancel-delete" class="btn btn-outline">Batal</button>
          <button id="btn-confirm-delete" class="btn btn-danger">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            Konfirmasi Hapus Data
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const closeHandler = () => this.close();
    overlay.querySelector('#btn-close-modal').addEventListener('click', closeHandler);
    overlay.querySelector('#btn-cancel-delete').addEventListener('click', closeHandler);

    overlay.querySelector('#btn-confirm-delete').addEventListener('click', () => {
      const reasonSelect = overlay.querySelector('#delete-reason-select').value;
      const notes = overlay.querySelector('#delete-notes').value;

      if (!reasonSelect) {
        Toast.danger('Harap pilih alasan resmi penghapusan data.');
        return;
      }

      try {
        MockVerificationService.deleteApplicant(applicant.id, reasonSelect, notes);
        Toast.success(`Data ${applicant.nama} berhasil dihapus dari daftar aktif.`);
        this.close();
        if (onSuccess) onSuccess();
      } catch (err) {
        Toast.danger(err.message || 'Gagal menghapus data.');
      }
    });
  }

  /**
   * Modal 2: Setujui Data (Bypass / Approve) - SRS BR-07
   */
  static openApproveModal(applicant, onSuccess) {
    this.close();

    const overlay = document.createElement('div');
    overlay.id = 'sigap-modal-overlay';
    overlay.className = 'modal-overlay';

    overlay.innerHTML = `
      <div class="modal-content" style="max-width: 520px;">
        <div class="modal-header">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 36px; height: 36px; border-radius: 8px; background: #dcfce7; display: flex; align-items: center; justify-content: center; color: #166534;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
            </div>
            <div>
              <h3>Setujui Calon Penerima Bansos</h3>
              <p style="font-size: 12px; color: #64748b;">Nyatakan data sah dan loloskan dari indikasi peringatan sistem.</p>
            </div>
          </div>
          <button id="btn-close-modal" style="background:none; border:none; color:#94a3b8; font-size:20px; cursor:pointer;">&times;</button>
        </div>

        <div class="modal-body">
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; margin-bottom: 16px;">
            <div style="font-size: 14px; font-weight: 700; color: #0f172a;">${applicant.nama}</div>
            <div style="font-size: 12px; color: #64748b; font-family: monospace; margin-top: 2px;">
              NIK: ${MockApplicantService.maskNik(applicant.nik)} • Skor Saat Ini: ${applicant.eligibility_score}/100
            </div>
            <div style="font-size: 12px; color: #b45309; margin-top: 6px; font-weight: 500;">
              Peringatan aktif: ${applicant.flag_reasons.join(', ') || 'Tidak ada flag'}
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Catatan Verifikasi / Justifikasi Persetujuan (Opsional)</label>
            <textarea id="approve-notes" class="form-textarea" rows="3" placeholder="Contoh: Telah dicek langsung ke rumah warga, merupakan lansia non-produktif dan bukan orang yang sama dengan usulan RT lain..."></textarea>
          </div>

          <div style="font-size: 12px; color: #1e40af; background: #eff6ff; padding: 12px; border-radius: 6px; border: 1px solid #bfdbfe; line-height: 1.4;">
            <strong>Konfirmasi Petugas:</strong> Dengan menyetujui, Anda menyatakan bahwa calon penerima ini telah diverifikasi valid dan berhak diikutsertakan dalam usulan bantuan sosial desa.
          </div>
        </div>

        <div class="modal-footer">
          <button id="btn-cancel-approve" class="btn btn-outline">Batal</button>
          <button id="btn-confirm-approve" class="btn btn-success">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
            Setujui & Loloskan Data
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const closeHandler = () => this.close();
    overlay.querySelector('#btn-close-modal').addEventListener('click', closeHandler);
    overlay.querySelector('#btn-cancel-approve').addEventListener('click', closeHandler);

    overlay.querySelector('#btn-confirm-approve').addEventListener('click', () => {
      const notes = overlay.querySelector('#approve-notes').value;

      try {
        MockVerificationService.approveApplicant(applicant.id, notes);
        Toast.success(`Data ${applicant.nama} berhasil disetujui.`);
        this.close();
        if (onSuccess) onSuccess();
      } catch (err) {
        Toast.danger(err.message || 'Gagal menyetujui data.');
      }
    });
  }

  /**
   * Modal 3: Gabung Data (Merge Records) - SRS BR-06
   * Menampilkan dua record berdampingan, memilih primary record,
   * dan memilih nilai masing-masing atribut yang bentrok.
   */
  static openMergeModal(applicantA, applicantB, onSuccess) {
    this.close();

    const overlay = document.createElement('div');
    overlay.id = 'sigap-modal-overlay';
    overlay.className = 'modal-overlay';

    // State sementara rekonsiliasi nilai
    let primaryChoice = 'A'; // 'A' or 'B'
    let selectedValues = {
      nama: applicantA.nama,
      nik: applicantA.nik,
      alamat: applicantA.alamat,
      rt: applicantA.rt,
      rw: applicantA.rw,
      no_kk: applicantA.no_kk || applicantB.no_kk,
      pendapatan_bulanan: applicantA.pendapatan_bulanan,
      jumlah_tanggungan: applicantA.jumlah_tanggungan,
      kondisi_rumah: applicantA.kondisi_rumah,
      sumber_data: `${applicantA.sumber_data} & ${applicantB.sumber_data}`
    };

    const updatePreviewScore = () => {
      const res = MockApplicantService.calculateEligibilityScore(
        selectedValues.pendapatan_bulanan,
        selectedValues.jumlah_tanggungan,
        selectedValues.kondisi_rumah
      );
      const scoreBadge = overlay.querySelector('#merge-preview-score');
      if (scoreBadge) scoreBadge.textContent = `${res.total} / 100 Poin`;
    };

    overlay.innerHTML = `
      <div class="modal-content modal-lg">
        <div class="modal-header">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 36px; height: 36px; border-radius: 8px; background: #dbeafe; display: flex; align-items: center; justify-content: center; color: #1e40af;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="18" r="3"></circle><circle cx="6" cy="6" r="3"></circle><path d="M6 21V9a9 9 0 0 0 9 9"></path></svg>
            </div>
            <div>
              <h3>Rekonsiliasi & Penggabungan Data Ganda (Merge)</h3>
              <p style="font-size: 12px; color: #64748b;">Pilih data utama dan tentukan nilai atribut yang paling akurat untuk disimpan (SRS BR-06).</p>
            </div>
          </div>
          <button id="btn-close-modal" style="background:none; border:none; color:#94a3b8; font-size:20px; cursor:pointer;">&times;</button>
        </div>

        <div class="modal-body" style="max-height: 65vh; overflow-y: auto;">
          <!-- Pemilihan Record Utama -->
          <div style="margin-bottom: 20px; background: #f8fafc; padding: 14px; border-radius: 8px; border: 1px solid #e2e8f0;">
            <div style="font-size: 13px; font-weight: 700; color: #0f172a; margin-bottom: 8px;">1. Tentukan Record Utama (Primary):</div>
            <div style="display: flex; gap: 20px;">
              <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 13px; font-weight: 500;">
                <input type="radio" name="primary-select" value="A" checked>
                <span><strong>Record A:</strong> ${applicantA.nama} (${MockApplicantService.maskNik(applicantA.nik)})</span>
              </label>
              <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 13px; font-weight: 500;">
                <input type="radio" name="primary-select" value="B">
                <span><strong>Record B:</strong> ${applicantB.nama} (${MockApplicantService.maskNik(applicantB.nik)})</span>
              </label>
            </div>
          </div>

          <!-- Pemilihan Nilai Field Bentrok -->
          <div style="font-size: 13px; font-weight: 700; color: #0f172a; margin-bottom: 8px;">2. Pilih Nilai yang Digunakan per Kolom:</div>
          <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px;">
            <thead>
              <tr style="background: #f1f5f9; border-bottom: 1px solid #cbd5e1; text-align: left;">
                <th style="padding: 8px 10px; width: 140px;">Kolom Data</th>
                <th style="padding: 8px 10px;">Nilai Record A</th>
                <th style="padding: 8px 10px;">Nilai Record B</th>
              </tr>
            </thead>
            <tbody>
              <!-- Nama -->
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 10px; font-weight: 600;">Nama Lengkap</td>
                <td style="padding: 10px;">
                  <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                    <input type="radio" name="val_nama" value="A" checked>
                    <span>${applicantA.nama}</span>
                  </label>
                </td>
                <td style="padding: 10px;">
                  <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                    <input type="radio" name="val_nama" value="B">
                    <span>${applicantB.nama}</span>
                  </label>
                </td>
              </tr>

              <!-- NIK -->
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 10px; font-weight: 600;">NIK</td>
                <td style="padding: 10px;">
                  <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                    <input type="radio" name="val_nik" value="A" checked>
                    <span style="font-family:monospace;">${MockApplicantService.maskNik(applicantA.nik)}</span>
                  </label>
                </td>
                <td style="padding: 10px;">
                  <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                    <input type="radio" name="val_nik" value="B">
                    <span style="font-family:monospace;">${MockApplicantService.maskNik(applicantB.nik)}</span>
                  </label>
                </td>
              </tr>

              <!-- Alamat -->
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 10px; font-weight: 600;">Alamat & Wilayah</td>
                <td style="padding: 10px;">
                  <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                    <input type="radio" name="val_alamat" value="A" checked>
                    <span>${applicantA.alamat} (RT ${applicantA.rt}/RW ${applicantA.rw})</span>
                  </label>
                </td>
                <td style="padding: 10px;">
                  <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                    <input type="radio" name="val_alamat" value="B">
                    <span>${applicantB.alamat} (RT ${applicantB.rt}/RW ${applicantB.rw})</span>
                  </label>
                </td>
              </tr>

              <!-- Pendapatan -->
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 10px; font-weight: 600;">Pendapatan</td>
                <td style="padding: 10px;">
                  <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                    <input type="radio" name="val_pendapatan" value="A" checked>
                    <span>${MockApplicantService.formatRupiah(applicantA.pendapatan_bulanan)}</span>
                  </label>
                </td>
                <td style="padding: 10px;">
                  <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                    <input type="radio" name="val_pendapatan" value="B">
                    <span>${MockApplicantService.formatRupiah(applicantB.pendapatan_bulanan)}</span>
                  </label>
                </td>
              </tr>

              <!-- Tanggungan -->
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 10px; font-weight: 600;">Tanggungan</td>
                <td style="padding: 10px;">
                  <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                    <input type="radio" name="val_tanggungan" value="A" checked>
                    <span>${applicantA.jumlah_tanggungan} Orang</span>
                  </label>
                </td>
                <td style="padding: 10px;">
                  <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                    <input type="radio" name="val_tanggungan" value="B">
                    <span>${applicantB.jumlah_tanggungan} Orang</span>
                  </label>
                </td>
              </tr>

              <!-- Kondisi Rumah -->
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 10px; font-weight: 600;">Kondisi Rumah</td>
                <td style="padding: 10px;">
                  <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                    <input type="radio" name="val_rumah" value="A" checked>
                    <span>${MockApplicantService.formatKondisiRumah(applicantA.kondisi_rumah)}</span>
                  </label>
                </td>
                <td style="padding: 10px;">
                  <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                    <input type="radio" name="val_rumah" value="B">
                    <span>${MockApplicantService.formatKondisiRumah(applicantB.kondisi_rumah)}</span>
                  </label>
                </td>
              </tr>
            </tbody>
          </table>

          <!-- Pratinjau Rekalkulasi Skor -->
          <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 12px 16px; margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between;">
            <div>
              <div style="font-size: 12px; color: #1e40af; font-weight: 600;">Hasil Rekalkulasi Skor Kelayakan Penggabungan:</div>
              <div style="font-size: 11px; color: #3b82f6;">Skor dihitung otomatis berdasarkan nilai gabungan yang Anda pilih (SRS BR-06).</div>
            </div>
            <div id="merge-preview-score" style="font-size: 18px; font-weight: 800; color: #1e40af;">
              ${applicantA.eligibility_score} / 100 Poin
            </div>
          </div>

          <!-- Alasan Penggabungan -->
          <div class="form-group">
            <label class="form-label">Alasan Penggabungan <span style="color:#ef4444;">*</span></label>
            <select id="merge-reason-select" class="form-select">
              <option value="Data terdaftar ganda antar usulan RT/RW untuk orang yang sama">Data terdaftar ganda antar usulan RT/RW untuk orang yang sama</option>
              <option value="Perbedaan ejaan nama dan singkatan pada orang yang sama">Perbedaan ejaan nama dan singkatan pada orang yang sama</option>
              <option value="Pemutakhiran NIK dan alamat domisili terbaru">Pemutakhiran NIK dan alamat domisili terbaru</option>
              <option value="Lainnya">Lainnya (Tuliskan pada catatan)</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Catatan Tambahan (Opsional)</label>
            <input type="text" id="merge-notes" class="form-input" placeholder="Contoh: Telah dikonfirmasi kepada ketua RT 01 dan RW 02...">
          </div>
        </div>

        <div class="modal-footer">
          <button id="btn-cancel-merge" class="btn btn-outline">Batal</button>
          <button id="btn-confirm-merge" class="btn btn-blue">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="18" r="3"></circle><circle cx="6" cy="6" r="3"></circle><path d="M6 21V9a9 9 0 0 0 9 9"></path></svg>
            Gabungkan & Mutakhirkan Data
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    // Event listener radio buttons
    const bindRadio = (name, key, getterA, getterB) => {
      overlay.querySelectorAll(`input[name="${name}"]`).forEach(radio => {
        radio.addEventListener('change', (e) => {
          if (e.target.value === 'A') selectedValues[key] = getterA();
          else selectedValues[key] = getterB();
          updatePreviewScore();
        });
      });
    };

    bindRadio('val_nama', 'nama', () => applicantA.nama, () => applicantB.nama);
    bindRadio('val_nik', 'nik', () => applicantA.nik, () => applicantB.nik);
    bindRadio('val_alamat', 'alamat', () => applicantA.alamat, () => applicantB.alamat);
    bindRadio('val_pendapatan', 'pendapatan_bulanan', () => applicantA.pendapatan_bulanan, () => applicantB.pendapatan_bulanan);
    bindRadio('val_tanggungan', 'jumlah_tanggungan', () => applicantA.jumlah_tanggungan, () => applicantB.jumlah_tanggungan);
    bindRadio('val_rumah', 'kondisi_rumah', () => applicantA.kondisi_rumah, () => applicantB.kondisi_rumah);

    overlay.querySelectorAll('input[name="primary-select"]').forEach(r => {
      r.addEventListener('change', (e) => {
        primaryChoice = e.target.value;
      });
    });

    const closeHandler = () => this.close();
    overlay.querySelector('#btn-close-modal').addEventListener('click', closeHandler);
    overlay.querySelector('#btn-cancel-merge').addEventListener('click', closeHandler);

    overlay.querySelector('#btn-confirm-merge').addEventListener('click', () => {
      const reason = overlay.querySelector('#merge-reason-select').value;
      const notes = overlay.querySelector('#merge-notes').value;

      const primaryId = primaryChoice === 'A' ? applicantA.id : applicantB.id;
      const duplicateId = primaryChoice === 'A' ? applicantB.id : applicantA.id;

      try {
        MockVerificationService.mergeApplicants({
          primaryId,
          duplicateId,
          resolvedFields: selectedValues,
          reason,
          notes
        });
        Toast.success('Penggabungan data ganda berhasil dilaksanakan.');
        this.close();
        if (onSuccess) onSuccess();
      } catch (err) {
        Toast.danger(err.message || 'Gagal menggabungkan data.');
      }
    });
  }

  /**
   * Modal 4: Detail Riwayat Audit Trail
   */
  static openHistoryDetailModal(log) {
    this.close();

    const overlay = document.createElement('div');
    overlay.id = 'sigap-modal-overlay';
    overlay.className = 'modal-overlay';

    let actionLabel = 'Persetujuan Data';
    let actionColor = '#16a34a';
    if (log.action === 'delete') {
      actionLabel = 'Penghapusan Data';
      actionColor = '#ef4444';
    } else if (log.action === 'merge') {
      actionLabel = 'Penggabungan Data';
      actionColor = '#2563eb';
    }

    const esc = FuzzyAnalysisEngine.escapeHtml;
    const statusLabels = {
      flagged: 'Perlu Ditinjau',
      approved: 'Disetujui',
      clean: 'Tervalidasi (Bersih)',
      merged: 'Digabung',
      deleted: 'Dihapus',
      pending: 'Belum Diverifikasi'
    };
    const flagLabels = {
      NIK_DUPLICATE: 'NIK Identik',
      DUPLICATE_STRONG: 'Duplikat Kuat',
      DUPLICATE_POSSIBLE: 'Kemungkinan Duplikat',
      INCOMPLETE_DATA: 'Data Tidak Lengkap',
      LOW_SCORE: 'Skor Rendah (< 40)'
    };
    const keyLabels = {
      status: 'Status Data',
      flag_reasons: 'Penanda Sistem',
      approved_at: 'Waktu Disetujui',
      deleted_at: 'Waktu Dihapus',
      merged_into_id: 'Digabung ke ID',
      eligibility_score: 'Skor Kelayakan',
      nama: 'Nama Warga',
      nik: 'NIK',
      alamat: 'Alamat',
      notes: 'Catatan'
    };

    const formatHumanRows = (obj) => {
      if (!obj || typeof obj !== 'object') {
        return '<div style="color:#64748b; font-size:12px;">Tidak ada data.</div>';
      }
      const flat = [];
      const walk = (src, prefix = '') => {
        Object.entries(src).forEach(([k, v]) => {
          if (v === null || v === undefined || v === '') return;
          if (typeof v === 'object' && !Array.isArray(v)) {
            const groupName = k === 'primary' ? 'Data Utama' : (k === 'mergedRecord' ? 'Data Duplikat' : k);
            walk(v, `${groupName} · `);
            return;
          }
          const label = prefix + (keyLabels[k] || k.replace(/_/g, ' '));
          let display = '';
          if (k === 'status') display = statusLabels[v] || String(v);
          else if (k === 'flag_reasons' && Array.isArray(v)) {
            display = v.length ? v.map(f => flagLabels[f] || f).join(', ') : 'Tidak ada penanda';
          } else if (k === 'nik') {
            display = MockApplicantService.maskNik(String(v));
          } else {
            display = Array.isArray(v) ? v.join(', ') : String(v);
          }
          flat.push({ label, display });
        });
      };
      walk(obj);
      if (flat.length === 0) {
        return '<div style="color:#64748b; font-size:12px;">Tidak ada perubahan tercatat.</div>';
      }
      return flat.map(r => `
        <div style="display:flex; justify-content:space-between; gap:10px; padding:6px 0; border-bottom:1px solid rgba(15,23,42,0.06); font-size:12.5px;">
          <span style="color:#475569;">${esc(r.label)}</span>
          <strong style="color:#0f172a; text-align:right;">${esc(r.display)}</strong>
        </div>
      `).join('');
    };

    overlay.innerHTML = `
      <div class="modal-content" style="max-width: 640px;">
        <div class="modal-header">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 36px; height: 36px; border-radius: 10px; background: #eff6ff; display: flex; align-items: center; justify-content: center; color: ${actionColor};">
              <iconify-icon icon="solar:history-bold-duotone" width="20" height="20" aria-hidden="true"></iconify-icon>
            </div>
            <div>
              <h3>Detail Riwayat Verifikasi</h3>
              <p style="font-size: 12px; color: #64748b;">ID Entri: ${esc(log.id)} · ${esc(log.created_at)}</p>
            </div>
          </div>
          <button id="btn-close-modal" style="background:none; border:none; color:#94a3b8; font-size:20px; cursor:pointer;">&times;</button>
        </div>

        <div class="modal-body">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; font-size: 13px;">
            <div style="background: #f8fafc; padding: 10px 14px; border-radius: 10px; border: 1px solid #e2e8f0;">
              <div style="font-size: 11px; color: #64748b; font-weight: 600;">PETUGAS OPERATOR</div>
              <div style="font-weight: 700; color: #0f172a; margin-top: 2px;">${esc(log.operator_name)}</div>
              <div style="font-size: 11px; color: #64748b;">NIP: ${esc(log.user_id)}</div>
            </div>
            <div style="background: #f8fafc; padding: 10px 14px; border-radius: 10px; border: 1px solid #e2e8f0;">
              <div style="font-size: 11px; color: #64748b; font-weight: 600;">TINDAKAN DILAKUKAN</div>
              <div style="font-weight: 700; color: ${actionColor}; margin-top: 2px;">${actionLabel}</div>
              <div style="font-size: 11px; color: #64748b;">Warga: ${esc(log.applicant_name)}</div>
            </div>
          </div>

          <div style="margin-bottom: 16px;">
            <div style="font-size: 12px; font-weight: 700; color: #334155; margin-bottom: 6px;">Alasan &amp; Catatan Operator:</div>
            <div style="background: #ffffff; padding: 12px 14px; border-radius: 10px; border: 1px solid #e2e8f0; font-size: 13px; color: #0f172a; line-height: 1.5;">
              ${esc(log.reason)}
            </div>
          </div>

          <div style="margin-bottom: 12px;">
            <div style="font-size: 12px; font-weight: 700; color: #334155; margin-bottom: 8px;">Ringkasan Perubahan Data:</div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
              <div style="background: #fef2f2; border: 1px solid #fecaca; padding: 12px 14px; border-radius: 12px;">
                <div style="font-size: 11px; color: #991b1b; font-weight: 700; margin-bottom: 6px; text-transform: uppercase;">Sebelum Verifikasi</div>
                ${formatHumanRows(log.before)}
              </div>
              <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 12px 14px; border-radius: 12px;">
                <div style="font-size: 11px; color: #166534; font-weight: 700; margin-bottom: 6px; text-transform: uppercase;">Sesudah Verifikasi</div>
                ${formatHumanRows(log.after)}
              </div>
            </div>
          </div>

          <details style="font-size: 11.5px; color: #64748b; margin-top: 8px;">
            <summary style="cursor: pointer; font-weight: 600;">Lihat data teknis (JSON Audit NFR-06)</summary>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 8px;">
              <pre style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 8px; border-radius: 8px; font-family: monospace; overflow-x: auto; max-height: 120px;">${esc(JSON.stringify(log.before, null, 2))}</pre>
              <pre style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 8px; border-radius: 8px; font-family: monospace; overflow-x: auto; max-height: 120px;">${esc(JSON.stringify(log.after, null, 2))}</pre>
            </div>
          </details>
        </div>

        <div class="modal-footer">
          <button id="btn-close-history" class="ref-seg-btn ref-seg-sm">Tutup</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const closeHandler = () => this.close();
    overlay.querySelector('#btn-close-modal').addEventListener('click', closeHandler);
    overlay.querySelector('#btn-close-history').addEventListener('click', closeHandler);
  }
}

