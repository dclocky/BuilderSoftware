import React, { useMemo } from "react";

function getMonthDiff(start, end) {
  const s = new Date(start);
  const e = new Date(end);
  const years = e.getFullYear() - s.getFullYear();
  const months = e.getMonth() - s.getMonth();
  const total = years * 12 + months;
  // avoid zero to prevent 0-width
  return total === 0 ? 1 : total;
}

const SEGMENT_COLORS = ["#0ea5e9", "#22c55e", "#f97316", "#e11d48"];

export function GanttComponent({ projects }) {
  const { rows, minDate, totalMonths } = useMemo(() => {
    if (!projects || projects.length === 0) {
      return { rows: [], minDate: null, totalMonths: 0 };
    }

    // Collect all dates across projects / segments
    const allDates = [];
    projects.forEach((p) => {
      if (Array.isArray(p.segments) && p.segments.length) {
        p.segments.forEach((seg) => {
          allDates.push(new Date(seg.start));
          allDates.push(new Date(seg.end));
        });
      } else {
        allDates.push(new Date(p.start));
        allDates.push(new Date(p.completion));
      }
    });

    const min = new Date(Math.min(...allDates));
    const max = new Date(Math.max(...allDates));
    const total = getMonthDiff(min, max) + 1;

    const rows = projects.map((p) => {
      let segments = [];

      if (Array.isArray(p.segments) && p.segments.length) {
        // Use explicit segments if backend ever supplies them
        segments = p.segments.map((seg, idx) => {
          const leftMonths = getMonthDiff(min, seg.start);
          const widthMonths = getMonthDiff(seg.start, seg.end);
          return {
            label: seg.label ?? `Phase ${idx + 1}`,
            left: (leftMonths / total) * 100,
            width: (widthMonths / total) * 100,
            color: SEGMENT_COLORS[idx % SEGMENT_COLORS.length],
          };
        });
      } else {
        // Automatically create 3 segments (Init / Design / Delivery)
        const duration = getMonthDiff(p.start, p.completion);
        const weights = [0.2, 0.3, 0.5]; // 20% / 30% / 50%
        const labels = ["Init.", "Design", "Delivery"];
        let acc = 0;
        const projectOffsetMonths = getMonthDiff(min, p.start);

        segments = weights.map((w, idx) => {
          const segStartFromProject = acc * duration;
          const segWidthMonths = w * duration;
          acc += w;

          const leftMonths = projectOffsetMonths + segStartFromProject;
          return {
            label: labels[idx],
            left: (leftMonths / total) * 100,
            width: (segWidthMonths / total) * 100,
            color: SEGMENT_COLORS[idx % SEGMENT_COLORS.length],
          };
        });
      }

      return { project: p, segments };
    });

    return { rows, minDate: min, totalMonths: total };
  }, [projects]);

  if (!rows.length) {
    return <div className="text-xs text-slate-500">No projects to display.</div>;
  }

  // TODAY marker
  let todayPct = null;
  if (minDate && totalMonths > 0) {
    const today = new Date();
    const monthsFromStart = getMonthDiff(minDate, today);
    const ratio = monthsFromStart / totalMonths;
    if (ratio >= 0 && ratio <= 1.2) {
      todayPct = Math.max(0, Math.min(100, ratio * 100));
    }
  }

  return (
    <div className="space-y-2 text-xs">
      {rows.map((row) => (
        <div key={row.project.code} className="flex items-center gap-2">
          <div className="w-40 truncate text-slate-700">{row.project.name}</div>
          <div className="flex-1 h-5 bg-slate-100 rounded-full relative overflow-hidden">
            {row.segments.map((seg) => (
              <div
                key={seg.label + seg.left}
                className="absolute top-0 bottom-0 rounded-full"
                style={{
                  left: `${seg.left}%`,
                  width: `${seg.width}%`,
                  backgroundColor: seg.color,
                }}
                title={seg.label}
              />
            ))}

            {todayPct !== null && (
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-rose-500"
                style={{ left: `${todayPct}%` }}
              />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
