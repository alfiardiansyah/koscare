import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { DEFAULT_FEATURES, DEFAULT_THEME, DEMO_PROFILES } from '../lib/demoData';
import type { AppTheme, FeatureSetting, Profile, UserRole } from '../types/database';

interface AppContextValue {
  session: Session | null;
  profile: Profile | null;
  appTheme: AppTheme;
  features: FeatureSetting[];
  loading: boolean;
  isDemoMode: boolean;
  isFeatureEnabled: (key: string) => boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null; profile?: Profile | null }>;
  signInDemo: (role: UserRole) => void;
  registerPenghuni: (payload: {
    nama_lengkap: string;
    email: string;
    password: string;
    nomor_telepon: string;
    nomor_kamar: string;
  }) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  refreshTheme: () => Promise<void>;
  refreshFeatures: () => Promise<void>;
  setLocalTheme: (theme: AppTheme) => void;
  setLocalFeatures: (features: FeatureSetting[]) => void;
  setLocalProfile: (profile: Profile) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const DEMO_SESSION_KEY = 'koscare_demo_profile_id';

function applyThemeCss(theme: AppTheme) {
  const root = document.documentElement;
  root.style.setProperty('--primary-color', theme.warna_utama || '#8b5cf6');
  root.style.setProperty('--secondary-color', theme.warna_sekunder || '#7c3aed');
  root.style.setProperty('--accent-color', theme.warna_aksen || '#c084fc');
  root.style.setProperty('--bg-color', theme.warna_latar || '#faf8ff');
  root.style.setProperty('--btn-color', theme.warna_tombol || '#8b5cf6');
  document.title = `${theme.nama_aplikasi || 'KosCare'} — Pelaporan Fasilitas Kos`;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [appTheme, setAppTheme] = useState<AppTheme>(DEFAULT_THEME);
  const [features, setFeatures] = useState<FeatureSetting[]>(DEFAULT_FEATURES);
  const [loading, setLoading] = useState<boolean>(true);

  const loadThemeFromSupabase = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase.from('app_settings').select('setting_key, setting_value');
    if (data && data.length > 0) {
      const merged = { ...DEFAULT_THEME };
      for (const row of data) {
        if (row.setting_key in merged) {
          (merged as Record<string, string>)[row.setting_key] = row.setting_value;
        }
      }
      setAppTheme(merged);
      applyThemeCss(merged);
    }
  }, []);

  const loadFeaturesFromSupabase = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase.from('feature_settings').select('id, feature_key, is_enabled, keterangan').order('id');
    if (data && data.length > 0) {
      setFeatures(data as FeatureSetting[]);
    }
  }, []);

  const fetchProfileById = useCallback(async (userId: string): Promise<Profile | null> => {
    if (!supabase) return null;
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (error || !data) return null;
    return data as Profile;
  }, []);

  // Bootstrap auth, theme, and feature flags safely without infinite loops
  useEffect(() => {
    let mounted = true;
    applyThemeCss(DEFAULT_THEME);

    async function bootstrap() {
      try {
        if (!supabase) {
          const savedDemoId = sessionStorage.getItem(DEMO_SESSION_KEY);
          if (savedDemoId && mounted) {
            const found = DEMO_PROFILES.find((p) => p.id === savedDemoId) || null;
            setProfile(found);
          }
          return;
        }

        const [{ data: sessionData }] = await Promise.all([
          supabase.auth.getSession(),
          loadThemeFromSupabase(),
          loadFeaturesFromSupabase()
        ]);

        if (!mounted) return;
        const currentSession = sessionData.session;
        setSession(currentSession);

        if (currentSession?.user) {
          const prof = await fetchProfileById(currentSession.user.id);
          if (mounted) {
            if (prof && !prof.status_aktif) {
              await supabase.auth.signOut();
              setSession(null);
              setProfile(null);
            } else {
              setProfile(prof);
            }
          }
        }
      } catch (err) {
        console.error('Bootstrap error:', err);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    bootstrap();

    if (!supabase) {
      return () => {
        mounted = false;
      };
    }

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      if (nextSession?.user) {
        const prof = await fetchProfileById(nextSession.user.id);
        if (mounted) {
          if (prof && !prof.status_aktif) {
            await supabase?.auth.signOut();
            setSession(null);
            setProfile(null);
          } else {
            setProfile(prof);
          }
        }
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
    // Empty dependency array intentionally prevents infinite bootstrap loop
  }, []);

  const isFeatureEnabled = useCallback(
    (key: string) => {
      const found = features.find((f) => f.feature_key === key);
      return found ? found.is_enabled : true;
    },
    [features]
  );

  const signIn = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!supabase) {
      const found = DEMO_PROFILES.find((p) => p.email.toLowerCase() === cleanEmail);
      if (!found || password.length < 4) {
        return { error: 'Mode Preview: Gunakan akun demo yang tersedia atau konfigurasi Supabase (.env).' };
      }
      sessionStorage.setItem(DEMO_SESSION_KEY, found.id);
      setProfile(found);
      return { error: null, profile: found };
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
    if (error || !data.user) {
      return { error: 'Kombinasi email atau kata sandi tidak valid.' };
    }

    const prof = await fetchProfileById(data.user.id);
    if (!prof) {
      await supabase.auth.signOut();
      return { error: 'Profil pengguna tidak ditemukan di database.' };
    }
    if (!prof.status_aktif) {
      await supabase.auth.signOut();
      return { error: 'Akun Anda berstatus nonaktif. Silakan hubungi pengelola kos.' };
    }

    setSession(data.session);
    setProfile(prof);
    await supabase.from('activity_logs').insert({
      user_id: prof.id,
      aksi: 'Login',
      detail: 'Pengguna berhasil masuk ke sistem'
    });
    return { error: null, profile: prof };
  };

  const signInDemo = (role: UserRole) => {
    const found = DEMO_PROFILES.find((p) => p.role === role) || DEMO_PROFILES[0];
    sessionStorage.setItem(DEMO_SESSION_KEY, found.id);
    setProfile(found);
  };

  const registerPenghuni = async (payload: {
    nama_lengkap: string;
    email: string;
    password: string;
    nomor_telepon: string;
    nomor_kamar: string;
  }) => {
    if (!supabase) {
      const newDemo: Profile = {
        id: `demo-penghuni-${Date.now()}`,
        nama_lengkap: payload.nama_lengkap,
        email: payload.email.trim().toLowerCase(),
        nomor_telepon: payload.nomor_telepon,
        role: 'penghuni',
        nomor_kamar: payload.nomor_kamar,
        keahlian: null,
        status_aktif: true,
        must_change_password: false,
        created_at: new Date().toISOString()
      };
      DEMO_PROFILES.push(newDemo);
      return { error: null };
    }

    const { error } = await supabase.auth.signUp({
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      options: {
        data: {
          nama_lengkap: payload.nama_lengkap,
          nomor_telepon: payload.nomor_telepon,
          nomor_kamar: payload.nomor_kamar
        }
      }
    });

    if (error) {
      return { error: error.message };
    }
    return { error: null };
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    } else {
      sessionStorage.removeItem(DEMO_SESSION_KEY);
    }
    setSession(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (supabase && session?.user) {
      const prof = await fetchProfileById(session.user.id);
      if (prof) setProfile(prof);
    }
  };

  const refreshTheme = async () => {
    await loadThemeFromSupabase();
  };

  const refreshFeatures = async () => {
    await loadFeaturesFromSupabase();
  };

  const setLocalTheme = (theme: AppTheme) => {
    setAppTheme(theme);
    applyThemeCss(theme);
  };

  return (
    <AppContext.Provider
      value={{
        session,
        profile,
        appTheme,
        features,
        loading,
        isDemoMode: !isSupabaseConfigured,
        isFeatureEnabled,
        signIn,
        signInDemo,
        registerPenghuni,
        signOut,
        refreshProfile,
        refreshTheme,
        refreshFeatures,
        setLocalTheme,
        setLocalFeatures: setFeatures,
        setLocalProfile: setProfile
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
