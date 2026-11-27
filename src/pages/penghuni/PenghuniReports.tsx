import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/AppLayout';
import { StatusBadge, UrgencyBadge } from '../../components/Badges';
import { useApp } from '../../context/AppContext';
import { fetchReports } from '../../lib/dataService';
import { formatShortDate, formatTanggalIndo } from '../../lib/date';
import type { Report } from '../../types/database';

export const PenghuniReports: React.FC = () => {
  const { profile, isFeatureEnabled } = useApp();
  const [reports, setReports] = useState<Report[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    let active = true;
    setLoading(true);
    fetchReports({ userId: profile.id, status: statusFilter || undefined, search: search || undefined })
      .then((rows) => {
        if (active) setReports(rows);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [profile, statusFilter, search]);

  return (
    <AppLayout>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">Riwayat Laporan Saya</h1>
          <p className="text-sm text-[#6b6684]">
            Pantau status verifikasi, jadwal teknisi, dan riwayat penyelesaian laporan Anda.
          </p>
        </div>
        {isFeatureEnabled('buat_laporan') && (
          <Link
            to="/penghuni/laporan-buat"
            className="touch-target inline-flex items-center justify-center rounded-xl bg-[var(--btn-color)] px-4 py-2.5 text-sm font-bold text-white"
          >
            + Buat Laporan Baru
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="mt-4 rounded-2xl border border-[#e9e5f5] bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nomor tiket / masalah..."
            aria-label="Cari laporan"
            className="min-h-[44px] w-full sm:max-w-xs rounded-xl border border-[#e9e5f5] px-3.5 py-2 text-sm outline-none focus:border-[var(--primary-color)]"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter status"
            className="min-h-[44px] w-full sm:max-w-[200px] rounded-xl border border-[#e9e5f5] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary-color)]"
          >
            <option value="">Semua Status</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Diverifikasi">Diverifikasi</option>
            <option value="Dijadwalkan">Dijadwalkan</option>
            <option value="Sedang dikerjakan">Sedang dikerjakan</option>
            <option value="Selesai">Selesai</option>
            <option value="Ditolak">Ditolak</option>
          </select>
          {(search || statusFilter) && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('');
              }}
              className="touch-target rounded-xl border border-[#e9e5f5] px-4 text-xs font-semibold text-[#6b6684]"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-[#e9e5f5] bg-white p-4 sm:p-5 shadow-sm">
        {loading ? (
          <p className="py-10 text-center text-sm text-[#6b6684]">Memuat laporan...</p>
        ) : reports.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#6b6684]">
            Tidak ditemukan laporan kerusakan yang sesuai dengan filter.
          </p>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="space-y-3 md:hidden">
              {reports.map((r) => (
                <article key={r.id} className="rounded-xl border border-[#e9e5f5] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold">{r.nomor_laporan}</span>
                    <StatusBadge status={r.status} />
                  </div>
                  <h2 className="mt-1.5 text-sm font-bold text-[#1e1b4b]">{r.judul}</h2>
                  <p className="mt-1 text-xs text-[#6b6684]">
                    {r.kategori?.nama || '-'} · {formatTanggalIndo(r.created_at)}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between">
                    <UrgencyBadge urgensi={r.urgensi} />
                    {r.teknisi && (
                      <span className="text-xs font-medium text-[#1e1b4b]">
                        {r.teknisi.nama_lengkap} ({formatShortDate(r.jadwal_kunjungan)})
                      </span>
                    )}
                  </div>
                  <Link
                    to={`/penghuni/laporan/${r.id}`}
                    className="touch-target mt-3 inline-flex w-full items-center justify-center rounded-xl border border-[#e9e5f5] text-xs font-bold text-[#1e1b4b]"
                  >
                    Detail & Diskusi
                  </Link>
                </article>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e9e5f5] bg-slate-50 text-xs font-bold text-[#6b6684]">
                    <th className="px-3 py-3">No. Laporan</th>
                    <th className="px-3 py-3">Tanggal Buat</th>
                    <th className="px-3 py-3">Judul Masalah</th>
                    <th className="px-3 py-3">Kategori</th>
                    <th className="px-3 py-3">Urgensi</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Teknisi / Jadwal</th>
                    <th className="px-3 py-3">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((r) => (
                    <tr key={r.id} className="border-b border-[#e9e5f5] hover:bg-slate-50">
                      <td className="px-3 py-3 font-mono text-xs font-bold">{r.nomor_laporan}</td>
                      <td className="px-3 py-3 text-xs text-[#6b6684]">{formatTanggalIndo(r.created_at)}</td>
                      <td className="px-3 py-3 font-medium">{r.judul}</td>
                      <td className="px-3 py-3 text-xs">{r.kategori?.nama || '-'}</td>
                      <td className="px-3 py-3"><UrgencyBadge urgensi={r.urgensi} /></td>
                      <td className="px-3 py-3"><StatusBadge status={r.status} /></td>
                      <td className="px-3 py-3 text-xs">
                        {r.teknisi ? (
                          <div>
                            <strong>{r.teknisi.nama_lengkap}</strong>
                            <div className="text-[#6b6684]">{formatShortDate(r.jadwal_kunjungan)}</div>
                          </div>
                        ) : (
                          <span className="text-[#6b6684]">-</span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <Link
                          to={`/penghuni/laporan/${r.id}`}
                          className="inline-flex min-h-[36px] items-center rounded-lg border border-[#e9e5f5] px-3 text-xs font-semibold hover:bg-slate-100"
                        >
                          Detail & Diskusi
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
};
