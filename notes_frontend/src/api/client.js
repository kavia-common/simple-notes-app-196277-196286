const MOCK_LATENCY_MS = 350;

/**
 * Returns configured API base URL from env vars if provided.
 * Prefers REACT_APP_API_BASE, falls back to REACT_APP_BACKEND_URL.
 */
function getApiBaseUrl() {
  const fromApiBase = (process.env.REACT_APP_API_BASE || "").trim();
  const fromBackendUrl = (process.env.REACT_APP_BACKEND_URL || "").trim();
  return fromApiBase || fromBackendUrl || "";
}

/**
 * Lightweight fetch wrapper with JSON handling and useful errors.
 * If no base URL is configured, caller should use mock APIs instead.
 */
async function request(path, options = {}) {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new Error("API base URL is not configured (mock mode should be used).");
  }

  const url = `${baseUrl.replace(/\/$/, "")}${path.startsWith("/") ? "" : "/"}${path}`;
  const headers = {
    Accept: "application/json",
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {})
  };

  const res = await fetch(url, {
    ...options,
    headers
  });

  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");

  let data = null;
  if (isJson) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  } else {
    // Still read text to avoid leaking streams in some environments.
    try {
      await res.text();
    } catch {
      // ignore
    }
  }

  if (!res.ok) {
    const message =
      (data && (data.message || data.error)) ||
      `Request failed: ${res.status} ${res.statusText}`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

/**
 * Simple in-memory mock DB with localStorage persistence so UI stays usable
 * without a backend. This is intentionally lightweight and synchronous.
 */
const MOCK_STORAGE_KEY = "simple-notes-app::notes";

function loadMockNotes() {
  try {
    const raw = localStorage.getItem(MOCK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveMockNotes(notes) {
  try {
    localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // ignore persistence errors (private browsing etc.)
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function randomId() {
  // good enough for a small demo app
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function seedNotesIfEmpty(existing) {
  if (existing && existing.length > 0) return existing;
  const seeded = [
    {
      id: randomId(),
      title: "Welcome",
      content: "Create, edit, and delete notes. Configure a backend to persist them.",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];
  saveMockNotes(seeded);
  return seeded;
}

const mockDb = {
  getAll() {
    const loaded = loadMockNotes();
    return seedNotesIfEmpty(loaded || []);
  },
  setAll(notes) {
    saveMockNotes(notes);
  }
};

// PUBLIC_INTERFACE
export function isMockMode() {
  /** True when no API base URL env var is provided and the app is using mock storage. */
  return !getApiBaseUrl();
}

// PUBLIC_INTERFACE
export const apiClient = {
  /** Performs a JSON request against the configured backend base URL. */
  request,
  /** Returns the configured backend base URL or empty string if not set. */
  getApiBaseUrl
};

// PUBLIC_INTERFACE
export const mockClient = {
  /** Mock list notes */
  async listNotes() {
    await sleep(MOCK_LATENCY_MS);
    // return newest first
    return mockDb.getAll().slice().sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
  },

  /** Mock create note */
  async createNote({ title, content }) {
    await sleep(MOCK_LATENCY_MS);
    const now = new Date().toISOString();
    const note = { id: randomId(), title, content, createdAt: now, updatedAt: now };
    const next = [note, ...mockDb.getAll()];
    mockDb.setAll(next);
    return note;
  },

  /** Mock update note */
  async updateNote(id, { title, content }) {
    await sleep(MOCK_LATENCY_MS);
    const now = new Date().toISOString();
    const all = mockDb.getAll();
    const idx = all.findIndex((n) => n.id === id);
    if (idx === -1) throw new Error("Note not found");
    const updated = { ...all[idx], title, content, updatedAt: now };
    const next = all.slice();
    next[idx] = updated;
    mockDb.setAll(next);
    return updated;
  },

  /** Mock delete note */
  async deleteNote(id) {
    await sleep(MOCK_LATENCY_MS);
    const all = mockDb.getAll();
    const next = all.filter((n) => n.id !== id);
    mockDb.setAll(next);
    return { ok: true };
  }
};
