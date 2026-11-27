import React, { useEffect, useState } from 'react';
import { AppLayout } from '../../components/AppLayout';
import { useApp } from '../../context/AppContext';
import { createTeknisiAccount, fetchTeknisiList, type TeknisiStats } from '../../lib/dataService';

export const PengelolaTeknisi: React.FC = () => {
  const { session } = useApp();
  const [list, setList] = useState<TeknisiStats[]>([]);
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [telp, setTelp] = useState('');
  const [keahlian, setKeahlian] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => fetchTeknisiList().then(setList);
  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!nama.trim() || !email.trim() || !telp.trim()) {
      setError('Nama, email, dan nomor telepon teknisi wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createTeknisiAccount(session?.access_token, {
        nama_lengkap: nama.trim(),
        email: email.trim(),
        nomor_telepon: telp.trim(),
        keahlian: keahlian.trim()
      });
      if (res.error) setError(res.error);
      else {
        setMessage(`Teknisi ${nama.trim()} berhasil didaftarkan (Kata sandi default: password123).`);
        setNama('');
        setEmail('');
        setTelp('');
        setKeahlian('');
        await load();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div>
        <h1 className="text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">
          Manajemen Petugas Teknisi
        </h1>
        <p className="mt-1 text-sm text-[#6b6684]">
          Kelola data mitra teknisi perbaikan listrik, plumbing, AC, dan bangunan.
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
          <h2 className="text-base font-bold">Daftar Teknisi Siaga</h2>

          <div className="mt-4 space-y-3 md:hidden">
            {list.map((t) => (
              <div key={t.id} className="rounded-xl border border-[#e9e5f5] p-4">
                <div className="flex items-center justify-between">
                  <strong className="text-sm">{t.nama_lengkap}</strong>
                  <span className="text-xs font-bold text-amber-600">
                    {t.avg_rating ? `★ ${t.avg_rating.toFixed(1)}` : '-'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-amber-800">{t.keahlian || 'Umum'}</p>
                <p className="mt-1 text-xs text-[#6b6684]">
                  WA: {t.nomor_telepon} · Aktif: {t.tugas_aktif} · Selesai: {t.tugas_selesai}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e9e5f5] bg-slate-50 text-xs font-bold text-[#6b6684]">
                  <th className="px-3 py-3">Nama Teknisi</th>
                  <th className="px-3 py-3">Keahlian Spesialisasi</th>
                  <th className="px-3 py-3">No. Kontak</th>
                  <th className="px-3 py-3">Tugas Aktif</th>
                  <th className="px-3 py-3">Selesai</th>
                  <th className="px-3 py-3">Rating</th>
                </tr>
              </thead>
              <tbody>
                {list.map((t) => (
                  <tr key={t.id} className="border-b border-[#e9e5f5] hover:bg-slate-50">
                    <td className="px-3 py-3 font-bold">{t.nama_lengkap}</td>
                    <td className="px-3 py-3">
                      <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
                        {t.keahlian || '-'}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-xs">{t.nomor_telepon}</td>
                    <td className="px-3 py-3 text-xs">
                      <strong>{t.tugas_aktif}</strong> tugas
                    </td>
                    <td className="px-3 py-3 text-xs">{t.tugas_selesai} tuntas</td>
                    <td className="px-3 py-3 text-xs font-bold text-amber-600">
                      {t.avg_rating ? `★ ${t.avg_rating.toFixed(1)}` : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="h-fit rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold">Tambah Teknisi Baru</h2>
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <div>
              <label htmlFor="tek-nama" className="mb-1 block text-xs font-semibold">Nama Lengkap</label>
              <input
                id="tek-nama"
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Pak Bambang"
                required
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="tek-email" className="mb-1 block text-xs font-semibold">Email</label>
              <input
                id="tek-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="teknisi@email.com"
                required
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="tek-telp" className="mb-1 block text-xs font-semibold">No. WhatsApp</label>
              <input
                id="tek-telp"
                type="tel"
                value={telp}
                onChange={(e) => setTelp(e.target.value)}
                placeholder="08xxxxxxxxxx"
                required
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="tek-ahli" className="mb-1 block text-xs font-semibold">Spesialisasi / Keahlian</label>
              <input
                id="tek-ahli"
                type="text"
                value={keahlian}
                onChange={(e) => setKeahlian(e.target.value)}
                placeholder="Contoh: AC, Kulkas & Listrik"
                required
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="touch-target w-full rounded-xl bg-[var(--btn-color)] py-2.5 text-sm font-bold text-white disabled:opacity-60"
            >
              {submitting ? 'Mendaftarkan...' : 'Daftarkan Teknisi'}
            </button>
          </form>
        </section>
      </div>
    </AppLayout>
  );
};
