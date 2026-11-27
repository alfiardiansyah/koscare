import React, { useEffect, useState } from 'react';
import { AppLayout } from '../../components/AppLayout';
import { createCategory, fetchCategories } from '../../lib/dataService';
import type { Category } from '../../types/database';

export const PengelolaCategories: React.FC = () => {
  const [categories, setCategories] = useState<(Category & { total_laporan?: number })[]>([]);
  const [nama, setNama] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = () => fetchCategories(false).then(setCategories);
  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!nama.trim()) {
      setError('Nama kategori wajib diisi.');
      return;
    }
    const res = await createCategory(nama.trim(), deskripsi.trim());
    if (res.error) setError(res.error);
    else {
      setMessage(`Kategori ${nama.trim()} berhasil ditambahkan!`);
      setNama('');
      setDeskripsi('');
      await load();
    }
  };

  return (
    <AppLayout>
      <div>
        <h1 className="text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">
          Kategori Kerusakan Fasilitas
        </h1>
        <p className="mt-1 text-sm text-[#6b6684]">
          Kelola jenis-jenis klasifikasi masalah fasilitas kos untuk memudahkan penugasan teknisi.
        </p>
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
        <section className="rounded-2xl border border-[#e9e5f5] bg-white p-4 sm:p-5 shadow-sm lg:col-span-2">
          <h2 className="text-base font-bold">Daftar Kategori Fasilitas</h2>

          <div className="mt-4 space-y-3 md:hidden">
            {categories.map((cat) => (
              <div key={cat.id} className="rounded-xl border border-[#e9e5f5] p-3.5">
                <div className="flex items-center justify-between">
                  <strong className="text-sm">{cat.nama}</strong>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold">
                    {cat.total_laporan || 0} Laporan
                  </span>
                </div>
                {cat.deskripsi && <p className="mt-1 text-xs text-[#6b6684]">{cat.deskripsi}</p>}
              </div>
            ))}
          </div>

          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e9e5f5] bg-slate-50 text-xs font-bold text-[#6b6684]">
                  <th className="px-3 py-3">Nama Kategori</th>
                  <th className="px-3 py-3">Cakupan Contoh Masalah</th>
                  <th className="px-3 py-3">Jumlah Tiket</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id} className="border-b border-[#e9e5f5] hover:bg-slate-50">
                    <td className="px-3 py-3 font-bold">{cat.nama}</td>
                    <td className="px-3 py-3 text-xs text-[#6b6684]">{cat.deskripsi || '-'}</td>
                    <td className="px-3 py-3 text-xs">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-bold">
                        {cat.total_laporan || 0} Laporan
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="h-fit rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold">Tambah Kategori Baru</h2>
          <form onSubmit={handleAdd} className="mt-4 space-y-3">
            <div>
              <label htmlFor="cat-nama" className="mb-1 block text-xs font-semibold">Nama Kategori</label>
              <input
                id="cat-nama"
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Keamanan & Pagar"
                required
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cat-desc" className="mb-1 block text-xs font-semibold">Cakupan Deskripsi</label>
              <textarea
                id="cat-desc"
                rows={3}
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                placeholder="Pagar macet, gembok rusak, CCTV mati..."
                className="w-full rounded-xl border border-[#e9e5f5] p-3 text-sm"
              />
            </div>
            <button
              type="submit"
              className="touch-target w-full rounded-xl bg-[var(--btn-color)] py-2.5 text-sm font-bold text-white"
            >
              Simpan Kategori
            </button>
          </form>
        </section>
      </div>
    </AppLayout>
  );
};
