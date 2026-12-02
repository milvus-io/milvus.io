const GITHUB_EDIT_OR_BLOB_RE =
  /^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/(?:edit|blob)\/([^/]+)\/(.+)$/i;

/**
 * Converts a GitHub web URL (/edit/ or /blob/) into its raw.githubusercontent.com
 * equivalent and normalizes duplicate slashes in the pathname.
 */
export const toRawGithubUrl = (url: string): string => {
  const trimmed = url.trim();
  const match = trimmed.match(GITHUB_EDIT_OR_BLOB_RE);
  const candidate = match
    ? `https://raw.githubusercontent.com/${match[1]}/${match[2]}/refs/heads/${match[3]}/${match[4]}`
    : trimmed;

  try {
    const parsed = new URL(candidate);
    parsed.pathname = parsed.pathname.replace(/\/{2,}/g, '/');
    return parsed.href;
  } catch {
    return candidate;
  }
};

/**
 * Resolves a doc/blog/API path or full GitHub URL into a clean raw Markdown URL.
 * - Full http(s) URLs are never prefixed with baseUrl; GitHub edit/blob links
 *   are rewritten to raw.githubusercontent.com.
 * - Relative paths are joined with baseUrl using a single slash.
 */
export const resolveRawMarkdownUrl = (
  target?: string,
  baseUrl?: string
): string | undefined => {
  const trimmedTarget = target?.trim();
  if (!trimmedTarget) {
    return undefined;
  }

  if (/^https?:\/\//i.test(trimmedTarget)) {
    return toRawGithubUrl(trimmedTarget);
  }

  const trimmedBase = baseUrl?.trim();
  if (!trimmedBase) {
    return undefined;
  }

  const normalizedBase = trimmedBase.replace(/\/+$/, '');
  const normalizedTarget = trimmedTarget.replace(/^\/+/, '');
  return toRawGithubUrl(`${normalizedBase}/${normalizedTarget}`);
};
