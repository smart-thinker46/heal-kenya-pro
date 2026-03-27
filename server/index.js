import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import { pool } from "./db.js";
import { authMiddleware, hashPassword, requireAdmin, signToken, verifyPassword } from "./auth.js";

dotenv.config();

const app = express();

const wrapAsync = (handler) => (req, res, next) =>
  Promise.resolve()
    .then(() => handler(req, res, next))
    .catch(next);

for (const method of ["get", "post", "put", "patch", "delete"]) {
  const original = app[method].bind(app);
  app[method] = (route, ...handlers) =>
    original(
      route,
      ...handlers.map((h) => (typeof h === "function" ? wrapAsync(h) : h)),
    );
}

const corsOrigins = String(process.env.CORS_ORIGIN || "")
  .split(",")
  .map((v) => v.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: corsOrigins.length ? corsOrigins : true,
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));

const PORT = Number(process.env.PORT || 4000);

const ADMIN_EMAIL_DOMAIN = String(process.env.ADMIN_EMAIL_DOMAIN || "medilink.co.ke").toLowerCase();
const ADMIN_EMAILS = String(process.env.ADMIN_EMAILS || "")
  .split(",")
  .map((v) => v.trim().toLowerCase())
  .filter(Boolean);

const isAdminEmail = (email) => {
  const e = String(email || "").toLowerCase();
  if (!e) return false;
  if (ADMIN_EMAILS.includes(e)) return true;
  return e.endsWith(`@${ADMIN_EMAIL_DOMAIN}`);
};

const pickUser = (row) => ({
  id: row.id,
  email: row.email,
  role: row.role,
  first_name: row.first_name,
  last_name: row.last_name,
  phone: row.phone,
  occupation: row.occupation,
});

const normalizeEmailList = (emails) =>
  (Array.isArray(emails) ? emails : typeof emails === "string" ? emails.split(/[,\n]/) : [])
    .map((v) => String(v).trim().toLowerCase())
    .filter(Boolean);

const dispatchNotifications = async ({
  audience,
  role,
  emails,
  user_id,
  user_email,
  title,
  body,
  type,
  scheduledAtValue,
}) => {
  const normalizedAudience = ["all", "single", "role", "list"].includes(audience)
    ? audience
    : "single";

  if (normalizedAudience === "all") {
    const result = await pool.query(
      `INSERT INTO user_notifications (user_id, title, body, type, created_at, scheduled_at)
       SELECT id, $1, $2, $3, NOW(), COALESCE($4, NOW())
       FROM site_users
       WHERE is_active = TRUE AND deleted_at IS NULL`,
      [title, body, type, scheduledAtValue],
    );
    return { count: result.rowCount };
  }

  if (normalizedAudience === "role") {
    if (!role) {
      throw new Error("Role is required for role targeting.");
    }
    const result = await pool.query(
      `INSERT INTO user_notifications (user_id, title, body, type, created_at, scheduled_at)
       SELECT id, $1, $2, $3, NOW(), COALESCE($4, NOW())
       FROM site_users
       WHERE is_active = TRUE AND deleted_at IS NULL AND role = $5`,
      [title, body, type, scheduledAtValue, role],
    );
    return { count: result.rowCount };
  }

  if (normalizedAudience === "list") {
    const normalized = normalizeEmailList(emails);
    if (!normalized.length) {
      throw new Error("Provide at least one email.");
    }
    const found = await pool.query(
      `SELECT id, email FROM site_users WHERE email = ANY($1) AND is_active = TRUE AND deleted_at IS NULL`,
      [normalized],
    );
    const foundIds = found.rows.map((r) => r.id);
    const foundEmails = new Set(found.rows.map((r) => r.email));
    const missing = normalized.filter((e) => !foundEmails.has(e));
    if (foundIds.length) {
      await pool.query(
        `INSERT INTO user_notifications (user_id, title, body, type, created_at, scheduled_at)
         SELECT unnest($1::uuid[]), $2, $3, $4, NOW(), COALESCE($5, NOW())`,
        [foundIds, title, body, type, scheduledAtValue],
      );
    }
    return { count: foundIds.length, missing };
  }

  let targetId = user_id || null;
  if (!targetId && user_email) {
    const lookup = await pool.query(`SELECT id FROM site_users WHERE email = $1`, [
      String(user_email).trim().toLowerCase(),
    ]);
    if (!lookup.rowCount) {
      throw new Error("User not found.");
    }
    targetId = lookup.rows[0].id;
  }
  if (!targetId) {
    throw new Error("Select a user or provide user email.");
  }
  const insert = await pool.query(
    `INSERT INTO user_notifications (user_id, title, body, type, created_at, scheduled_at)
     VALUES ($1, $2, $3, $4, NOW(), COALESCE($5, NOW()))
     RETURNING id`,
    [targetId, title, body, type, scheduledAtValue],
  );
  return { id: insert.rows[0].id };
};

const parseTimeOfDay = (value) => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(value || ""));
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return { hours, minutes };
};

const getIntaSendKeys = () => {
  const publicKey = String(
    process.env.INTASEND_PUBLISHABLE_KEY ||
      process.env.INTASEND_PUBLIC_KEY ||
      process.env.INTASEND_PUB_KEY ||
      "",
  ).trim();
  const secretKey = String(
    process.env.INTASEND_SECRET_KEY ||
      process.env.INTASEND_PRIVATE_KEY ||
      process.env.INTASEND_SECRET ||
      "",
  ).trim();
  return { publicKey, secretKey };
};

const getIntaSendBaseUrl = () => {
  const configured = String(process.env.INTASEND_BASE_URL || "").trim();
  if (configured) return configured.replace(/\/+$/, "");
  const { publicKey } = getIntaSendKeys();
  if (/_live_/i.test(publicKey)) return "https://payment.intasend.com";
  return "https://sandbox.intasend.com";
};

const getIntaSendCheckoutEndpoint = () => {
  const raw = String(process.env.INTASEND_CHECKOUT_ENDPOINT || "/api/v1/checkout/");
  return raw.startsWith("/") ? raw : `/${raw}`;
};

const normalizePhone = (phone) => {
  const raw = String(phone || "").trim();
  if (!raw) return "";
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("254") && digits.length === 12) return digits;
  if (digits.startsWith("0") && digits.length === 10) return `254${digits.slice(1)}`;
  if (digits.length >= 10 && digits.length <= 15) return digits;
  return "";
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use("/uploads", express.static(uploadsDir));

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadsDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || "").toLowerCase();
      const safeExt = ext && ext.length <= 10 ? ext : "";
      cb(null, `${crypto.randomUUID()}${safeExt}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (String(file.mimetype || "").startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image uploads are allowed."));
    }
  },
});

const extractIntaSendStatus = (body) =>
  body?.state ||
  body?.status ||
  body?.invoice?.state ||
  body?.invoice?.status ||
  body?.data?.state ||
  body?.data?.status ||
  "";

const extractIntaSendRef = (body) =>
  body?.api_ref ||
  body?.invoice?.api_ref ||
  body?.data?.api_ref ||
  body?.reference ||
  body?.invoice_id ||
  body?.invoice?.invoice_id ||
  "";

const normalizeFacilityCode = (value) => String(value || "").trim().toUpperCase();
const normalizeLicenseKey = (value) =>
  String(value || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");

const normalizeKeySuffix = (value) =>
  String(value || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 4);

const getHmisProviderApiKey = () =>
  String(process.env.HMIS_LICENSE_API_KEY || process.env.MEDILINK_LICENSE_API_KEY || "").trim();

const getLicenseKeyEncryptionKey = () =>
  String(
    process.env.HMIS_LICENSE_KEY_ENCRYPTION_KEY ||
      process.env.HMIS_LICENSE_KEY_ENC_KEY ||
      process.env.MEDILINK_LICENSE_KEY_ENCRYPTION_KEY ||
      "",
  ).trim();

const requireLicenseKeyEncryptionKey = ({ allowMissing } = {}) => {
  const b64 = getLicenseKeyEncryptionKey();
  if (!b64) {
    if (allowMissing) return null;
    throw new Error("HMIS license key encryption is not configured.");
  }
  const key = Buffer.from(b64, "base64");
  if (key.length !== 32) throw new Error("HMIS license key encryption key must be 32 bytes base64.");
  return key;
};

const encryptLicenseKeyInternal = ({ key, licenseKeyRaw, aad }) => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  if (aad) cipher.setAAD(Buffer.from(String(aad), "utf8"));
  const ciphertext = Buffer.concat([cipher.update(String(licenseKeyRaw), "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    v: 1,
    iv: iv.toString("base64"),
    ct: ciphertext.toString("base64"),
    tag: tag.toString("base64"),
    aad: aad ? String(aad) : null,
  };
};

const encryptLicenseKey = ({ licenseKeyRaw, aad }) => {
  const key = requireLicenseKeyEncryptionKey();
  return encryptLicenseKeyInternal({ key, licenseKeyRaw, aad });
};

const encryptLicenseKeyIfConfigured = ({ licenseKeyRaw, aad }) => {
  const key = requireLicenseKeyEncryptionKey({ allowMissing: true });
  if (!key) return null;
  return encryptLicenseKeyInternal({ key, licenseKeyRaw, aad });
};

const decryptLicenseKey = ({ payload }) => {
  const key = requireLicenseKeyEncryptionKey();
  const parsed = typeof payload === "string" ? JSON.parse(payload) : payload;
  if (!parsed || parsed.v !== 1) throw new Error("Unsupported encrypted key format.");
  const iv = Buffer.from(String(parsed.iv || ""), "base64");
  const ct = Buffer.from(String(parsed.ct || ""), "base64");
  const tag = Buffer.from(String(parsed.tag || ""), "base64");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  if (parsed.aad) decipher.setAAD(Buffer.from(String(parsed.aad), "utf8"));
  decipher.setAuthTag(tag);
  const plaintext = Buffer.concat([decipher.update(ct), decipher.final()]).toString("utf8");
  return plaintext;
};

const isUuid = (value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(value || "").trim());

const requireHmisProviderKey = (req, res, next) => {
  const expected = getHmisProviderApiKey();
  if (!expected) {
    res.status(500).json({ message: "HMIS license provider is not configured." });
    return;
  }
  const provided = String(req.headers["x-license-api-key"] || "").trim();
  if (!provided || provided !== expected) {
    res.status(403).json({ message: "Invalid license api key." });
    return;
  }
  next();
};

const formatLicenseKey = (raw) =>
  String(raw || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 32);

const generateLicenseKey = ({ suffix } = {}) => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const keySuffix = suffix ? normalizeKeySuffix(suffix) : "";
  const suffixLength = keySuffix ? keySuffix.length : 0;
  const prefixLength = Math.max(0, 32 - suffixLength);
  const bytes = crypto.randomBytes(32);
  let raw = "";
  for (let i = 0; i < prefixLength; i += 1) {
    raw += chars[bytes[i] % chars.length];
  }
  raw = `${raw}${keySuffix}`.slice(0, 32);
  const normalized = normalizeLicenseKey(raw);
  return { raw: normalized, formatted: formatLicenseKey(normalized) };
};

const isPaidStatus = (status) => {
  const value = String(status || "").toUpperCase();
  return value === "PAID" || value === "SUCCESS" || value === "COMPLETE" || value === "COMPLETED";
};

const createIntaSendCheckout = async ({ amount, currency, email, phone, apiRef, description }) => {
  const { publicKey } = getIntaSendKeys();
  if (!publicKey) {
    throw new Error("IntaSend is not configured. Set INTASEND_PUBLISHABLE_KEY.");
  }
  const baseUrl = getIntaSendBaseUrl();
  const endpoint = getIntaSendCheckoutEndpoint();
  const redirectUrl = String(process.env.INTASEND_REDIRECT_URL || "").trim();
  const callbackUrl = String(process.env.INTASEND_CALLBACK_URL || "").trim();

  const requestBody = {
    public_key: publicKey,
    amount: Number(amount || 0),
    currency: String(currency || "KES").toUpperCase(),
    api_ref: apiRef,
    comment: description || "MediLink HMIS License",
  };

  if (email) requestBody.email = email;
  const normalizedPhone = normalizePhone(phone);
  if (normalizedPhone) requestBody.phone_number = normalizedPhone;
  if (redirectUrl) requestBody.redirect_url = redirectUrl;
  if (callbackUrl) requestBody.callback_url = callbackUrl;

  const response = await fetch(`${baseUrl}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-IntaSend-Public-API-Key": publicKey,
    },
    body: JSON.stringify(requestBody),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      data?.message || data?.detail || data?.error || "Failed to initialize IntaSend checkout.";
    throw new Error(message);
  }

  const checkoutUrl =
    data?.url ||
    data?.checkout_url ||
    data?.invoice?.url ||
    data?.invoice_url ||
    data?.data?.url ||
    null;
  const invoiceId =
    data?.invoice?.invoice_id || data?.invoice_id || data?.checkout_id || data?.id || null;

  return { checkoutUrl, invoiceId, raw: data };
};

