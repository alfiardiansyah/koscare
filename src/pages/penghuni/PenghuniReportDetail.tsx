import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AppLayout } from '../../components/AppLayout';
import { StatusBadge } from '../../components/Badges';
import { PhotoPreview } from '../../components/PhotoPreview';
import { useApp } from '../../context/AppContext';
import { addReportComment, fetchReportDetail, submitServiceRating } from '../../lib/dataService';
import { formatTanggalIndo } from '../../lib/date';
import type { Report, ReportComment, ReportStatusHistory } from '../../types/database';

export const PenghuniReportDetail: React.FC = () => {
  const { id } = useParams();
  const reportId = Number(id);
  const { profile, isFeatureEnabled } = useApp();

  const [report, setReport] = useState<Report | null>(null);
  const [history, setHistory] = useState<ReportStatusHistory[]>([]);
  const [comments, setComments] = useState<ReportComment[]>([]);
  const [pesan, setPesan] = useState('');
  const [rating, setRating] = useState(5);
  const [ulasan, setUlasan] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!reportId) return;
    const res = await fetchReportDetail(reportId);
    setReport(res.report);
    setHistory(res.history);
    setComments(res.comments);
    setLoading(false);
  }, [reportId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!report || !profile || !pesan.trim()) return;
    const res = await addReportComment(report, profile, pesan.trim());
    if (!res.error) {
      setPesan('');
      setMessage('Tanggapan Anda berhasil dikirimkan.');
      await loadData();
    }
  };

  const handleRating = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!report || !profile) return;
    const res = await submitServiceRating(report, profile.id, rating, ulasan.trim());
    if (!res.error) {
      setMessage('Terima kasih! Ulasan dan penilaian layanan Anda berhasil disimpan.');
      await loadData();
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <p className="py-12 text-center text-sm text-[#6b6684]">Memuat detail laporan...</p>
      </AppLayout>
    );
  }

  if (!report) {
    return (
      <AppLayout>
        <div className="rounded-2xl border border-[#e9e5f5] bg-white p-8 text-center">
          <h1 className="text-lg font-bold">Laporan Tidak Ditemukan</h1>
          <Link to="/penghuni/laporan-saya" className="mt-3 inline-block text-sm font-semibold text-[var(--primary-color)]">
            Kembali ke Daftar Laporan
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link to="/penghuni/laporan-saya" className="text-xs font-semibold text-[#6b6684] hover:underline">
            ← Kembali ke Daftar Laporan
          </Link>
          <h1 className="mt-1 text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">{report.judul}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#6b6684]">
            <span className="font-mono font-bold text-[#1e1b4b]">{report.nomor_laporan}</span>
            <span>·</span>
            <span>Kategori: {report.kategori?.nama || '-'}</span>
            <span>·</span>
            <span>Lokasi: {report.lokasi}</span>
          </div>
        </div>
        <StatusBadge status={report.status} large />
      </div>

      {message && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {message}
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <section className="rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold">Deskripsi Kerusakan</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm text-[#1e1b4b]">{report.deskripsi}</p>
            <PhotoPreview path={report.foto_path} alt="Foto Kondisi Kerusakan" label="Foto Kondisi Kerusakan Awal:" />
          </section>

          {isFeatureEnabled('jadwal_teknisi') && report.teknisi && (
            <section className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
              <h2 className="text-base font-bold text-blue-900">Petugas Teknisi Ditugaskan</h2>
              <p className="mt-1.5 text-sm">
                <strong>Nama Teknisi:</strong> {report.teknisi.nama_lengkap}
              </p>
              {report.jadwal_kunjungan && (
                <p className="mt-1 text-sm">
                  <strong>Estimasi Kunjungan:</strong> {formatTanggalIndo(report.jadwal_kunjungan)}
                </p>
              )}
              {report.catatan_pengelola && (
                <p className="mt-1 text-xs text-slate-700">
                  <strong>Catatan Pengelola:</strong> {report.catatan_pengelola}
                </p>
              )}
            </section>
          )}

          {report.status === 'Selesai' && (
            <section className="rounded-2xl border border-[#e9e5f5] border-l-4 border-l-emerald-500 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-emerald-700">Perbaikan Selesai Dilakukan</h2>
              <p className="mt-1 text-sm">
                <strong>Tanggal Selesai:</strong> {formatTanggalIndo(report.tanggal_penyelesaian)}
              </p>
              <div className="mt-3 rounded-xl bg-slate-50 p-3.5 text-sm">
                <strong>Catatan Pekerjaan Fisik Teknisi:</strong>
                <p className="mt-1">{report.catatan_penyelesaian || 'Perbaikan telah selesai diperiksa dan berfungsi baik.'}</p>
              </div>
              <PhotoPreview path={report.foto_perbaikan_path} alt="Foto Bukti Perbaikan" label="Foto Bukti Hasil Perbaikan:" />

              {isFeatureEnabled('penilaian_layanan') && (
                <div className="mt-5 border-t border-[#e9e5f5] pt-4">
                  <h3 className="text-sm font-bold">Penilaian Layanan & Ulasan Anda</h3>
                  {report.rating ? (
                    <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                      <span className="text-base font-extrabold text-amber-700">
                        ★ {report.rating.rating}/5 Bintang
                      </span>
                      {report.rating.ulasan && <p className="mt-1 text-sm">{report.rating.ulasan}</p>}
                    </div>
                  ) : (
                    <form onSubmit={handleRating} className="mt-3 space-y-3">
                      <div>
                        <label htmlFor="rating-select" className="mb-1 block text-xs font-semibold">
                          Beri Bintang Kepuasan (1-5)
                        </label>
                        <select
                          id="rating-select"
                          value={rating}
                          onChange={(e) => setRating(Number(e.target.value))}
                          className="min-h-[44px] w-full max-w-xs rounded-xl border border-[#e9e5f5] bg-white px-3 text-sm"
                        >
                          <option value={5}>★★★★★ (5 - Sangat Puas)</option>
                          <option value={4}>★★★★☆ (4 - Puas)</option>
                          <option value={3}>★★★☆☆ (3 - Cukup)</option>
                          <option value={2}>★★☆☆☆ (2 - Kurang Puas)</option>
                          <option value={1}>★☆☆☆☆ (1 - Sangat Kecewa)</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="rating-ulasan" className="mb-1 block text-xs font-semibold">
                          Ulasan Anda (Opsional)
                        </label>
                        <textarea
                          id="rating-ulasan"
                          rows={2}
                          value={ulasan}
                          onChange={(e) => setUlasan(e.target.value)}
                          placeholder="Tuliskan pengalaman Anda terhadap kecepatan dan hasil perbaikan teknisi..."
                          className="w-full rounded-xl border border-[#e9e5f5] p-3 text-sm"
                        />
                      </div>
                      <button
                        type="submit"
                        className="touch-target rounded-xl bg-[var(--btn-color)] px-4 py-2 text-xs font-bold text-white"
                      >
                        Kirim Penilaian
                      </button>
                    </form>
                  )}
                </div>
              )}
            </section>
          )}

          {report.status === 'Ditolak' && (
            <section className="rounded-2xl border border-[#e9e5f5] border-l-4 border-l-rose-500 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-rose-700">Laporan Ditolak</h2>
              <p className="mt-2 text-sm">
                <strong>Alasan Penolakan:</strong> {report.alasan_penolakan}
              </p>
            </section>
          )}

          {/* Comments */}
          <section className="rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold">Komunikasi & Catatan Tanggapan</h2>
            <div className="mt-3 max-h-96 space-y-3 overflow-y-auto">
              {comments.length === 0 ? (
                <p className="text-xs text-[#6b6684]">Belum ada pesan dalam riwayat diskusi ini.</p>
              ) : (
                comments.map((c) => {
                  const mine = c.user_id === profile?.id;
                  return (
                    <div
                      key={c.id}
                      className={`rounded-xl border p-3 text-sm ${
                        mine
                          ? 'ml-4 border-teal-200 bg-teal-50'
                          : 'mr-4 border-[#e9e5f5] bg-slate-50'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <strong>
                          {c.user?.nama_lengkap || 'Pengguna'} ({c.user?.role || '-'})
                        </strong>
                        <span className="text-[#6b6684]">{formatTanggalIndo(c.created_at)}</span>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap">{c.pesan}</p>
                    </div>
                  );
                })
              )}
            </div>

            {report.status !== 'Selesai' && report.status !== 'Ditolak' && (
              <form onSubmit={handleComment} className="mt-4 space-y-2.5">
                <label htmlFor="comment-box" className="block text-xs font-semibold">
                  Kirim Tanggapan ke Pengelola / Teknisi
                </label>
                <textarea
                  id="comment-box"
                  rows={2}
                  value={pesan}
                  onChange={(e) => setPesan(e.target.value)}
                  placeholder="Tuliskan konfirmasi waktu luang di kamar atau pertanyaan Anda..."
                  required
                  className="w-full rounded-xl border border-[#e9e5f5] p-3 text-sm"
                />
                <button
                  type="submit"
                  className="touch-target rounded-xl bg-[var(--btn-color)] px-4 py-2 text-xs font-bold text-white"
                >
                  Kirim Pesan
                </button>
              </form>
            )}
          </section>
        </div>

        {/* Status Timeline */}
        <aside className="rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm h-fit">
          <h2 className="text-base font-bold">Tahapan Status Penanganan</h2>
          <div className="mt-4 space-y-4 border-l-2 border-[#e9e5f5] pl-4">
            {history.map((h) => (
              <div key={h.id} className="relative">
                <span className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[var(--primary-color)]" />
                <StatusBadge status={h.status} />
                <p className="mt-1 text-xs text-[#6b6684]">
                  Oleh: {h.user?.nama_lengkap || '-'} ({h.user?.role || '-'})
                </p>
                {h.catatan && <p className="mt-1 text-xs text-[#1e1b4b]">{h.catatan}</p>}
                <span className="mt-1 block text-[11px] text-[#6b6684]">
                  {formatTanggalIndo(h.created_at)}
                </span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </AppLayout>
  );
};
