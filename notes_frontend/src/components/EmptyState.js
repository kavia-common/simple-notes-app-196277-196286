import React from "react";
import "./EmptyState.css";

// PUBLIC_INTERFACE
export default function EmptyState({ onCreate }) {
  /** Shown when there are no notes. */
  return (
    <div className="EmptyState">
      <div className="EmptyIcon" aria-hidden="true">
        ✎
      </div>
      <div className="EmptyTitle">No notes yet</div>
      <div className="EmptyDesc">Create your first note to get started.</div>
      <button className="Btn BtnPrimary" type="button" onClick={onCreate}>
        + New note
      </button>
    </div>
  );
}
