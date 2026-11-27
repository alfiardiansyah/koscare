import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/AppLayout';
import { StatusBadge, UrgencyBadge } from '../../components/Badges';
import { fetchReports, fetchRooms } from '../../lib/dataService';
import type { Report, Room } from '../../types/database';

export const PengelolaDashboard: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchRooms(), fetchReports()])
      .then(([rms, reps]) => {
        setRooms(rms);
        setReports(reps);
      })
      .finally(() => setLoading(false));
  }, []);

  const kamarTerisi = rooms.filter((r) => r.status === 'terisi').length;
  const totalKamar = rooms.length;
  const pending = reports.filter((r) => r.status === 'Menunggu').length;
  const proses = reports.filter((r) =>
    ['Diverifikasi', 'Dijadwalkan', 'Sedang dikerjakan'].includes(r.status)
  ).length;
  const urgentReports = reports.filter(
    (r) => r.urgensi === 'darurat' && r.status !== 'Selesai' && r.status !== 'Ditolak'
  );
  const recent = reports.slice(0, 8);

  return (
    <AppLayout>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">
            Pusat Kontrol Pengelola Kos
          </h1>
          <p className="text-sm text-[#6b6684]">
            Pantau operasional perbaikan, verifikasi laporan masuk, dan kelola teknisi.
          </p>
        </div>
        <Link
          to="/pengelola/laporan"
          className="touch-target inline-flex items-center justify-center rounded-xl bg-[var(--btn-color)] px-4 py-2.5 text-sm font-bold text-white"
        >
          Kelola Seluruh Laporan
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <div className="rounded-2xl border border-[#e9e5f5] bg-white p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6b6684]">
            Okupansi Kamar
          </span>
          <p className="mt-1 text-xl font-extrabold sm:text-2xl">
            {kamarTerisi} / {totalKamar} Kamar
          </p>
        </div>
        <div className="rounded-2xl border border-[#e9e5f5] border-l-4 border-l-amber-500 bg-white p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6b6684]">
            Menunggu Verifikasi
          </span>
          <p className="mt-1 text-2xl font-extrabold text-amber-600">{pending}</p>
        </div>
        <div className="rounded-2xl border border-[#e9e5f5] border-l-4 border-l-sky-500 bg-white p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6b6684]">
            Sedang Diproses
          </span>
          <p className="mt-1 text-2xl font-extrabold text-sky-600">{proses}</p>
        </div>
        <div className="rounded-2xl border border-[#e9e5f5] border-l-4 border-l-rose-500 bg-white p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6b6684]">
            Laporan Darurat Aktif
          </span>
          <p className="mt-1 text-2xl font-extrabold text-rose-600">{urgentReports.length}</p>
        </div>
      </div>

      {urgentReports.length > 0 && (
        <section className="mt-5 rounded-2xl border border-rose-200 border-l-4 border-l-rose-600 bg-white p-4 sm:p-5 shadow-sm">
          <h2 className="text-base font-extrabold text-rose-700">Laporan Darurat Butuh Respon Cepat</h2>
          <div className="mt-3 space-y-3 md:hidden">
            {urgentReports.map((ur) => (
              <div key={ur.id} className="rounded-xl border border-rose-200 bg-rose-50/40 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold">{ur.nomor_laporan}</span>
                  <StatusBadge status={ur.status} />
                </div>
                <p className="mt-1 text-sm font-bold">{ur.judul}</p>
                <p className="text-xs text-[#6b6684]">
                  {ur.pelapor?.nama_lengkap} (Kamar {ur.nomor_kamar || '-'})
                </p>
                <Link
                  to={`/pengelola/laporan/${ur.id}`}
                  className="touch-target mt-2.5 inline-flex w-full items-center justify-center rounded-xl bg-rose-600 text-xs font-bold text-white"
                >
                  Tanggapi Cepat
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-3 hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e9e5f5] bg-slate-50 text-xs font-bold text-[#6b6684]">
                  <th className="px-3 py-2.5">No. Tiket</th>
                  <th className="px-3 py-2.5">Pelapor / Kamar</th>
                  <th className="px-3 py-2.5">Judul Kendala</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {urgentReports.map((ur) => (
                  <tr key={ur.id} className="border-b border-[#e9e5f5]">
                    <td className="px-3 py-2.5 font-mono text-xs font-bold">{ur.nomor_laporan}</td>
                    <td className="px-3 py-2.5 text-xs">
                      {ur.pelapor?.nama_lengkap} (Kamar {ur.nomor_kamar || '-'})
                    </td>
                    <td className="px-3 py-2.5 font-medium">{ur.judul}</td>
                    <td className="px-3 py-2.5"><StatusBadge status={ur.status} /></td>
                    <td className="px-3 py-2.5">
                      <Link
                        to={`/pengelola/laporan/${ur.id}`}
                        className="inline-flex min-h-[36px] items-center rounded-lg bg-[var(--btn-color)] px-3 text-xs font-bold text-white"
                      >
                        Tanggapi Cepat
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="mt-5 rounded-2xl border border-[#e9e5f5] bg-white p-4 sm:p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold">Semua Laporan Masuk Terbaru</h2>
          <Link to="/pengelola/laporan" className="text-xs font-bold text-[var(--primary-color)]">
            Buka Pengelolaan →
          </Link>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-[#6b6684]">Memuat data...</p>
        ) : (
          <>
            <div className="mt-4 space-y-3 md:hidden">
              {recent.map((r) => (
                <article key={r.id} className="rounded-xl border border-[#e9e5f5] p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold">{r.nomor_laporan}</span>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="mt-1 text-sm font-bold">{r.judul}</p>
                  <p className="text-xs text-[#6b6684]">
                    {r.pelapor?.nama_lengkap} · Kamar {r.nomor_kamar || '-'} · {r.kategori?.nama}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <UrgencyBadge urgensi={r.urgensi} />
                    <Link
                      to={`/pengelola/laporan/${r.id}`}
                      className="touch-target inline-flex items-center rounded-xl border border-[#e9e5f5] px-4 text-xs font-bold"
                    >
                      Proses
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-4 hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e9e5f5] bg-slate-50 text-xs font-bold text-[#6b6684]">
                    <th className="px-3 py-3">No. Laporan</th>
                    <th className="px-3 py-3">Pelapor</th>
                    <th className="px-3 py-3">Kamar</th>
                    <th className="px-3 py-3">Judul Masalah</th>
                    <th className="px-3 py-3">Kategori</th>
                    <th className="px-3 py-3">Urgensi</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((r) => (
                    <tr key={r.id} className="border-b border-[#e9e5f5] hover:bg-slate-50">
                      <td className="px-3 py-3 font-mono text-xs font-bold">{r.nomor_laporan}</td>
                      <td className="px-3 py-3 text-xs">{r.pelapor?.nama_lengkap || '-'}</td>
                      <td className="px-3 py-3 text-xs">{r.nomor_kamar || '-'}</td>
                      <td className="px-3 py-3 font-medium">{r.judul}</td>
                      <td className="px-3 py-3 text-xs">{r.kategori?.nama || '-'}</td>
                      <td className="px-3 py-3"><UrgencyBadge urgensi={r.urgensi} /></td>
                      <td className="px-3 py-3"><StatusBadge status={r.status} /></td>
                      <td className="px-3 py-3">
                        <Link
                          to={`/pengelola/laporan/${r.id}`}
                          className="inline-flex min-h-[36px] items-center rounded-lg border border-[#e9e5f5] px-3 text-xs font-semibold hover:bg-slate-100"
                        >
                          Proses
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
