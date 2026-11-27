import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Building2,
  ClipboardList,
  Download,
  HelpCircle,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  PlusCircle,
  Sliders,
  Tags,
  UserCheck,
  UserCog,
  Users,
  Wrench,
  X
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  featureKey?: string;
}

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, appTheme, signOut, isFeatureEnabled, isDemoMode } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const role = profile?.role || 'penghuni';

  const penghuniNav: NavItem[] = [
    { to: '/penghuni/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" />, featureKey: 'dashboard' },
    { to: '/penghuni/laporan-buat', label: 'Buat Laporan Baru', icon: <PlusCircle className="h-4 w-4" />, featureKey: 'buat_laporan' },
    { to: '/penghuni/laporan-saya', label: 'Laporan Saya', icon: <ClipboardList className="h-4 w-4" />, featureKey: 'riwayat_laporan' },
    { to: '/penghuni/riwayat', label: 'Riwayat Perbaikan', icon: <History className="h-4 w-4" />, featureKey: 'riwayat_laporan' },
    { to: '/penghuni/profil', label: 'Profil Akun', icon: <UserCog className="h-4 w-4" />, featureKey: 'profil_penghuni' },
    { to: '/penghuni/bantuan', label: 'Pusat Bantuan & FAQ', icon: <HelpCircle className="h-4 w-4" />, featureKey: 'pusat_bantuan' }
  ];

  const pengelolaNav: NavItem[] = [
    { to: '/pengelola/dashboard', label: 'Dashboard Pengelola', icon: <LayoutDashboard className="h-4 w-4" /> },
    { to: '/pengelola/laporan', label: 'Kelola Laporan', icon: <ClipboardList className="h-4 w-4" /> },
    { to: '/pengelola/kamar', label: 'Manajemen Kamar', icon: <Building2 className="h-4 w-4" /> },
    { to: '/pengelola/pengumuman', label: 'Papan Pengumuman', icon: <Bell className="h-4 w-4" /> },
    { to: '/pengelola/penghuni', label: 'Data Penghuni', icon: <Users className="h-4 w-4" /> },
    { to: '/pengelola/teknisi', label: 'Manajemen Teknisi', icon: <UserCheck className="h-4 w-4" /> },
    { to: '/pengelola/kategori', label: 'Kategori Kerusakan', icon: <Tags className="h-4 w-4" /> },
    { to: '/pengelola/pengaturan-tema', label: 'Pengaturan Tampilan', icon: <Palette className="h-4 w-4" /> },
    { to: '/pengelola/pengaturan-fitur', label: 'Pengaturan Fitur', icon: <Sliders className="h-4 w-4" /> },
    { to: '/pengelola/ekspor', label: 'Ekspor Laporan (CSV)', icon: <Download className="h-4 w-4" /> }
  ];

  const teknisiNav: NavItem[] = [
    { to: '/teknisi/dashboard', label: 'Daftar Pekerjaan Saya', icon: <Wrench className="h-4 w-4" /> }
  ];

  const navItems =
    role === 'pengelola'
      ? pengelolaNav
      : role === 'teknisi'
      ? teknisiNav
      : penghuniNav.filter((item) => !item.featureKey || isFeatureEnabled(item.featureKey));

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-color)] text-[#1e1b4b]">
      {/* Sticky Top Navbar */}
      <header className="glass-surface safe-top sticky top-0 z-40 flex h-16 items-center justify-between border-b border-[#e9e5f5] px-4 md:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigasi"
            className="touch-target inline-flex items-center justify-center rounded-xl border border-[#e9e5f5] bg-white text-[#1e1b4b] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link to="/" className="flex items-center gap-2.5 no-underline">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary-color)] text-sm font-extrabold text-white">
              KC
            </span>
            <span className="text-base font-extrabold tracking-tight text-[var(--primary-color)]">
              {appTheme.nama_aplikasi}
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          {profile && (
            <div className="hidden sm:flex items-center gap-2.5 rounded-full border border-[#e9e5f5] bg-white px-3 py-1.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--primary-color)] text-xs font-bold text-white">
                {profile.nama_lengkap.charAt(0).toUpperCase()}
              </span>
              <div className="leading-tight">
                <p className="text-xs font-bold text-[#1e1b4b]">{profile.nama_lengkap}</p>
                <p className="text-[11px] text-[#6b6684] capitalize">
                  {profile.role}
                  {profile.nomor_kamar ? ` · Kamar ${profile.nomor_kamar}` : ''}
                </p>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="touch-target inline-flex items-center gap-1.5 rounded-xl border border-[#e9e5f5] bg-white px-3 py-2 text-xs font-semibold text-[#1e1b4b] hover:bg-slate-50"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </header>

      {isDemoMode && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-900">
          Mode Preview Lokal (tanpa file <code>.env</code> Supabase). Data berjalan di memori browser — lengkapi <code>.env</code> untuk sinkronisasi Supabase live.
        </div>
      )}

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-[#e9e5f5] bg-white p-4">
          <div className="mb-4 flex items-center gap-3 border-b border-[#e9e5f5] pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary-color)] text-sm font-extrabold text-white">
              KC
            </div>
            <div>
              <p className="text-sm font-extrabold text-[#1e1b4b]">{appTheme.nama_aplikasi}</p>
              <span className="inline-block rounded bg-violet-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--primary-color)]">
                {role}
              </span>
            </div>
          </div>

          <nav className="flex flex-col gap-1" aria-label="Menu Utama">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `touch-target flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[var(--primary-color)] text-white'
                      : 'text-[#6b6684] hover:bg-violet-50 hover:text-[#1e1b4b]'
                  }`
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Navigasi Mobile">
            <div
              className="fixed inset-0 bg-slate-950/60"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-white p-4 shadow-2xl">
              <div className="mb-4 flex items-center justify-between border-b border-[#e9e5f5] pb-3">
                <div>
                  <p className="text-sm font-extrabold text-[#1e1b4b]">{appTheme.nama_aplikasi}</p>
                  <p className="text-xs text-[#6b6684] capitalize">
                    {profile?.nama_lengkap} · {role}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Tutup menu"
                  className="touch-target inline-flex items-center justify-center rounded-xl border border-[#e9e5f5]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `touch-target flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold ${
                        isActive
                          ? 'bg-[var(--primary-color)] text-white'
                          : 'text-[#6b6684] hover:bg-violet-50 hover:text-[#1e1b4b]'
                      }`
                    }
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </nav>
            </aside>
          </div>
        )}

        {/* Main Content */}
        <main className="safe-bottom flex-1 w-full max-w-[1400px] mx-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
};
