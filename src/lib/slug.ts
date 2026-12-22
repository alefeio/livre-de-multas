/** Old blog slugify: accents were stripped instead of becoming the plain letter. */
export function legacySlugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
}

/** Accented letters become the plain letter: Belém -> belem, autuação -> autuacao. */
export function slugify(text: string): string {
  return text
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Historical URLs that no longer match the current title after editorial changes. */
export const LEGACY_BLOG_SLUG_REDIRECTS: Record<string, string> = {
  "multa-na-cnh-provisria-quando-voc-pode-perder-a-habilitacao":
    "multa-na-cnh-provisoria-quando-voce-pode-perder-a-habilitacao",
};

export function resolveLegacyBlogSlugRedirect(requested: string): string | null {
  if (!requested) return null;
  const target = LEGACY_BLOG_SLUG_REDIRECTS[requested];
  return target && target !== requested ? target : null;
}

/** Published post metadata only. Use the stored slug (or its ID if missing). */
export type PublicBlogSlugRow = { id: string; title: string; slug: string | null };

/** An ambiguous alias must never redirect a reader to an unrelated article. */
export function buildPublicBlogAliasMap(posts: readonly PublicBlogSlugRow[]): Map<string, string | null> {
  const aliases = new Map<string, string | null>();
  for (const post of posts) {
    const target = post.slug || post.id;
    for (const alias of [slugify(post.title), legacySlugify(post.title)]) {
      if (!alias) continue;
      if (!aliases.has(alias)) aliases.set(alias, target);
      else if (aliases.get(alias) !== target) aliases.set(alias, null);
    }
  }
  return aliases;
}

/** Lazy, short-lived fallback for old URLs. Normal canonical hits never load this map. */
export function createPublicBlogAliasResolver(
  loadPosts: () => Promise<readonly PublicBlogSlugRow[]>,
  ttlMs = 60_000,
  now: () => number = Date.now,
) {
  type Cache = { aliases: Map<string, string | null>; expiresAt: number };
  let cache: Cache | undefined;
  let pending: Promise<Cache> | undefined;
  let generation = 0;

  return {
    async resolve(requested: string): Promise<string | null> {
      if (!requested || requested.length > 512) return null;
      if (cache && now() < cache.expiresAt) return cache.aliases.get(requested) || null;
      if (!pending) {
        const currentGeneration = generation;
        const request = loadPosts().then((posts) => {
          const next = { aliases: buildPublicBlogAliasMap(posts), expiresAt: now() + ttlMs };
          if (generation === currentGeneration) cache = next;
          return next;
        });
        pending = request;
      }
      const request = pending;
      try {
        const result = await request;
        return result.aliases.get(requested) || null;
      } finally {
        if (pending === request) pending = undefined;
      }
    },
    invalidate(): void {
      generation++;
      cache = undefined;
      pending = undefined;
    },
  };
}
