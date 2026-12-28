const { test } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { approvedTarget } = require("../scripts/migrate-approved.cjs");
const packageJson = require("../package.json");
const config = require("../next.config.js");

const fixture = Object.freeze({
  DATABASE_URL: "postgresql://synthetic:invalid@127.0.0.1:1/synthetic?schema=fixture",
  LDM_MIGRATION_APPROVED: "1",
  LDM_MIGRATION_EXPECTED_TARGET: "127.0.0.1:1/synthetic#fixture",
});

test("build only generates Prisma client and builds Next; migration is explicit", () => {
  assert.equal(packageJson.scripts.build, "prisma generate && next build");
  assert.equal(packageJson.scripts["db:migrate:deploy"], "node scripts/migrate-approved.cjs");
  assert.equal(packageJson.scripts.prebuild, undefined);
  assert.equal(packageJson.scripts.postbuild, undefined);
  assert.equal(packageJson.dependencies.next, "15.5.31");
  assert.equal(packageJson.devDependencies["eslint-config-next"], "15.5.31");
  assert.equal(packageJson.dependencies.react, "18.3.1");
  assert.equal(packageJson.dependencies["react-dom"], "18.3.1");
});
test("migration guard accepts only the expressly selected non-Vercel target", () => {
  assert.equal(approvedTarget(fixture), true);
  assert.equal(approvedTarget({ ...fixture, LDM_MIGRATION_APPROVED: "0" }), false);
  assert.equal(approvedTarget({ ...fixture, LDM_MIGRATION_EXPECTED_TARGET: "wrong" }), false);
  assert.equal(approvedTarget({ ...fixture, DATABASE_URL: "postgresql://synthetic:invalid@127.0.0.1:1/other?schema=fixture" }), false);
  assert.equal(approvedTarget({ ...fixture, DATABASE_URL: fixture.DATABASE_URL + "&schema=other" }), false);
  assert.equal(approvedTarget({ ...fixture, DATABASE_URL: fixture.DATABASE_URL + "&pgbouncer=true" }), false);
  assert.equal(approvedTarget({ ...fixture, VERCEL: "1" }), false);
  assert.equal(approvedTarget({ ...fixture, VERCEL_ENV: "preview" }), false);
  assert.equal(approvedTarget({ ...fixture, VERCEL_TARGET_ENV: "production" }), false);
  assert.equal(approvedTarget({ LDM_MIGRATION_APPROVED: "1", LDM_MIGRATION_EXPECTED_TARGET: fixture.LDM_MIGRATION_EXPECTED_TARGET }), false);
});
test("migration CLI refuses without approval and in Vercel; does not print secret input", () => {
  for (const override of [{ LDM_MIGRATION_APPROVED: "0" }, { VERCEL: "1" }]) {
    const run = spawnSync(process.execPath, ["scripts/migrate-approved.cjs"], { env: { ...fixture, ...override }, encoding: "utf8" });
    assert.equal(run.status, 1);
    assert.match(run.stderr, /Migration refused/);
    assert.doesNotMatch(run.stderr + run.stdout, /postgresql:|synthetic:invalid/);
  }
});
test("Next config retains public image hosts and redirect behavior", async () => {
  assert.deepEqual(config.images.remotePatterns.map(x => x.hostname), ["res.cloudinary.com", "images.unsplash.com", "placehold.co"]);
  assert.deepEqual(config.serverExternalPackages, ["@prisma/client", "resend", "@auth/prisma-adapter"]);
  assert.deepEqual(config.webpack({ resolve: {} }, { isServer: false }).resolve.fallback, { fs: false, async_hooks: false });
  for (const redirect of await config.redirects()) assert.equal(redirect.statusCode, 301);
  assert.equal((await config.headers())[0].headers[0].value, "noindex, nofollow");
});
