import React, { useCallback, useEffect, useMemo, useState } from "react";
import "./App.css";

import Header from "./components/Header";
import NoteList from "./components/NoteList";
import EmptyState from "./components/EmptyState";
import Modal from "./components/Modal";
import NoteForm from "./components/NoteForm";

import { createNote, deleteNote, listNotes, updateNote } from "./api/notes";

// PUBLIC_INTERFACE
function App() {
  /** Main Notes application: list, create, edit, delete with backend + mock mode. */
  const [notes, setNotes] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [editNote, setEditNote] = useState(null);
  const [deleteNoteTarget, setDeleteNoteTarget] = useState(null);

  const selectedNote = useMemo(() => notes.find((n) => n.id === selectedId) || null, [notes, selectedId]);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const data = await listNotes();
      setNotes(data);
      setSelectedId((prev) => (prev && data.some((n) => n.id === prev) ? prev : (data[0]?.id ?? null)));
    } catch (e) {
      setLoadError(e?.message || "Failed to load notes.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const openCreate = () => {
    setSaveError("");
    setCreateOpen(true);
  };

  const openEdit = (note) => {
    setSaveError("");
    setEditNote(note);
  };

  const closeModals = () => {
    setCreateOpen(false);
    setEditNote(null);
    setDeleteNoteTarget(null);
    setSaveError("");
    setDeleteError("");
  };

  const handleCreate = async (payload) => {
    setIsSaving(true);
    setSaveError("");
    try {
      const created = await createNote(payload);
      // Optimistic list update: add on top, then select.
      setNotes((prev) => [created, ...prev]);
      setSelectedId(created.id);
      setCreateOpen(false);
    } catch (e) {
      setSaveError(e?.message || "Failed to create note.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = async (payload) => {
    if (!editNote) return;
    setIsSaving(true);
    setSaveError("");
    try {
      const updated = await updateNote(editNote.id, payload);
      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
      setEditNote(null);
      setSelectedId(updated.id);
    } catch (e) {
      setSaveError(e?.message || "Failed to update note.");
    } finally {
      setIsSaving(false);
    }
  };

  const requestDelete = (note) => {
    setDeleteError("");
    setDeleteNoteTarget(note);
  };

  const confirmDelete = async () => {
    if (!deleteNoteTarget) return;
    setIsDeleting(true);
    setDeleteError("");
    try {
      await deleteNote(deleteNoteTarget.id);
      setNotes((prev) => prev.filter((n) => n.id !== deleteNoteTarget.id));
      setSelectedId((prev) => (prev === deleteNoteTarget.id ? null : prev));
      setDeleteNoteTarget(null);
    } catch (e) {
      setDeleteError(e?.message || "Failed to delete note.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="App">
      <div className="Page">
        <Header onAdd={openCreate} />

        <main className="MainGrid">
          <section className="Panel" aria-label="Notes list">
            <div className="PanelHeader">
              <div className="PanelTitle">Your notes</div>
              <div className="PanelMeta">{notes.length} total</div>
            </div>

            {isLoading ? (
              <div className="StateText">Loading notes…</div>
            ) : loadError ? (
              <div className="StateError" role="alert">
                <div className="StateErrorTitle">Couldn’t load notes</div>
                <div className="StateErrorMsg">{loadError}</div>
                <button className="Btn BtnSecondary" type="button" onClick={refresh}>
                  Retry
                </button>
              </div>
            ) : notes.length === 0 ? (
              <EmptyState onCreate={openCreate} />
            ) : (
              <NoteList
                notes={notes}
                selectedId={selectedId}
                onSelect={(note) => setSelectedId(note.id)}
                onEdit={openEdit}
                onDelete={requestDelete}
              />
            )}
          </section>

          <section className="Panel" aria-label="Selected note">
            <div className="PanelHeader">
              <div className="PanelTitle">Preview</div>
              {selectedNote ? (
                <div className="PreviewActions">
                  <button className="Btn BtnSecondary BtnSmall" type="button" onClick={() => openEdit(selectedNote)}>
                    Edit
                  </button>
                  <button className="Btn BtnDanger BtnSmall" type="button" onClick={() => requestDelete(selectedNote)}>
                    Delete
                  </button>
                </div>
              ) : null}
            </div>

            {!selectedNote ? (
              <div className="StateText">Select a note to preview it.</div>
            ) : (
              <div className="Preview">
                <div className="PreviewTitle">{selectedNote.title || "Untitled"}</div>
                <div className="PreviewContent">{selectedNote.content || <span className="Muted">No content</span>}</div>
              </div>
            )}
          </section>
        </main>

        {createOpen ? (
          <Modal
            title="New note"
            onClose={() => setCreateOpen(false)}
            footer={null}
          >
            {saveError ? <div className="InlineError" role="alert">{saveError}</div> : null}
            <NoteForm mode="create" initialNote={null} onCancel={() => setCreateOpen(false)} onSubmit={handleCreate} isSaving={isSaving} />
          </Modal>
        ) : null}

        {editNote ? (
          <Modal title="Edit note" onClose={() => setEditNote(null)} footer={null}>
            {saveError ? <div className="InlineError" role="alert">{saveError}</div> : null}
            <NoteForm mode="edit" initialNote={editNote} onCancel={() => setEditNote(null)} onSubmit={handleEdit} isSaving={isSaving} />
          </Modal>
        ) : null}

        {deleteNoteTarget ? (
          <Modal
            title="Delete note"
            onClose={closeModals}
            footer={
              <>
                <button className="Btn BtnSecondary" type="button" onClick={closeModals} disabled={isDeleting}>
                  Cancel
                </button>
                <button className="Btn BtnDanger" type="button" onClick={confirmDelete} disabled={isDeleting}>
                  {isDeleting ? "Deleting…" : "Delete"}
                </button>
              </>
            }
          >
            <div className="ConfirmText">
              This will permanently delete <strong>{deleteNoteTarget.title || "Untitled"}</strong>.
            </div>
            {deleteError ? <div className="InlineError" role="alert">{deleteError}</div> : null}
          </Modal>
        ) : null}
      </div>
    </div>
  );
}

export default App;
