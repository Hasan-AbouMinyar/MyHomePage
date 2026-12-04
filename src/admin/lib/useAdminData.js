import { useCallback, useEffect, useMemo, useState } from 'react';
import { iconFor } from '../../info/linkIcons';
import { PROJECT_LOGO_MAX_BYTES, PROJECT_LOGO_TYPES } from '../../lib/supabaseApi';
import { getAdminErrorMessage } from './errors';
import { normalizeGithubUrl } from './github';

const newId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });

export const validateLogoFile = (file) => {
  if (!file) return '';
  if (!PROJECT_LOGO_TYPES.includes(file.type)) return 'الشعار يجب أن يكون صورة PNG أو JPG أو WEBP أو GIF أو SVG.';
  if (file.size > PROJECT_LOGO_MAX_BYTES) return 'حجم الشعار يجب ألا يتجاوز 1 ميجابايت.';
  return '';
};

/** Validates and normalises the project form values. Returns { payload, error }. */
export const buildProjectPayload = (values) => {
  const name = String(values.name || '').trim();
  const rawGithub = String(values.github_url || '').trim();
  const githubUrl = rawGithub ? normalizeGithubUrl(rawGithub) : null;
  const description = String(values.description || '').trim();
  const localPath = String(values.local_path || '').trim();

  if (!name) return { error: 'اكتب اسم المشروع.' };
  if (name.length > 120) return { error: 'اسم المشروع طويل جدًا.' };
  if (rawGithub && !githubUrl) return { error: 'رابط GitHub غير صحيح. مثال: https://github.com/user/repo' };
  if (description.length > 2000) return { error: 'الوصف يجب ألا يتجاوز 2000 حرف.' };
  if (localPath.length > 500) return { error: 'مسار المشروع طويل جدًا.' };

  const extraLines = String(values.extra_repos || '').split(/[\s,]+/).map((line) => line.trim()).filter(Boolean);
  const extraRepos = [];
  for (const line of extraLines) {
    const url = normalizeGithubUrl(line);
    if (!url) return { error: `رابط مستودع إضافي غير صحيح: ${line}` };
    const seen = [githubUrl, ...extraRepos].some((existing) => existing?.toLowerCase() === url.toLowerCase());
    if (!seen) extraRepos.push(url);
  }
  if (extraRepos.length && !githubUrl) return { error: 'أضف رابط المستودع الرئيسي أولًا.' };
  if (extraRepos.length > 20) return { error: 'الحد الأقصى 20 مستودعًا إضافيًا.' };

  return {
    payload: {
      name,
      github_url: githubUrl,
      extra_repos: extraRepos,
      description: description || null,
      local_path: localPath || null,
    },
  };
};

const statsFor = (messages) =>
  messages.reduce(
    (acc, message) => {
      acc.total += 1;
      acc[message.status] = (acc[message.status] || 0) + 1;
      return acc;
    },
    { total: 0, new: 0, read: 0, archived: 0 }
  );

/**
 * All dashboard data + mutations, shared by the desktop (shadcn) and phone
 * (iOS) shells so both stay in sync and only one copy of the logic exists.
 */
