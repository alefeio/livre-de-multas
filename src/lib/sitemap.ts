export const SITE_ORIGIN = "https://www.livredemultasoficial.com.br";

export const STATIC_SITEMAP_PATHS = [
  "/",
  "/blog",
  "/contato",
  "/sobre",
  "/atuacao",
  "/atuacao/multa-cnh-provisoria",
  "/servicos",
  "/links",
  "/politica-de-cookies",
  "/advogado-transito-belem",
  "/multa-cnh-provisoria",
  "/recurso-multa-detran-pa",
  "/recurso-multa-semob-belem",
  "/recusa-bafometro",
  "/suspensao-cnh",
  "/lp/advogado-transito-belem",
  "/lp/recurso-multa-detran-pa",
  "/lp/recurso-multa-semob-belem",
  "/instagram",
  "/whatsapp",
] as const;

export type SitemapUrl = {
  loc: string;
  lastmod?: string;
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildSitemapXml(urls: readonly SitemapUrl[]): string {
  const body = urls
    .map((url) => {
      const lastmod = url.lastmod ? `\n    <lastmod>${escapeXml(url.lastmod)}</lastmod>` : "";
      return `  <url>\n    <loc>${escapeXml(url.loc)}</loc>${lastmod}\n  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export function blogPostSitemapUrl(slug: string, updatedAt?: Date | string | null): SitemapUrl {
  const lastmod =
    updatedAt instanceof Date
      ? updatedAt.toISOString()
      : typeof updatedAt === "string" && updatedAt
        ? new Date(updatedAt).toISOString()
        : undefined;
  return {
    loc: `${SITE_ORIGIN}/blog/${slug}`,
    lastmod,
  };
}
