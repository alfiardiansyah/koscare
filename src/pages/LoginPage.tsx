import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { UserRole } from '../types/database';

export const LoginPage: React.FC = () => {
  const { appTheme, signIn, signInDemo, isDemoMode } = useApp();
  const [searchParams] = useSearchParams();
  const initialRole = (searchParams.get('role') as UserRole) || 'penghuni';
  const msg = searchParams.get('msg');

  const [roleTab, setRoleTab] = useState<UserRole>(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const redirectForRole = (role: UserRole, mustChange?: boolean) => {
    if (mustChange) {
      navigate('/ganti-password');
      return;
    }
    if (role === 'pengelola') navigate('/pengelola/dashboard');
    else if (role === 'teknisi') navigate('/teknisi/dashboard');
    else navigate('/penghuni/dashboard');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await signIn(email, password);
      if (res.error) {
        setError(res.error);
        return;
      }
      if (res.profile) {
        redirectForRole(res.profile.role, res.profile.must_change_password);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoQuickLogin = (role: UserRole) => {
    signInDemo(role);
    redirectForRole(role);
  };

  return (
    <div className="min-h-dvh flex items-center justify-center bg-[var(--bg-color)] px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-[#e9e5f5] bg-white p-6 sm:p-8 shadow-sm">
        <div className="text-center">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--primary-color)] text-lg font-extrabold text-white">
            KC
          </span>
          <h1 className="mt-3 text-xl font-extrabold text-[#1e1b4b]">
            Masuk ke {appTheme.nama_aplikasi}
          </h1>
          <p className="mt-1 text-xs text-[#6b6684]">
            Sistem Pelaporan & Pemantauan Kerusakan Fasilitas Kos
          </p>
        </div>

        {/* Role Switcher */}
        <div className="mt-5 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Pilih Peran">
          {(['penghuni', 'pengelola', 'teknisi'] as UserRole[]).map((role) => (
            <button
              key={role}
              type="button"
              role="tab"
              aria-selected={roleTab === role}
              onClick={() => setRoleTab(role)}
              className={`touch-target rounded-lg px-2 py-2 text-xs font-bold capitalize transition-colors ${
                roleTab === role ? 'bg-white text-[#1e1b4b] shadow-sm' : 'text-[#6b6684]'
              }`}
            >
              {role}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800" role="alert">
            {error}
          </div>
        )}

        {msg === 'registered' && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
            Pendaftaran berhasil! Silakan masuk dengan akun baru Anda.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-[#1e1b4b]">
              Alamat Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={
                roleTab === 'pengelola'
                  ? 'vaniaraissa0@gmail.com'
                  : roleTab === 'teknisi'
                  ? 'joko@koscare.id'
                  : 'nola@koscare.id'
              }
              required
              className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)]"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold text-[#1e1b4b]">
              Kata Sandi
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] bg-white pl-3.5 pr-12 py-2.5 text-sm outline-none focus:border-[var(--primary-color)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                className="touch-target absolute right-1 top-1/2 -translate-y-1/2 inline-flex items-center justify-center rounded-lg px-2 text-[#6b6684] hover:text-[#1e1b4b]"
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
            {submitting ? 'Memproses...' : 'Masuk Sekarang'}
          </button>
        </form>

        {isDemoMode && (
          <div className="mt-5 rounded-xl border border-dashed border-violet-300 bg-violet-50/70 p-3.5">
            <p className="text-xs font-bold text-[#1e1b4b]">Preview Lokal Tanpa Supabase (.env):</p>
            <p className="mt-0.5 text-[11px] text-[#6b6684]">
              Masuk instan sebagai role demo untuk menguji seluruh alur UI & fitur:
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {(['penghuni', 'pengelola', 'teknisi'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleDemoQuickLogin(role)}
                  className="touch-target rounded-lg border border-violet-200 bg-white px-2 py-2 text-xs font-semibold capitalize text-[#1e1b4b] hover:bg-violet-100"
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 space-y-2 text-center text-xs text-[#6b6684]">
          <p>
            Penghuni baru belum punya akun?{' '}
            <Link to="/register" className="font-semibold text-[var(--primary-color)] hover:underline">
              Daftar Penghuni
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
