import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppLayout } from '../../components/AppLayout';
import { useApp } from '../../context/AppContext';
import { createReport, fetchCategories } from '../../lib/dataService';
import type { Category, ReportUrgency } from '../../types/database';

export const PenghuniCreateReport: React.FC = () => {
  const { profile } = useApp();
  const navigate = useNavigate();

  const [categories, setCategories] = useState<Category[]>([]);
  const [judul, setJudul] = useState('');
  const [kategoriId, setKategoriId] = useState<number>(0);
  const [urgensi, setUrgensi] = useState<ReportUrgency>('sedang');
  const [lokasi, setLokasi] = useState(profile?.nomor_kamar ? `Kamar ${profile.nomor_kamar}` : '');
  const [deskripsi, setDeskripsi] = useState('');
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories(true).then(setCategories);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFotoFile(file);
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setError('');

    if (!judul.trim() || !kategoriId || !lokasi.trim() || !deskripsi.trim()) {
      setError('Judul masalah, kategori, lokasi spesifik, dan deskripsi kerusakan wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createReport({
        user: profile,
        judul: judul.trim(),
        kategori_id: kategoriId,
        lokasi: lokasi.trim(),
        urgensi,
        deskripsi: deskripsi.trim(),
        fotoFile
      });

      if (res.error || !res.id) {
        setError(res.error || 'Gagal mengirimkan laporan.');
        return;
      }
      navigate(`/penghuni/laporan/${res.id}?msg=created`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div>
        <h1 className="text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">
          Formulir Laporan Kerusakan Fasilitas
        </h1>
        <p className="mt-1 text-sm text-[#6b6684]">
          Isi detail kendala fasilitas kamar atau area umum kos Anda dengan lengkap agar dapat segera diverifikasi pengelola.
        </p>
      </div>

      {error && (
        <div className="mt-4 max-w-3xl rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
          {error}
        </div>
      )}

      <div className="mt-5 max-w-3xl rounded-2xl border border-[#e9e5f5] bg-white p-5 sm:p-6 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="rep-judul" className="mb-1.5 block text-xs font-semibold">
              Judul Masalah Kerusakan
            </label>
            <input
              id="rep-judul"
              type="text"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="Contoh: Keran wastafel bocor / Lampu kamar mandi mati"
              required
              className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="rep-cat" className="mb-1.5 block text-xs font-semibold">
                Kategori Kerusakan
              </label>
              <select
                id="rep-cat"
                value={kategoriId}
                onChange={(e) => setKategoriId(Number(e.target.value))}
                required
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--primary-color)]"
              >
                <option value={0}>-- Pilih Kategori --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nama}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="rep-urg" className="mb-1.5 block text-xs font-semibold">
                Tingkat Urgensi
              </label>
              <select
                id="rep-urg"
                value={urgensi}
                onChange={(e) => setUrgensi(e.target.value as ReportUrgency)}
                required
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--primary-color)]"
              >
                <option value="rendah">Rendah (Saat jadwal senggang)</option>
                <option value="sedang">Sedang (Perlu dicek dalam 1x24 jam)</option>
                <option value="tinggi">Tinggi (Mengganggu aktivitas)</option>
                <option value="darurat">Darurat (Korsleting / pipa pecah)</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="rep-lokasi" className="mb-1.5 block text-xs font-semibold">
              Lokasi Spesifik
            </label>
            <input
              id="rep-lokasi"
              type="text"
              value={lokasi}
              onChange={(e) => setLokasi(e.target.value)}
              placeholder="Contoh: Kamar Mandi Kamar 204 / Dinding Dekat Ranjang"
              required
              className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)]"
            />
          </div>

          <div>
            <label htmlFor="rep-desc" className="mb-1.5 block text-xs font-semibold">
              Deskripsi Detail Masalah Kerusakan
            </label>
            <textarea
              id="rep-desc"
              rows={4}
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Jelaskan sejak kapan terjadi, ciri-ciri bunyi/tetesan, atau kondisi terkini..."
              required
              className="w-full rounded-xl border border-[#e9e5f5] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)]"
            />
          </div>

          <div>
            <label htmlFor="rep-foto" className="mb-1.5 block text-xs font-semibold">
              Unggah Foto Kondisi Kerusakan (JPG/PNG/WebP, maks 5MB)
            </label>
            <input
              id="rep-foto"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3 py-2 text-sm"
            />
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Pratinjau foto kerusakan"
                className="mt-3 max-h-40 rounded-xl border border-[#e9e5f5] object-cover"
              />
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
            <Link
              to="/penghuni/dashboard"
              className="touch-target inline-flex items-center justify-center rounded-xl border border-[#e9e5f5] px-5 py-2.5 text-sm font-semibold text-[#1e1b4b]"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="touch-target inline-flex items-center justify-center rounded-xl bg-[var(--btn-color)] px-6 py-2.5 text-sm font-bold text-white hover:opacity-95 disabled:opacity-60"
            >
              {submitting ? 'Mengirim...' : 'Kirimkan Laporan Sekarang'}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
};