const computeNextRunAt = ({ frequency, timeOfDay, dayOfWeek, dayOfMonth, fromDate }) => {
  const parsed = parseTimeOfDay(timeOfDay);
  if (!parsed) {
    throw new Error("Invalid time_of_day. Use HH:MM.");
  }
  const base = new Date(fromDate);
  const { hours, minutes } = parsed;

  if (frequency === "daily") {
    const candidate = new Date(base);
    candidate.setHours(hours, minutes, 0, 0);
    if (candidate <= base) {
      candidate.setDate(candidate.getDate() + 1);
    }
    return candidate;
  }

  if (frequency === "weekly") {
    if (dayOfWeek === undefined || dayOfWeek === null || Number.isNaN(Number(dayOfWeek))) {
      throw new Error("day_of_week is required for weekly recurrence.");
    }
    const targetDow = Number(dayOfWeek);
    const candidate = new Date(base);
    candidate.setHours(hours, minutes, 0, 0);
    const currentDow = candidate.getDay();
    let diff = targetDow - currentDow;
    if (diff < 0 || (diff === 0 && candidate <= base)) {
      diff += 7;
    }
    candidate.setDate(candidate.getDate() + diff);
    return candidate;
  }

  if (frequency === "monthly") {
    if (dayOfMonth === undefined || dayOfMonth === null || Number.isNaN(Number(dayOfMonth))) {
      throw new Error("day_of_month is required for monthly recurrence.");
    }
    const targetDom = Math.max(1, Math.min(31, Number(dayOfMonth)));
    const year = base.getFullYear();
    const month = base.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const dom = Math.min(targetDom, daysInMonth);
    let candidate = new Date(year, month, dom, hours, minutes, 0, 0);
    if (candidate <= base) {
      const nextMonth = new Date(year, month + 1, 1);
      const nextDays = new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0).getDate();
      const nextDom = Math.min(targetDom, nextDays);
      candidate = new Date(nextMonth.getFullYear(), nextMonth.getMonth(), nextDom, hours, minutes, 0, 0);
    }
    return candidate;
  }

  throw new Error("Invalid frequency.");
};

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/auth/register", async (req, res) => {
  const { email, password, first_name, last_name, phone, occupation } = req.body || {};
  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!normalizedEmail || !password) {
    res.status(400).json({ message: "Email and password are required." });
    return;
  }
  if (!first_name || !last_name || !phone || !occupation) {
    res.status(400).json({ message: "First name, last name, phone, and occupation are required." });
    return;
  }
  if (String(password).length < 6) {
    res.status(400).json({ message: "Password must be at least 6 characters." });
    return;
  }

  const existing = await pool.query("SELECT id FROM site_users WHERE email = $1", [normalizedEmail]);
  if (existing.rowCount) {
    res.status(409).json({ message: "Email already registered." });
    return;
  }

  const role = isAdminEmail(normalizedEmail) ? "admin" : "user";
  const passwordHash = await hashPassword(password);

  const insert = await pool.query(
    `INSERT INTO site_users
      (email, password_hash, role, first_name, last_name, phone, occupation, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
     RETURNING id, email, role, first_name, last_name, phone, occupation`,
    [normalizedEmail, passwordHash, role, first_name, last_name, phone, occupation],
  );

  const user = pickUser(insert.rows[0]);
  const token = signToken(user);
  res.json({ token, user });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body || {};
  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!normalizedEmail || !password) {
    res.status(400).json({ message: "Email and password are required." });
    return;
  }

  const { rows } = await pool.query(
    `SELECT id, email, role, first_name, last_name, phone, occupation, password_hash, is_active, deleted_at
     FROM site_users
     WHERE email = $1`,
    [normalizedEmail],
  );
  if (!rows.length) {
    res.status(401).json({ message: "Invalid credentials." });
    return;
  }
  const userRow = rows[0];
  if (userRow.deleted_at || !userRow.is_active) {
    res.status(403).json({ message: "Account is disabled. Contact support." });
    return;
  }
  const ok = await verifyPassword(password, userRow.password_hash);
  if (!ok) {
    res.status(401).json({ message: "Invalid credentials." });
    return;
  }

  await pool.query("UPDATE site_users SET last_login_at = NOW() WHERE id = $1", [userRow.id]);

  const user = pickUser(userRow);
  const token = signToken(user);
  res.json({ token, user });
});

app.get("/api/auth/me", authMiddleware, async (req, res) => {
  const { rows } = await pool.query(
    `SELECT id, email, role, first_name, last_name, phone, occupation
     FROM site_users
     WHERE id = $1`,
    [req.user.id],
  );
  if (!rows.length) {
    res.status(404).json({ message: "User not found." });
    return;
  }
  res.json({ user: pickUser(rows[0]) });
});

app.get("/api/marketing-settings", async (_req, res) => {
  const { rows } = await pool.query("SELECT * FROM marketing_settings WHERE id = 1");
  res.json(rows[0] || null);
});

app.get("/api/faqs", async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT id, question, answer, order_index, is_active
     FROM faqs
     WHERE is_active = TRUE
     ORDER BY order_index ASC, created_at DESC`,
  );
  res.json(rows);
});

app.post("/api/demo-requests", authMiddleware, async (req, res) => {
  const { name, hospital, email, phone, message, interest } = req.body || {};
  if (!name || !hospital || !email) {
    res.status(400).json({ message: "Name, hospital, and email are required." });
    return;
  }
  const insert = await pool.query(
    `INSERT INTO demo_requests
      (name, hospital, email, phone, message, interest, status, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, 'pending', NOW())
     RETURNING id`,
    [
      String(name).trim(),
      String(hospital).trim(),
      String(email).trim(),
      phone ? String(phone).trim() : null,
      message ? String(message).trim() : null,
      interest ? String(interest).trim() : null,
    ],
  );
  res.json({ id: insert.rows[0].id });
});

app.post("/api/page-events", async (req, res) => {
  const { path, referrer, user_agent } = req.body || {};
  if (!path) {
    res.status(400).json({ message: "Path is required." });
    return;
  }
  await pool.query(
    `INSERT INTO page_events (path, referrer, user_agent, created_at)
     VALUES ($1, $2, $3, NOW())`,
    [String(path), referrer || null, user_agent || null],
  );
  res.json({ ok: true });
});

app.get("/api/blog", async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT id, title, slug, excerpt, content, cover_image_url, author_name, published_at, created_at
     FROM blog_posts
     WHERE published = true
     ORDER BY COALESCE(published_at, created_at) DESC`,
  );
  res.json(rows);
});

app.get("/api/blog/:slug", async (req, res) => {
  const { slug } = req.params;
  const { rows } = await pool.query(
    `SELECT id, title, slug, excerpt, content, cover_image_url, author_name, published_at, created_at
     FROM blog_posts
     WHERE slug = $1 AND published = true
     LIMIT 1`,
    [slug],
  );
  if (!rows.length) {
    res.status(404).json({ message: "Post not found." });
    return;
  }
  res.json(rows[0]);
});

app.post("/api/developer-requests", authMiddleware, async (req, res) => {
  const { organization, role, use_case, integration_type, expected_volume, timeline, name, email } = req.body || {};
  if (!organization || !use_case) {
    res.status(400).json({ message: "Organization and use case are required." });
    return;
  }

  const user = await pool.query(
    `SELECT id, email, first_name, last_name FROM site_users WHERE id = $1`,
    [req.user.id],
  );
  if (!user.rows.length) {
    res.status(404).json({ message: "User not found." });
    return;
  }
  const userRow = user.rows[0];
  const fallbackName = [userRow.first_name, userRow.last_name].filter(Boolean).join(" ").trim();

  const insert = await pool.query(
    `INSERT INTO developer_requests
      (user_id, name, email, organization, role, use_case, integration_type, expected_volume, timeline, status, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'new', NOW())
     RETURNING id`,
    [
      req.user.id,
      (name || fallbackName || "Developer").trim(),
      (email || userRow.email || "").trim(),
      String(organization).trim(),
      role ? String(role).trim() : null,
      String(use_case).trim(),
      integration_type ? String(integration_type).trim() : null,
      expected_volume ? String(expected_volume).trim() : null,
      timeline ? String(timeline).trim() : null,
    ],
  );
  res.json({ id: insert.rows[0].id });
});

