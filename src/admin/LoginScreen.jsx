import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Fingerprint, LogIn, Moon, Sun } from 'lucide-react';
import loginDarkImage from '../assets/login-dark.jpg';
import loginLightImage from '../assets/login-light.jpg';
import {
  getSupabaseConfigStatus,
  isPasskeySupported,
  loginAdmin,
  loginWithPasskey,
  saveAdminSession,
  warmPasskeys,
} from '../lib/supabaseApi';
import {
  clearRateLimit,
  formatRetryTime,
  getLoginRateKey,
  getRateLimitStatus,
  recordRateLimitAttempt,
} from '../lib/security';
import { adminText as t, getAdminErrorMessage, getPasskeyErrorMessage, isPasskeyCancelled } from './lib/errors';

const inputClass =
  'h-12 w-full rounded-xl border border-zinc-200 bg-white px-4 text-left text-base text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/10 dark:focus:border-white dark:focus:ring-white/15 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white';

export function LoginScreen({ theme, toggleTheme, onLogin }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passkeyLoading, setPasskeyLoading] = useState(false);
  const passkeys = isPasskeySupported() && getSupabaseConfigStatus().configured;

  useEffect(() => {
    if (passkeys) warmPasskeys().catch(() => {});
  }, [passkeys]);

  const handlePasskey = async () => {
    setError('');
    setPasskeyLoading(true);
    try {
      const session = await loginWithPasskey();
      saveAdminSession(session);
      onLogin(session);
    } catch (err) {
      if (!isPasskeyCancelled(err)) setError(getPasskeyErrorMessage(err));
    } finally {
      setPasskeyLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const config = getSupabaseConfigStatus();
    if (!config.configured) {
      setError(`${t('configError')} ${config.missing.join(', ')}`);
      return;
    }

    const rateKey = getLoginRateKey(form.email);
    const limit = getRateLimitStatus(rateKey, 5, 15 * 60 * 1000);
    if (limit.limited) {
      setError(`${t('tooManyAttempts')} ${formatRetryTime(limit.retryAfterMs, 'ar')}.`);
      return;
    }

    setLoading(true);
    try {
      const session = await loginAdmin(form.email, form.password);
      clearRateLimit(rateKey);
      saveAdminSession(session);
      setForm({ email: '', password: '' });
      onLogin(session);
    } catch (err) {
      const next = recordRateLimitAttempt(rateKey, 5, 15 * 60 * 1000);
      setError(
        next.limited
          ? `${t('tooManyAttempts')} ${formatRetryTime(next.retryAfterMs, 'ar')}.`
          : getAdminErrorMessage(err)
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-[100dvh] bg-zinc-50 text-zinc-900 dark:bg-black dark:text-white">
      <button
        type="button"
        onClick={toggleTheme}
        className="absolute left-5 top-5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white/80 text-zinc-600 backdrop-blur active:opacity-60 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300"
        aria-label={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
      >
        {theme === 'dark' ? <Sun className="h-4 w-4" strokeWidth={1.8} /> : <Moon className="h-4 w-4" strokeWidth={1.8} />}
      </button>

      <section className="flex min-h-[100dvh] items-center justify-center px-5 py-20 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950 md:grid-cols-2"
        >
          <form onSubmit={handleSubmit} className="p-6 sm:p-10">
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="mb-10 flex h-9 w-9 items-center justify-center active:opacity-60"
              aria-label="العودة إلى الموقع"
            >
              <img src="/black-circle.svg" alt="" className="h-9 w-9 dark:invert" aria-hidden="true" />
            </button>

            <h1 className="text-[28px] font-bold leading-tight tracking-tight sm:text-[34px]">{t('loginTitle')}</h1>
            <p className="mt-2 text-[15px] text-zinc-500 dark:text-zinc-400">{t('loginSubtitle')}</p>

            <div className="mt-8 space-y-5">
              <div>
                <label htmlFor="admin-email" className="mb-2 block text-[13px] font-semibold text-zinc-500 dark:text-zinc-400">
                  {t('email')}
                </label>
                <input
                  id="admin-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  required
                  autoComplete="email"
                  dir="ltr"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="admin-password" className="mb-2 block text-[13px] font-semibold text-zinc-500 dark:text-zinc-400">
                  {t('password')}
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                    required
                    autoComplete="current-password"
                    dir="ltr"
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute inset-y-0 right-3 flex items-center text-zinc-400 active:opacity-60"
                    aria-label={showPassword ? t('hidePassword') : t('showPassword')}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm leading-6 text-red-700 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-zinc-900 text-[15px] font-semibold text-white active:opacity-60 disabled:opacity-50 dark:bg-white dark:text-zinc-900"
            >
              <LogIn className="h-4 w-4 rtl:rotate-180" />
              {loading ? t('signingIn') : t('signIn')}
            </button>

            {passkeys && (
              <>
                <div className="my-4 flex items-center gap-3 text-[13px] text-zinc-400" aria-hidden="true">
                  <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                  أو
                  <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                </div>
                <button
                  type="button"
                  onClick={handlePasskey}
                  disabled={passkeyLoading || loading}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white text-[15px] font-semibold text-zinc-900 active:opacity-60 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                >
                  <Fingerprint className="h-[18px] w-[18px]" />
                  {passkeyLoading ? 'جارٍ التحقق…' : 'الدخول بمفتاح المرور (Passkey)'}
                </button>
              </>
            )}
          </form>

          <div className="relative hidden min-h-[620px] overflow-hidden bg-black md:block">
            <img
              src={theme === 'dark' ? loginDarkImage : loginLightImage}
              alt={t('loginImageAlt')}
              className="absolute inset-0 h-full w-full object-cover object-left"
            />
          </div>
        </motion.div>
      </section>
    </main>
  );
}
