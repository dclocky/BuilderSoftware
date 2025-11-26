// src/components/ProjectDetails.jsx
import React, { useEffect, useState } from "react";
import { getProject } from "../api/projects";

export function ProjectDetails({ id, onClose }) {
  const [project, setProject] = useState(null);

  useEffect(() => {
    async function load() {
      const data = await getProject(id);
      setProject(data);
    }
    load();
  }, [id]);

  if (!project) return <div>Loading...</div>;

  return (
    <div className="p-4 text-sm">
      <h2 className="font-semibold mb-2">{project.name}</h2>

      <p>
        <strong>Code:</strong> {project.code}
      </p>
      <p>
        <strong>Phase:</strong> {project.phase}
      </p>

      <p className="mt-2">
        <strong>Budget:</strong> €{project.budget_m}m
      </p>
      <p>
        <strong>Forecast:</strong> €{project.forecast_m}m
      </p>
      <p>
        <strong>Committed:</strong> €{project.committed_m}m
      </p>

      <p className="mt-2">
        <strong>Start:</strong> {project.start}
      </p>
      <p>
        <strong>Completion:</strong> {project.completion}
      </p>

      <button
        className="mt-3 px-3 py-1 bg-slate-200 rounded"
        onClick={onClose}
      >
        Close
      </button>
    </div>
  );
}