app.post("/api/license-requests", authMiddleware, async (req, res) => {
  const {
    organization,
    facility_size,
    contact_name,
    contact_email,
    contact_phone,
    request_type,
    plan_name,
    modules,
  } = req.body || {};

  if (!organization) {
    res.status(400).json({ message: "Organization is required." });
    return;
  }

  const user = await pool.query(
    `SELECT id, email, first_name, last_name FROM site_users WHERE id = $1`,
    [req.user.id],
  );
  if (!user.rows.length) {
    res.status(404).json({ message: "User not found." });
    return;
  }

  const userRow = user.rows[0];
  const fallbackName = [userRow.first_name, userRow.last_name].filter(Boolean).join(" ").trim();
  const normalizedType =
    request_type === "plan" || request_type === "modules" ? request_type : "modules";

  const rawModules = Array.isArray(modules) ? modules : [];
  const sanitizedModules = rawModules
    .filter((item) => item && typeof item === "object")
    .map((item) => ({
      id: String(item.id || "").slice(0, 64),
      name: String(item.name || "").slice(0, 120),
      price: Number(item.price || 0),
    }))
    .filter((item) => item.name);

  if (normalizedType === "modules" && sanitizedModules.length === 0) {
    res.status(400).json({ message: "Select at least one module." });
    return;
  }

  const moduleCount = sanitizedModules.length;
  const estimatedTotal = sanitizedModules.reduce(
    (sum, item) => sum + (Number.isFinite(item.price) ? item.price : 0),
    0,
  );

  const insert = await pool.query(
    `INSERT INTO license_requests
      (user_id, organization, facility_size, contact_name, contact_email, contact_phone,
       request_type, plan_name, modules, module_count, estimated_total, status, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10, $11, 'submitted', NOW())
     RETURNING id`,
    [
      req.user.id,
      String(organization).trim(),
      facility_size ? String(facility_size).trim() : null,
      (contact_name || fallbackName || "Facility Admin").trim(),
      (contact_email || userRow.email || "").trim(),
      contact_phone ? String(contact_phone).trim() : null,
      normalizedType,
      plan_name ? String(plan_name).trim() : null,
      sanitizedModules.length ? JSON.stringify(sanitizedModules) : null,
      moduleCount || null,
      estimatedTotal || null,
    ],
  );

  res.json({ id: insert.rows[0].id });
});

app.get("/api/license-requests/me", authMiddleware, async (req, res) => {
  const { rows } = await pool.query(
    `SELECT *
     FROM license_requests
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT 10`,
    [req.user.id],
  );
  res.json(rows);
});

app.get("/api/hmis/licenses/me", authMiddleware, async (req, res) => {
  const user = await pool.query(`SELECT id, email FROM site_users WHERE id = $1 AND deleted_at IS NULL LIMIT 1`, [
    req.user.id,
  ]);
  const userRow = user.rows[0] || null;
  if (!userRow) {
    res.status(404).json({ message: "User not found." });
    return;
  }

  const reqIds = await pool.query(`SELECT id FROM license_requests WHERE user_id = $1`, [req.user.id]);
  const requestIds = reqIds.rows.map((r) => r.id).filter(Boolean);

  const { rows } = await pool.query(
    `SELECT id, facility_code, key_suffix, facility_location, status, expires_at, seat_limit, enabled_module_ids,
            issued_to_org, issued_to_email, admin_note, created_at, updated_at, license_key_enc
     FROM hmis_licenses
     WHERE (issued_to_user_id = $1)
        OR (issued_to_email IS NOT NULL AND issued_to_email = $2)
        OR (${requestIds.length ? "license_request_id = ANY($3::uuid[])" : "FALSE"})
     ORDER BY created_at DESC
     LIMIT 50`,
    requestIds.length ? [req.user.id, userRow.email, requestIds] : [req.user.id, userRow.email],
  );

  const canDecrypt = (() => {
    try {
      requireLicenseKeyEncryptionKey();
      return true;
    } catch {
      return false;
    }
  })();

  const out = rows.map((r) => {
    let licenseKey = null;
    if (canDecrypt && r.license_key_enc) {
      try {
        licenseKey = normalizeLicenseKey(decryptLicenseKey({ payload: r.license_key_enc }));
      } catch {
        licenseKey = null;
      }
    }
    // don't leak the encrypted payload
    const { license_key_enc: _ignored, ...rest } = r;
    return { ...rest, licenseKey };
  });

  res.json(out);
});

app.post("/api/payments/intasend/checkout", authMiddleware, async (req, res) => {
  const { license_request_id } = req.body || {};
  if (!license_request_id) {
    res.status(400).json({ message: "license_request_id is required." });
    return;
  }

  const { rows } = await pool.query(
    `SELECT *
     FROM license_requests
     WHERE id = $1 AND user_id = $2
     LIMIT 1`,
    [license_request_id, req.user.id],
  );
  if (!rows.length) {
    res.status(404).json({ message: "License request not found." });
    return;
  }

  const request = rows[0];
  const amount = Number(request.estimated_total || 0);
  if (!Number.isFinite(amount) || amount <= 0) {
    res.status(400).json({ message: "Invalid request total. Please select modules first." });
    return;
  }

  const apiRef = `LIC-${String(request.id).slice(0, 8)}-${Date.now()}`;
  try {
    const checkout = await createIntaSendCheckout({
      amount,
      currency: "KES",
      email: request.contact_email,
      phone: request.contact_phone,
      apiRef,
      description: `MediLink HMIS License (${request.organization})`,
    });

    await pool.query(
      `UPDATE license_requests
       SET payment_ref = $1,
           payment_url = $2,
           payment_gateway = 'intasend',
           payment_status = 'initiated',
           payment_payload = $3::jsonb,
           status = CASE WHEN status = 'submitted' THEN 'invoice_sent' ELSE status END,
           updated_at = NOW()
       WHERE id = $4`,
      [apiRef, checkout.checkoutUrl, JSON.stringify(checkout.raw || {}), request.id],
    );

    res.json({
      checkout_url: checkout.checkoutUrl,
      invoice_id: checkout.invoiceId,
      api_ref: apiRef,
    });
  } catch (err) {
    res.status(400).json({ message: err?.message || "Failed to create IntaSend checkout." });
  }
});

app.post("/api/payments/intasend/webhook", async (req, res) => {
  const status = extractIntaSendStatus(req.body);
  const apiRef = extractIntaSendRef(req.body);
  if (!apiRef) {
    res.status(400).json({ message: "Missing api_ref." });
    return;
  }

  const paid = isPaidStatus(status);
  const updates = [];
  const values = [];
  let idx = 1;
  updates.push(`payment_status = $${idx++}`);
  values.push(String(status || "PENDING"));
  updates.push(`payment_payload = $${idx++}::jsonb`);
  values.push(JSON.stringify(req.body || {}));
  if (paid) {
    updates.push("status = 'paid'");
    updates.push("paid_at = NOW()");
  }
  updates.push("updated_at = NOW()");
  values.push(apiRef);

  await pool.query(
    `UPDATE license_requests
     SET ${updates.join(", ")}
     WHERE payment_ref = $${idx}`,
    values,
  );

  res.json({ ok: true });
});

app.get("/api/announcements", authMiddleware, async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT id, title, body, audience, pinned, created_at
     FROM announcements
     ORDER BY pinned DESC, created_at DESC
     LIMIT 200`,
  );
  res.json(rows);
});

app.get("/api/notifications", authMiddleware, async (req, res) => {
  const { rows } = await pool.query(
    `SELECT id, title, body, type, created_at, read_at, scheduled_at
     FROM user_notifications
     WHERE user_id = $1
       AND (scheduled_at IS NULL OR scheduled_at <= NOW())
     ORDER BY created_at DESC
     LIMIT 200`,
    [req.user.id],
  );
  res.json(rows);
});

app.patch("/api/notifications/:id/read", authMiddleware, async (req, res) => {
  const { id } = req.params;
  const result = await pool.query(
    `UPDATE user_notifications
     SET read_at = NOW()
     WHERE id = $1 AND user_id = $2
     RETURNING id`,
    [id, req.user.id],
  );
  if (!result.rowCount) {
    res.status(404).json({ message: "Notification not found." });
    return;
  }
  res.json({ ok: true });
});

app.get("/api/developer-requests/me", authMiddleware, async (req, res) => {
  const { rows } = await pool.query(
    `SELECT *
     FROM developer_requests
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT 1`,
    [req.user.id],
  );
  res.json(rows[0] || null);
});

app.get("/api/hmis/modules", async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT id, key, name, description, category, price_kes, active, sort_order
     FROM hmis_modules
     WHERE active = TRUE
     ORDER BY sort_order ASC, id ASC`,
  );
  res.json(rows);
});

app.get("/api/hmis/pricing", async (_req, res) => {
  const plans = await pool.query(
    `SELECT key, name, price_kes, billing_period, description, features, highlight, enterprise, active, sort_order
     FROM hmis_pricing_plans
     WHERE active = TRUE
     ORDER BY sort_order ASC, key ASC`,
  );
  const modules = await pool.query(
    `SELECT id, key, name, description, category, price_kes, active, sort_order
     FROM hmis_modules
     WHERE active = TRUE
     ORDER BY sort_order ASC, id ASC`,
  );
  res.json({
    plans: plans.rows,
    modules: modules.rows,
  });
});

app.post("/api/hmis/licenses/verify", requireHmisProviderKey, async (req, res) => {
  const facilityCode = normalizeFacilityCode(req.body?.facilityCode);
  const licenseKey = normalizeLicenseKey(req.body?.licenseKey);
  if (!facilityCode || !licenseKey) {
    res.status(400).json({ message: "facilityCode and licenseKey are required." });
    return;
  }

  const license = await pool.query(
    `SELECT id, facility_code, license_key_hash, status, expires_at, seat_limit, enabled_module_ids
     FROM hmis_licenses
     WHERE facility_code = $1
     LIMIT 1`,
    [facilityCode],
  );
  if (!license.rows.length) {
    res.status(400).json({ message: "License not found." });
    return;
  }
  const row = license.rows[0];

  if (String(row.status) === "REVOKED") {
    res.status(400).json({ message: "License revoked.", status: "REVOKED", valid: false });
    return;
  }

  const expired = new Date(row.expires_at).getTime() < Date.now();
  if (expired) {
    await pool.query(`UPDATE hmis_licenses SET status = 'EXPIRED', updated_at = NOW() WHERE id = $1`, [
      row.id,
    ]);
    res.status(400).json({
      message: "License expired.",
      status: "EXPIRED",
      valid: false,
      expiresAt: row.expires_at,
    });
    return;
  }

  const ok = await verifyPassword(licenseKey, row.license_key_hash);
  if (!ok) {
    res.status(400).json({ message: "Invalid license key.", status: "INVALID", valid: false });
    return;
  }

  const activeDevices = await pool.query(
    `SELECT COUNT(*)::int AS count
     FROM hmis_license_devices
     WHERE license_id = $1 AND status = 'ACTIVE'`,
    [row.id],
  );

  res.json({
    valid: true,
    status: "ACTIVE",
    facilityCode: row.facility_code,
    licenseId: row.id,
    expiresAt: row.expires_at,
    deviceSeatLimit: row.seat_limit,
    activeDeviceCount: activeDevices.rows[0]?.count ?? 0,
    enabledModuleIds: row.enabled_module_ids || [],
  });
});

