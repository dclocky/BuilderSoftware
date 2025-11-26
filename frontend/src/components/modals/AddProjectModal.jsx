import React, { useState } from "react";
import { validateProject } from "../../utils/validation";

const PHASE_OPTIONS = ["Initiation", "Procurement", "Design", "Delivery"];

export function AddProjectModal({ open, onClose, onSave }) {
  const [values, setValues] = useState({
    code: "",
    name: "",
    phase: "Initiation",
    budget_m: "",
    forecast_m: "",
    committed_m: "",
    start: "",
    completion: "",
    lat: "",
    lng: "",
  });

  const [errors, setErrors] = useState({});

  if (!open) return null;

  async function handleSubmit() {
    const errs = validateProject(values);
    setErrors(errs);

    if (Object.keys(errs).length > 0) return;

    await onSave(values);
  }

  return (
    <div className="modal">
      <div className="modal-body">
        <h2>Add Project</h2>

        <div className="form">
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

          <button onClick={handleSubmit}>Save</button>
          <button onClick={onClose} className="ml-2">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
