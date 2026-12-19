import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  slugify, legacySlugify, buildPublicBlogAliasMap,
  createPublicBlogAliasResolver,
} from "../src/lib/slug.ts";
import { databasePageViewsEnabled, normalizePublicPagePath } from "../src/lib/pageView.ts";
import { setPrivateNoStore, setPublicContentCache } from "../src/lib/publicCache.ts";

const posts = [
  { id: "a", title: "Autuação em Belém", slug: "autuacao-em-belem" },
  { id: "b", title: "CNH provisória", slug: "cnh-provisoria" },
];

test("preserves canonical and legacy accented links; stored slugs are authoritative", () => {
  assert.equal(slugify(posts[0].title), "autuacao-em-belem");
  assert.equal(legacySlugify(posts[0].title), "autuao-em-belm");
  const aliases = buildPublicBlogAliasMap(posts);
  assert.equal(aliases.get("autuao-em-belm"), posts[0].slug);
  assert.equal(aliases.get("autuacao-em-belem"), posts[0].slug);
  assert.equal(aliases.get("cnh-provisria"), posts[1].slug);
  assert.equal(aliases.get("unknown"), undefined);
});

test("never redirects an ambiguous alias to a different article", () => {
  const aliases = buildPublicBlogAliasMap([
    ...posts,
    { id: "c", title: posts[0].title, slug: "autuacao-em-belem-2" },
  ]);
  assert.equal(aliases.get("autuao-em-belm"), null);
  assert.equal(aliases.get("autuacao-em-belem"), null);
});

test("supports legacy records without a stored slug through an ID route", () => {
  const aliases = buildPublicBlogAliasMap([{ id: "18fca7d3-dddb-4ef9-95e7-1dbd9f04e111", title: "Defesa prévia", slug: null }]);
  assert.equal(aliases.get("defesa-prvia"), "18fca7d3-dddb-4ef9-95e7-1dbd9f04e111");
  assert.equal(aliases.get("defesa-previa"), "18fca7d3-dddb-4ef9-95e7-1dbd9f04e111");
});

test("lazy alias cache coalesces parallel reads, caches unknowns, and expires", async () => {
  let reads = 0;
  let clock = 0;
  const resolver = createPublicBlogAliasResolver(async () => { reads++; return posts; }, 60, () => clock);
  assert.equal(reads, 0);
  assert.deepEqual(await Promise.all([
    resolver.resolve("autuao-em-belm"),
    resolver.resolve("cnh-provisria"),
    resolver.resolve("not-found"),
  ]), [posts[0].slug, posts[1].slug, null]);
  assert.equal(reads, 1);
  assert.equal(await resolver.resolve("another-404"), null);
  assert.equal(reads, 1);
  clock = 61;
  await resolver.resolve("autuao-em-belm");
  assert.equal(reads, 2);
});

test("write-side invalidation reloads aliases and a rejected read is retryable", async () => {
  let reads = 0;
  let fail = false;
  const resolver = createPublicBlogAliasResolver(async () => {
    reads++;
    if (fail) throw new Error("unavailable");
    return posts;
  });
  await resolver.resolve("autuao-em-belm");
  resolver.invalidate();
  fail = true;
  await assert.rejects(resolver.resolve("autuao-em-belm"), /unavailable/);
  fail = false;
  assert.equal(await resolver.resolve("autuao-em-belm"), posts[0].slug);
  assert.equal(reads, 3);
});

test("invalidation during an in-flight read does not repopulate stale aliases", async () => {
  let release;
  let reads = 0;
  const resolver = createPublicBlogAliasResolver(() => {
    reads++;
    return reads === 1 ? new Promise(resolve => { release = resolve; }) : Promise.resolve([]);
  });
  const original = resolver.resolve("autuao-em-belm");
  resolver.invalidate();
  assert.equal(await resolver.resolve("autuao-em-belm"), null);
  release(posts);
  await original;
  assert.equal(await resolver.resolve("autuao-em-belm"), null);
  assert.equal(reads, 2);
});

test("pageview metric accepts normalized public paths only", () => {
  for (const [input, expected] of [
    ["/", "/"], ["/blog?a=2#top", "/blog"], ["/blog/slug", "/blog/slug"],
    ["/admin", null], ["/Admin/users", null], ["/auth/signin", null],
    ["/api/pageview", null], ["/_next/data", null],
    ["https://example.com/", null], ["//example.com", null],
    ["bad", null], ["", null], [null, null], ["/" + "x".repeat(2048), null],
    ["/x\\y", null], ["/x\ny", null],
  ]) assert.equal(normalizePublicPagePath(input), expected, String(input));
});

test("server-only flag defaults to existing analytics behavior", () => {
  assert.equal(databasePageViewsEnabled(undefined), true);
  assert.equal(databasePageViewsEnabled("1"), true);
  assert.equal(databasePageViewsEnabled("false"), false);
  assert.equal(databasePageViewsEnabled("FALSE"), false);
  assert.equal(databasePageViewsEnabled("0"), false);
});

test("public cache is short, private data and failures are no-store", () => {
  const headers = new Map();
  const res = { setHeader: (name, value) => headers.set(name, value) };
  setPrivateNoStore(res);
  assert.match(headers.get("Cache-Control"), /private.*no-store/);
  setPublicContentCache(res);
  assert.match(headers.get("Cache-Control"), /public.*s-maxage=60/);
  assert.doesNotMatch(headers.get("Cache-Control"), /stale-while-revalidate/);
});

test("static guard: public read paths don't invoke the old database-writing synchronizer", () => {
  const files = ["src/pages/api/crud/blog.ts", "src/pages/blog/[slug].tsx", "src/lib/blogSlugSync.ts"];
  for (const file of files) {
    const content = readFileSync(new URL("../" + file, import.meta.url), "utf8");
    assert.doesNotMatch(content, /\bsyncBlogSlugs\s*\(/);
  }
  const readApi = readFileSync(new URL("../src/pages/api/crud/blog.ts", import.meta.url), "utf8").split("// Para POST")[0];
  assert.doesNotMatch(readApi, /prisma\.blog\.(?:update|create|delete|upsert|updateMany|deleteMany|createMany)\s*\(/);
  const blogIndex = readFileSync(new URL("../src/pages/blog/index.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(blogIndex, /prisma\.(?:banner|testimonial|fAQ|colecao)\./);
});