app.get("/api/hmis/licenses/status", requireHmisProviderKey, async (req, res) => {
  const facilityCode = normalizeFacilityCode(req.query?.facilityCode);
  const licenseId = String(req.query?.licenseId || "").trim();
  if (!facilityCode || !licenseId) {
    res.status(400).json({ message: "facilityCode and licenseId are required." });
    return;
  }

  const license = await pool.query(
    `SELECT id, facility_code, status, expires_at, seat_limit, enabled_module_ids
     FROM hmis_licenses
     WHERE id = $1 AND facility_code = $2
     LIMIT 1`,
    [licenseId, facilityCode],
  );
  if (!license.rows.length) {
    res.status(400).json({ message: "License not found." });
    return;
  }
  const row = license.rows[0];
  const expired = new Date(row.expires_at).getTime() < Date.now();
  const revoked = String(row.status) === "REVOKED";
  const valid = !revoked && !expired && String(row.status) === "ACTIVE";
  const status = revoked ? "REVOKED" : expired ? "EXPIRED" : valid ? "ACTIVE" : String(row.status || "INACTIVE");

  if (expired && String(row.status) !== "EXPIRED") {
    await pool.query(`UPDATE hmis_licenses SET status = 'EXPIRED', updated_at = NOW() WHERE id = $1`, [
      row.id,
    ]);
  }

  const activeDevices = await pool.query(
    `SELECT COUNT(*)::int AS count
     FROM hmis_license_devices
     WHERE license_id = $1 AND status = 'ACTIVE'`,
    [row.id],
  );

  res.json({
    valid,
    status,
    facilityCode: row.facility_code,
    licenseId: row.id,
    expiresAt: row.expires_at,
    deviceSeatLimit: row.seat_limit,
    activeDeviceCount: activeDevices.rows[0]?.count ?? 0,
    enabledModuleIds: row.enabled_module_ids || [],
  });
});

app.post("/api/hmis/licenses/devices/register", requireHmisProviderKey, async (req, res) => {
  const facilityCode = normalizeFacilityCode(req.body?.facilityCode);
  const licenseId = String(req.body?.licenseId || "").trim();
  const fingerprint = String(req.body?.fingerprint || "").trim();
  const label = req.body?.label ? String(req.body.label).trim().slice(0, 160) : null;
  const metadata = req.body?.metadata && typeof req.body.metadata === "object" ? req.body.metadata : null;

  if (!facilityCode || !licenseId || !fingerprint) {
    res.status(400).json({ message: "facilityCode, licenseId and fingerprint are required." });
    return;
  }

  const license = await pool.query(
    `SELECT id, facility_code, status, expires_at, seat_limit
     FROM hmis_licenses
     WHERE id = $1 AND facility_code = $2
     LIMIT 1`,
    [licenseId, facilityCode],
  );
  if (!license.rows.length) {
    res.status(400).json({ message: "License not found." });
    return;
  }
  const row = license.rows[0];
  const expired = new Date(row.expires_at).getTime() < Date.now();
  if (String(row.status) !== "ACTIVE" || expired) {
    res.status(403).json({ message: "License inactive or expired." });
    return;
  }

  const existing = await pool.query(
    `SELECT id, status
     FROM hmis_license_devices
     WHERE license_id = $1 AND fingerprint = $2
     LIMIT 1`,
    [row.id, fingerprint],
  );

  if (existing.rows.length) {
    const device = existing.rows[0];
    if (String(device.status) === "REVOKED") {
      res.status(403).json({ message: "Device is revoked." });
      return;
    }
    await pool.query(
      `UPDATE hmis_license_devices
       SET label = COALESCE($1, label),
           metadata = COALESCE($2::jsonb, metadata),
           last_seen_at = NOW()
       WHERE id = $3`,
      [label, metadata ? JSON.stringify(metadata) : null, device.id],
    );
  } else {
    const activeDevices = await pool.query(
      `SELECT COUNT(*)::int AS count
       FROM hmis_license_devices
       WHERE license_id = $1 AND status = 'ACTIVE'`,
      [row.id],
    );
    const count = activeDevices.rows[0]?.count ?? 0;
    if (count >= Number(row.seat_limit || 0)) {
      res.status(403).json({ message: "Device seat limit reached." });
      return;
    }
    await pool.query(
      `INSERT INTO hmis_license_devices (license_id, fingerprint, label, status, metadata, registered_at, last_seen_at)
       VALUES ($1, $2, $3, 'ACTIVE', $4::jsonb, NOW(), NOW())`,
      [row.id, fingerprint, label, metadata ? JSON.stringify(metadata) : null],
    );
  }

  res.json({ ok: true });
});

app.get("/api/hmis/licenses/devices", requireHmisProviderKey, async (req, res) => {
  const facilityCode = normalizeFacilityCode(req.query?.facilityCode);
  const licenseId = String(req.query?.licenseId || "").trim();
  const status = String(req.query?.status || "").trim().toUpperCase() || null;
  if (!facilityCode || !licenseId) {
    res.status(400).json({ message: "facilityCode and licenseId are required." });
    return;
  }

  const license = await pool.query(
    `SELECT id
     FROM hmis_licenses
     WHERE id = $1 AND facility_code = $2
     LIMIT 1`,
    [licenseId, facilityCode],
  );
  if (!license.rows.length) {
    res.status(400).json({ message: "License not found." });
    return;
  }

  const values = [licenseId];
  let where = "WHERE license_id = $1";
  if (status === "ACTIVE" || status === "REVOKED") {
    where += " AND status = $2";
    values.push(status);
  }
  const { rows } = await pool.query(
    `SELECT fingerprint, label, status, last_seen_at, registered_at, metadata
     FROM hmis_license_devices
     ${where}
     ORDER BY registered_at DESC
     LIMIT 1000`,
    values,
  );
  res.json(rows);
});

app.get("/api/admin/overview", authMiddleware, requireAdmin, async (_req, res) => {
  const users = await pool.query("SELECT COUNT(*)::int AS count FROM site_users WHERE deleted_at IS NULL");
  const demoPending = await pool.query(
    "SELECT COUNT(*)::int AS count FROM demo_requests WHERE status = 'pending'",
  );
  const devPending = await pool.query(
    "SELECT COUNT(*)::int AS count FROM developer_requests WHERE status IN ('new','reviewing')",
  );
  const licensePending = await pool.query(
    "SELECT COUNT(*)::int AS count FROM license_requests WHERE status IN ('submitted','reviewing','invoice_sent')",
  );
  const pageViews = await pool.query(
    "SELECT COUNT(*)::int AS count FROM page_events WHERE created_at >= NOW() - INTERVAL '7 days'",
  );
  const blogPosts = await pool.query("SELECT COUNT(*)::int AS count FROM blog_posts");

  res.json({
    users: users.rows[0].count,
    pendingRequests:
      demoPending.rows[0].count + devPending.rows[0].count + licensePending.rows[0].count,
    pageViews7d: pageViews.rows[0].count,
    blogPosts: blogPosts.rows[0].count,
    licenseRequestsPending: licensePending.rows[0].count,
  });
});

app.get("/api/admin/license-requests", authMiddleware, requireAdmin, async (req, res) => {
  const { status } = req.query || {};
  const normalized =
    status && status !== "all"
      ? String(status).trim().toLowerCase()
      : null;
  const allowed = ["submitted", "reviewing", "approved", "declined", "invoice_sent", "paid"];
  const values = [];
  let where = "";
  if (normalized && allowed.includes(normalized)) {
    where = "WHERE status = $1";
    values.push(normalized);
  }
  const { rows } = await pool.query(
    `SELECT *
     FROM license_requests
     ${where}
     ORDER BY created_at DESC
     LIMIT 500`,
    values,
  );
  res.json(rows);
});

app.patch("/api/admin/license-requests/:id", authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const payload = req.body || {};
  const allowed = ["status", "admin_note"];
  const updates = [];
  const values = [];
  let idx = 1;
  for (const key of allowed) {
    if (payload[key] !== undefined) {
      updates.push(`${key} = $${idx++}`);
      values.push(payload[key]);
    }
  }
  if (!updates.length) {
    res.status(400).json({ message: "No updates supplied." });
    return;
  }
  updates.push(`updated_at = NOW()`);
  values.push(id);
  await pool.query(`UPDATE license_requests SET ${updates.join(", ")} WHERE id = $${idx}`, values);
  res.json({ ok: true });
});

app.get("/api/license-requests/:id/messages", authMiddleware, async (req, res) => {
  const requestId = String(req.params.id || "").trim();
  if (!requestId) {
    res.status(400).json({ message: "Invalid request id." });
    return;
  }

  const owned = await pool.query(`SELECT id FROM license_requests WHERE id = $1 AND user_id = $2 LIMIT 1`, [
    requestId,
    req.user.id,
  ]);
  if (!owned.rowCount) {
    res.status(404).json({ message: "License request not found." });
    return;
  }

  const { rows } = await pool.query(
    `SELECT id, sender_role, message, created_at
     FROM license_request_messages
     WHERE request_id = $1
     ORDER BY created_at ASC
     LIMIT 500`,
    [requestId],
  );
  res.json(rows);
});

app.post("/api/license-requests/:id/messages", authMiddleware, async (req, res) => {
  const requestId = String(req.params.id || "").trim();
  const message = String(req.body?.message || "").trim();
  if (!requestId) {
    res.status(400).json({ message: "Invalid request id." });
    return;
  }
  if (!message) {
    res.status(400).json({ message: "Message is required." });
    return;
  }
  if (message.length > 2000) {
    res.status(400).json({ message: "Message too long (max 2000 characters)." });
    return;
  }

  const owned = await pool.query(`SELECT id FROM license_requests WHERE id = $1 AND user_id = $2 LIMIT 1`, [
    requestId,
    req.user.id,
  ]);
  if (!owned.rowCount) {
    res.status(404).json({ message: "License request not found." });
    return;
  }

  const insert = await pool.query(
    `INSERT INTO license_request_messages (request_id, sender_user_id, sender_role, message, created_at)
     VALUES ($1, $2, 'user', $3, NOW())
     RETURNING id, sender_role, message, created_at`,
    [requestId, req.user.id, message],
  );
  res.json(insert.rows[0]);
});

