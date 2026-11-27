import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { updateOwnPassword } from '../lib/dataService';

export const ForcePasswordPage: React.FC = () => {
  const { profile, refreshProfile } = useApp();
  const navigate = useNavigate();

  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPass.length < 6) {
      setError('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (newPass === 'password123') {
      setError('Kata sandi baru tidak boleh sama dengan kata sandi awal default.');
      return;
    }
    if (newPass !== confirmPass) {
      setError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await updateOwnPassword(newPass, profile?.id);
      if (res.error) {
        setError(res.error);
        return;
      }
      await refreshProfile();
      if (profile?.role === 'pengelola') navigate('/pengelola/dashboard');
      else if (profile?.role === 'teknisi') navigate('/teknisi/dashboard');
      else navigate('/penghuni/dashboard');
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
          <h1 className="mt-3 text-xl font-extrabold text-[#1e1b4b]">Ganti Kata Sandi Pertama</h1>
          <p className="mt-1 text-xs text-[#6b6684]">
            Demi keamanan akun, Anda diwajibkan membuat kata sandi baru sebelum mengakses dashboard.
          </p>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="force-new-pass" className="mb-1.5 block text-xs font-semibold">
              Kata Sandi Baru (Min. 6 Karakter)
            </label>
            <input
              id="force-new-pass"
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              required
              className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)]"
            />
          </div>

          <div>
            <label htmlFor="force-confirm-pass" className="mb-1.5 block text-xs font-semibold">
              Konfirmasi Kata Sandi Baru
            </label>
            <input
              id="force-confirm-pass"
              type="password"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              required
              className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="touch-target w-full rounded-xl bg-[var(--btn-color)] px-4 py-3 text-sm font-bold text-white hover:opacity-95 disabled:opacity-60"
          >
            {submitting ? 'Menyimpan...' : 'Simpan Kata Sandi & Masuk'}
          </button>
        </form>
      </div>
    </div>
  );
};
