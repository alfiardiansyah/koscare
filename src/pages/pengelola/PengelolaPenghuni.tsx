import React, { useEffect, useState } from 'react';
import { AppLayout } from '../../components/AppLayout';
import { fetchPenghuniList, togglePenghuniStatus } from '../../lib/dataService';
import type { Profile } from '../../types/database';

export const PengelolaPenghuni: React.FC = () => {
  const [list, setList] = useState<(Profile & { total_laporan: number })[]>([]);
  const [message, setMessage] = useState('');

  const load = () => fetchPenghuniList().then(setList);
  useEffect(() => {
    load();
  }, []);

  const handleToggle = async (id: string, currentActive: boolean) => {
    await togglePenghuniStatus(id, !currentActive);
    setMessage('Status akun penghuni berhasil diperbarui.');
    await load();
  };

  return (
    <AppLayout>
      <div>
        <h1 className="text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">Data Penghuni Kos</h1>
        <p className="mt-1 text-sm text-[#6b6684]">
          Kelola akun penghuni aktif, nomor kamar, kontak WhatsApp, dan status keaktifan.
        </p>
      </div>

      {message && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}

      <div className="mt-5 rounded-2xl border border-[#e9e5f5] bg-white p-4 sm:p-5 shadow-sm">
        <div className="space-y-3 md:hidden">
          {list.map((p) => (
            <div key={p.id} className="rounded-xl border border-[#e9e5f5] p-4">
              <div className="flex items-center justify-between">
                <strong className="text-sm">{p.nama_lengkap}</strong>
                <span
                  className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                    p.status_aktif ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {p.status_aktif ? 'Aktif' : 'Nonaktif'}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#6b6684]">{p.email}</p>
              <p className="mt-1 text-xs">
                WA: {p.nomor_telepon} · Kamar {p.nomor_kamar || '-'} · {p.total_laporan} Laporan
              </p>
              <button
                type="button"
                onClick={() => handleToggle(p.id, p.status_aktif)}
                className="touch-target mt-3 w-full rounded-xl border border-[#e9e5f5] text-xs font-bold"
              >
                {p.status_aktif ? 'Nonaktifkan' : 'Aktifkan'}
              </button>
            </div>
          ))}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#e9e5f5] bg-slate-50 text-xs font-bold text-[#6b6684]">
                <th className="px-3 py-3">Nama Lengkap</th>
                <th className="px-3 py-3">Email</th>
                <th className="px-3 py-3">No. WhatsApp</th>
                <th className="px-3 py-3">Kamar</th>
                <th className="px-3 py-3">Total Laporan</th>
                <th className="px-3 py-3">Status Akun</th>
                <th className="px-3 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id} className="border-b border-[#e9e5f5] hover:bg-slate-50">
                  <td className="px-3 py-3 font-bold">{p.nama_lengkap}</td>
                  <td className="px-3 py-3 text-xs">{p.email}</td>
                  <td className="px-3 py-3 text-xs">{p.nomor_telepon}</td>
                  <td className="px-3 py-3 text-xs">
                    <span className="rounded-md bg-sky-100 px-2 py-0.5 font-semibold text-sky-800">
                      Kamar {p.nomor_kamar || '-'}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-xs">{p.total_laporan} Laporan</td>
                  <td className="px-3 py-3 text-xs">
                    <span
                      className={`rounded-md px-2 py-0.5 font-bold ${
                        p.status_aktif ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {p.status_aktif ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => handleToggle(p.id, p.status_aktif)}
                      className="inline-flex min-h-[36px] items-center rounded-lg border border-[#e9e5f5] px-3 text-xs font-semibold hover:bg-slate-100"
                    >
                      {p.status_aktif ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
};