app.get("/api/admin/license-requests/:id/messages", authMiddleware, requireAdmin, async (req, res) => {
  const requestId = String(req.params.id || "").trim();
  if (!requestId) {
    res.status(400).json({ message: "Invalid request id." });
    return;
  }
  const exists = await pool.query(`SELECT id FROM license_requests WHERE id = $1 LIMIT 1`, [requestId]);
  if (!exists.rowCount) {
    res.status(404).json({ message: "License request not found." });
    return;
  }
  const { rows } = await pool.query(
    `SELECT id, sender_role, message, created_at
     FROM license_request_messages
     WHERE request_id = $1
     ORDER BY created_at ASC
     LIMIT 500`,
    [requestId],
  );
  res.json(rows);
});

app.post("/api/admin/license-requests/:id/messages", authMiddleware, requireAdmin, async (req, res) => {
  const requestId = String(req.params.id || "").trim();
  const message = String(req.body?.message || "").trim();
  if (!requestId) {
    res.status(400).json({ message: "Invalid request id." });
    return;
  }
  if (!message) {
    res.status(400).json({ message: "Message is required." });
    return;
  }
  if (message.length > 2000) {
    res.status(400).json({ message: "Message too long (max 2000 characters)." });
    return;
  }
  const exists = await pool.query(`SELECT id FROM license_requests WHERE id = $1 LIMIT 1`, [requestId]);
  if (!exists.rowCount) {
    res.status(404).json({ message: "License request not found." });
    return;
  }
  const insert = await pool.query(
    `INSERT INTO license_request_messages (request_id, sender_user_id, sender_role, message, created_at)
     VALUES ($1, $2, 'admin', $3, NOW())
     RETURNING id, sender_role, message, created_at`,
    [requestId, req.user?.id || null, message],
  );
  res.json(insert.rows[0]);
});

app.get("/api/admin/hmis/modules", authMiddleware, requireAdmin, async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT id, key, name, description, category, price_kes, active, sort_order, created_at, updated_at
     FROM hmis_modules
     ORDER BY sort_order ASC, id ASC`,
  );
  res.json(rows);
});

app.patch("/api/admin/hmis/modules/:id", authMiddleware, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id) || id <= 0) {
    res.status(400).json({ message: "Invalid module id." });
    return;
  }
  const payload = req.body || {};
  const allowed = ["name", "description", "category", "price_kes", "active", "sort_order"];
  const updates = [];
  const values = [];
  let idx = 1;
  for (const key of allowed) {
    if (payload[key] !== undefined) {
      updates.push(`${key} = $${idx++}`);
      values.push(payload[key]);
    }
  }
  if (!updates.length) {
    res.status(400).json({ message: "No updates supplied." });
    return;
  }
  updates.push(`updated_at = NOW()`);
  values.push(id);
  const { rows } = await pool.query(
    `UPDATE hmis_modules SET ${updates.join(", ")} WHERE id = $${idx} RETURNING *`,
    values,
  );
  res.json(rows[0] || null);
});

app.get("/api/admin/hmis/plans", authMiddleware, requireAdmin, async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT key, name, price_kes, billing_period, description, features, highlight, enterprise, active, sort_order
     FROM hmis_pricing_plans
     ORDER BY sort_order ASC, key ASC`,
  );
  res.json(rows);
});

app.patch("/api/admin/hmis/plans/:key", authMiddleware, requireAdmin, async (req, res) => {
  const planKey = String(req.params.key || "").trim().toLowerCase();
  if (!planKey) {
    res.status(400).json({ message: "Invalid plan key." });
    return;
  }
  const payload = req.body || {};
  const allowed = [
    "name",
    "price_kes",
    "billing_period",
    "description",
    "features",
    "highlight",
    "enterprise",
    "active",
    "sort_order",
  ];
  const updates = [];
  const values = [];
  let idx = 1;
  for (const key of allowed) {
    if (payload[key] !== undefined) {
      if (key === "features") {
        updates.push(`${key} = $${idx++}::jsonb`);
        values.push(JSON.stringify(payload[key] || []));
        continue;
      }
      updates.push(`${key} = $${idx++}`);
      values.push(payload[key]);
    }
  }
  if (!updates.length) {
    res.status(400).json({ message: "No updates supplied." });
    return;
  }
  updates.push(`updated_at = NOW()`);
  values.push(planKey);
  const { rows } = await pool.query(
    `UPDATE hmis_pricing_plans SET ${updates.join(", ")} WHERE key = $${idx} RETURNING *`,
    values,
  );
  res.json(rows[0] || null);
});

app.get("/api/admin/hmis/licenses", authMiddleware, requireAdmin, async (req, res) => {
  const facilityCode = normalizeFacilityCode(req.query?.facility_code || req.query?.facilityCode || "");
  const includeKey =
    String(req.query?.include_key || req.query?.includeKey || "").trim() === "1";
  const values = [];
  let where = "";
  if (facilityCode) {
    where = "WHERE facility_code = $1";
    values.push(facilityCode);
  }
  if (includeKey) {
    try {
      requireLicenseKeyEncryptionKey();
    } catch (e) {
      res.status(500).json({
        message:
          e?.message ||
          "HMIS license key encryption is not configured. Set HMIS_LICENSE_KEY_ENCRYPTION_KEY (base64 32 bytes).",
      });
      return;
    }
  }
  const { rows } = await pool.query(
    `SELECT id, facility_code, key_suffix, facility_location, status, expires_at, seat_limit, enabled_module_ids, issued_to_org, issued_to_email, admin_note, created_at, updated_at
            ${includeKey ? ", license_key_enc" : ""}
     FROM hmis_licenses
     ${where}
     ORDER BY created_at DESC
     LIMIT 200`,
    values,
  );
  if (!includeKey) {
    res.json(rows);
    return;
  }

  const out = rows.map((row) => {
    let licenseKey = null;
    if (row.license_key_enc) {
      try {
        licenseKey = normalizeLicenseKey(decryptLicenseKey({ payload: row.license_key_enc }));
      } catch {
        licenseKey = null;
      }
    }
    const { license_key_enc: _ignored, ...rest } = row;
    return { ...rest, licenseKey };
  });

  res.json(out);
});

app.post("/api/admin/hmis/licenses", authMiddleware, requireAdmin, async (req, res) => {
  const payload = req.body || {};
  const facilityCode = normalizeFacilityCode(payload.facilityCode || payload.facility_code);
  if (!facilityCode) {
    res.status(400).json({ message: "facilityCode is required." });
    return;
  }

  const keySuffix = normalizeKeySuffix(payload.keySuffix || payload.key_suffix || payload.hospitalCode || payload.hospital_code);
  if (!keySuffix || keySuffix.length !== 4) {
    res.status(400).json({ message: "hospitalCode (4 characters) is required." });
    return;
  }

  const seatLimit = Math.max(1, Math.min(500, Number(payload.seatLimit || payload.seat_limit || 10)));
  const isDemo = Boolean(payload.demo || payload.isDemo || payload.is_demo);
  const durationDays = isDemo ? 7 : Number(payload.durationDays || payload.duration_days || 30);
  const expiresAt = payload.expiresAt || payload.expires_at;
  const expiry =
    expiresAt && !isDemo
      ? new Date(String(expiresAt))
      : new Date(Date.now() + (Number.isFinite(durationDays) ? durationDays : 30) * 24 * 60 * 60 * 1000);

  if (!Number.isFinite(expiry.getTime())) {
    res.status(400).json({ message: "Invalid expiresAt." });
    return;
  }

  const enabledModuleIds = Array.from(
    new Set(
      (Array.isArray(payload.enabledModuleIds)
        ? payload.enabledModuleIds
        : Array.isArray(payload.enabled_module_ids)
          ? payload.enabled_module_ids
          : [])
        .map((v) => Number(v))
        .filter((v) => Number.isFinite(v) && v > 0),
    ),
  ).sort((a, b) => a - b);

  const key = generateLicenseKey({ suffix: keySuffix });
  const hash = await hashPassword(key.raw);
  let enc = null;
  try {
    const encrypted = encryptLicenseKey({ licenseKeyRaw: key.raw, aad: facilityCode });
    enc = JSON.stringify(encrypted);
  } catch (e) {
    res.status(500).json({
      message:
        e?.message ||
        "HMIS license key encryption is not configured. Set HMIS_LICENSE_KEY_ENCRYPTION_KEY (base64 32 bytes).",
    });
    return;
  }
  const issuedToOrg = payload.issuedToOrg || payload.issued_to_org || null;
  const issuedToEmail = payload.issuedToEmail || payload.issued_to_email || null;
  const adminNoteRaw = payload.adminNote || payload.admin_note || null;
  const adminNote =
    isDemo && !String(adminNoteRaw || "").toUpperCase().includes("DEMO")
      ? `${adminNoteRaw ? String(adminNoteRaw).trim() : ""}${adminNoteRaw ? " " : ""}[DEMO]`.trim()
      : adminNoteRaw;
  const facilityLocation = payload.facilityLocation || payload.facility_location || payload.location || null;
  const licenseRequestId = payload.licenseRequestId || payload.license_request_id || null;
  const issuedToUserId = payload.issuedToUserId || payload.issued_to_user_id || null;
  const resolvedIssuedUserId = (() => {
    if (issuedToUserId && isUuid(issuedToUserId)) return String(issuedToUserId).trim();
    return null;
  })();
  const resolvedRequestId = (() => {
    if (licenseRequestId && isUuid(licenseRequestId)) return String(licenseRequestId).trim();
    return null;
  })();

  const autoIssuedUserId = (() => {
    const email = issuedToEmail ? String(issuedToEmail).trim().toLowerCase() : "";
    return email ? email : null;
  })();
  let issuedUserIdFinal = resolvedIssuedUserId;
  if (!issuedUserIdFinal && autoIssuedUserId) {
    const userLookup = await pool.query(`SELECT id FROM site_users WHERE email = $1 AND deleted_at IS NULL LIMIT 1`, [
      autoIssuedUserId,
    ]);
    issuedUserIdFinal = userLookup.rows[0]?.id || null;
  }

	 const { rows } = await pool.query(
	    `INSERT INTO hmis_licenses
	      (facility_code, key_suffix, facility_location, license_key_hash, license_key_enc, status, expires_at, seat_limit, enabled_module_ids,
	       issued_to_org, issued_to_email, admin_note, issued_to_user_id, license_request_id, created_by, created_at, updated_at)
	     VALUES ($1, $2, $3, $4, $5, 'ACTIVE', $6, $7, $8, $9, $10, $11, $12, $13, $14, NOW(), NOW())
	     RETURNING id, facility_code, key_suffix, facility_location, status, expires_at, seat_limit, enabled_module_ids`,
	    [
	      facilityCode,
	      keySuffix,
      facilityLocation ? String(facilityLocation).trim() : null,
      hash,
      enc,
      expiry.toISOString(),
      seatLimit,
      enabledModuleIds,
      issuedToOrg ? String(issuedToOrg).trim() : null,
      issuedToEmail ? String(issuedToEmail).trim().toLowerCase() : null,
      adminNote ? String(adminNote).trim() : null,
      issuedUserIdFinal,
      resolvedRequestId,
      req.user?.id || null,
    ],
  );

  res.json({
    ...rows[0],
    licenseKey: key.formatted,
    licenseKeyStored: Boolean(enc),
  });
});

