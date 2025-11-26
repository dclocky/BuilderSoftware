import React from "react";

export function DeleteConfirmModal({ open, project, onClose, onDelete }) {
  if (!open || !project) return null;

  return (
    <div className="modal">
      <div className="modal-body">
        <h3 className="font-semibold text-sm mb-2">Delete Project?</h3>

        <p className="text-xs mb-3">
          This will permanently delete <strong>{project.name}</strong>.
        </p>

        <button
          onClick={onDelete}
          className="bg-red-600 text-white px-3 py-1 text-xs rounded"
        >
          Delete
        </button>

        <button onClick={onClose} className="ml-2 text-xs">
          Cancel
        </button>
      </div>
    </div>
  );
}
