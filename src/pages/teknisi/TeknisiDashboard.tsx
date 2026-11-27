import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/AppLayout';
import { StatusBadge, UrgencyBadge } from '../../components/Badges';
import { useApp } from '../../context/AppContext';
import { fetchReports } from '../../lib/dataService';
import { formatShortDate } from '../../lib/date';
import type { Report } from '../../types/database';

export const TeknisiDashboard: React.FC = () => {
  const { profile } = useApp();
  const [tasks, setTasks] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    fetchReports({ teknisiId: profile.id })
      .then((rows) => {
        const sorted = [...rows].sort((a, b) => {
          const rank = (s: string) => (s === 'Sedang dikerjakan' ? 1 : s === 'Dijadwalkan' ? 2 : 3);
          return rank(a.status) - rank(b.status);
        });
        setTasks(sorted);
      })
      .finally(() => setLoading(false));
  }, [profile]);

  const total = tasks.length;
  const aktif = tasks.filter((t) => t.status === 'Dijadwalkan' || t.status === 'Sedang dikerjakan').length;
  const selesai = tasks.filter((t) => t.status === 'Selesai').length;

  return (
    <AppLayout>
      <div>
        <h1 className="text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">
          Halo, {profile?.nama_lengkap}!
        </h1>
        <p className="mt-1 text-sm text-[#6b6684]">
          Spesialisasi: {profile?.keahlian || 'Umum'} · Daftar Surat Perintah Kerja (SPK) perbaikan fasilitas.
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="rounded-2xl border border-[#e9e5f5] bg-white p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6b6684]">Total Ditugaskan</span>
          <p className="mt-1 text-2xl font-extrabold">{total}</p>
        </div>
        <div className="rounded-2xl border border-[#e9e5f5] border-l-4 border-l-amber-500 bg-white p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6b6684]">Tugas Aktif Berjalan</span>
          <p className="mt-1 text-2xl font-extrabold text-amber-600">{aktif}</p>
        </div>
        <div className="rounded-2xl border border-[#e9e5f5] border-l-4 border-l-emerald-500 bg-white p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6b6684]">Pekerjaan Tuntas Selesai</span>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">{selesai}</p>
        </div>
      </div>

      <section className="mt-5 rounded-2xl border border-[#e9e5f5] bg-white p-4 sm:p-5 shadow-sm">
        <h2 className="text-base font-bold">Daftar Tugas Perbaikan Saya</h2>

        {loading ? (
          <p className="py-10 text-center text-sm text-[#6b6684]">Memuat tugas...</p>
        ) : tasks.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#6b6684]">
            Belum ada tugas perbaikan yang ditugaskan ke Anda saat ini.
          </p>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="mt-4 space-y-3 md:hidden">
              {tasks.map((t) => (
                <article key={t.id} className="rounded-xl border border-[#e9e5f5] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold">{t.nomor_laporan}</span>
                    <StatusBadge status={t.status} />
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold">{t.judul}</h3>
                  <p className="mt-1 text-xs text-[#6b6684]">
                    Kamar {t.nomor_kamar || '-'} ({t.lokasi}) · Penghuni: {t.pelapor?.nama_lengkap || '-'}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-xs">
                    <UrgencyBadge urgensi={t.urgensi} />
                    <span className="text-[#6b6684]">Jadwal: {formatShortDate(t.jadwal_kunjungan)}</span>
                  </div>
                  <Link
                    to={`/teknisi/tugas/${t.id}`}
                    className="touch-target mt-3 inline-flex w-full items-center justify-center rounded-xl bg-[var(--btn-color)] text-xs font-bold text-white"
                  >
                    Buka & Kerjakan
                  </Link>
                </article>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="mt-4 hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e9e5f5] bg-slate-50 text-xs font-bold text-[#6b6684]">
                    <th className="px-3 py-3">No. Tiket</th>
                    <th className="px-3 py-3">Kamar & Lokasi</th>
                    <th className="px-3 py-3">Penghuni</th>
                    <th className="px-3 py-3">Judul Kerusakan</th>
                    <th className="px-3 py-3">Jadwal Estimasi</th>
                    <th className="px-3 py-3">Urgensi</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((t) => (
                    <tr key={t.id} className="border-b border-[#e9e5f5] hover:bg-slate-50">
                      <td className="px-3 py-3 font-mono text-xs font-bold">{t.nomor_laporan}</td>
                      <td className="px-3 py-3 text-xs">
                        <strong>Kamar {t.nomor_kamar || '-'}</strong> ({t.lokasi})
                      </td>
                      <td className="px-3 py-3 text-xs">{t.pelapor?.nama_lengkap || '-'}</td>
                      <td className="px-3 py-3 font-medium">{t.judul}</td>
                      <td className="px-3 py-3 text-xs">{formatShortDate(t.jadwal_kunjungan)}</td>
                      <td className="px-3 py-3"><UrgencyBadge urgensi={t.urgensi} /></td>
                      <td className="px-3 py-3"><StatusBadge status={t.status} /></td>
                      <td className="px-3 py-3">
                        <Link
                          to={`/teknisi/tugas/${t.id}`}
                          className="inline-flex min-h-[36px] items-center rounded-lg bg-[var(--btn-color)] px-3 text-xs font-bold text-white"
                        >
                          Buka & Kerjakan
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </AppLayout>
  );
};
