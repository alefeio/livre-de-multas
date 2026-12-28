// Migrations are a separate release operation, never a build or Vercel hook.
// Uses the exact existing schema's datasource DATABASE_URL, explicitly supplied.
const { spawnSync } = require("node:child_process");
const path = require("node:path");

function approvedTarget(env) {
  if (env.VERCEL || env.VERCEL_ENV || env.VERCEL_TARGET_ENV) return false;
  if (env.LDM_MIGRATION_APPROVED !== "1" || !env.DATABASE_URL || !env.LDM_MIGRATION_EXPECTED_TARGET) return false;
  try {
    const url = new URL(env.DATABASE_URL);
    if (!["postgres:", "postgresql:"].includes(url.protocol) || !url.hostname || !url.username ||
      !/^\/[A-Za-z0-9_-]+$/.test(url.pathname) || url.hash || url.searchParams.getAll("schema").length > 1 ||
      /^(?:true|1)$/i.test(url.searchParams.get("pgbouncer") || "")) return false;
    const schema = url.searchParams.get("schema") || "public";
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(schema)) return false;
    const target = url.hostname.toLowerCase() + ":" + (url.port || "5432") + url.pathname + "#" + schema;
    return target === env.LDM_MIGRATION_EXPECTED_TARGET;
  } catch {
    return false;
  }
}
function main(env = process.env) {
  if (!approvedTarget(env)) {
    console.error("Migration refused: use the reviewed release workflow with the exact approved non-Vercel target.");
    return 1;
  }
  // Run only the checked-in schema; no user-controlled path or shell string.
  const root = path.resolve(__dirname, "..");
  const bin = require.resolve("prisma/build/index.js");
  const result = spawnSync(process.execPath, [bin, "migrate", "deploy", "--schema", path.join(root, "prisma/schema.prisma")], {
    cwd: root, env, stdio: "inherit", shell: false,
  });
  return result.status === 0 ? 0 : 1;
}
module.exports = { approvedTarget };
if (require.main === module) process.exitCode = main();
