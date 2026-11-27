import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AppLayout } from '../../components/AppLayout';
import { StatusBadge } from '../../components/Badges';
import { PhotoPreview } from '../../components/PhotoPreview';
import { useApp } from '../../context/AppContext';
import { completeWork, fetchReportDetail, startWork } from '../../lib/dataService';
import { formatTanggalIndo } from '../../lib/date';
import type { Report } from '../../types/database';

export const TeknisiTaskDetail: React.FC = () => {
  const { id } = useParams();
  const reportId = Number(id);
  const { profile } = useApp();

  const [task, setTask] = useState<Report | null>(null);
  const [catatan, setCatatan] = useState('');
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadTask = useCallback(async () => {
    if (!reportId) return;
    const res = await fetchReportDetail(reportId);
    setTask(res.report);
    setLoading(false);
  }, [reportId]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  const handleStart = async () => {
    if (!task || !profile) return;
    setError('');
    setSubmitting(true);
    try {
      const res = await startWork(task, profile);
      if (res.error) setError(res.error);
      else {
        setMessage('Status pekerjaan diperbarui menjadi Sedang dikerjakan.');
        await loadTask();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task || !profile) return;
    setError('');
    if (!catatan.trim()) {
      setError('Catatan pengerjaan fisik wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await completeWork(task, profile, catatan.trim(), fotoFile);
      if (res.error) setError(res.error);
      else {
        setMessage('Pekerjaan perbaikan berhasil ditandai Selesai!');
        await loadTask();
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <p className="py-12 text-center text-sm text-[#6b6684]">Memuat detail tugas...</p>
      </AppLayout>
    );
  }

  if (!task) {
    return (
      <AppLayout>
        <div className="rounded-2xl border border-[#e9e5f5] bg-white p-8 text-center">
          <h1 className="text-lg font-bold">Tugas Tidak Ditemukan</h1>
          <Link to="/teknisi/dashboard" className="mt-3 inline-block text-sm font-semibold text-[var(--primary-color)]">
            Kembali ke Dashboard
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link to="/teknisi/dashboard" className="text-xs font-semibold text-[#6b6684] hover:underline">
            ← Kembali ke Daftar Tugas
          </Link>
          <h1 className="mt-1 text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">{task.judul}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#6b6684]">
            <strong className="font-mono text-[#1e1b4b]">{task.nomor_laporan}</strong>
            <span>·</span>
            <span>Kamar {task.nomor_kamar || '-'} ({task.lokasi})</span>
            <span>·</span>
            <span>Penghuni: {task.pelapor?.nama_lengkap || '-'}</span>
          </div>
        </div>
        <StatusBadge status={task.status} large />
      </div>

      {message && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
          {error}
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <section className="rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold">Detail Kerusakan dari Penghuni</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm">{task.deskripsi}</p>
            <PhotoPreview path={task.foto_path} alt="Foto Kondisi Kerusakan" label="Foto Kondisi Kerusakan:" />
          </section>

          <section className="rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold">Status Pengerjaan</h2>

            {task.status === 'Dijadwalkan' && (
              <div className="mt-3 rounded-xl border border-[#e9e5f5] p-4">
                <p className="text-sm text-[#6b6684]">
                  Tekan tombol di bawah jika Anda sudah tiba di lokasi kos dan mulai melakukan penanganan.
                </p>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleStart}
                  className="touch-target mt-3 rounded-xl bg-[var(--btn-color)] px-5 py-2.5 text-sm font-bold text-white"
                >
                  Mulai Pengerjaan Fisik
                </button>
              </div>
            )}

            {task.status === 'Sedang dikerjakan' && (
              <form onSubmit={handleComplete} className="mt-3 space-y-4 rounded-xl border border-[#e9e5f5] p-4">
                <h3 className="text-sm font-bold">Konfirmasi Penyelesaian Pekerjaan</h3>
                <div>
                  <label htmlFor="tek-catatan" className="mb-1 block text-xs font-semibold">
                    Catatan Tindakan Fisik & Sparepart yang Diganti
                  </label>
                  <textarea
                    id="tek-catatan"
                    rows={3}
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                    placeholder="Contoh: Kran wastafel lama dibongkar, seal tape diganti..."
                    required
                    className="w-full rounded-xl border border-[#e9e5f5] p-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="tek-foto" className="mb-1 block text-xs font-semibold">
                    Unggah Foto Bukti Hasil Perbaikan Selesai (Opsional)
                  </label>
                  <input
                    id="tek-foto"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => setFotoFile(e.target.files?.[0] || null)}
                    className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="touch-target rounded-xl bg-[var(--btn-color)] px-5 py-2.5 text-sm font-bold text-white"
                >
                  {submitting ? 'Menyimpan...' : '✓ Tandai Pekerjaan Selesai'}
                </button>
              </form>
            )}

            {task.status === 'Selesai' && (
              <div className="mt-3 rounded-xl bg-emerald-50 p-4 text-emerald-900">
                <p className="text-sm font-bold">
                  ✓ Tugas ini telah tuntas diselesaikan pada {formatTanggalIndo(task.tanggal_penyelesaian)}
                </p>
                <p className="mt-1 text-sm">{task.catatan_penyelesaian}</p>
                <PhotoPreview path={task.foto_perbaikan_path} alt="Foto Hasil Perbaikan" />
              </div>
            )}
          </section>
        </div>

        <aside className="h-fit rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold">Kontak Penghuni & Kos</h2>
          <div className="mt-3 space-y-2.5 text-sm">
            <div className="flex justify-between border-b border-[#e9e5f5] pb-2">
              <span className="text-[#6b6684]">Nama:</span>
              <strong>{task.pelapor?.nama_lengkap || '-'}</strong>
            </div>
            <div className="flex justify-between border-b border-[#e9e5f5] pb-2">
              <span className="text-[#6b6684]">Kamar:</span>
              <strong>Kamar {task.nomor_kamar || '-'}</strong>
            </div>
            <div className="flex justify-between border-b border-[#e9e5f5] pb-2">
              <span className="text-[#6b6684]">WhatsApp:</span>
              <strong>{task.pelapor?.nomor_telepon || '-'}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6b6684]">Jadwal:</span>
              <strong>{task.jadwal_kunjungan ? formatTanggalIndo(task.jadwal_kunjungan) : 'Segera'}</strong>
            </div>
          </div>
        </aside>
      </div>
    </AppLayout>
  );
};
