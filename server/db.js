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

export const pool = new Pool({ connectionString, ssl });
