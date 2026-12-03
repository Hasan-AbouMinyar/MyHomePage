import { useState } from 'react';

/** Draft editing helpers for the digital-card links (shared by both shells). */
export function useLinksEditor(data) {
  const [draft, setDraft] = useState({ label: '', url: '', kind: 'link' });
  const [error, setError] = useState('');

  const update = (index, field, value) =>
    data.setInfoLinks((current) => current.map((link, i) => (i === index ? { ...link, [field]: value } : link)));

  const move = (index, direction) => {
    const destination = index + direction;
    if (destination < 0 || destination >= data.infoLinks.length) return;
    data.setInfoLinks((current) => {
      const next = [...current];
      [next[index], next[destination]] = [next[destination], next[index]];
      return next;
    });
  };

  const remove = (index) => data.setInfoLinks((current) => current.filter((_, i) => i !== index));

  const add = () => {
    const label = draft.label.trim();
    const url = draft.url.trim();
    if (!label || !/^https?:\/\//i.test(url)) {
      setError('أدخل اسم الرابط ورابطًا كاملًا يبدأ بـ https://');
      return false;
    }
    data.setInfoLinks((current) => [...current, { label, url, kind: draft.kind, featured: false }]);
    setDraft({ label: '', url: '', kind: 'link' });
    setError('');
    return true;
  };

  const save = async () => {
    setError('');
    const result = await data.saveLinks();
    if (!result.ok) setError(result.error);
    return result;
  };

  return { draft, setDraft, error, setError, update, move, remove, add, save };
}
