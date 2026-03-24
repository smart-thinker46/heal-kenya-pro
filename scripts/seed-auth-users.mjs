/**
 * Seed 1 normal user + 1 admin user into the local Postgres database.
 *
 * Usage:
 *   DATABASE_URL="postgresql://..." \
 *   node scripts/seed-auth-users.mjs --password "123 Medilink..."
 *
 * Optional args:
 *   --user-email  user@example.com
 *   --admin-email admin@medilink.co.ke
 */

import pg from "pg";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) continue;
    const k = a.slice(2);
    const v = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : "true";
    out[k] = v;
  }
  return out;
}

function requireEnv(name) {
  const v = String(process.env[name] || "").trim();
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const connectionString = requireEnv("DATABASE_URL");
  const ssl =
    process.env.DATABASE_SSL === "true"
      ? {
          rejectUnauthorized: false,
        }
      : undefined;

  const normalEmail = String(args["user-email"] || "user@example.com").trim().toLowerCase();
  const adminEmail = String(args["admin-email"] || "admin@medilink.co.ke").trim().toLowerCase();
  const password = String(args["password"] || process.env.SEED_PASSWORD || "123 Medilink...").trim();

  if (password.length < 6) {
    throw new Error("Password too short. Use at least 6 characters.");
  }

  const pool = new Pool({ connectionString, ssl });

  const hash = await bcrypt.hash(password, 10);

  const upsert = async (email, role) => {
    const existing = await pool.query("SELECT id FROM site_users WHERE email = $1", [email]);
    if (existing.rowCount) return { created: false, id: existing.rows[0].id };
    const insert = await pool.query(
      `INSERT INTO site_users
        (email, password_hash, role, first_name, last_name, is_active, created_at)
       VALUES ($1, $2, $3, $4, $5, TRUE, NOW())
       RETURNING id`,
      [email, hash, role, role === "admin" ? "Admin" : "User", "Seed"],
    );
    return { created: true, id: insert.rows[0].id };
  };

  const normal = await upsert(normalEmail, "user");
  const admin = await upsert(adminEmail, "admin");

  // eslint-disable-next-line no-console
  console.log("Seed result:");
  // eslint-disable-next-line no-console
  console.log({
    normal: { email: normalEmail, created: normal.created, id: normal.id || null },
    admin: { email: adminEmail, created: admin.created, id: admin.id || null },
  });

  await pool.end();
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error("Seed failed:", e?.message || e);
  process.exit(1);
});
