import { useCallback, useState } from 'react';

export function useCopy(timeout = 1500) {
  const [copied, setCopied] = useState('');
  const copy = useCallback(async (value, key = value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setTimeout(() => setCopied((current) => (current === key ? '' : current)), timeout);
      return true;
    } catch {
      return false;
    }
  }, [timeout]);
  return { copied, copy };
}

/** vscode:// deep link so a local project opens straight in the editor. */
export const vscodeLink = (path) => {
  if (!path) return null;
  const trimmed = path.trim();
  if (!trimmed.startsWith('/') && !/^[A-Za-z]:[\\/]/.test(trimmed)) return null;
  return `vscode://file/${trimmed.replace(/\\/g, '/').replace(/^\/+/, '')}`;
};
