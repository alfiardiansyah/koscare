import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import type { UserRole } from './types/database';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

const ForcePasswordPage = lazy(() =>
  import('./pages/ForcePasswordPage').then((m) => ({ default: m.ForcePasswordPage }))
);

const PenghuniDashboard = lazy(() =>
  import('./pages/penghuni/PenghuniDashboard').then((m) => ({ default: m.PenghuniDashboard }))
);
const PenghuniCreateReport = lazy(() =>
  import('./pages/penghuni/PenghuniCreateReport').then((m) => ({ default: m.PenghuniCreateReport }))
);
const PenghuniReports = lazy(() =>
  import('./pages/penghuni/PenghuniReports').then((m) => ({ default: m.PenghuniReports }))
);
const PenghuniReportDetail = lazy(() =>
  import('./pages/penghuni/PenghuniReportDetail').then((m) => ({ default: m.PenghuniReportDetail }))
);
const PenghuniHistory = lazy(() =>
  import('./pages/penghuni/PenghuniHistory').then((m) => ({ default: m.PenghuniHistory }))
);
const PenghuniProfile = lazy(() =>
  import('./pages/penghuni/PenghuniProfile').then((m) => ({ default: m.PenghuniProfile }))
);
const PenghuniHelp = lazy(() =>
  import('./pages/penghuni/PenghuniHelp').then((m) => ({ default: m.PenghuniHelp }))
);

const PengelolaDashboard = lazy(() =>
  import('./pages/pengelola/PengelolaDashboard').then((m) => ({ default: m.PengelolaDashboard }))
);
const PengelolaReports = lazy(() =>
  import('./pages/pengelola/PengelolaReports').then((m) => ({ default: m.PengelolaReports }))
);
const PengelolaReportDetail = lazy(() =>
  import('./pages/pengelola/PengelolaReportDetail').then((m) => ({ default: m.PengelolaReportDetail }))
);
const PengelolaRooms = lazy(() =>
  import('./pages/pengelola/PengelolaRooms').then((m) => ({ default: m.PengelolaRooms }))
);
const PengelolaPenghuni = lazy(() =>
  import('./pages/pengelola/PengelolaPenghuni').then((m) => ({ default: m.PengelolaPenghuni }))
);
const PengelolaTeknisi = lazy(() =>
  import('./pages/pengelola/PengelolaTeknisi').then((m) => ({ default: m.PengelolaTeknisi }))
);
const PengelolaCategories = lazy(() =>
  import('./pages/pengelola/PengelolaCategories').then((m) => ({ default: m.PengelolaCategories }))
);
const PengelolaAnnouncements = lazy(() =>
  import('./pages/pengelola/PengelolaAnnouncements').then((m) => ({ default: m.PengelolaAnnouncements }))
);
const PengelolaTheme = lazy(() =>
  import('./pages/pengelola/PengelolaTheme').then((m) => ({ default: m.PengelolaTheme }))
);
const PengelolaFeatures = lazy(() =>
  import('./pages/pengelola/PengelolaFeatures').then((m) => ({ default: m.PengelolaFeatures }))
);
const PengelolaExport = lazy(() =>
  import('./pages/pengelola/PengelolaExport').then((m) => ({ default: m.PengelolaExport }))
);

const TeknisiDashboard = lazy(() =>
  import('./pages/teknisi/TeknisiDashboard').then((m) => ({ default: m.TeknisiDashboard }))
);
const TeknisiTaskDetail = lazy(() =>
  import('./pages/teknisi/TeknisiTaskDetail').then((m) => ({ default: m.TeknisiTaskDetail }))
);

const LoadingFallback: React.FC = () => (
  <div className="min-h-dvh flex items-center justify-center bg-[var(--bg-color)] text-sm font-semibold text-[#6b6684]">
    Memuat halaman KosCare...
  </div>
);

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { errorMessage: string | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { errorMessage: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { errorMessage: error?.message || 'Terjadi kesalahan saat merender halaman.' };
  }

  render() {
    if (this.state.errorMessage) {
      return (
        <div className="min-h-dvh flex flex-col items-center justify-center bg-[#faf8ff] p-6 text-center text-[#1e1b4b]">
          <h1 className="text-lg font-extrabold text-rose-600">Gagal Memuat Halaman</h1>
          <p className="mt-2 max-w-md text-sm text-[#6b6684]">{this.state.errorMessage}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="touch-target mt-4 rounded-xl bg-[#8b5cf6] px-5 py-2.5 text-sm font-bold text-white"
          >
            Muat Ulang
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const RoleGuard: React.FC<{
  allowedRoles: UserRole[];
  featureKey?: string;
  children: React.ReactNode;
}> = ({ allowedRoles, featureKey, children }) => {
  const { profile, loading, isFeatureEnabled } = useApp();

  if (loading) return <LoadingFallback />;
  if (!profile) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(profile.role)) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center bg-[var(--bg-color)] p-6 text-center">
        <h1 className="text-xl font-extrabold text-rose-600">403 - Akses Ditolak</h1>
        <p className="mt-2 text-sm text-[#6b6684]">
          Anda tidak memiliki hak akses untuk membuka halaman ini.
        </p>
      </div>
    );
  }
  if (featureKey && !isFeatureEnabled(featureKey)) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center bg-[var(--bg-color)] p-6 text-center">
        <h1 className="text-xl font-extrabold text-amber-600">Fitur Dinonaktifkan Pengelola</h1>
        <p className="mt-2 text-sm text-[#6b6684]">
          Halaman ini sedang tidak tersedia karena dinonaktifkan oleh pengelola kos.
        </p>
      </div>
    );
  }
  return <>{children}</>;
};