export function useAdminData({ session, api, onUnauthorized }) {
  const token = session?.access_token;
  const userId = session?.user?.id || session?.admin_profile?.id;

  const [messages, setMessages] = useState([]);
  const [infoLinks, setInfoLinks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [logoUrls, setLogoUrls] = useState({});
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  const [projectsError, setProjectsError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [linksSaving, setLinksSaving] = useState(false);

  const handleError = useCallback((err) => {
    if (err?.status === 401) onUnauthorized?.();
    return getAdminErrorMessage(err);
  }, [onUnauthorized]);

  const refreshLogos = useCallback(async (list) => {
    try {
      const signed = await api.signLogos(list.map((project) => project.logo_path), token);
      setLogoUrls(signed);
    } catch {
      // A broken logo must never block the dashboard – cards fall back to
      // the GitHub owner avatar or initials.
      setLogoUrls({});
    }
  }, [api, token]);

  const refresh = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    setProjectsError('');

    const [inbox, profile, projectList] = await Promise.allSettled([
      api.fetchMessages(token),
      api.fetchProfile(token),
      api.fetchProjects(token),
    ]);

    if (inbox.status === 'fulfilled') setMessages(inbox.value || []);
    else setError(handleError(inbox.reason));

    if (profile.status === 'fulfilled') {
      setInfoLinks(Array.isArray(profile.value?.links) ? profile.value.links : []);
    } else if (inbox.status === 'fulfilled') {
      setError(handleError(profile.reason));
    }

    if (projectList.status === 'fulfilled') {
      const list = projectList.value || [];
      setProjects(list);
      refreshLogos(list);
    } else {
      setProjectsError(handleError(projectList.reason));
    }

    setLoading(false);
    setLoaded(true);
  }, [api, token, handleError, refreshLogos]);

  useEffect(() => {
    if (token) refresh();
  }, [token, refresh]);

  const stats = useMemo(() => statsFor(messages), [messages]);

  const setMessageStatus = useCallback(async (id, status) => {
    setBusyId(`${id}:${status}`);
    try {
      const updated = await api.updateMessageStatus(id, status, token);
      const row = updated?.[0];
      if (row) setMessages((current) => current.map((m) => (m.id === id ? { ...m, ...row } : m)));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: handleError(err) };
    } finally {
      setBusyId('');
    }
  }, [api, token, handleError]);

  const deleteMessage = useCallback(async (id) => {
    setBusyId(`${id}:delete`);
    try {
      await api.deleteMessage(id, token);
      setMessages((current) => current.filter((m) => m.id !== id));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: handleError(err) };
    } finally {
      setBusyId('');
    }
  }, [api, token, handleError]);

  const saveLinks = useCallback(async () => {
    const validLinks = infoLinks.map((link) => ({
      label: String(link.label || '').trim(),
      url: String(link.url || '').trim(),
      kind: iconFor[link.kind] ? link.kind : 'link',
      featured: Boolean(link.featured),
    }));
    if (validLinks.some((link) => !link.label || !/^https?:\/\//i.test(link.url))) {
      return { ok: false, error: 'تأكد أن كل رابط يحتوي اسمًا ورابطًا كاملًا يبدأ بـ https://' };
    }
    setLinksSaving(true);
    try {
      const updated = await api.updateLinks(validLinks, token);
      setInfoLinks(updated?.[0]?.links || validLinks);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: handleError(err) };
    } finally {
      setLinksSaving(false);
    }
  }, [api, token, infoLinks, handleError]);

  /**
   * Creates or updates a project. A logo that fails to upload is skipped
   * (the project is still saved) and reported through `warning`.
   */
  const saveProject = useCallback(async ({ id, values, logoFile, removeLogo }) => {
    const { payload, error: validationError } = buildProjectPayload(values);
    if (validationError) return { ok: false, error: validationError };
    const logoError = validateLogoFile(logoFile);

    const projectId = id || newId();
    const previous = projects.find((project) => project.id === projectId);
    setBusyId(`project:${projectId}`);

    let warning = logoError ? `${logoError} تم حفظ المشروع بدون شعار.` : '';
    let logoPath = previous?.logo_path ?? null;
    if (removeLogo) logoPath = null;

    if (logoFile && !logoError) {
      try {
        logoPath = await api.uploadLogo({ file: logoFile, userId, projectId, token });
      } catch (err) {
        warning = `تعذّر رفع الشعار (${getAdminErrorMessage(err)}). تم حفظ المشروع بدونه.`;
      }
    }

    try {
      const body = { ...payload, logo_path: logoPath };
      const saved = id
        ? await api.updateProject(id, body, token)
        : await api.createProject({ id: projectId, ...body }, token);
      const row = saved || { id: projectId, ...body, created_at: new Date().toISOString() };

      setProjects((current) =>
        id ? current.map((project) => (project.id === id ? row : project)) : [row, ...current]
      );

      if (previous?.logo_path && previous.logo_path !== logoPath) {
        api.removeLogos([previous.logo_path], token).catch(() => {});
      }
      if (logoPath && logoPath !== previous?.logo_path) {
        api.signLogos([logoPath], token)
          .then((signed) => setLogoUrls((current) => ({ ...current, ...signed })))
          .catch(() => {});
      }
      return { ok: true, project: row, warning };
    } catch (err) {
      if (logoPath && logoPath !== previous?.logo_path) {
        api.removeLogos([logoPath], token).catch(() => {});
      }
      return { ok: false, error: handleError(err) };
    } finally {
      setBusyId('');
    }
  }, [api, token, userId, projects, handleError]);

  const deleteProject = useCallback(async (project) => {
    setBusyId(`project:${project.id}:delete`);
    try {
      await api.deleteProject(project.id, token);
      setProjects((current) => current.filter((item) => item.id !== project.id));
      if (project.logo_path) api.removeLogos([project.logo_path], token).catch(() => {});
      return { ok: true };
    } catch (err) {
      return { ok: false, error: handleError(err) };
    } finally {
      setBusyId('');
    }
  }, [api, token, handleError]);

  return {
    messages,
    stats,
    infoLinks,
    setInfoLinks,
    projects,
    logoUrls,
    loading,
    loaded,
    error,
    projectsError,
    busyId,
    linksSaving,
    refresh,
    setMessageStatus,
    deleteMessage,
    saveLinks,
    saveProject,
    deleteProject,
  };
}
