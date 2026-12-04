import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { githubOwnerAvatar } from '../lib/github';
import { initials } from '../lib/format';

/**
 * Uploaded logo → GitHub owner avatar → initials. Any image that fails to
 * load is silently skipped, so a broken logo never breaks the layout.
 * Logos are drawn as-is (no frame, no background, never cropped); only the
 * initials fallback gets `fallbackClassName` (its tile, border or shadow).
 */
export function ProjectLogo({ project, logoUrl, className, fallbackClassName }) {
  const sources = useMemo(
    () => [logoUrl, githubOwnerAvatar(project?.github_url)].filter(Boolean),
    [logoUrl, project?.github_url]
  );
  const key = sources.join('|');
  const [failed, setFailed] = useState({ key, count: 0 });
  const failedCount = failed.key === key ? failed.count : 0;
  const src = sources[failedCount];

  if (!src) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          'flex shrink-0 select-none items-center justify-center font-bold uppercase',
          className,
          fallbackClassName
        )}
      >
        {initials(project?.name)}
      </div>
    );
  }

  return (
    <img
      key={src}
      src={src}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed({ key, count: failedCount + 1 })}
      className={cn('shrink-0 object-contain', className)}
    />
  );
}