export const App: React.FC = () => (
  <ErrorBoundary>
    <AppProvider>
      <BrowserRouter>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/ganti-password"
            element={
              <RoleGuard allowedRoles={['penghuni', 'pengelola', 'teknisi']}>
                <ForcePasswordPage />
              </RoleGuard>
            }
          />

          {/* Penghuni Routes */}
          <Route
            path="/penghuni/dashboard"
            element={
              <RoleGuard allowedRoles={['penghuni']} featureKey="dashboard">
                <PenghuniDashboard />
              </RoleGuard>
            }
          />
          <Route
            path="/penghuni/laporan-buat"
            element={
              <RoleGuard allowedRoles={['penghuni']} featureKey="buat_laporan">
                <PenghuniCreateReport />
              </RoleGuard>
            }
          />
          <Route
            path="/penghuni/laporan-saya"
            element={
              <RoleGuard allowedRoles={['penghuni']} featureKey="riwayat_laporan">
                <PenghuniReports />
              </RoleGuard>
            }
          />
          <Route
            path="/penghuni/laporan/:id"
            element={
              <RoleGuard allowedRoles={['penghuni']} featureKey="detail_status">
                <PenghuniReportDetail />
              </RoleGuard>
            }
          />
          <Route
            path="/penghuni/riwayat"
            element={
              <RoleGuard allowedRoles={['penghuni']} featureKey="riwayat_laporan">
                <PenghuniHistory />
              </RoleGuard>
            }
          />
          <Route
            path="/penghuni/profil"
            element={
              <RoleGuard allowedRoles={['penghuni']} featureKey="profil_penghuni">
                <PenghuniProfile />
              </RoleGuard>
            }
          />
          <Route
            path="/penghuni/bantuan"
            element={
              <RoleGuard allowedRoles={['penghuni']} featureKey="pusat_bantuan">
                <PenghuniHelp />
              </RoleGuard>
            }
          />

          {/* Pengelola Routes */}
          <Route
            path="/pengelola/dashboard"
            element={
              <RoleGuard allowedRoles={['pengelola']}>
                <PengelolaDashboard />
              </RoleGuard>
            }
          />
          <Route
            path="/pengelola/laporan"
            element={
              <RoleGuard allowedRoles={['pengelola']}>
                <PengelolaReports />
              </RoleGuard>
            }
          />
          <Route
            path="/pengelola/laporan/:id"
            element={
              <RoleGuard allowedRoles={['pengelola']}>
                <PengelolaReportDetail />
              </RoleGuard>
            }
          />
          <Route
            path="/pengelola/kamar"
            element={
              <RoleGuard allowedRoles={['pengelola']}>
                <PengelolaRooms />
              </RoleGuard>
            }
          />
          <Route
            path="/pengelola/penghuni"
            element={
              <RoleGuard allowedRoles={['pengelola']}>
                <PengelolaPenghuni />
              </RoleGuard>
            }
          />
          <Route
            path="/pengelola/teknisi"
            element={
              <RoleGuard allowedRoles={['pengelola']}>
                <PengelolaTeknisi />
              </RoleGuard>
            }
          />
          <Route
            path="/pengelola/kategori"
            element={
              <RoleGuard allowedRoles={['pengelola']}>
                <PengelolaCategories />
              </RoleGuard>
            }
          />
          <Route
            path="/pengelola/pengumuman"
            element={
              <RoleGuard allowedRoles={['pengelola']}>
                <PengelolaAnnouncements />
              </RoleGuard>
            }
          />
          <Route
            path="/pengelola/pengaturan-tema"
            element={
              <RoleGuard allowedRoles={['pengelola']}>
                <PengelolaTheme />
              </RoleGuard>
            }
          />
          <Route
            path="/pengelola/pengaturan-fitur"
            element={
              <RoleGuard allowedRoles={['pengelola']}>
                <PengelolaFeatures />
              </RoleGuard>
            }
          />
          <Route
            path="/pengelola/ekspor"
            element={
              <RoleGuard allowedRoles={['pengelola']}>
                <PengelolaExport />
              </RoleGuard>
            }
          />

          {/* Teknisi Routes */}
          <Route
            path="/teknisi/dashboard"
            element={
              <RoleGuard allowedRoles={['teknisi']}>
                <TeknisiDashboard />
              </RoleGuard>
            }
          />
          <Route
            path="/teknisi/tugas/:id"
            element={
              <RoleGuard allowedRoles={['teknisi']}>
                <TeknisiTaskDetail />
              </RoleGuard>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
    </AppProvider>
  </ErrorBoundary>
);

export default App;
