import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardList, ShieldCheck, Wrench } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LandingPage: React.FC = () => {
  const { appTheme, profile } = useApp();

  const dashboardRoute =
    profile?.role === 'pengelola'
      ? '/pengelola/dashboard'
      : profile?.role === 'teknisi'
      ? '/teknisi/dashboard'
      : '/penghuni/dashboard';

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-color)] text-[#1e1b4b]">
      <header className="glass-surface safe-top sticky top-0 z-30 border-b border-[#e9e5f5]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary-color)] text-sm font-extrabold text-white">
              KC
            </span>
            <span className="text-lg font-extrabold tracking-tight text-[#1e1b4b]">
              {appTheme.nama_aplikasi}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {profile ? (
              <Link
                to={dashboardRoute}
                className="touch-target inline-flex items-center justify-center rounded-xl bg-[var(--btn-color)] px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
              >
                Buka Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="touch-target inline-flex items-center justify-center rounded-xl border border-[#e9e5f5] bg-white px-4 py-2 text-sm font-semibold text-[#1e1b4b] hover:bg-slate-50"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className="touch-target inline-flex items-center justify-center rounded-xl bg-[var(--btn-color)] px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
                >
                  Daftar Penghuni
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
        <section className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3.5 py-1.5 text-xs font-bold text-[var(--primary-color)]">
            <ShieldCheck className="h-4 w-4" />
            Sistem Pelaporan & Pemantauan Terpadu
          </span>
          <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-[#1e1b4b] sm:text-5xl">
            Fasilitas Kos Rusak? Laporkan & Pantau Perbaikannya Secara Real-Time.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#6b6684] sm:text-lg">
            KosCare mempermudah penghuni kos mengirim laporan kerusakan lampu, pipa, AC, pintu hingga Wi-Fi secara terstruktur. Pengelola dan teknisi merespons lebih cepat, transparan, dan terdokumentasi.
          </p>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link
              to={profile ? dashboardRoute : '/login'}
              className="touch-target inline-flex items-center justify-center rounded-xl bg-[var(--btn-color)] px-6 py-3 text-base font-bold text-white shadow-sm hover:opacity-95"
            >
              Mulai Buat Laporan
            </Link>
            <a
              href="#cara-kerja"
              className="touch-target inline-flex items-center justify-center rounded-xl border border-[#e9e5f5] bg-white px-6 py-3 text-base font-semibold text-[#1e1b4b] hover:bg-slate-50"
            >
              Pelajari Cara Kerja
            </a>
          </div>
        </section>

        <section id="cara-kerja" className="mt-16 sm:mt-20">
          <h2 className="text-center text-2xl font-extrabold text-[#1e1b4b]">
            Bagaimana {appTheme.nama_aplikasi} Bekerja
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            <article className="rounded-2xl border border-[#e9e5f5] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-extrabold text-[var(--primary-color)]">01</span>
                <ClipboardList className="h-5 w-5 text-[var(--primary-color)]" />
              </div>
              <h3 className="mt-4 text-lg font-bold">Kirim Laporan Cepat</h3>
              <p className="mt-2 text-sm text-[#6b6684]">
                Isi formulir kerusakan, pilih kategori, tentukan tingkat urgensi, dan sertakan foto kondisi fasilitas yang bermasalah.
              </p>
            </article>

            <article className="rounded-2xl border border-[#e9e5f5] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-extrabold text-[var(--primary-color)]">02</span>
                <Wrench className="h-5 w-5 text-[var(--primary-color)]" />
              </div>
              <h3 className="mt-4 text-lg font-bold">Verifikasi & Penjadwalan</h3>
              <p className="mt-2 text-sm text-[#6b6684]">
                Pengelola memverifikasi laporan secara terpusat, menentukan jadwal kunjungan, dan menugaskan teknisi ahli yang sesuai.
              </p>
            </article>

            <article className="rounded-2xl border border-[#e9e5f5] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-extrabold text-[var(--primary-color)]">03</span>
                <CheckCircle2 className="h-5 w-5 text-[var(--primary-color)]" />
              </div>
              <h3 className="mt-4 text-lg font-bold">Perbaikan Transparan & Ulasan</h3>
              <p className="mt-2 text-sm text-[#6b6684]">
                Pantau timeline 6 status penanganan, dokumentasi foto perbaikan fisik selesai, dan beri ulasan kepuasan layanan.
              </p>
            </article>
          </div>
        </section>
      </main>

      <footer className="safe-bottom border-t border-[#e9e5f5] bg-white py-6 text-center text-xs text-[#6b6684]">
        <div className="mx-auto max-w-6xl px-4">
          &copy; {new Date().getFullYear()} {appTheme.nama_aplikasi} · {appTheme.nama_kos}. Hak Cipta Dilindungi.
        </div>
      </footer>
    </div>
  );
};
