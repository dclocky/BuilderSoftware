
import React from 'react';

const COLORS = {
  Green: 'bg-emerald-500',
  Amber: 'bg-amber-400',
  Red: 'bg-red-500',
};

export function HealthDot({ status }) {
  const color = COLORS[status] || 'bg-slate-300';
  return (
    <span className={`inline-block w-3 h-3 rounded-full ${color}`} aria-label={status} />
  );
}
