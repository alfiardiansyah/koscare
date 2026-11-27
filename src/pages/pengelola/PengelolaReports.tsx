import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/AppLayout';
import { StatusBadge, UrgencyBadge } from '../../components/Badges';
import { fetchCategories, fetchReports } from '../../lib/dataService';
import { formatShortDate } from '../../lib/date';
import type { Category, Report } from '../../types/database';

export const PengelolaReports: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [kategoriFilter, setKategoriFilter] = useState(0);
  const [urgensiFilter, setUrgensiFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories(false).then(setCategories);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchReports({
      search: search || undefined,
      status: statusFilter || undefined,
      kategoriId: kategoriFilter || undefined,
      urgensi: urgensiFilter || undefined
    })
      .then((rows) => {
        if (active) setReports(rows);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, statusFilter, kategoriFilter, urgensiFilter]);

  return (
    <AppLayout>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">
            Kelola Seluruh Laporan Fasilitas
          </h1>
          <p className="text-sm text-[#6b6684]">
            Verifikasi tiket masuk, atur jadwal kunjungan teknisi, dan pantau penyelesaian 6 status.
          </p>
        </div>
        <Link
          to="/pengelola/ekspor"
          className="touch-target inline-flex items-center justify-center rounded-xl border border-[#e9e5f5] bg-white px-4 py-2 text-xs font-bold"
        >
          Unduh Rekap CSV
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="mt-4 rounded-2xl border border-[#e9e5f5] bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari tiket / pelapor / kamar..."
            className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3.5 text-sm"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter status"
            className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] bg-white px-3 text-sm"
          >
            <option value="">Semua Status</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Diverifikasi">Diverifikasi</option>
            <option value="Dijadwalkan">Dijadwalkan</option>
            <option value="Sedang dikerjakan">Sedang dikerjakan</option>
            <option value="Selesai">Selesai</option>
            <option value="Ditolak">Ditolak</option>
          </select>
          <select
            value={kategoriFilter}
            onChange={(e) => setKategoriFilter(Number(e.target.value))}
            aria-label="Filter kategori"
            className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] bg-white px-3 text-sm"
          >
            <option value={0}>Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nama}
              </option>
            ))}
          </select>
          <select
            value={urgensiFilter}
            onChange={(e) => setUrgensiFilter(e.target.value)}
            aria-label="Filter urgensi"
            className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] bg-white px-3 text-sm"
          >
            <option value="">Semua Urgensi</option>
            <option value="darurat">Darurat</option>
            <option value="tinggi">Tinggi</option>
            <option value="sedang">Sedang</option>
            <option value="rendah">Rendah</option>
          </select>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('');
              setKategoriFilter(0);
              setUrgensiFilter('');
            }}
            className="touch-target rounded-xl border border-[#e9e5f5] px-4 text-xs font-bold text-[#6b6684]"
          >
            Reset Filter
          </button>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-[#e9e5f5] bg-white p-4 sm:p-5 shadow-sm">
        {loading ? (
          <p className="py-10 text-center text-sm text-[#6b6684]">Memuat laporan...</p>
        ) : reports.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#6b6684]">
            Tidak ada laporan yang cocok dengan kriteria pencarian.
          </p>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="space-y-3 md:hidden">
              {reports.map((r) => (
                <article key={r.id} className="rounded-xl border border-[#e9e5f5] p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold">{r.nomor_laporan}</span>
                    <StatusBadge status={r.status} />
                  </div>
                  <h2 className="mt-1.5 text-sm font-bold">{r.judul}</h2>
                  <p className="mt-1 text-xs text-[#6b6684]">
                    {r.pelapor?.nama_lengkap} · Kamar {r.nomor_kamar || '-'} · {r.kategori?.nama}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-xs">
                    <UrgencyBadge urgensi={r.urgensi} />
                    <span className="text-[#6b6684]">
                      {r.teknisi ? `${r.teknisi.nama_lengkap} (${formatShortDate(r.jadwal_kunjungan)})` : 'Belum ada teknisi'}
                    </span>
                  </div>
                  <Link
                    to={`/pengelola/laporan/${r.id}`}
                    className="touch-target mt-3 inline-flex w-full items-center justify-center rounded-xl bg-[var(--btn-color)] text-xs font-bold text-white"
                  >
                    Buka & Proses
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
                    <th className="px-3 py-3">Pelapor</th>
                    <th className="px-3 py-3">Kamar</th>
                    <th className="px-3 py-3">Judul Kerusakan</th>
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
                      <td className="px-3 py-3 text-xs">{r.pelapor?.nama_lengkap || '-'}</td>
                      <td className="px-3 py-3 text-xs">Kamar {r.nomor_kamar || '-'}</td>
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
                          <span className="text-[#6b6684]">Belum ada</span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <Link
                          to={`/pengelola/laporan/${r.id}`}
                          className="inline-flex min-h-[36px] items-center rounded-lg bg-[var(--btn-color)] px-3 text-xs font-bold text-white"
                        >
                          Buka & Proses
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
