import React, { useEffect, useMemo, useState } from "react";
import "./NoteForm.css";

function validate({ title, content }) {
  const t = (title || "").trim();
  const c = (content || "").trim();
  if (!t && !c) return "Please add a title or content.";
  if (t.length > 120) return "Title is too long (max 120 characters).";
  if (c.length > 5000) return "Content is too long (max 5000 characters).";
  return "";
}

// PUBLIC_INTERFACE
export default function NoteForm({ mode, initialNote, onCancel, onSubmit, isSaving }) {
  /** Controlled form for creating/updating a note. */
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setTitle(initialNote?.title || "");
    setContent(initialNote?.content || "");
    setTouched(false);
  }, [initialNote]);

  const payload = useMemo(() => ({ title, content }), [title, content]);
  const error = validate(payload);

  const submitDisabled = Boolean(error) || !touched || isSaving;

  return (
    <form
      className="NoteForm"
      onSubmit={(e) => {
        e.preventDefault();
        setTouched(true);
        if (validate(payload)) return;
        onSubmit(payload);
      }}
    >
      <label className="Field">
        <div className="Label">Title</div>
        <input
          className="Input"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setTouched(true);
          }}
          placeholder="e.g. Grocery list"
          autoFocus
        />
      </label>

      <label className="Field">
        <div className="Label">Content</div>
        <textarea
          className="Textarea"
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            setTouched(true);
          }}
          placeholder="Write your note..."
          rows={8}
        />
      </label>

      {touched && error ? <div className="FormError" role="alert">{error}</div> : null}

      <div className="FormActions">
        <button className="Btn BtnSecondary" type="button" onClick={onCancel} disabled={isSaving}>
          Cancel
        </button>
        <button className="Btn BtnPrimary" type="submit" disabled={submitDisabled}>
          {isSaving ? "Saving…" : mode === "edit" ? "Save changes" : "Create note"}
        </button>
      </div>
    </form>
  );
}
