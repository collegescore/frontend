/**
 * Remembers which page someone wanted while they sign in with Google.
 *
 * It is kept in sessionStorage, not in the return address, because a query string
 * can fail Supabase's list of allowed redirects.
 */
const KEY = "returnPathAfterSignIn";
export const DEFAULT_RETURN_PATH = "/review";

/** The path if it is a page on this site, otherwise null. */
export const safePath = (path: string | null | undefined): string | null => {
  // "//evil.example" and "/\evil.example" both lead to other sites
  if (!path || !/^\/(?![/\\])/.test(path)) return null;
  try {
    const url = new URL(path, window.location.origin);
    if (url.origin !== window.location.origin) return null;
    // Dot segments can produce "//evil.example" once resolved
    if (url.pathname.startsWith("//")) return null;
    // Returning to the login page would go round in a loop
    if (/^\/login\/?$/.test(url.pathname)) return null;
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
};

export const rememberReturnPath = (path: string) => {
  const safe = safePath(path);
  if (!safe) return;
  try {
    sessionStorage.setItem(KEY, safe);
  } catch {
    // Storage can be blocked. People then return to the default page.
  }
};

/** Read the remembered path once, and forget it. */
export const takeReturnPath = (): string => {
  try {
    const path = safePath(sessionStorage.getItem(KEY));
    sessionStorage.removeItem(KEY);
    return path ?? DEFAULT_RETURN_PATH;
  } catch {
    return DEFAULT_RETURN_PATH;
  }
};
