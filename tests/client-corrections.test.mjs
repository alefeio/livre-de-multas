import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolveLegacyBlogSlugRedirect } from "../src/lib/slug.ts";
import {
  articleWhatsappHref,
  articleWhatsappMessage,
  extractArticleWhatsappMessage,
  whatsappLink,
} from "../src/lib/whatsapp.ts";
import { buildSitemapXml, SITE_ORIGIN } from "../src/lib/sitemap.ts";

test("redirects the historical CNH provisoria slug to the canonical address", () => {
  assert.equal(
    resolveLegacyBlogSlugRedirect("multa-na-cnh-provisria-quando-voc-pode-perder-a-habilitacao"),
    "multa-na-cnh-provisoria-quando-voce-pode-perder-a-habilitacao",
  );
  assert.equal(resolveLegacyBlogSlugRedirect("multa-na-cnh-provisoria-quando-voce-pode-perder-a-habilitacao"), null);
});

test("article WhatsApp buttons reuse the in-text origin message when present", () => {
  const html =
    '<p><a href="https://wa.me/5591981006131?text=Ol%C3%A1!%20Vim%20do%20blog%20da%20Livre%20de%20Multas%20pelo%20artigo%20de%2016%2F12%2F2026%20sobre%20multa%20de%20radar%20em%20Bel%C3%A9m%20e%20quero%20analisar%20minha%20multa.">WhatsApp</a></p>';
  assert.equal(
    extractArticleWhatsappMessage(html),
    "Olá! Vim do blog da Livre de Multas pelo artigo de 16/12/2026 sobre multa de radar em Belém e quero analisar minha multa.",
  );
  assert.equal(
    articleWhatsappHref("Multa de radar em Belém", html),
    whatsappLink(
      "Olá! Vim do blog da Livre de Multas pelo artigo de 16/12/2026 sobre multa de radar em Belém e quero analisar minha multa.",
    ),
  );
});

test("article WhatsApp buttons include origin when the text has no WhatsApp link", () => {
  const href = articleWhatsappHref("Multa na CNH Provisória: quando você pode perder a habilitação?", "<p>Texto</p>");
  assert.match(href, /^https:\/\/wa\.me\/5591981006131\?text=/);
  assert.match(decodeURIComponent(href), /Vim do blog da Livre de Multas pelo artigo/);
  assert.equal(
    articleWhatsappMessage("Artigo X"),
    'Olá! Vim do blog da Livre de Multas pelo artigo "Artigo X" e gostaria de orientação sobre meu caso.',
  );
});

test("sitemap xml lists absolute official URLs", () => {
  const xml = buildSitemapXml([
    { loc: `${SITE_ORIGIN}/` },
    { loc: `${SITE_ORIGIN}/blog/exemplo`, lastmod: "2026-12-22T00:00:00.000Z" },
  ]);
  assert.match(xml, /<urlset /);
  assert.match(xml, /https:\/\/www\.livredemultasoficial\.com\.br\//);
  assert.match(xml, /https:\/\/www\.livredemultasoficial\.com\.br\/blog\/exemplo/);
});

test("static guard: editing a post no longer regenerates the slug from the title", () => {
  const api = readFileSync(new URL("../src/pages/api/crud/blog.ts", import.meta.url), "utf8");
  const putBlock = api.split("case 'PUT':")[1].split("case 'DELETE':")[0];
  assert.match(putBlock, /lockedSlug/);
  assert.doesNotMatch(putBlock, /generateUniqueSlug\(title/);
  const admin = readFileSync(new URL("../src/pages/admin/blog/index.tsx", import.meta.url), "utf8");
  assert.match(admin, /seoTitle/);
  assert.match(admin, /travado na edição/);
});
