import { useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { api } from "@/lib/api";

function getSessionId() {
  try {
    const key = "mlk_session_id";
    const existing = localStorage.getItem(key);
    if (existing) return existing;
    const id = `s_${Date.now()}_${Math.random().toString(16).slice(2)}`;
    localStorage.setItem(key, id);
    return id;
  } catch {
    return null;
  }
}

export default function AnalyticsTracker() {
  const { pathname } = useLocation();

  const sessionId = useMemo(() => getSessionId(), []);

  useEffect(() => {
    // Avoid spamming: only send if path changed and last send > 2s.
    try {
      const lastKey = "mlk_last_event";
      const raw = sessionStorage.getItem(lastKey);
      const last = raw ? JSON.parse(raw) : null;
      const now = Date.now();
      if (last && last.path === pathname && now - last.ts < 2000) return;
      sessionStorage.setItem(lastKey, JSON.stringify({ path: pathname, ts: now }));
    } catch {
      // ignore
    }

    // Fire and forget.
    api
      .post("/page-events", {
        path: pathname,
        referrer: typeof document !== "undefined" ? document.referrer || null : null,
        user_agent: typeof navigator !== "undefined" ? navigator.userAgent || null : null,
        session_id: sessionId,
      })
      .catch(() => {
        // ignore
      });
  }, [pathname, sessionId]);

  return null;
}
