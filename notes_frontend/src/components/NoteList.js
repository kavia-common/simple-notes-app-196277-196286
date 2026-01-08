import React from "react";
import NoteItem from "./NoteItem";
import "./NoteList.css";

// PUBLIC_INTERFACE
export default function NoteList({ notes, selectedId, onSelect, onEdit, onDelete }) {
  /** Displays a selectable list of notes. */
  return (
    <div className="NoteList" role="list" aria-label="Notes">
      {notes.map((note) => (
        <NoteItem
          key={note.id}
          note={note}
          isSelected={note.id === selectedId}
          onSelect={() => onSelect(note)}
          onEdit={() => onEdit(note)}
          onDelete={() => onDelete(note)}
        />
      ))}
    </div>
  );
}
