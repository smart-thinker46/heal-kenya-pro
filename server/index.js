import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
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
     LIMIT 1`,
    [req.user.id],
  );
  res.json(rows[0] || null);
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
  const { rows } = await pool.query(
    `SELECT id, email, first_name, last_name, phone, occupation, is_active, created_at, updated_at, deleted_at
     FROM site_users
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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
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
