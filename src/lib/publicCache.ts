type HeaderResponse = { setHeader(name: string, value: string): unknown };

// No browser caching or stale-while-revalidate: editorial updates can take
// up to 60 seconds to appear at an edge, but errors and drafts are never cached.
export function setPublicContentCache(res: HeaderResponse): void {
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60, must-revalidate");
}

export function setPrivateNoStore(res: HeaderResponse): void {
  res.setHeader("Cache-Control", "private, no-store, max-age=0");
}
