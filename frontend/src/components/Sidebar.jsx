
import React from 'react';

export function Sidebar() {
  return (
    <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col">
      <div className="px-5 py-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-emerald-500 flex items-center justify-center text-xl">
            🧱
          </div>
          <div>
            <div className="font-semibold tracking-tight">Builders Portal</div>
            <div className="text-xs text-slate-400">Portfolio dashboard</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1 text-sm">
        <div className="px-3 py-2 rounded-lg bg-slate-800/80 font-semibold flex items-center gap-2">
          <span>📊</span>
          <span>Dashboard</span>
        </div>
      </nav>
      <div className="px-4 py-4 border-t border-slate-800 text-xs text-slate-400">
        <div>Demo mode</div>
        <div className="font-medium text-slate-200">Local FastAPI backend</div>
      </div>
    </aside>
  );
}
