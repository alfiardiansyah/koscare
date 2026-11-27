import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AppLayout } from '../../components/AppLayout';
import { StatusBadge } from '../../components/Badges';
import { PhotoPreview } from '../../components/PhotoPreview';
import { useApp } from '../../context/AppContext';
import {
  addReportComment,
  assignTechnician,
  fetchReportDetail,
  fetchTeknisiList,
  rejectReport,
  verifyReport,
  type TeknisiStats
} from '../../lib/dataService';
import { formatTanggalIndo, toDatetimeLocalValue } from '../../lib/date';
import type { Report, ReportComment, ReportStatusHistory } from '../../types/database';

export const PengelolaReportDetail: React.FC = () => {
  const { id } = useParams();
  const reportId = Number(id);
  const { profile } = useApp();

  const [report, setReport] = useState<Report | null>(null);
  const [history, setHistory] = useState<ReportStatusHistory[]>([]);
  const [comments, setComments] = useState<ReportComment[]>([]);
  const [teknisiList, setTeknisiList] = useState<TeknisiStats[]>([]);

  const [teknisiId, setTeknisiId] = useState('');
  const [jadwalKunjungan, setJadwalKunjungan] = useState('');
  const [catatanPengelola, setCatatanPengelola] = useState('');
  const [showReject, setShowReject] = useState(false);
  const [alasanPenolakan, setAlasanPenolakan] = useState('');
  const [pesan, setPesan] = useState('');

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!reportId) return;
    const [detail, techs] = await Promise.all([fetchReportDetail(reportId), fetchTeknisiList()]);
    setReport(detail.report);
    setHistory(detail.history);
    setComments(detail.comments);
    setTeknisiList(techs);
    if (detail.report) {
      setTeknisiId(detail.report.teknisi_id || '');
      setJadwalKunjungan(toDatetimeLocalValue(detail.report.jadwal_kunjungan));
      setCatatanPengelola(detail.report.catatan_pengelola || '');
    }
    setLoading(false);
  }, [reportId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleVerify = async () => {
    if (!report || !profile) return;
    setError('');
    const res = await verifyReport(report, profile);
    if (res.error) setError(res.error);
    else {
      setMessage('Laporan berhasil diverifikasi.');
      await loadData();
    }
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!report || !profile) return;
    setError('');
    if (!teknisiId) {
      setError('Pilih petugas teknisi terlebih dahulu.');
      return;
    }
    const res = await assignTechnician(report, profile, teknisiId, jadwalKunjungan, catatanPengelola.trim());
    if (res.error) setError(res.error);
    else {
      setMessage('Teknisi dan jadwal kunjungan berhasil ditetapkan.');
      await loadData();
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!report || !profile) return;
    setError('');
    if (!alasanPenolakan.trim()) {
      setError('Alasan penolakan laporan wajib diisi.');
      return;
    }
    const res = await rejectReport(report, profile, alasanPenolakan.trim());
    if (res.error) setError(res.error);
    else {
      setShowReject(false);
      setMessage('Laporan telah ditolak.');
      await loadData();
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!report || !profile || !pesan.trim()) return;
    const res = await addReportComment(report, profile, pesan.trim());
    if (!res.error) {
      setPesan('');
      setMessage('Pesan tanggapan berhasil dikirim.');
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
          <Link to="/pengelola/laporan" className="mt-3 inline-block text-sm font-semibold text-[var(--primary-color)]">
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
          <Link to="/pengelola/laporan" className="text-xs font-semibold text-[#6b6684] hover:underline">
            ← Kembali ke Daftar Laporan
          </Link>
          <h1 className="mt-1 text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">{report.judul}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#6b6684]">
            <strong className="font-mono text-[#1e1b4b]">{report.nomor_laporan}</strong>
            <span>·</span>
            <span>Pelapor: {report.pelapor?.nama_lengkap} (Kamar {report.nomor_kamar || '-'})</span>
            <span>·</span>
            <span>Kategori: {report.kategori?.nama || '-'}</span>
          </div>
        </div>
        <StatusBadge status={report.status} large />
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
            <h2 className="text-base font-bold">Deskripsi Kerusakan Fisik</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm">{report.deskripsi}</p>
            <PhotoPreview path={report.foto_path} alt="Foto Bukti Kerusakan Awal" label="Foto Bukti Kerusakan Awal:" />
          </section>

          <section className="rounded-2xl border border-stone-300 bg-stone-50 p-5">
            <h2 className="text-base font-bold">Tindakan Pengelola (Perubahan Status)</h2>

            {report.status === 'Menunggu' && (
              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleVerify}
                  className="touch-target rounded-xl bg-[var(--btn-color)] px-4 py-2 text-xs font-bold text-white"
                >
                  ✓ Verifikasi Laporan Ini
                </button>
                <button
                  type="button"
                  onClick={() => setShowReject((v) => !v)}
                  className="touch-target rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-bold text-rose-700"
                >
                  ✕ Tolak Laporan
                </button>
              </div>
            )}

            {['Menunggu', 'Diverifikasi', 'Dijadwalkan'].includes(report.status) && (
              <form onSubmit={handleAssign} className="mt-4 space-y-3 rounded-xl border border-[#e9e5f5] bg-white p-4">
                <h3 className="text-sm font-bold">Tetapkan Teknisi & Jadwal Kunjungan</h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="adm-teknisi" className="mb-1 block text-xs font-semibold">
                      Pilih Teknisi
                    </label>
                    <select
                      id="adm-teknisi"
                      value={teknisiId}
                      onChange={(e) => setTeknisiId(e.target.value)}
                      required
                      className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] bg-white px-3 text-sm"
                    >
                      <option value="">-- Pilih Teknisi --</option>
                      {teknisiList.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.nama_lengkap} ({t.keahlian || 'Umum'})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="adm-jadwal" className="mb-1 block text-xs font-semibold">
                      Jadwal Estimasi Datang
                    </label>
                    <input
                      id="adm-jadwal"
                      type="datetime-local"
                      value={jadwalKunjungan}
                      onChange={(e) => setJadwalKunjungan(e.target.value)}
                      required
                      className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="adm-catatan" className="mb-1 block text-xs font-semibold">
                    Instruksi / Catatan untuk Teknisi & Penghuni
                  </label>
                  <textarea
                    id="adm-catatan"
                    rows={2}
                    value={catatanPengelola}
                    onChange={(e) => setCatatanPengelola(e.target.value)}
                    placeholder="Contoh: Bawa cadangan kran drat kuningan dan seal tape..."
                    className="w-full rounded-xl border border-[#e9e5f5] p-3 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="touch-target rounded-xl bg-[var(--btn-color)] px-4 py-2 text-xs font-bold text-white"
                >
                  Tugaskan Teknisi & Jadwalkan
                </button>
              </form>
            )}

            {showReject && (
              <form onSubmit={handleReject} className="mt-4 space-y-3 rounded-xl border border-rose-300 bg-white p-4">
                <label htmlFor="adm-tolak" className="block text-xs font-bold text-rose-700">
                  Alasan Penolakan Wajib
                </label>
                <textarea
                  id="adm-tolak"
                  rows={2}
                  value={alasanPenolakan}
                  onChange={(e) => setAlasanPenolakan(e.target.value)}
                  placeholder="Tuliskan alasan penolakan secara jelas dan sopan..."
                  required
                  className="w-full rounded-xl border border-rose-200 p-3 text-sm"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="touch-target rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white"
                  >
                    Konfirmasi Tolak
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowReject(false)}
                    className="touch-target rounded-xl border border-[#e9e5f5] px-4 py-2 text-xs font-semibold"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}
          </section>

          {report.status === 'Selesai' && (
            <section className="rounded-2xl border border-[#e9e5f5] border-l-4 border-l-emerald-500 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-emerald-700">Laporan Selesai Ditangani</h2>
              <p className="mt-1 text-sm">
                <strong>Dikerjakan oleh:</strong> {report.teknisi?.nama_lengkap || 'Tim Pengelola'}
              </p>
              <p className="mt-1 text-sm">
                <strong>Waktu Selesai:</strong> {formatTanggalIndo(report.tanggal_penyelesaian)}
              </p>
              <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">
                <strong>Catatan Fisik Pengerjaan Teknisi:</strong>
                <p className="mt-1">{report.catatan_penyelesaian || '-'}</p>
              </div>
              <PhotoPreview path={report.foto_perbaikan_path} alt="Foto Hasil Perbaikan" />
            </section>
          )}

          <section className="rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold">Komunikasi / Catatan Tambahan</h2>
            <div className="mt-3 max-h-96 space-y-3 overflow-y-auto">
              {comments.length === 0 ? (
                <p className="text-xs text-[#6b6684]">Belum ada diskusi dalam tiket ini.</p>
              ) : (
                comments.map((c) => {
                  const mine = c.user_id === profile?.id;
                  return (
                    <div
                      key={c.id}
                      className={`rounded-xl border p-3 text-sm ${
                        mine ? 'ml-4 border-teal-200 bg-teal-50' : 'mr-4 border-[#e9e5f5] bg-slate-50'
                      }`}
                    >
                      <div className="flex justify-between text-xs">
                        <strong>
                          {c.user?.nama_lengkap || '-'} ({c.user?.role || '-'})
                        </strong>
                        <span className="text-[#6b6684]">{formatTanggalIndo(c.created_at)}</span>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap">{c.pesan}</p>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleComment} className="mt-4 space-y-2.5">
              <label htmlFor="adm-comment" className="block text-xs font-semibold">
                Kirim Pesan ke Penghuni / Teknisi
              </label>
              <textarea
                id="adm-comment"
                rows={2}
                value={pesan}
                onChange={(e) => setPesan(e.target.value)}
                placeholder="Tuliskan tanggapan atau konfirmasi..."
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
          </section>
        </div>

        <aside className="h-fit rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold">Riwayat Tahapan Status</h2>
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
