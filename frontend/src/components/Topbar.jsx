
import React from 'react';

export function Topbar() {
  return (
    <header className="h-14 border-b border-slate-200 bg-white/80 backdrop-blur flex items-center justify-between px-6">
      <div className="font-semibold text-slate-800 tracking-tight">
        Program A - Construction Dashboard
      </div>
      <div className="flex items-center gap-3 text-xs">
        <button className="px-3 py-1 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100">
          Create Dashboard
        </button>
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-emerald-500/80 flex items-center justify-center text-xs font-semibold text-white">
            DM
          </div>
          <div>
            <div className="font-medium text-slate-800">Demo Masstt</div>
            <div className="text-slate-400">Test Pty Ltd</div>
          </div>
        </div>
      </div>
    </header>
  );
}
