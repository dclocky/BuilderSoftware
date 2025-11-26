// src/App.jsx
import React, { useEffect, useState } from "react";
import GridLayout from "react-grid-layout";
import { Layout } from "./components/Layout";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { GanttComponent } from "./components/GanttComponent";
import { ProjectsMap } from "./components/ProjectsMap";
import { HealthDot } from "./components/HealthStatus";

import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from "./api/projects";

import { AddProjectModal } from "./components/modals/AddProjectModal";
import { EditProjectModal } from "./components/modals/EditProjectModal";
import { DeleteConfirmModal } from "./components/modals/DeleteConfirmModal";

const COLORS = ["#0ea5e9", "#22c55e", "#f97316", "#e11d48", "#6366f1"];

export default function App() {
  const [dashboardData, setDashboardData] = useState(null);

  const [showAdd, setShowAdd] = useState(false);
  const [editProjectData, setEditProjectData] = useState(null);
  const [deleteProjectData, setDeleteProjectData] = useState(null);

  // Load dashboard data
  async function loadDashboard() {
    const res = await fetch("http://127.0.0.1:8000/api/dashboard");
    const data = await res.json();
    setDashboardData(data);
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  if (!dashboardData) {
    return (
      <Layout>
        <div className="p-6 text-sm text-slate-600">Loading...</div>
      </Layout>
    );
  }

  const { summary, projects, cashflow } = dashboardData;

  return (
    <Layout>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex gap-2">
          <button
            className="px-3 py-1.5 rounded-full border border-slate-300 bg-white text-xs"
            onClick={() => setShowAdd(true)}
          >
            + Add Project
          </button>
        </div>

        <input
          className="rounded-full border border-slate-200 px-3 py-1.5 text-xs min-w-[220px]"
          placeholder="Search projects…"
        />
      </div>

      {/* ░░░ GRID START ░░░ */}
      <GridLayout
        className="layout"
        cols={12}
        rowHeight={40}
        width={1400}
        draggableHandle=".drag-handle"
      >
        {/* PROJECTS TABLE — CRUD ENABLED */}
        <div
          key="projectsTable"
          data-grid={{ x: 0, y: 3, w: 8, h: 6 }}
          className="card overflow-hidden"
        >
          <div className="drag-handle text-xs font-semibold mb-3">
            Projects Table
          </div>

          <table className="min-w-full text-xs">
            <thead>
              <tr className="text-[11px] text-slate-500 border-b">
                <th className="py-1 px-2 text-left">Code</th>
                <th className="py-1 px-2 text-left">Name</th>
                <th className="py-1 px-2">Phase</th>
                <th className="py-1 px-2">Budget</th>
                <th className="py-1 px-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.code} className="border-b">
                  <td className="py-1 px-2">{p.code}</td>
                  <td className="py-1 px-2">{p.name}</td>
                  <td className="text-center">{p.phase}</td>
                  <td className="text-right">{p.budget_m.toFixed(2)}</td>
                  <td className="text-center">
                    <button
                      className="text-blue-600 text-xs mr-2"
                      onClick={() => setEditProjectData(p)}
                    >
                      Edit
                    </button>
                    <button
                      className="text-red-600 text-xs"
                      onClick={() => setDeleteProjectData(p)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Other dashboard sections stay the same */}
        {/* PIE */}
        <div
          key="phasesPie"
          data-grid={{ x: 4, y: 0, w: 4, h: 4 }}
          className="card"
        >
          <div className="drag-handle text-xs font-semibold mb-3">
            Project Phases
          </div>

          <ResponsiveContainer width="100%" height="85%">
            <PieChart>
              <Pie
                data={dashboardData.phase_breakdown}
                dataKey="value"
                nameKey="name"
                outerRadius={55}
                innerRadius={30}
                label={false}
              >
                {dashboardData.phase_breakdown.map((entry, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>

              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </GridLayout>

      {/* ░░░ MODALS ░░░ */}

      {/* ADD */}
      <AddProjectModal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        onSave={async (data) => {
          await createProject(data);
          await loadDashboard();
          setShowAdd(false);
        }}
      />

      {/* EDIT */}
      <EditProjectModal
        open={!!editProjectData}
        project={editProjectData}
        onClose={() => setEditProjectData(null)}
        onSave={async (updated) => {
          await updateProject(editProjectData.id, updated);
          await loadDashboard();
          setEditProjectData(null);
        }}
      />

      {/* DELETE */}
      <DeleteConfirmModal
        open={!!deleteProjectData}
        project={deleteProjectData}
        onClose={() => setDeleteProjectData(null)}
        onDelete={async () => {
          await deleteProject(deleteProjectData.id);
          await loadDashboard();
          setDeleteProjectData(null);
        }}
      />
    </Layout>
  );
}
