const SESSION_KEY = "ghub.session";

export const DEFAULT_LOGIN = {
  username: "game-test",
  password: "beta@test123",
} as const;

export type Session = {
  username: string;
};

export function isDefaultLogin(username: string, password: string) {
  return username === DEFAULT_LOGIN.username && password === DEFAULT_LOGIN.password;
}

export function getSession(): Session | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.sessionStorage.getItem(SESSION_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as Session;
    if (parsed.username !== DEFAULT_LOGIN.username) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setSession(session: Session) {
  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  window.sessionStorage.removeItem(SESSION_KEY);
}
