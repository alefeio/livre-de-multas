import type { PrismaClient } from "@prisma/client";
import { legacySlugify, slugify } from "./slug";

export type BlogSlugMaps = {
  canonicalByRequested: Map<string, string>;
};

function uniqueSlug(base: string, used: Set<string>): string {
  const safeBase = base || "artigo";
  let candidate = safeBase;
  let counter = 2;
  while (used.has(candidate)) {
    candidate = `${safeBase}-${counter}`;
    counter += 1;
  }
  used.add(candidate);
  return candidate;
}

/**
 * Rewrites stored blog slugs so accents become the plain letter,
 * and returns a map from every old/legacy slug to the canonical slug.
 */
export async function syncBlogSlugs(prisma: PrismaClient): Promise<BlogSlugMaps> {
  const posts = await prisma.blog.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: { id: true, title: true, slug: true, relatedSlugs: true },
  });

  const used = new Set<string>();
  const canonicalByRequested = new Map<string, string>();
  const planned: {
    id: string;
    currentSlug: string | null;
    canonical: string;
    relatedSlugs: string[];
  }[] = [];

  for (const post of posts) {
    const canonical = uniqueSlug(slugify(post.title) || post.id, used);
    planned.push({
      id: post.id,
      currentSlug: post.slug,
      canonical,
      relatedSlugs: post.relatedSlugs || [],
    });

    canonicalByRequested.set(canonical, canonical);
    if (post.slug) canonicalByRequested.set(post.slug, canonical);
    const legacy = legacySlugify(post.title);
    if (legacy) canonicalByRequested.set(legacy, canonical);
  }

  for (const item of planned) {
    const related = item.relatedSlugs.map(
      (slug) => canonicalByRequested.get(slug) || slug
    );
    const relatedChanged =
      related.length !== item.relatedSlugs.length ||
      related.some((slug, index) => slug !== item.relatedSlugs[index]);

    if (item.currentSlug !== item.canonical || relatedChanged) {
      await prisma.blog.update({
        where: { id: item.id },
        data: {
          slug: item.canonical,
          relatedSlugs: related,
        },
      });
    }
  }

  return { canonicalByRequested };
}

export function canonicalBlogSlug(
  requested: string,
  maps: BlogSlugMaps
): string | null {
  return maps.canonicalByRequested.get(requested) || null;
}
