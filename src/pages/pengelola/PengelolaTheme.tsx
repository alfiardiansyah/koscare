import React, { useState } from 'react';
import { AppLayout } from '../../components/AppLayout';
import { useApp } from '../../context/AppContext';
import { resetAppTheme, saveAppTheme } from '../../lib/dataService';
import type { AppTheme } from '../../types/database';

const HEX_PATTERN = /^#([a-f0-9]{6})$/i;

export const PengelolaTheme: React.FC = () => {
  const { appTheme, setLocalTheme } = useApp();
  const [form, setForm] = useState<AppTheme>(appTheme);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (
      !HEX_PATTERN.test(form.warna_utama) ||
      !HEX_PATTERN.test(form.warna_sekunder) ||
      !HEX_PATTERN.test(form.warna_aksen) ||
      !HEX_PATTERN.test(form.warna_tombol)
    ) {
      setError('Format warna tidak valid. Harap gunakan format HEX yang benar (contoh: #8b5cf6).');
      return;
    }

    const res = await saveAppTheme(form);
    if (res.error) setError(res.error);
    else {
      setLocalTheme(form);
      setMessage('Pengaturan tema aplikasi berhasil disimpan dan langsung berlaku di seluruh halaman!');
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Kembalikan warna ke default standar KosCare?')) return;
    const res = await resetAppTheme();
    if (!res.error) {
      setForm(res.theme);
      setLocalTheme(res.theme);
      setMessage('Tema berhasil dikembalikan ke pengaturan default standar KosCare!');
    }
  };

  const colorFields: { key: keyof AppTheme; label: string }[] = [
    { key: 'warna_utama', label: 'Warna Utama (Primary Color)' },
    { key: 'warna_sekunder', label: 'Warna Sekunder (Hover/Active)' },
    { key: 'warna_aksen', label: 'Warna Aksen' },
    { key: 'warna_tombol', label: 'Warna Tombol Utama' }
  ];

  return (
    <AppLayout>
      <div>
        <h1 className="text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">
          Pengaturan Tampilan Aplikasi (Theme Customizer)
        </h1>
        <p className="mt-1 text-sm text-[#6b6684]">
          Kustomisasi identitas visual dan skema warna aplikasi. Berlaku otomatis untuk semua pengguna.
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

      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold">Skema Warna & Identitas</h2>
          <form onSubmit={handleSave} className="mt-4 space-y-4">
            <div>
              <label htmlFor="thm-nama" className="mb-1 block text-xs font-semibold">Nama Tampilan Aplikasi</label>
              <input
                id="thm-nama"
                type="text"
                value={form.nama_aplikasi}
                onChange={(e) => setForm({ ...form, nama_aplikasi: e.target.value })}
                required
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3 text-sm"
              />
            </div>

            {colorFields.map((cf) => (
              <div key={cf.key}>
                <label htmlFor={`thm-${cf.key}`} className="mb-1 block text-xs font-semibold">
                  {cf.label}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label={`Pemilih ${cf.label}`}
                    value={form[cf.key]}
                    onChange={(e) => setForm({ ...form, [cf.key]: e.target.value })}
                    className="h-11 w-12 cursor-pointer rounded-xl border border-[#e9e5f5] p-1"
                  />
                  <input
                    id={`thm-${cf.key}`}
                    type="text"
                    value={form[cf.key]}
                    onChange={(e) => setForm({ ...form, [cf.key]: e.target.value })}
                    className="min-h-[44px] flex-1 rounded-xl border border-[#e9e5f5] px-3 font-mono text-sm"
                  />
                </div>
              </div>
            ))}

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                className="touch-target rounded-xl bg-[var(--btn-color)] px-5 py-2.5 text-sm font-bold text-white"
              >
                Simpan Pengaturan Tema
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="touch-target rounded-xl border border-[#e9e5f5] px-4 py-2.5 text-xs font-bold"
              >
                Reset ke Standar
              </button>
            </div>
          </form>
        </section>

        <section className="h-fit rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold">Pratinjau Komponen UI (Live Preview)</h2>
          <div className="mt-4 rounded-xl border border-[#e9e5f5] bg-slate-50 p-5">
            <strong style={{ color: form.warna_utama }} className="text-lg">
              {form.nama_aplikasi} Preview
            </strong>
            <p className="mt-2 text-sm text-[#6b6684]">
              Contoh kartu laporan fasilitas kos dengan skema warna yang Anda pilih.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                style={{ backgroundColor: form.warna_tombol }}
                className="touch-target rounded-xl px-4 py-2 text-xs font-bold text-white"
              >
                Tombol Utama
              </button>
              <button
                type="button"
                style={{ borderColor: form.warna_utama, color: form.warna_utama }}
                className="touch-target rounded-xl border bg-white px-4 py-2 text-xs font-bold"
              >
                Tombol Garis
              </button>
            </div>
          </div>
        </section>
      </div>
    </AppLayout>
  );
};
