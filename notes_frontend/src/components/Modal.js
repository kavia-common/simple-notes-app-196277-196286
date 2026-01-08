import React, { useEffect } from "react";
import "./Modal.css";

// PUBLIC_INTERFACE
export default function Modal({ title, children, onClose, footer }) {
  /** A11y-friendly modal with backdrop + ESC-to-close. */
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="ModalBackdrop" role="presentation" onMouseDown={onClose}>
      <div
        className="Modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="ModalHeader">
          <div className="ModalTitle">{title}</div>
          <button className="IconButton" type="button" onClick={onClose} aria-label="Close dialog">
            ×
          </button>
        </div>
        <div className="ModalBody">{children}</div>
        {footer ? <div className="ModalFooter">{footer}</div> : null}
      </div>
    </div>
  );
}