app.get("/api/admin/hmis/licenses/:id/key", authMiddleware, requireAdmin, async (req, res) => {
  const id = String(req.params.id || "").trim();
  if (!id) {
    res.status(400).json({ message: "Invalid license id." });
    return;
  }

  try {
    requireLicenseKeyEncryptionKey();
  } catch (e) {
    res.status(500).json({
      message:
        e?.message ||
        "HMIS license key encryption is not configured. Set HMIS_LICENSE_KEY_ENCRYPTION_KEY (base64 32 bytes).",
    });
    return;
  }

  const { rows } = await pool.query(
    `SELECT id, facility_code, key_suffix, license_key_enc
     FROM hmis_licenses
     WHERE id = $1
     LIMIT 1`,
    [id],
  );
  const row = rows[0] || null;
  if (!row) {
    res.status(404).json({ message: "License not found." });
    return;
  }
  if (!row.license_key_enc) {
    res.status(404).json({
      message:
        "This license was created before encrypted key storage was enabled. Rotate the key once to generate and store a new key.",
      code: "NO_STORED_KEY",
    });
    return;
  }

  try {
    const raw = decryptLicenseKey({ payload: row.license_key_enc });
    const normalized = normalizeLicenseKey(raw);
    res.json({
      id: row.id,
      facility_code: row.facility_code,
      key_suffix: row.key_suffix,
      licenseKey: normalized,
    });
  } catch (e) {
    res.status(500).json({ message: e?.message || "Unable to decrypt stored license key." });
  }
});

app.patch("/api/admin/hmis/licenses/:id", authMiddleware, requireAdmin, async (req, res) => {
  const id = String(req.params.id || "").trim();
  if (!id) {
    res.status(400).json({ message: "Invalid license id." });
    return;
  }
  const payload = req.body || {};

  const rotateKey = Boolean(payload.rotateKey || payload.rotate_key);
  const extendModules = Boolean(payload.extendModules || payload.extend_modules);
  const incomingKeySuffix = normalizeKeySuffix(
    payload.keySuffix || payload.key_suffix || payload.hospitalCode || payload.hospital_code,
  );
  const incomingModuleIds = Array.from(
    new Set(
      (Array.isArray(payload.enabledModuleIds)
        ? payload.enabledModuleIds
        : Array.isArray(payload.enabled_module_ids)
          ? payload.enabled_module_ids
          : [])
        .map((v) => Number(v))
        .filter((v) => Number.isFinite(v) && v > 0),
    ),
  ).sort((a, b) => a - b);

  const allowed = ["status", "expires_at", "seat_limit", "admin_note", "issued_to_org", "issued_to_email", "facility_location"];
  const updates = [];
  const values = [];
  let idx = 1;

  let currentForRotate = null;
  if (rotateKey || (incomingKeySuffix && incomingKeySuffix.length === 4)) {
    try {
      requireLicenseKeyEncryptionKey();
    } catch (e) {
      res.status(500).json({
        message:
          e?.message ||
          "HMIS license key encryption is not configured. Set HMIS_LICENSE_KEY_ENCRYPTION_KEY (base64 32 bytes).",
      });
      return;
    }
    const found = await pool.query(`SELECT facility_code, key_suffix FROM hmis_licenses WHERE id = $1`, [id]);
    currentForRotate = found.rows[0] || null;
    if (!currentForRotate) {
      res.status(404).json({ message: "License not found." });
      return;
    }
  }

  if (incomingKeySuffix !== undefined && String(payload.keySuffix || payload.key_suffix || payload.hospitalCode || payload.hospital_code || "").trim() !== "") {
    if (!incomingKeySuffix || incomingKeySuffix.length !== 4) {
      res.status(400).json({ message: "hospitalCode must be exactly 4 characters." });
      return;
    }
    updates.push(`key_suffix = $${idx++}`);
    values.push(incomingKeySuffix);
  }

  for (const key of allowed) {
    if (payload[key] !== undefined) {
      updates.push(`${key} = $${idx++}`);
      values.push(payload[key]);
    }
  }

  if (payload.expiresAt !== undefined) {
    updates.push(`expires_at = $${idx++}`);
    values.push(payload.expiresAt);
  }
  if (payload.seatLimit !== undefined) {
    updates.push(`seat_limit = $${idx++}`);
    values.push(payload.seatLimit);
  }
  if (payload.adminNote !== undefined) {
    updates.push(`admin_note = $${idx++}`);
    values.push(payload.adminNote);
  }
  if (payload.issuedToOrg !== undefined) {
    updates.push(`issued_to_org = $${idx++}`);
    values.push(payload.issuedToOrg);
  }
  if (payload.issuedToEmail !== undefined) {
    updates.push(`issued_to_email = $${idx++}`);
    values.push(payload.issuedToEmail);
  }
  if (payload.facilityLocation !== undefined) {
    updates.push(`facility_location = $${idx++}`);
    values.push(payload.facilityLocation ? String(payload.facilityLocation).trim() : null);
  }
  if (payload.location !== undefined) {
    updates.push(`facility_location = $${idx++}`);
    values.push(payload.location ? String(payload.location).trim() : null);
  }

  if (incomingModuleIds.length > 0) {
    if (extendModules) {
      updates.push(
        `enabled_module_ids = (SELECT ARRAY(SELECT DISTINCT e FROM unnest(enabled_module_ids || $${idx++}::int[]) e ORDER BY e))`,
      );
      values.push(incomingModuleIds);
    } else {
      updates.push(`enabled_module_ids = $${idx++}`);
      values.push(incomingModuleIds);
    }
  }

  let issuedKey = null;
  if (rotateKey) {
    const fallbackSuffix = (() => {
      const fc = String(currentForRotate?.facility_code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
      const tail = fc.slice(-4);
      return tail.padStart(4, "X").slice(0, 4);
    })();
    const suffixToUse =
      incomingKeySuffix && incomingKeySuffix.length === 4
        ? incomingKeySuffix
        : String(currentForRotate?.key_suffix || "").trim()
          ? String(currentForRotate.key_suffix).trim()
          : fallbackSuffix;
    const nextKey = generateLicenseKey({ suffix: suffixToUse });
    const hash = await hashPassword(nextKey.raw);
    const enc = (() => {
      try {
        return JSON.stringify(encryptLicenseKey({ licenseKeyRaw: nextKey.raw, aad: currentForRotate?.facility_code || "" }));
      } catch {
        return null;
      }
    })();
    updates.push(`license_key_hash = $${idx++}`);
    values.push(hash);
    updates.push(`license_key_enc = $${idx++}`);
    values.push(enc);
    issuedKey = nextKey.formatted;
  }

  if (!updates.length) {
    res.status(400).json({ message: "No updates supplied." });
    return;
  }
  updates.push(`updated_at = NOW()`);
  values.push(id);

  const { rows } = await pool.query(
    `UPDATE hmis_licenses SET ${updates.join(", ")} WHERE id = $${idx}
     RETURNING id, facility_code, key_suffix, facility_location, status, expires_at, seat_limit, enabled_module_ids, issued_to_org, issued_to_email, admin_note, updated_at`,
    values,
  );
  const row = rows[0] || null;
  if (!row) {
    res.status(404).json({ message: "License not found." });
    return;
  }
  res.json(issuedKey ? { ...row, licenseKey: issuedKey } : row);
});

app.delete("/api/admin/hmis/licenses/:id", authMiddleware, requireAdmin, async (req, res) => {
  const id = String(req.params.id || "").trim();
  if (!id) {
    res.status(400).json({ message: "Invalid license id." });
    return;
  }
  const result = await pool.query(`DELETE FROM hmis_licenses WHERE id = $1 RETURNING id`, [id]);
  if (!result.rowCount) {
    res.status(404).json({ message: "License not found." });
    return;
  }
  res.json({ ok: true });
});

app.get("/api/admin/announcements", authMiddleware, requireAdmin, async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT id, title, body, audience, pinned, created_at
     FROM announcements
     ORDER BY pinned DESC, created_at DESC
     LIMIT 500`,
  );
  res.json(rows);
});

app.post("/api/admin/announcements", authMiddleware, requireAdmin, async (req, res) => {
  const { title, body, audience, pinned } = req.body || {};
  if (!title || !body) {
    res.status(400).json({ message: "Title and body are required." });
    return;
  }
  const insert = await pool.query(
    `INSERT INTO announcements (title, body, audience, pinned, created_at)
     VALUES ($1, $2, $3, $4, NOW())
     RETURNING id`,
    [String(title).trim(), String(body).trim(), audience ? String(audience).trim() : "all", Boolean(pinned)],
  );
  res.json({ id: insert.rows[0].id });
});

app.patch("/api/admin/announcements/:id", authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const payload = req.body || {};
  const allowed = ["title", "body", "audience", "pinned"];
  const updates = [];
  const values = [];
  let idx = 1;
  for (const key of allowed) {
    if (payload[key] !== undefined) {
      updates.push(`${key} = $${idx++}`);
      values.push(key === "pinned" ? Boolean(payload[key]) : payload[key]);
    }
  }
  if (!updates.length) {
    res.status(400).json({ message: "No updates provided." });
    return;
  }
  values.push(id);
  await pool.query(`UPDATE announcements SET ${updates.join(", ")} WHERE id = $${idx}`, values);
  res.json({ ok: true });
});

app.delete("/api/admin/announcements/:id", authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;
  await pool.query("DELETE FROM announcements WHERE id = $1", [id]);
  res.json({ ok: true });
});

app.get("/api/admin/users", authMiddleware, requireAdmin, async (_req, res) => {
  const includeDeleted = String(_req.query?.include_deleted || _req.query?.includeDeleted || "") === "1";
  const { rows } = await pool.query(
    `SELECT id, email, first_name, last_name, phone, occupation, is_active, created_at, updated_at, deleted_at
     FROM site_users
     ${includeDeleted ? "" : "WHERE deleted_at IS NULL"}
     ORDER BY created_at DESC
     LIMIT 500`,
  );
  res.json(rows);
});

app.patch("/api/admin/users/:id", authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { first_name, last_name, phone, occupation, is_active, deleted } = req.body || {};

  const updates = [];
  const values = [];
  let idx = 1;

  if (first_name !== undefined) {
    updates.push(`first_name = $${idx++}`);
    values.push(first_name ? String(first_name).trim() : null);
  }
  if (last_name !== undefined) {
    updates.push(`last_name = $${idx++}`);
    values.push(last_name ? String(last_name).trim() : null);
  }
  if (phone !== undefined) {
    updates.push(`phone = $${idx++}`);
    values.push(phone ? String(phone).trim() : null);
  }
  if (occupation !== undefined) {
    updates.push(`occupation = $${idx++}`);
    values.push(occupation ? String(occupation).trim() : null);
  }
  if (is_active !== undefined) {
    updates.push(`is_active = $${idx++}`);
    values.push(Boolean(is_active));
  }
  if (deleted) {
    updates.push(`deleted_at = NOW()`);
    updates.push(`is_active = FALSE`);
  }

  updates.push(`updated_at = NOW()`);

  if (!updates.length) {
    res.status(400).json({ message: "No updates provided." });
    return;
  }

  values.push(id);
  await pool.query(`UPDATE site_users SET ${updates.join(", ")} WHERE id = $${idx}`, values);
  res.json({ ok: true });
});

app.delete("/api/admin/users/:id", authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const userId = String(id || "").trim();
  if (!userId) {
    res.status(400).json({ message: "Invalid user id." });
    return;
  }
  if (req.user?.id && String(req.user.id) === userId) {
    res.status(400).json({ message: "You cannot delete your own admin account." });
    return;
  }
  try {
    const result = await pool.query("DELETE FROM site_users WHERE id = $1 RETURNING id", [userId]);
    if (!result.rowCount) {
      res.status(404).json({ message: "User not found." });
      return;
    }
    res.json({ ok: true });
  } catch (e) {
    res.status(409).json({ message: e?.message || "Unable to delete user." });
  }
});

app.get("/api/admin/demo-requests", authMiddleware, requireAdmin, async (req, res) => {
  const status = String(req.query.status || "all");
  const values = [];
  let where = "";
  if (status !== "all") {
    values.push(status);
    where = `WHERE status = $1`;
  }
  const { rows } = await pool.query(
    `SELECT *
     FROM demo_requests
     ${where}
     ORDER BY created_at DESC
     LIMIT 500`,
    values,
  );
  res.json(rows);
});

app.patch("/api/admin/demo-requests/:id", authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { status, admin_note } = req.body || {};
  const updates = [];
  const values = [];
  let idx = 1;
  if (status) {
    updates.push(`status = $${idx++}`);
    values.push(status);
  }
  if (admin_note !== undefined) {
    updates.push(`admin_note = $${idx++}`);
    values.push(admin_note ? String(admin_note).trim() : null);
  }
  updates.push(`updated_at = NOW()`);
  values.push(id);
  await pool.query(`UPDATE demo_requests SET ${updates.join(", ")} WHERE id = $${idx}`, values);
  res.json({ ok: true });
});

app.get("/api/admin/developer-requests", authMiddleware, requireAdmin, async (req, res) => {
  const status = String(req.query.status || "all");
  const values = [];
  let where = "";
  if (status !== "all") {
    values.push(status);
    where = `WHERE status = $1`;
  }
  const { rows } = await pool.query(
    `SELECT *
     FROM developer_requests
     ${where}
     ORDER BY created_at DESC
     LIMIT 500`,
    values,
  );
  res.json(rows);
});

app.patch("/api/admin/developer-requests/:id", authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const payload = req.body || {};
  const allowed = [
    "status",
    "approved_at",
    "approved_by",
    "approval_note",
    "key_status",
    "key_ref",
    "key_issued_at",
  ];

  const updates = [];
  const values = [];
  let idx = 1;

  for (const key of allowed) {
    if (payload[key] !== undefined) {
      updates.push(`${key} = $${idx++}`);
      values.push(payload[key]);
    }
  }

  if (!updates.length) {
    res.status(400).json({ message: "No updates provided." });
    return;
  }

  values.push(id);
  await pool.query(`UPDATE developer_requests SET ${updates.join(", ")} WHERE id = $${idx}`, values);
  res.json({ ok: true });
});

app.get("/api/admin/emails", authMiddleware, requireAdmin, async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT *
     FROM admin_email_messages
     ORDER BY created_at DESC
     LIMIT 200`,
  );
  res.json(rows);
});

