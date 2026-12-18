import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { DEFAULT_PRICING_PLANS } from '../config/constants.ts';
import { api, setAuthToken } from '../services/api.ts';
import type { BackendStatus, PublicSiteSettings, UserProfile } from '../types/index.ts';

interface AuthContextValue {
  user: UserProfile | null;
  quota: { used: number; limit: number; plan: string } | null;
  status: BackendStatus | null;
  siteSettings: PublicSiteSettings;
  loadingStatus: boolean;
  setSession: (token: string, user: UserProfile) => void;
  updateUser: (user: UserProfile) => void;
  logout: () => Promise<void>;
  refreshStatus: () => Promise<void>;
  refreshMe: () => Promise<void>;
}

const DEFAULT_SETTINGS: PublicSiteSettings = {
  site_name: 'Pageframe',
  hero_headline: 'Create High-Converting Landing Pages with AI',
  hero_subheadline: 'Build stunning, professional and conversion-focused landing pages in minutes. No coding required.',
  announcement_text: '',
  support_email: 'support@pageframe.example',
  plans: DEFAULT_PRICING_PLANS,
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [quota, setQuota] = useState<{ used: number; limit: number; plan: string } | null>(null);
  const [status, setStatus] = useState<BackendStatus | null>(null);
  const [siteSettings, setSiteSettings] = useState<PublicSiteSettings>(DEFAULT_SETTINGS);
  const [loadingStatus, setLoadingStatus] = useState(true);

  const refreshStatus = useCallback(async () => {
    try {
      const cfg = await api.getConfigStatus();
      setStatus(cfg);
      if (cfg.sheetsConfigured) {
        try {
          const pub = await api.getPublicSettings();
          setSiteSettings({
            ...DEFAULT_SETTINGS,
            ...pub,
            plans: pub.plans && pub.plans.length > 0 ? pub.plans : DEFAULT_PRICING_PLANS,
          });
        } catch {
          // Keep default public copy if sheet settings fail to read
        }
      }
    } catch {
      setStatus({
        aiConfigured: false,
        sheetsConfigured: false,
        hostingConfigured: false,
        appUrl: '',
        paymentConfigured: false,
        paymentProvider: '',
        emailConfigured: false,
      });
    } finally {
      setLoadingStatus(false);
    }
  }, []);

  const refreshMe = useCallback(async () => {
    try {
      const res = await api.me();
      setUser(res.user);
      setQuota(res.quota);
    } catch {
      setAuthToken(null);
      setUser(null);
      setQuota(null);
    }
  }, []);

  useEffect(() => {
    void refreshStatus();
  }, [refreshStatus]);

  const setSession = useCallback((token: string, profile: UserProfile) => {
    setAuthToken(token);
    setUser(profile);
  }, []);

  const updateUser = useCallback((profile: UserProfile) => {
    setUser(profile);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // Clear local session regardless of network outcome
    } finally {
      setAuthToken(null);
      setUser(null);
      setQuota(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        quota,
        status,
        siteSettings,
        loadingStatus,
        setSession,
        updateUser,
        logout,
        refreshStatus,
        refreshMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
