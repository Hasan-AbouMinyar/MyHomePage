import { getClientFingerprint } from './security';

const normalizeSupabaseUrl = (url) =>
  (url || '')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/rest\/v1$/, '')
    .replace(/\/auth\/v1$/, '');

const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_URL = normalizeSupabaseUrl(rawSupabaseUrl);
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const ADMIN_SESSION_KEY = 'portfolio_admin_session';
let supabaseClient = null;

export const normalizeAdminPath = (path) => {
  const cleanPath = path || '/admin';
  const prefixedPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
  return prefixedPath.replace(/\/+$/, '') || '/';
};

export const ADMIN_PATH = normalizeAdminPath(
  import.meta.env.VITE_ADMIN_PATH || import.meta.env.VITE_ADMIN_SECRET_PATH || '/admin'
);

export const isAdminPath = (path = window.location.pathname) =>
  normalizeAdminPath(path) === ADMIN_PATH;

export class SupabaseConfigError extends Error {
  constructor() {
    super('Supabase is not configured.');
    this.name = 'SupabaseConfigError';
    this.code = 'missing_config';
  }
}

export const isSupabaseConfigured = () => Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);

export const getSupabaseConfigStatus = () => ({
  configured: isSupabaseConfigured(),
  missing: [
    !SUPABASE_URL ? 'VITE_SUPABASE_URL' : null,
    !SUPABASE_PUBLISHABLE_KEY ? 'VITE_SUPABASE_PUBLISHABLE_KEY' : null,
  ].filter(Boolean),
});

const ensureSupabaseConfigured = () => {
  if (!isSupabaseConfigured()) {
    throw new SupabaseConfigError();
  }
};

// supabase-js (realtime, auth…) is only needed by the guestbook wall and the
// info page, so it is fetched on first use instead of shipping with the page.
export const getSupabaseClient = async () => {
  ensureSupabaseConfigured();

  if (!supabaseClient) {
    const { createClient } = await import('@supabase/supabase-js');
    supabaseClient = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  return supabaseClient;
};

const parseResponse = async (response) => {
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message =
      data?.error_description ||
      data?.message ||
      data?.hint ||
      data?.error ||
      'Supabase request failed.';
    const error = new Error(message);
    error.status = response.status;
    error.code = data?.code || data?.error || `${response.status}`;
    error.details = data;
    throw error;
  }

  return data;
};

const supabaseRequest = async (path, { method = 'GET', body, token, headers = {} } = {}) => {
  ensureSupabaseConfigured();

  const response = await fetch(`${SUPABASE_URL}${path}`, {
    method,
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      'Content-Type': 'application/json',
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  return parseResponse(response);
};

export const createContactMessage = async ({ name, email, subject, message }) => {
  const payload = {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    subject: subject.trim(),
    message: message.trim(),
    source: 'portfolio',
    user_agent: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 500) : null,
    client_fingerprint: getClientFingerprint(),
  };

  return supabaseRequest('/rest/v1/contact_messages', {
    method: 'POST',
    body: payload,
    headers: {
      Prefer: 'return=minimal',
    },
  });
};

const toAdminSession = (session, fallbackEmail = '') => {
  const userEmail = session.user?.email || fallbackEmail;
  const expiresIn = Number(session.expires_in) || 3600;

  return {
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    token_type: session.token_type,
    expires_in: expiresIn,
    user: session.user,
    admin_profile: {
      id: session.user?.id,
      email: userEmail,
      display_name: userEmail,
    },
    expires_at: Number(session.expires_at) || Math.floor(Date.now() / 1000) + expiresIn,
  };
};

export const loginAdmin = async (email, password) => {
  const session = await supabaseRequest('/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: {
      email: email.trim().toLowerCase(),
      password,
    },
  });

  return toAdminSession(session, email.trim().toLowerCase());
};

// ── Passkeys (WebAuthn through Supabase Auth, still experimental there) ──
// A separate in-memory client: it never persists or refreshes a session, it
// only runs the WebAuthn ceremony and hands the session back to the app.
let passkeyClient = null;
let passkeySessionToken = '';

export const isPasskeySupported = () =>
  typeof window !== 'undefined' &&
  typeof window.PublicKeyCredential === 'function' &&
  Boolean(navigator.credentials);

const getPasskeyClient = async () => {
  ensureSupabaseConfigured();

  if (!passkeyClient) {
    const { createClient } = await import('@supabase/supabase-js');
    passkeyClient = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
        storageKey: 'portfolio-admin-passkey',
        experimental: { passkey: true },
      },
    });
  }

  return passkeyClient;
};

/**
 * Loads the client (and, when signed in, hands it the session) ahead of the
 * tap: Safari only shows the passkey sheet if it opens soon after the tap.
 */
export const warmPasskeys = async (session) => {
  if (!isPasskeySupported()) return;
  const client = await getPasskeyClient();
  if (session?.access_token && session.access_token !== passkeySessionToken) {
    const { error } = await client.auth.setSession({
      access_token: session.access_token,
      refresh_token: session.refresh_token,
    });
    if (error) throw error;
    passkeySessionToken = session.access_token;
  }
};

export const loginWithPasskey = async () => {
  const client = await getPasskeyClient();
  const { data, error } = await client.auth.signInWithPasskey();
  if (error) throw error;
  if (!data?.session) throw new Error('Passkey sign-in returned no session.');
  return toAdminSession(data.session);
};

export const registerAdminPasskey = async (session) => {
  await warmPasskeys(session);
  const client = await getPasskeyClient();
  const { data, error } = await client.auth.registerPasskey();
  if (error) throw error;
  return data;
};

export const saveAdminSession = (session) => {
  localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
};

export const clearAdminSession = () => {
  localStorage.removeItem(ADMIN_SESSION_KEY);
};

