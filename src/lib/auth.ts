export type AuthUser = {
  id: string;
  email: string;
  role: "admin" | "user";
  first_name?: string | null;
  last_name?: string | null;
};

type AuthSession = {
  token: string;
  user: AuthUser;
};

const TOKEN_KEY = "mlk_auth_token";
const USER_KEY = "mlk_auth_user";
const EVENT_NAME = "mlk-auth-change";

export function getSession(): AuthSession | null {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const rawUser = localStorage.getItem(USER_KEY);
    if (!token || !rawUser) return null;
    const user = JSON.parse(rawUser) as AuthUser;
    return { token, user };
  } catch {
    return null;
  }
}

export function setSession(session: AuthSession) {
  localStorage.setItem(TOKEN_KEY, session.token);
  localStorage.setItem(USER_KEY, JSON.stringify(session.user));
  window.dispatchEvent(new Event(EVENT_NAME));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event(EVENT_NAME));
}

export function onAuthChange(cb: () => void) {
  const handler = () => cb();
  window.addEventListener(EVENT_NAME, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVENT_NAME, handler);
    window.removeEventListener("storage", handler);
  };
}

export function isAdmin(user?: AuthUser | null) {
  return user?.role === "admin";
}
