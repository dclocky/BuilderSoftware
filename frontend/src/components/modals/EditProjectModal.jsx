import React, { useState, useEffect } from "react";
import { validateProject } from "../../utils/validation";

export function EditProjectModal({ open, project, onClose, onSave }) {
  const [values, setValues] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (project) setValues(project);
  }, [project]);

  if (!open || !values) return null;

  async function handleSubmit() {
    const errs = validateProject(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const submitData = { ...values };
    delete submitData.id; // ⚠ ID should not be sent back to backend

    await onSave(submitData);
  }

  return (
    <div className="modal">
      <div className="modal-body">
        <h2>Edit Project</h2>

        {Object.keys(values).map((field) => (
          <div key={field} className="form-row">
            <label>{field}</label>
            <input
              value={values[field]}
              onChange={(e) =>
                setValues({ ...values, [field]: e.target.value })
              }
            />
            {errors[field] && <p className="err">{errors[field]}</p>}
          </div>
        ))}

        <button onClick={handleSubmit}>Save Changes</button>
        <button onClick={onClose} className="ml-2">
          Cancel
        </button>
      </div>
    </div>
  );
}
