import { useCallback, useEffect, useState } from 'react';
import { DirectionProvider } from '@radix-ui/react-direction';
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/sonner';
import { useIsMobile } from '@/hooks/use-mobile';
import {
  clearAdminSession,
  getStoredAdminSession,
  isPasskeySupported,
} from '../lib/supabaseApi';
import { getPasskeyErrorMessage, isPasskeyCancelled } from './lib/errors';
import { realApi } from './lib/realApi';
import { useAdminData } from './lib/useAdminData';
import { LoginScreen } from './LoginScreen';
import { DesktopDashboard } from './desktop/DesktopDashboard';
import { MobileDashboard } from './mobile/MobileDashboard';

const THEME_KEY = 'admin_theme';

const initialTheme = () => {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'dark' || saved === 'light') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const isDemo = () =>
  import.meta.env.DEV && new URLSearchParams(window.location.search).has('demo');

// The dashboard's Arabic UI faces load with the dashboard, not with the portfolio.
const ADMIN_FONTS = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;500;600;700;800&family=Tajawal:wght@300;400;500;700;800&display=swap';

function useAdminDocument(theme) {
  useEffect(() => {
    if (!document.querySelector(`link[href="${ADMIN_FONTS}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = ADMIN_FONTS;
      document.head.appendChild(link);
    }
    const html = document.documentElement;
    html.classList.add('admin-mode');
    html.setAttribute('lang', 'ar');
    html.setAttribute('dir', 'rtl');
    document.title = 'لوحة التحكم';
    return () => html.classList.remove('admin-mode');
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);
}

function Dashboard({ session, api, onLogout, theme, toggleTheme }) {
  const isMobile = useIsMobile();
  const data = useAdminData({ session, api, onUnauthorized: onLogout });
  const user = session.admin_profile || session.user || {};
  const passkeys = isPasskeySupported();

  useEffect(() => {
    if (passkeys) api.warmPasskeys?.(session).catch(() => {});
  }, [api, session, passkeys]);

  const addPasskey = useCallback(async () => {
    const id = toast.loading('جارٍ إضافة مفتاح المرور…');
    try {
      await api.registerPasskey(session);
      toast.success('تمت إضافة مفتاح المرور. من الآن تقدر تدخل بيه من صفحة الدخول.', { id });
    } catch (err) {
      if (isPasskeyCancelled(err)) toast.dismiss(id);
      else toast.error(getPasskeyErrorMessage(err), { id });
    }
  }, [api, session]);

  const shared = { data, user, onLogout, theme, toggleTheme, onAddPasskey: passkeys ? addPasskey : null };

  return isMobile ? <MobileDashboard {...shared} /> : <DesktopDashboard {...shared} />;
}

export default function AdminApp() {
  const [theme, setTheme] = useState(initialTheme);
  const [session, setSession] = useState(() => (isDemo() ? null : getStoredAdminSession()));
  const [api, setApi] = useState(() => realApi);
  useAdminDocument(theme);

  useEffect(() => {
    if (!isDemo()) return;
    import('./lib/demoApi').then(({ demoApi, demoSession }) => {
      setApi(() => demoApi);
      setSession(demoSession);
    });
  }, []);

  const toggleTheme = useCallback(() => setTheme((current) => (current === 'dark' ? 'light' : 'dark')), []);

  const handleLogout = useCallback(() => {
    clearAdminSession();
    setSession(null);
  }, []);

  return (
    <DirectionProvider dir="rtl">
      {session ? (
        <Dashboard
          session={session}
          api={api}
          onLogout={handleLogout}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      ) : (
        <LoginScreen theme={theme} toggleTheme={toggleTheme} onLogin={setSession} />
      )}
      <Toaster theme={theme} position="top-center" richColors closeButton />
    </DirectionProvider>
  );
}