app.post("/api/admin/emails", authMiddleware, requireAdmin, async (req, res) => {
  const { audience, to_email, subject, body } = req.body || {};
  if (!subject || !body) {
    res.status(400).json({ message: "Subject and body are required." });
    return;
  }
  if (audience === "single" && !to_email) {
    res.status(400).json({ message: "Recipient email is required." });
    return;
  }
  const insert = await pool.query(
    `INSERT INTO admin_email_messages
      (audience, to_email, subject, body, status, created_at)
     VALUES ($1, $2, $3, $4, 'queued', NOW())
     RETURNING id`,
    [audience || "single", to_email || null, subject, body],
  );
  res.json({ id: insert.rows[0].id });
});

app.delete("/api/admin/emails/:id", authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;
  await pool.query("DELETE FROM admin_email_messages WHERE id = $1", [id]);
  res.json({ ok: true });
});

app.get("/api/admin/notifications", authMiddleware, requireAdmin, async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT n.id, n.title, n.body, n.type, n.created_at, n.read_at, n.scheduled_at,
            u.id AS user_id, u.email, u.first_name, u.last_name
     FROM user_notifications n
     LEFT JOIN site_users u ON u.id = n.user_id
     ORDER BY n.created_at DESC
     LIMIT 500`,
  );
  res.json(rows);
});

app.post("/api/admin/notifications", authMiddleware, requireAdmin, async (req, res) => {
  const { audience, user_id, user_email, title, body, type, role, emails, scheduled_at } = req.body || {};
  if (!title) {
    res.status(400).json({ message: "Title is required." });
    return;
  }

  let scheduledAtValue = null;
  if (scheduled_at) {
    const parsed = new Date(scheduled_at);
    if (Number.isNaN(parsed.getTime())) {
      res.status(400).json({ message: "Invalid scheduled_at value." });
      return;
    }
    scheduledAtValue = parsed.toISOString();
  }
  try {
    const result = await dispatchNotifications({
      audience,
      role: role ? String(role).trim() : null,
      emails,
      user_id,
      user_email,
      title: String(title).trim(),
      body: body ? String(body).trim() : null,
      type: type ? String(type).trim() : null,
      scheduledAtValue,
    });
    res.json(result);
  } catch (err) {
    res.status(400).json({ message: err?.message || "Unable to send notification." });
  }
});

app.delete("/api/admin/notifications/:id", authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;
  await pool.query("DELETE FROM user_notifications WHERE id = $1", [id]);
  res.json({ ok: true });
});

app.get("/api/admin/notifications/recurring", authMiddleware, requireAdmin, async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT *
     FROM recurring_notifications
     ORDER BY next_run_at ASC
     LIMIT 200`,
  );
  res.json(rows);
});

app.post("/api/admin/notifications/recurring", authMiddleware, requireAdmin, async (req, res) => {
  const {
    title,
    body,
    type,
    audience,
    role,
    emails,
    frequency,
    day_of_week,
    day_of_month,
    time_of_day,
  } = req.body || {};

  if (!title || !time_of_day || !frequency) {
    res.status(400).json({ message: "Title, frequency, and time_of_day are required." });
    return;
  }

  const normalizedAudience = ["all", "role", "list"].includes(audience) ? audience : "all";
  const normalizedFrequency = ["daily", "weekly", "monthly"].includes(frequency) ? frequency : null;
  if (!normalizedFrequency) {
    res.status(400).json({ message: "Invalid frequency." });
    return;
  }

  let normalizedEmails = null;
  if (normalizedAudience === "list") {
    normalizedEmails = normalizeEmailList(emails);
    if (!normalizedEmails.length) {
      res.status(400).json({ message: "Provide at least one email." });
      return;
    }
  }

  if (normalizedAudience === "role" && !role) {
    res.status(400).json({ message: "Role is required for role targeting." });
    return;
  }

  let nextRunAt;
  try {
    nextRunAt = computeNextRunAt({
      frequency: normalizedFrequency,
      timeOfDay: time_of_day,
      dayOfWeek: day_of_week,
      dayOfMonth: day_of_month,
      fromDate: new Date(),
    });
  } catch (err) {
    res.status(400).json({ message: err?.message || "Invalid schedule." });
    return;
  }

  const insert = await pool.query(
    `INSERT INTO recurring_notifications
      (title, body, type, audience, role, emails, frequency, day_of_week, day_of_month, time_of_day, next_run_at, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,NOW())
     RETURNING id`,
    [
      String(title).trim(),
      body ? String(body).trim() : null,
      type ? String(type).trim() : null,
      normalizedAudience,
      normalizedAudience === "role" ? String(role).trim() : null,
      normalizedEmails,
      normalizedFrequency,
      day_of_week ?? null,
      day_of_month ?? null,
      String(time_of_day).trim(),
      nextRunAt,
    ],
  );
  res.json({ id: insert.rows[0].id });
});

