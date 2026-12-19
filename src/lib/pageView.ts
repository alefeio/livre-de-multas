/** Keep analytics paths internal, bounded and free of query strings/hashes. */
export function normalizePublicPagePath(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 2048) return null;
  const path = value.trim().split(/[?#]/, 1)[0];
  if (!path || !/^\/(?!\/)/.test(path) || /[\\\x00-\x1f\x7f]/.test(path)) return null;
  if (/^\/(?:admin|auth|api|_next)(?:\/|$)/i.test(path)) return null;
  return path;
}

export function databasePageViewsEnabled(value: string | undefined): boolean {
  return value !== "0" && value?.toLowerCase() !== "false";
}
