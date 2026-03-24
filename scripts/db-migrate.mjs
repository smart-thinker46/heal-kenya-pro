import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Add it to your .env file.");
}

const ssl =
  process.env.DATABASE_SSL === "true"
    ? {
        rejectUnauthorized: false,
      }
    : undefined;

const pool = new Pool({ connectionString, ssl });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const migrationsDir = path.resolve(__dirname, "../server/migrations");

const ensureMigrationsTable = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      run_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
};

const appliedMigrations = async () => {
  const { rows } = await pool.query("SELECT name FROM schema_migrations");
  return new Set(rows.map((r) => r.name));
};

const runMigration = async (file) => {
  const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
  await pool.query("BEGIN");
  try {
    await pool.query(sql);
    await pool.query("INSERT INTO schema_migrations (name) VALUES ($1)", [file]);
    await pool.query("COMMIT");
    // eslint-disable-next-line no-console
    console.log(`Applied migration: ${file}`);
  } catch (err) {
    await pool.query("ROLLBACK");
    throw err;
  }
};

async function main() {
  await ensureMigrationsTable();

  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  const applied = await appliedMigrations();

  for (const file of files) {
    if (applied.has(file)) {
      // eslint-disable-next-line no-console
      console.log(`Skipping already applied migration: ${file}`);
      continue;
    }
    await runMigration(file);
  }

  await pool.end();
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Migration failed:", err?.message || err);
  process.exit(1);
});
