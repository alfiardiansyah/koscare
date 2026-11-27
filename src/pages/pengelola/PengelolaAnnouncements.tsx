import React, { useEffect, useState } from 'react';
import { AppLayout } from '../../components/AppLayout';
import { useApp } from '../../context/AppContext';
import { createAnnouncement, deleteAnnouncement, fetchAnnouncements } from '../../lib/dataService';
import { formatTanggalIndo } from '../../lib/date';
import type { Announcement } from '../../types/database';

export const PengelolaAnnouncements: React.FC = () => {
  const { profile } = useApp();
  const [list, setList] = useState<Announcement[]>([]);
  const [judul, setJudul] = useState('');
  const [kategori, setKategori] = useState<Announcement['kategori']>('Umum');
  const [targetRole, setTargetRole] = useState<Announcement['target_role']>('semua');
  const [konten, setKonten] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = () => fetchAnnouncements().then(setList);
  useEffect(() => {
    load();
  }, []);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!judul.trim() || !konten.trim()) {
      setError('Judul dan isi pengumuman wajib diisi.');
      return;
    }
    const res = await createAnnouncement({
      judul: judul.trim(),
      konten: konten.trim(),
      kategori,
      target_role: targetRole,
      penulis: profile?.nama_lengkap || 'Pengelola'
    });
    if (res.error) setError(res.error);
    else {
      setMessage('Pengumuman resmi berhasil diterbitkan ke penghuni!');
      setJudul('');
      setKonten('');
      await load();
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Hapus pengumuman ini?')) return;
    await deleteAnnouncement(id);
    setMessage('Pengumuman berhasil dihapus.');
    await load();
  };

  return (
    <AppLayout>
      <div>
        <h1 className="text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">Papan Pengumuman Resmi</h1>
        <p className="mt-1 text-sm text-[#6b6684]">
          Publikasikan informasi pemeliharaan rutin, jadwal operasional, atau pengumuman darurat.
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
        <section className="rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="text-base font-bold">Daftar Pengumuman Aktif</h2>
          <div className="mt-4 space-y-3">
            {list.length === 0 ? (
              <p className="text-sm text-[#6b6684]">Belum ada pengumuman yang diterbitkan.</p>
            ) : (
              list.map((an) => (
                <article key={an.id} className="rounded-xl border border-[#e9e5f5] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="rounded-md bg-sky-100 px-2 py-0.5 text-[11px] font-bold text-sky-800">
                        {an.kategori}
                      </span>
                      <span className="ml-2 text-xs text-[#6b6684] capitalize">
                        Target: {an.target_role}
                      </span>
                      <h3 className="mt-1.5 text-sm font-bold">{an.judul}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(an.id)}
                      className="touch-target rounded-lg border border-rose-200 px-3 text-xs font-bold text-rose-700 hover:bg-rose-50"
                    >
                      Hapus
                    </button>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm">{an.konten}</p>
                  <p className="mt-2 text-xs text-[#6b6684]">
                    Diterbitkan oleh {an.penulis} · {formatTanggalIndo(an.created_at)}
                  </p>
                </article>
              ))
            )}
          </div>
        </section>

        <section className="h-fit rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold">Terbitkan Pengumuman Baru</h2>
          <form onSubmit={handlePublish} className="mt-4 space-y-3">
            <div>
              <label htmlFor="ann-judul" className="mb-1 block text-xs font-semibold">Judul Pengumuman</label>
              <input
                id="ann-judul"
                type="text"
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Contoh: Pemeliharaan Pipa Air Bersih"
                required
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ann-kat" className="mb-1 block text-xs font-semibold">Kategori</label>
              <select
                id="ann-kat"
                value={kategori}
                onChange={(e) => setKategori(e.target.value as Announcement['kategori'])}
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] bg-white px-3 text-sm"
              >
                <option value="Umum">Umum</option>
                <option value="Pemeliharaan">Pemeliharaan</option>
                <option value="Darurat">Darurat</option>
                <option value="Info Pembayaran">Info Pembayaran</option>
              </select>
            </div>
            <div>
              <label htmlFor="ann-target" className="mb-1 block text-xs font-semibold">Target Penerima</label>
              <select
                id="ann-target"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value as Announcement['target_role'])}
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] bg-white px-3 text-sm"
              >
                <option value="semua">Semua (Penghuni & Teknisi)</option>
                <option value="penghuni">Khusus Penghuni</option>
                <option value="teknisi">Khusus Teknisi</option>
              </select>
            </div>
            <div>
              <label htmlFor="ann-konten" className="mb-1 block text-xs font-semibold">Isi Pengumuman</label>
              <textarea
                id="ann-konten"
                rows={4}
                value={konten}
                onChange={(e) => setKonten(e.target.value)}
                placeholder="Tuliskan detail pengumuman yang jelas..."
                required
                className="w-full rounded-xl border border-[#e9e5f5] p-3 text-sm"
              />
            </div>
            <button
              type="submit"
              className="touch-target w-full rounded-xl bg-[var(--btn-color)] py-2.5 text-sm font-bold text-white"
            >
              Terbitkan Sekarang
            </button>
          </form>
        </section>
      </div>
    </AppLayout>
  );
};