app.patch("/api/admin/notifications/recurring/:id", authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const payload = req.body || {};
  const allowed = [
    "title",
    "body",
    "type",
    "audience",
    "role",
    "emails",
    "frequency",
    "day_of_week",
    "day_of_month",
    "time_of_day",
    "is_active",
  ];

  const updates = [];
  const values = [];
  let idx = 1;

  for (const key of allowed) {
    if (payload[key] !== undefined) {
      updates.push(`${key} = $${idx++}`);
      values.push(payload[key]);
    }
  }

  if (!updates.length) {
    res.status(400).json({ message: "No updates provided." });
    return;
  }

  const shouldRecompute =
    payload.frequency !== undefined ||
    payload.time_of_day !== undefined ||
    payload.day_of_week !== undefined ||
    payload.day_of_month !== undefined;

  let nextRunAt = null;
  if (shouldRecompute) {
    try {
      const { rows } = await pool.query(
        `SELECT frequency, time_of_day, day_of_week, day_of_month FROM recurring_notifications WHERE id = $1`,
        [id],
      );
      if (!rows.length) {
        res.status(404).json({ message: "Recurring notification not found." });
        return;
      }
      const current = rows[0];
      const frequency = payload.frequency ?? current.frequency;
      const timeOfDay = payload.time_of_day ?? current.time_of_day;
      const dayOfWeek = payload.day_of_week ?? current.day_of_week;
      const dayOfMonth = payload.day_of_month ?? current.day_of_month;
      nextRunAt = computeNextRunAt({
        frequency,
        timeOfDay,
        dayOfWeek,
        dayOfMonth,
        fromDate: new Date(),
      });
      updates.push(`next_run_at = $${idx++}`);
      values.push(nextRunAt);
    } catch (err) {
      res.status(400).json({ message: err?.message || "Invalid schedule." });
      return;
    }
  }

  values.push(id);
  await pool.query(
    `UPDATE recurring_notifications SET ${updates.join(", ")} WHERE id = $${idx}`,
    values,
  );
  res.json({ ok: true });
});

app.delete("/api/admin/notifications/recurring/:id", authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;
  await pool.query("DELETE FROM recurring_notifications WHERE id = $1", [id]);
  res.json({ ok: true });
});

app.get("/api/admin/analytics", authMiddleware, requireAdmin, async (req, res) => {
  const days = Number(req.query.days || 7);
  const limit = Number(req.query.limit || 3000);
  const { rows } = await pool.query(
    `SELECT id, path, referrer, user_agent, created_at
     FROM page_events
     WHERE created_at >= NOW() - ($1 || ' days')::interval
     ORDER BY created_at DESC
     LIMIT $2`,
    [days, limit],
  );
  res.json({ events: rows });
});

app.get("/api/admin/faqs", authMiddleware, requireAdmin, async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT id, question, answer, order_index, is_active, created_at, updated_at
     FROM faqs
     ORDER BY order_index ASC, created_at DESC`,
  );
  res.json(rows);
});

app.post("/api/admin/faqs", authMiddleware, requireAdmin, async (req, res) => {
  const { question, answer, order_index, is_active } = req.body || {};
  if (!question || !answer) {
    res.status(400).json({ message: "Question and answer are required." });
    return;
  }
  const insert = await pool.query(
    `INSERT INTO faqs (question, answer, order_index, is_active, created_at)
     VALUES ($1, $2, $3, $4, NOW())
     RETURNING id`,
    [
      String(question).trim(),
      String(answer).trim(),
      Number.isFinite(Number(order_index)) ? Number(order_index) : 0,
      is_active === undefined ? true : Boolean(is_active),
    ],
  );
  res.json({ id: insert.rows[0].id });
});

app.patch("/api/admin/faqs/:id", authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const payload = req.body || {};
  const allowed = ["question", "answer", "order_index", "is_active"];
  const updates = [];
  const values = [];
  let idx = 1;
  for (const key of allowed) {
    if (payload[key] !== undefined) {
      updates.push(`${key} = $${idx++}`);
      if (key === "order_index") {
        values.push(Number.isFinite(Number(payload[key])) ? Number(payload[key]) : 0);
      } else if (key === "is_active") {
        values.push(Boolean(payload[key]));
      } else {
        values.push(payload[key]);
      }
    }
  }
  if (!updates.length) {
    res.status(400).json({ message: "No updates provided." });
    return;
  }
  updates.push(`updated_at = NOW()`);
  values.push(id);
  await pool.query(`UPDATE faqs SET ${updates.join(", ")} WHERE id = $${idx}`, values);
  res.json({ ok: true });
});

app.delete("/api/admin/faqs/:id", authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;
  await pool.query("DELETE FROM faqs WHERE id = $1", [id]);
  res.json({ ok: true });
});

app.get("/api/admin/blog", authMiddleware, requireAdmin, async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT *
     FROM blog_posts
     ORDER BY created_at DESC`,
  );
  res.json(rows);
});

app.post(
  "/api/admin/blog/cover-image",
  authMiddleware,
  requireAdmin,
  upload.single("file"),
  (req, res) => {
    if (!req.file) {
      res.status(400).json({ message: "No file uploaded." });
      return;
    }
    res.json({ url: `/uploads/${req.file.filename}` });
  },
);

app.post("/api/admin/blog", authMiddleware, requireAdmin, async (req, res) => {
  const { title, slug, excerpt, content, cover_image_url, author_name, published, published_at } = req.body || {};
  if (!title || !slug || !content || !author_name) {
    res.status(400).json({ message: "Title, slug, content and author are required." });
    return;
  }
  const insert = await pool.query(
    `INSERT INTO blog_posts
      (title, slug, excerpt, content, cover_image_url, author_name, published, published_at, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())
     RETURNING id`,
    [
      title,
      slug,
      excerpt || null,
      content,
      cover_image_url || null,
      author_name,
      Boolean(published),
      published ? published_at || new Date().toISOString() : null,
    ],
  );
  res.json({ id: insert.rows[0].id });
});

app.patch("/api/admin/blog/:id", authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const payload = req.body || {};
  const allowed = [
    "title",
    "slug",
    "excerpt",
    "content",
    "cover_image_url",
    "author_name",
    "published",
    "published_at",
  ];
  const updates = [];
  const values = [];
  let idx = 1;
  for (const key of allowed) {
    if (payload[key] !== undefined) {
      updates.push(`${key} = $${idx++}`);
      values.push(payload[key]);
    }
  }
  updates.push(`updated_at = NOW()`);
  values.push(id);
  await pool.query(`UPDATE blog_posts SET ${updates.join(", ")} WHERE id = $${idx}`, values);
  res.json({ ok: true });
});

app.delete("/api/admin/blog/:id", authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;
  await pool.query("DELETE FROM blog_posts WHERE id = $1", [id]);
  res.json({ ok: true });
});

app.put("/api/admin/marketing-settings", authMiddleware, requireAdmin, async (req, res) => {
  const payload = req.body || {};
  const toJsonb = (value) => {
    if (value === undefined || value === null) return null;
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (!trimmed) return null;
      try {
        return JSON.stringify(JSON.parse(trimmed));
      } catch {
        throw new Error("Invalid JSON value provided for a JSON field.");
      }
    }
    return JSON.stringify(value);
  };
  const { rows } = await pool.query(
    `INSERT INTO marketing_settings
      (id, hero_badge_text, hero_title, hero_title_accent, hero_subtitle, hero_description, hero_image_url,
       contact_email, contact_phone, contact_address_lines, officials, social_links, app_android_url, app_ios_url,
       map_location_label, map_embed_url, desktop_downloads, updated_at)
     VALUES (1, $1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11::jsonb,$12,$13,$14,$15,$16::jsonb, NOW())
     ON CONFLICT (id)
     DO UPDATE SET
       hero_badge_text = EXCLUDED.hero_badge_text,
       hero_title = EXCLUDED.hero_title,
       hero_title_accent = EXCLUDED.hero_title_accent,
       hero_subtitle = EXCLUDED.hero_subtitle,
       hero_description = EXCLUDED.hero_description,
       hero_image_url = EXCLUDED.hero_image_url,
       contact_email = EXCLUDED.contact_email,
       contact_phone = EXCLUDED.contact_phone,
       contact_address_lines = EXCLUDED.contact_address_lines,
       officials = EXCLUDED.officials,
       social_links = EXCLUDED.social_links,
       app_android_url = EXCLUDED.app_android_url,
       app_ios_url = EXCLUDED.app_ios_url,
       map_location_label = EXCLUDED.map_location_label,
       map_embed_url = EXCLUDED.map_embed_url,
       desktop_downloads = EXCLUDED.desktop_downloads,
       updated_at = NOW()
     RETURNING *`,
    [
      payload.hero_badge_text || null,
      payload.hero_title || null,
      payload.hero_title_accent || null,
      payload.hero_subtitle || null,
      payload.hero_description || null,
      payload.hero_image_url || null,
      payload.contact_email || null,
      payload.contact_phone || null,
      payload.contact_address_lines || null,
      toJsonb(payload.officials),
      toJsonb(payload.social_links),
      payload.app_android_url || null,
      payload.app_ios_url || null,
      payload.map_location_label || null,
      payload.map_embed_url || null,
      toJsonb(payload.desktop_downloads),
    ],
  );
  res.json(rows[0]);
});

app.use((err, req, res, next) => {
  // eslint-disable-next-line no-console
  console.error("Request error:", err?.message || err);
  if (res.headersSent) return next(err);
  const status = Number(err?.status || 500);
  const message = status >= 500 ? "Internal server error" : String(err?.message || "Request failed");
  res.status(status).json({ message });
});

const distDir = path.resolve(__dirname, "../dist");
const distIndexHtml = path.join(distDir, "index.html");
const shouldServeFrontend = String(process.env.SERVE_FRONTEND || "true") !== "false";
if (shouldServeFrontend && fs.existsSync(distIndexHtml)) {
  app.use(express.static(distDir));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(distIndexHtml);
  });
}

let recurringRunning = false;
const runRecurringNotifications = async () => {
  if (recurringRunning) return;
  recurringRunning = true;
  const { rows } = await pool.query(
    `SELECT *
     FROM recurring_notifications
     WHERE is_active = TRUE AND next_run_at <= NOW()
     ORDER BY next_run_at ASC
     LIMIT 50`,
  );
  try {
    for (const row of rows) {
      try {
        await dispatchNotifications({
          audience: row.audience,
          role: row.role,
          emails: row.emails,
          title: row.title,
          body: row.body,
          type: row.type,
          scheduledAtValue: row.next_run_at,
        });
        const nextRunAt = computeNextRunAt({
          frequency: row.frequency,
          timeOfDay: row.time_of_day,
          dayOfWeek: row.day_of_week,
          dayOfMonth: row.day_of_month,
          fromDate: row.next_run_at || new Date(),
        });
        await pool.query(
          `UPDATE recurring_notifications
           SET last_run_at = NOW(), next_run_at = $1
           WHERE id = $2`,
          [nextRunAt, row.id],
        );
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error("Recurring notification failed:", err?.message || err);
      }
    }
  } finally {
    recurringRunning = false;
  }
};

const enableRecurring = String(process.env.RECURRING_NOTIFICATIONS || "true") !== "false";
if (enableRecurring) {
  const intervalMs = Number(process.env.RECURRING_INTERVAL_MS || 60000);
  setInterval(() => {
    runRecurringNotifications().catch((err) => {
      // eslint-disable-next-line no-console
      console.error("Recurring notification worker error:", err?.message || err);
    });
  }, intervalMs);
}

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Marketing API running on http://localhost:${PORT}`);
});