export const getStoredAdminSession = () => {
  try {
    const stored = localStorage.getItem(ADMIN_SESSION_KEY);
    if (!stored) return null;

    const session = JSON.parse(stored);
    const expiresAt = Number(session?.expires_at || 0);

    if (!session?.access_token || (expiresAt && expiresAt <= Math.floor(Date.now() / 1000))) {
      clearAdminSession();
      return null;
    }

    return session;
  } catch {
    clearAdminSession();
    return null;
  }
};

export const fetchContactMessages = async (token) => {
  const params = new URLSearchParams({
    select: 'id,name,email,subject,message,status,source,created_at,read_at,archived_at',
    order: 'created_at.desc',
    limit: '100',
  });

  return supabaseRequest(`/rest/v1/contact_messages?${params.toString()}`, {
    token,
  });
};

export const updateMessageStatus = async (id, status, token) => {
  const params = new URLSearchParams({ id: `eq.${id}` });
  const now = new Date().toISOString();
  const body = { status };

  if (status === 'read') body.read_at = now;
  if (status === 'archived') body.archived_at = now;

  return supabaseRequest(`/rest/v1/contact_messages?${params.toString()}`, {
    method: 'PATCH',
    body,
    token,
    headers: {
      Prefer: 'return=representation',
    },
  });
};

export const deleteContactMessage = async (id, token) => {
  const params = new URLSearchParams({ id: `eq.${id}` });

  return supabaseRequest(`/rest/v1/contact_messages?${params.toString()}`, {
    method: 'DELETE',
    token,
    headers: {
      Prefer: 'return=minimal',
    },
  });
};

export const fetchPublicProfileForAdmin = async (token) => {
  const params = new URLSearchParams({
    select: 'id,links',
    id: 'eq.primary',
  });
  const profiles = await supabaseRequest(`/rest/v1/public_profile?${params.toString()}`, { token });
  return profiles?.[0] || null;
};

export const updatePublicProfileLinks = async (links, token) => {
  const params = new URLSearchParams({ id: 'eq.primary' });
  return supabaseRequest(`/rest/v1/public_profile?${params.toString()}`, {
    method: 'PATCH',
    body: { links, updated_at: new Date().toISOString() },
    token,
    headers: { Prefer: 'return=representation' },
  });
};

/* ───────────── Private projects (admin only) ───────────── */

export const PROJECT_LOGO_BUCKET = 'project-logos';
export const PROJECT_LOGO_MAX_BYTES = 1024 * 1024;
export const PROJECT_LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml'];

const PROJECT_COLUMNS = 'id,name,github_url,extra_repos,description,local_path,logo_path,created_at,updated_at';

export const fetchProjects = async (token) => {
  const params = new URLSearchParams({
    select: PROJECT_COLUMNS,
    order: 'created_at.desc',
  });
  return supabaseRequest(`/rest/v1/admin_projects?${params.toString()}`, { token });
};

export const createProject = async (project, token) => {
  const rows = await supabaseRequest(`/rest/v1/admin_projects?select=${PROJECT_COLUMNS}`, {
    method: 'POST',
    body: project,
    token,
    headers: { Prefer: 'return=representation' },
  });
  return rows?.[0] || null;
};

export const updateProject = async (id, changes, token) => {
  const params = new URLSearchParams({ id: `eq.${id}`, select: PROJECT_COLUMNS });
  const rows = await supabaseRequest(`/rest/v1/admin_projects?${params.toString()}`, {
    method: 'PATCH',
    body: changes,
    token,
    headers: { Prefer: 'return=representation' },
  });
  return rows?.[0] || null;
};

export const deleteProject = async (id, token) => {
  const params = new URLSearchParams({ id: `eq.${id}` });
  return supabaseRequest(`/rest/v1/admin_projects?${params.toString()}`, {
    method: 'DELETE',
    token,
    headers: { Prefer: 'return=minimal' },
  });
};

const encodeStoragePath = (path) => path.split('/').map(encodeURIComponent).join('/');

/** Uploads a logo into the private bucket under `<userId>/<projectId>/…`. */
export const uploadProjectLogo = async ({ file, userId, projectId, token }) => {
  ensureSupabaseConfigured();
  const extension = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
  const path = `${userId}/${projectId}/${Date.now()}.${extension}`;

  const response = await fetch(
    `${SUPABASE_URL}/storage/v1/object/${PROJECT_LOGO_BUCKET}/${encodeStoragePath(path)}`,
    {
      method: 'POST',
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${token}`,
        'Content-Type': file.type || 'application/octet-stream',
        'x-upsert': 'true',
        'cache-control': '3600',
      },
      body: file,
    }
  );
  await parseResponse(response);
  return path;
};

/** Signs every logo path in a single request (no per-item round trips). */
export const signProjectLogos = async (paths, token, expiresIn = 3600) => {
  const uniquePaths = [...new Set(paths.filter(Boolean))];
  if (!uniquePaths.length) return {};

  const results = await supabaseRequest(`/storage/v1/object/sign/${PROJECT_LOGO_BUCKET}`, {
    method: 'POST',
    body: { expiresIn, paths: uniquePaths },
    token,
  });

  return (results || []).reduce((acc, item) => {
    if (item?.signedURL && !item.error) {
      acc[item.path] = `${SUPABASE_URL}/storage/v1${item.signedURL}`;
    }
    return acc;
  }, {});
};

export const removeProjectLogos = async (paths, token) => {
  const prefixes = paths.filter(Boolean);
  if (!prefixes.length) return null;
  return supabaseRequest(`/storage/v1/object/${PROJECT_LOGO_BUCKET}`, {
    method: 'DELETE',
    body: { prefixes },
    token,
  });
};
