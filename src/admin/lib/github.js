const GITHUB_URL_PATTERN = /^(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?(?:[/?#].*)?$/i;

/** Returns { owner, repo } for any github.com repository URL, or null. */
export const parseGithubUrl = (value) => {
  const match = String(value || '').trim().match(GITHUB_URL_PATTERN);
  if (!match) return null;
  return { owner: match[1], repo: match[2] };
};

/** Canonical form stored in the database: https://github.com/owner/repo */
export const normalizeGithubUrl = (value) => {
  const parsed = parseGithubUrl(value);
  return parsed ? `https://github.com/${parsed.owner}/${parsed.repo}` : null;
};

export const githubOwnerAvatar = (githubUrl, size = 96) => {
  const parsed = parseGithubUrl(githubUrl);
  return parsed ? `https://github.com/${parsed.owner}.png?size=${size}` : null;
};

export const githubSlug = (githubUrl) => {
  const parsed = parseGithubUrl(githubUrl);
  return parsed ? `${parsed.owner}/${parsed.repo}` : '';
};

/** Every repository of a project: the main one first, then the extra ones. */
export const projectRepos = (project) =>
  [project?.github_url, ...(project?.extra_repos || [])].filter(Boolean);

const GITHUB_HEADERS = { 'X-GitHub-Api-Version': '2022-11-28' };

const githubError = (status) => {
  const error = new Error(status === 404 ? 'not_found' : status === 403 ? 'rate_limited' : 'github_error');
  error.status = status;
  return error;
};

const repoCache = new Map();
const readmeCache = new Map();

export const fetchRepoInfo = async (githubUrl) => {
  const parsed = parseGithubUrl(githubUrl);
  if (!parsed) throw githubError(404);
  const key = `${parsed.owner}/${parsed.repo}`.toLowerCase();
  if (!repoCache.has(key)) {
    repoCache.set(key, (async () => {
      const response = await fetch(`https://api.github.com/repos/${parsed.owner}/${parsed.repo}`, {
        headers: { Accept: 'application/vnd.github+json', ...GITHUB_HEADERS },
      });
      if (!response.ok) throw githubError(response.status);
      const data = await response.json();
      return {
        description: data.description || '',
        stars: data.stargazers_count || 0,
        language: data.language || '',
        defaultBranch: data.default_branch || 'HEAD',
        pushedAt: data.pushed_at,
        homepage: data.homepage || '',
        isPrivate: Boolean(data.private),
      };
    })().catch((error) => {
      repoCache.delete(key);
      throw error;
    }));
  }
  return repoCache.get(key);
};

const BLOCKED_TAGS = 'script, style, iframe, object, embed, form, input:not([type="checkbox"]), button, link, meta, base, frame, frameset';

const isRelative = (url) => url && !/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(url);

/**
 * GitHub already renders and sanitises README HTML; we still strip anything
 * executable and point relative links/images at the repository.
 */
const sanitizeReadme = (html, { owner, repo }) => {
  const template = document.createElement('template');
  template.innerHTML = html;
  const root = template.content;

  root.querySelectorAll(BLOCKED_TAGS).forEach((node) => node.remove());
  root.querySelectorAll('*').forEach((node) => {
    [...node.attributes].forEach((attr) => {
      const name = attr.name.toLowerCase();
      // Browsers ignore whitespace/control characters inside a URL scheme,
      // so "java\tscript:" must be caught as "javascript:".
      // eslint-disable-next-line no-control-regex -- stripping control characters is the point
      const value = attr.value.toLowerCase().replace(/[\s\u0000-\u001f]+/g, '');
      if (name.startsWith('on') || name === 'style' || name === 'srcdoc') node.removeAttribute(attr.name);
      if ((name === 'href' || name === 'src' || name === 'xlink:href') && /^(javascript|vbscript|data):/.test(value) && !/^data:image\//.test(value)) {
        node.removeAttribute(attr.name);
      }
    });
  });

  const rawBase = `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/`;
  const blobBase = `https://github.com/${owner}/${repo}/blob/HEAD/`;

  root.querySelectorAll('img[src]').forEach((img) => {
    const src = img.getAttribute('src');
    if (isRelative(src)) img.setAttribute('src', new URL(src.replace(/^\.?\//, ''), rawBase).href);
    img.setAttribute('loading', 'lazy');
    img.setAttribute('referrerpolicy', 'no-referrer');
  });
  root.querySelectorAll('a[href]').forEach((anchor) => {
    const href = anchor.getAttribute('href');
    if (href.startsWith('#')) return;
    if (isRelative(href)) anchor.setAttribute('href', new URL(href.replace(/^\.?\//, ''), blobBase).href);
    anchor.setAttribute('target', '_blank');
    anchor.setAttribute('rel', 'noopener noreferrer');
  });

  const wrapper = document.createElement('div');
  wrapper.appendChild(root.cloneNode(true));
  const article = wrapper.querySelector('article');
  return (article || wrapper).innerHTML;
};

/** Fetches the README rendered to HTML by GitHub (public repositories). */
export const fetchReadmeHtml = async (githubUrl) => {
  const parsed = parseGithubUrl(githubUrl);
  if (!parsed) throw githubError(404);
  const key = `${parsed.owner}/${parsed.repo}`.toLowerCase();
  if (!readmeCache.has(key)) {
    readmeCache.set(key, (async () => {
      const response = await fetch(`https://api.github.com/repos/${parsed.owner}/${parsed.repo}/readme`, {
        headers: { Accept: 'application/vnd.github.html+json', ...GITHUB_HEADERS },
      });
      if (!response.ok) throw githubError(response.status);
      return sanitizeReadme(await response.text(), parsed);
    })().catch((error) => {
      readmeCache.delete(key);
      throw error;
    }));
  }
  return readmeCache.get(key);
};

export const readmeErrorMessage = (error) => {
  if (error?.status === 404) return 'لا يوجد README عام لهذا المستودع، أو أن المستودع خاص.';
  if (error?.status === 403) return 'تم تجاوز حد طلبات GitHub مؤقتًا. حاول بعد قليل.';
  return 'تعذّر تحميل README من GitHub.';
};
