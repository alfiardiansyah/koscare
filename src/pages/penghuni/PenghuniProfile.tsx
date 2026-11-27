import React, { useState } from 'react';
import { AppLayout } from '../../components/AppLayout';
import { useApp } from '../../context/AppContext';
import { updateOwnPassword, updateOwnPhone } from '../../lib/dataService';

export const PenghuniProfile: React.FC = () => {
  const { profile, setLocalProfile, isFeatureEnabled } = useApp();
  const [telp, setTelp] = useState(profile?.nomor_telepon || '');
  const [passBaru, setPassBaru] = useState('');
  const [konfirmasi, setKonfirmasi] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSavePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !telp.trim()) return;
    setError('');
    setMessage('');
    const res = await updateOwnPhone(profile.id, telp.trim());
    if (res.error) {
      setError(res.error);
      return;
    }
    setLocalProfile({ ...profile, nomor_telepon: telp.trim() });
    setMessage('Nomor WhatsApp berhasil diperbarui!');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (passBaru.length < 6) {
      setError('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (passBaru !== konfirmasi) {
      setError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }
    const res = await updateOwnPassword(passBaru, profile?.id);
    if (res.error) {
      setError(res.error);
      return;
    }
    setPassBaru('');
    setKonfirmasi('');
    setMessage('Kata sandi Anda berhasil diperbarui!');
  };

  return (
    <AppLayout>
      <div>
        <h1 className="text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">
          Profil & Pengaturan Akun
        </h1>
        <p className="mt-1 text-sm text-[#6b6684]">
          Kelola nomor kontak aktif dan perbarui kata sandi akun penghuni kos Anda.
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
          <h2 className="text-base font-bold">Informasi Penghuni</h2>
          <form onSubmit={handleSavePhone} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold">Nama Lengkap</label>
              <input
                type="text"
                value={profile?.nama_lengkap || ''}
                disabled
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] bg-slate-50 px-3.5 text-sm text-[#6b6684]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Alamat Email</label>
              <input
                type="text"
                value={profile?.email || ''}
                disabled
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] bg-slate-50 px-3.5 text-sm text-[#6b6684]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Nomor Kamar</label>
              <input
                type="text"
                value={`Kamar ${profile?.nomor_kamar || '-'}`}
                disabled
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] bg-slate-50 px-3.5 text-sm text-[#6b6684]"
              />
            </div>
            <div>
              <label htmlFor="prof-telp" className="mb-1 block text-xs font-semibold">
                Nomor WhatsApp Aktif
              </label>
              <input
                id="prof-telp"
                type="tel"
                value={telp}
                onChange={(e) => setTelp(e.target.value)}
                required
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="touch-target rounded-xl bg-[var(--btn-color)] px-5 py-2.5 text-sm font-bold text-white"
            >
              Simpan Nomor Kontak
            </button>
          </form>
        </section>

        {isFeatureEnabled('pengaturan_sandi') && (
          <section className="rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold">Perbarui Kata Sandi</h2>
            <form onSubmit={handleChangePassword} className="mt-4 space-y-4">
              <div>
                <label htmlFor="prof-pass-baru" className="mb-1 block text-xs font-semibold">
                  Kata Sandi Baru (Min. 6 Karakter)
                </label>
                <input
                  id="prof-pass-baru"
                  type="password"
                  value={passBaru}
                  onChange={(e) => setPassBaru(e.target.value)}
                  required
                  className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="prof-pass-konf" className="mb-1 block text-xs font-semibold">
                  Konfirmasi Kata Sandi Baru
                </label>
                <input
                  id="prof-pass-konf"
                  type="password"
                  value={konfirmasi}
                  onChange={(e) => setKonfirmasi(e.target.value)}
                  required
                  className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3.5 text-sm"
                />
              </div>
              <button
                type="submit"
                className="touch-target rounded-xl bg-[var(--btn-color)] px-5 py-2.5 text-sm font-bold text-white"
              >
                Ganti Kata Sandi
              </button>
            </form>
          </section>
        )}
      </div>
    </AppLayout>
  );
};
