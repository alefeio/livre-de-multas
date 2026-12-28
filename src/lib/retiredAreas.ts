const SITE_ORIGIN = "https://www.livredemultasoficial.com.br";

/** Public site only: former non-traffic services. Preserve storage/admin data. */
export const RETIRED_AREA_PATHS = [
  "/areas/direito-agrario",
  "/areas/direito-bancario",
  "/areas/direito-civil",
  "/areas/direito-da-saude",
  "/areas/direito-das-pessoas-com-tea",
  "/areas/direito-de-familia-e-sucessoes",
  "/areas/direito-digital",
  "/areas/direito-do-consumidor",
  "/areas/direito-do-trabalho",
  "/areas/direito-empresarial",
  "/areas/direito-penal",
  "/areas/direito-previdenciario",
  "/areas/direito-tributario",
] as const;
const retired = new Set<string>(RETIRED_AREA_PATHS);
const ownHosts = new Set(["www.livredemultasoficial.com.br","livredemultasoficial.com.br","livre-de-multas.vercel.app"]);

export function isRetiredAreaHref(href: unknown): boolean {
  if (typeof href !== "string" || !href.trim()) return false;
  try {
    const url = new URL(href.trim(), SITE_ORIGIN);
    if (!ownHosts.has(url.hostname.toLowerCase()) || !["http:","https:"].includes(url.protocol)) return false;
    const path = decodeURIComponent(url.pathname).replace(/\/+$/, "").toLowerCase();
    return retired.has(path);
  } catch {
    return false;
  }
}

/** Don't mutate menu records; filter legacy URLs on every public read/render. */
export function excludeRetiredAreaLinks<T extends {url: unknown}>(links: readonly T[]): T[] {
  return links.filter(link => !isRetiredAreaHref(link.url));
}
