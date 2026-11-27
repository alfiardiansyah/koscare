import React, { useState } from 'react';
import { AppLayout } from '../../components/AppLayout';
import { useApp } from '../../context/AppContext';
import { saveFeatureSettings } from '../../lib/dataService';

export const PengelolaFeatures: React.FC = () => {
  const { features, setLocalFeatures } = useApp();
  const [draft, setDraft] = useState(features);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleToggle = (key: string) => {
    setDraft((prev) =>
      prev.map((f) => (f.feature_key === key ? { ...f, is_enabled: !f.is_enabled } : f))
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    const res = await saveFeatureSettings(draft);
    if (res.error) setError(res.error);
    else {
      setLocalFeatures(draft);
      setMessage('Pengaturan fitur penghuni berhasil disimpan dan ditegakkan di sistem!');
    }
  };

  return (
    <AppLayout>
      <div>
        <h1 className="text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">
          Pengaturan Fitur Penghuni (Feature Toggles)
        </h1>
        <p className="mt-1 text-sm text-[#6b6684]">
          Atur hak akses menu yang dapat diakses oleh akun penghuni kos secara terpusat.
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

      <div className="mt-5 max-w-3xl rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm">
        <form onSubmit={handleSave}>
          <div className="divide-y divide-[#e9e5f5]">
            {draft.map((row) => (
              <label
                key={row.feature_key}
                className="flex cursor-pointer items-center justify-between gap-4 py-3.5"
              >
                <div>
                  <strong className="block text-sm text-[#1e1b4b]">{row.keterangan}</strong>
                  <span className="text-xs text-[#6b6684]">
                    Kode sistem: <code className="rounded bg-slate-100 px-1.5 py-0.5">{row.feature_key}</code>
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={row.is_enabled}
                  onChange={() => handleToggle(row.feature_key)}
                  className="h-6 w-11 cursor-pointer accent-[var(--primary-color)]"
                />
              </label>
            ))}
          </div>

          <div className="mt-5">
            <button
              type="submit"
              className="touch-target rounded-xl bg-[var(--btn-color)] px-5 py-2.5 text-sm font-bold text-white"
            >
              Simpan Pengaturan Fitur
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
};
