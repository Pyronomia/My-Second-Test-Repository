const USERS_KEY = "quiz_capital_users_v1";
const SESSION_KEY = "quiz_capital_session_v1";
const STATS_KEY = "quiz_capital_stats_v1";

function safeParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

// Lightweight client-side password hash (SHA-256 via Web Crypto with deterministic fallback)
export async function hashPassword(password) {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const bytes = new TextEncoder().encode(`quiz&capital::${password}`);
    const digest = await window.crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Fallback for non-secure contexts
  let hash = 0;
  const salted = `quiz&capital::${password}`;
  for (let i = 0; i < salted.length; i += 1) {
    hash = (hash * 31 + salted.charCodeAt(i)) | 0;
  }
  return `fb_${Math.abs(hash).toString(16)}`;
}

export function getUsers() {
  return safeParse(localStorage.getItem(USERS_KEY), []);
}

export function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export async function registerUser({ name, email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  const users = getUsers();

  if (users.some((u) => u.email === cleanEmail)) {
    return { ok: false, error: "An account with this email already exists. Try signing in." };
  }

  const passwordHash = await hashPassword(password);
  const newUser = {
    id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: cleanName,
    email: cleanEmail,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  saveUsers([...users, newUser]);
  const sessionUser = { id: newUser.id, name: newUser.name, email: newUser.email };
  localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
  return { ok: true, user: sessionUser };
}

export async function signInUser({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const users = getUsers();
  const found = users.find((u) => u.email === cleanEmail);

  if (!found) {
    return { ok: false, error: "No account found for that email. Please sign up first." };
  }

  const passwordHash = await hashPassword(password);
  if (found.passwordHash !== passwordHash) {
    return { ok: false, error: "Incorrect password. Please try again." };
  }

  const sessionUser = { id: found.id, name: found.name, email: found.email };
  localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
  return { ok: true, user: sessionUser };
}

export function getSessionUser() {
  return safeParse(localStorage.getItem(SESSION_KEY), null);
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function getUserStats(userId) {
  const all = safeParse(localStorage.getItem(STATS_KEY), {});
  return (
    all[userId] || {
      bestTimedScore: 0,
      bestUntimedScore: 0,
      bestStreak: 0,
      totalCorrect: 0,
      masteredIso2: [],
    }
  );
}

export function updateUserStats(userId, updater) {
  const all = safeParse(localStorage.getItem(STATS_KEY), {});
  const current = getUserStats(userId);
  const next = typeof updater === "function" ? updater(current) : { ...current, ...updater };
  all[userId] = next;
  localStorage.setItem(STATS_KEY, JSON.stringify(all));
  return next;
}
