import { apiClient, isMockMode, mockClient } from "./client";

/**
 * NOTE: Backend endpoints are assumed to be RESTful under /notes.
 * If your backend differs, update these paths accordingly.
 */

function normalizeNote(note) {
  if (!note) return note;
  return {
    id: note.id ?? note._id ?? note.noteId,
    title: note.title ?? "",
    content: note.content ?? "",
    createdAt: note.createdAt,
    updatedAt: note.updatedAt
  };
}

// PUBLIC_INTERFACE
export async function listNotes() {
  /** Fetch all notes (mock mode if no backend URL configured). */
  if (isMockMode()) return mockClient.listNotes();

  const data = await apiClient.request("/notes", { method: "GET" });
  // Accept either {items:[...]} or raw array
  const notes = Array.isArray(data) ? data : (data && (data.items || data.notes)) || [];
  return notes.map(normalizeNote);
}

// PUBLIC_INTERFACE
export async function createNote(payload) {
  /** Create a note with {title, content}. */
  if (isMockMode()) return mockClient.createNote(payload);

  const data = await apiClient.request("/notes", {
    method: "POST",
    body: JSON.stringify(payload)
  });
  return normalizeNote(data);
}

// PUBLIC_INTERFACE
export async function updateNote(id, payload) {
  /** Update a note by id with {title, content}. */
  if (isMockMode()) return mockClient.updateNote(id, payload);

  const data = await apiClient.request(`/notes/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(payload)
  });
  return normalizeNote(data);
}

// PUBLIC_INTERFACE
export async function deleteNote(id) {
  /** Delete a note by id. */
  if (isMockMode()) return mockClient.deleteNote(id);

  return apiClient.request(`/notes/${encodeURIComponent(id)}`, { method: "DELETE" });
}
