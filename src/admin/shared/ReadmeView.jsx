import { useEffect, useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { fetchReadmeHtml, readmeErrorMessage } from '../lib/github';

const textDirection = (html) => {
  const text = html.replace(/<[^>]+>/g, ' ');
  const arabic = (text.match(/[\u0600-\u06FF]/g) || []).length;
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  return arabic > latin * 0.3 ? 'rtl' : 'ltr';
};

/** Renders a repository README (rendered + sanitised by GitHub). */
export function ReadmeView({ githubUrl, className, renderLoading, renderEmpty }) {
  const [state, setState] = useState({ url: null, html: '', error: null });
  const dir = useMemo(() => textDirection(state.html), [state.html]);

  useEffect(() => {
    if (!githubUrl) return undefined;
    let cancelled = false;
    fetchReadmeHtml(githubUrl)
      .then((html) => !cancelled && setState({ url: githubUrl, html, error: null }))
      .catch((error) => !cancelled && setState({ url: githubUrl, html: '', error }));
    return () => {
      cancelled = true;
    };
  }, [githubUrl]);

  if (!githubUrl) return renderEmpty?.('أضف رابط GitHub لعرض ملف README هنا.') ?? null;
  if (state.url !== githubUrl) return renderLoading?.() ?? null;
  if (state.error) return renderEmpty?.(readmeErrorMessage(state.error)) ?? null;

  return (
    <div
      dir={dir}
      className={cn('gh-readme', dir === 'ltr' && 'text-left', className)}
      // HTML comes from GitHub's own sanitised renderer and is sanitised again
      // in fetchReadmeHtml (scripts, handlers and inline styles removed).
      dangerouslySetInnerHTML={{ __html: state.html }}
    />
  );
}
