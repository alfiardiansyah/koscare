import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchAvailableRooms } from '../lib/dataService';
import type { Room } from '../types/database';

export const RegisterPage: React.FC = () => {
  const { registerPenghuni } = useApp();
  const navigate = useNavigate();

  const [rooms, setRooms] = useState<Room[]>([]);
  const [namaLengkap, setNamaLengkap] = useState('');
  const [email, setEmail] = useState('');
  const [nomorKamar, setNomorKamar] = useState('');
  const [nomorTelepon, setNomorTelepon] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAvailableRooms().then(setRooms).catch(() => setRooms([]));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!namaLengkap.trim() || !email.trim() || !nomorKamar || !nomorTelepon.trim()) {
      setError('Semua kolom formulir pendaftaran wajib diisi.');
      return;
    }
    if (password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await registerPenghuni({
        nama_lengkap: namaLengkap.trim(),
        email: email.trim(),
        password,
        nomor_telepon: nomorTelepon.trim(),
        nomor_kamar: nomorKamar
      });
      if (res.error) {
        setError(res.error);
        return;
      }
      navigate('/login?msg=registered');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center bg-[var(--bg-color)] px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-[#e9e5f5] bg-white p-6 sm:p-8 shadow-sm">
        <div className="text-center">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--primary-color)] text-lg font-extrabold text-white">
            KC
          </span>
          <h1 className="mt-3 text-xl font-extrabold text-[#1e1b4b]">Registrasi Penghuni Baru</h1>
          <p className="mt-1 text-xs text-[#6b6684]">
            Daftarkan akun Anda untuk melaporkan kerusakan fasilitas
          </p>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="reg-nama" className="mb-1.5 block text-xs font-semibold">
              Nama Lengkap
            </label>
            <input
              id="reg-nama"
              type="text"
              value={namaLengkap}
              onChange={(e) => setNamaLengkap(e.target.value)}
              placeholder="Contoh: Nola Putri Utami"
              required
              className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)]"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="mb-1.5 block text-xs font-semibold">
              Alamat Email Aktif
            </label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              required
              className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-kamar" className="mb-1.5 block text-xs font-semibold">
                Nomor Kamar
              </label>
              <select
                id="reg-kamar"
                value={nomorKamar}
                onChange={(e) => setNomorKamar(e.target.value)}
                required
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--primary-color)]"
              >
                <option value="">-- Pilih Kamar --</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.nomor_kamar}>
                    Kamar {r.nomor_kamar}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="reg-telp" className="mb-1.5 block text-xs font-semibold">
                No. WhatsApp
              </label>
              <input
                id="reg-telp"
                type="tel"
                value={nomorTelepon}
                onChange={(e) => setNomorTelepon(e.target.value)}
                placeholder="08xxxxxxxxxx"
                required
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-pass" className="mb-1.5 block text-xs font-semibold">
              Kata Sandi (Min. 6 Karakter)
            </label>
            <div className="relative">
              <input
                id="reg-pass"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] pl-3.5 pr-12 py-2.5 text-sm outline-none focus:border-[var(--primary-color)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                className="touch-target absolute right-1 top-1/2 -translate-y-1/2 inline-flex items-center justify-center rounded-lg px-2 text-[#6b6684]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="touch-target w-full rounded-xl bg-[var(--btn-color)] px-4 py-3 text-sm font-bold text-white hover:opacity-95 disabled:opacity-60"
          >
            {submitting ? 'Mendaftarkan...' : 'Daftar Sebagai Penghuni'}
          </button>
        </form>

        <div className="mt-5 space-y-2 text-center text-xs text-[#6b6684]">
          <p>
            Sudah memiliki akun terdaftar?{' '}
            <Link to="/login" className="font-semibold text-[var(--primary-color)] hover:underline">
              Masuk di Sini
            </Link>
          </p>
          <p>
            <Link to="/" className="hover:underline">
              ← Kembali ke Beranda
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
