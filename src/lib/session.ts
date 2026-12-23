export interface Session {
  token: string;
  username: string;
}

// The session token is kept in sessionStorage only, so it clears when the tab closes.
// No user data or progress is stored in the browser.
const SESSION_KEY = 'myexamprep:session:v1';

let cached: Session | null | undefined;

function readStored(): Session | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Session>;
    if (typeof parsed.token !== 'string' || typeof parsed.username !== 'string') return null;
    return { token: parsed.token, username: parsed.username };
  } catch {
    return null;
  }
}

export function getSession(): Session | null {
  if (cached !== undefined) return cached;
  cached = typeof window === 'undefined' ? null : readStored();
  return cached;
}

export function setSession(session: Session | null): void {
  cached = session;
  try {
    if (session) window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // If storage is blocked, the session stays in memory for this page only.
  }
}
