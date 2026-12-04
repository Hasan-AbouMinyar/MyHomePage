import { useEffect, useMemo, useState } from 'react';
import { fetchRepoInfo, parseGithubUrl } from '../lib/github';
import { validateLogoFile } from '../lib/useAdminData';

const emptyValues = { name: '', github_url: '', extra_repos: '', description: '', local_path: '' };

/** Form state shared by the desktop dialog and the iOS sheet. */
export function useProjectForm({ project, open, onSave }) {
  const [values, setValues] = useState(emptyValues);
  const [logoFile, setLogoFile] = useState(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setValues(project ? {
      name: project.name || '',
      github_url: project.github_url || '',
      extra_repos: (project.extra_repos || []).join('\n'),
      description: project.description || '',
      local_path: project.local_path || '',
    } : emptyValues);
    setLogoFile(null);
    setRemoveLogo(false);
    setError('');
  }, [open, project]);

  const logoPreview = useMemo(() => (logoFile ? URL.createObjectURL(logoFile) : null), [logoFile]);
  useEffect(() => () => logoPreview && URL.revokeObjectURL(logoPreview), [logoPreview]);

  const setField = (field) => (event) => {
    const value = event?.target ? event.target.value : event;
    setValues((current) => ({ ...current, [field]: value }));
  };

  const onGithubBlur = () => {
    const parsed = parseGithubUrl(values.github_url);
    if (parsed && !values.name.trim()) setValues((current) => ({ ...current, name: parsed.repo }));
  };

  const pickLogo = (file) => {
    const message = validateLogoFile(file);
    if (message) {
      setError(message);
      return;
    }
    setError('');
    setLogoFile(file || null);
    setRemoveLogo(false);
  };

  const clearLogo = () => {
    setLogoFile(null);
    setRemoveLogo(true);
  };

  const importFromGithub = async () => {
    if (!parseGithubUrl(values.github_url)) {
      setError('أدخل رابط GitHub صحيحًا أولًا.');
      return;
    }
    setImporting(true);
    setError('');
    try {
      const info = await fetchRepoInfo(values.github_url);
      const parsed = parseGithubUrl(values.github_url);
      setValues((current) => ({
        ...current,
        name: current.name.trim() || parsed.repo,
        description: current.description.trim() || info.description,
      }));
      if (!info.description) setError('المستودع لا يحتوي على وصف في GitHub.');
    } catch (err) {
      setError(err?.status === 404 ? 'المستودع غير موجود أو خاص، اكتب الوصف يدويًا.' : 'تعذّر الاتصال بـ GitHub.');
    } finally {
      setImporting(false);
    }
  };

  const submit = async (event) => {
    event?.preventDefault();
    setSaving(true);
    setError('');
    const result = await onSave({ id: project?.id, values, logoFile, removeLogo });
    setSaving(false);
    if (!result.ok) setError(result.error);
    return result;
  };

  const hasLogo = Boolean(logoFile || (!removeLogo && project?.logo_path));

  return {
    values,
    setField,
    onGithubBlur,
    logoFile,
    logoPreview,
    hasLogo,
    pickLogo,
    clearLogo,
    importFromGithub,
    importing,
    error,
    saving,
    submit,
  };
}
