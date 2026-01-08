import React from "react";
import "./NoteItem.css";

function excerpt(text, maxLen) {
  const t = (text || "").trim();
  if (t.length <= maxLen) return t;
  return `${t.slice(0, maxLen - 1)}…`;
}

// PUBLIC_INTERFACE
export default function NoteItem({ note, isSelected, onSelect, onEdit, onDelete }) {
  /** Single note card with quick actions. */
  return (
    <div className={`NoteItem ${isSelected ? "isSelected" : ""}`} role="listitem">
      <button type="button" className="NoteMain" onClick={onSelect} aria-label={`Open note ${note.title}`}>
        <div className="NoteTitleRow">
          <div className="NoteTitle">{note.title || "Untitled"}</div>
          <div className="NoteMeta">{note.updatedAt ? new Date(note.updatedAt).toLocaleString() : ""}</div>
        </div>
        <div className="NoteContent">{excerpt(note.content, 120) || <span className="Muted">No content</span>}</div>
      </button>

      <div className="NoteActions">
        <button type="button" className="Btn BtnSecondary BtnSmall" onClick={onEdit}>
          Edit
        </button>
        <button type="button" className="Btn BtnDanger BtnSmall" onClick={onDelete}>
          Delete
        </button>
      </div>
    </div>
  );
}
