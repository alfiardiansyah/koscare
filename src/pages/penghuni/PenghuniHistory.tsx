import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/AppLayout';
import { useApp } from '../../context/AppContext';
import { fetchReports } from '../../lib/dataService';
import { formatTanggalIndo } from '../../lib/date';
import type { Report } from '../../types/database';

export const PenghuniHistory: React.FC = () => {
  const { profile } = useApp();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    fetchReports({ userId: profile.id, status: 'Selesai' })
      .then(setReports)
      .finally(() => setLoading(false));
  }, [profile]);

  return (
    <AppLayout>
      <div>
        <h1 className="text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">
          Riwayat Perbaikan Selesai
        </h1>
        <p className="mt-1 text-sm text-[#6b6684]">
          Arsip fasilitas kamar Anda yang telah selesai diperbaiki beserta catatan teknisi dan penilaian Anda.
        </p>
      </div>

      <div className="mt-5 rounded-2xl border border-[#e9e5f5] bg-white p-4 sm:p-5 shadow-sm">
        {loading ? (
          <p className="py-10 text-center text-sm text-[#6b6684]">Memuat riwayat...</p>
        ) : reports.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#6b6684]">
            Belum ada riwayat perbaikan yang berstatus selesai.
          </p>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="space-y-3 md:hidden">
              {reports.map((r) => (
                <article key={r.id} className="rounded-xl border border-[#e9e5f5] p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold">{r.nomor_laporan}</span>
                    {r.rating ? (
                      <span className="text-xs font-bold text-amber-600">★ {r.rating.rating}/5</span>
                    ) : (
                      <span className="text-xs text-[#6b6684]">Belum dinilai</span>
                    )}
                  </div>
                  <h2 className="mt-1.5 text-sm font-bold">{r.judul}</h2>
                  <p className="mt-1 text-xs text-[#6b6684]">
                    {r.kategori?.nama} · Teknisi: {r.teknisi?.nama_lengkap || 'Tim Pengelola'}
                  </p>
                  <p className="mt-1 text-xs text-[#6b6684]">
                    Tuntas: {formatTanggalIndo(r.tanggal_penyelesaian)}
                  </p>
                  <Link
                    to={`/penghuni/laporan/${r.id}`}
                    className="touch-target mt-3 inline-flex w-full items-center justify-center rounded-xl border border-[#e9e5f5] text-xs font-bold"
                  >
                    Lihat Catatan
                  </Link>
                </article>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e9e5f5] bg-slate-50 text-xs font-bold text-[#6b6684]">
                    <th className="px-3 py-3">No. Tiket</th>
                    <th className="px-3 py-3">Masalah Fasilitas</th>
                    <th className="px-3 py-3">Kategori</th>
                    <th className="px-3 py-3">Teknisi</th>
                    <th className="px-3 py-3">Tanggal Tuntas</th>
                    <th className="px-3 py-3">Penilaian Anda</th>
                    <th className="px-3 py-3">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((r) => (
                    <tr key={r.id} className="border-b border-[#e9e5f5] hover:bg-slate-50">
                      <td className="px-3 py-3 font-mono text-xs font-bold">{r.nomor_laporan}</td>
                      <td className="px-3 py-3 font-medium">{r.judul}</td>
                      <td className="px-3 py-3 text-xs">{r.kategori?.nama || '-'}</td>
                      <td className="px-3 py-3 text-xs">{r.teknisi?.nama_lengkap || 'Tim Pengelola'}</td>
                      <td className="px-3 py-3 text-xs">{formatTanggalIndo(r.tanggal_penyelesaian)}</td>
                      <td className="px-3 py-3 text-xs">
                        {r.rating ? (
                          <span className="font-bold text-amber-600">★ {r.rating.rating}/5</span>
                        ) : (
                          <span className="text-[#6b6684]">Belum dinilai</span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <Link
                          to={`/penghuni/laporan/${r.id}`}
                          className="inline-flex min-h-[36px] items-center rounded-lg border border-[#e9e5f5] px-3 text-xs font-semibold hover:bg-slate-100"
                        >
                          Lihat Catatan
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
