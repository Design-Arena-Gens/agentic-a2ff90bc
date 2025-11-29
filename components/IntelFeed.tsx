"use client";

import { useMemo } from "react";

import { useSimulationStore } from "@/lib/store";

export const IntelFeed = () => {
  const logs = useSimulationStore(state => state.state.logs);

  const sorted = useMemo(() => [...logs].sort((a, b) => b.tick - a.tick), [logs]);

  return (
    <div className="rounded-2xl bg-slate-900/60 p-6 ring-1 ring-slate-800/80">
      <header className="mb-4">
        <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Combat Telemetry</p>
        <h3 className="text-lg font-semibold text-slate-100">Real-Time Intel Feed</h3>
      </header>
      <ul className="space-y-3 text-sm text-slate-300">
        {sorted.length === 0 && <li className="text-xs text-slate-500">Awaiting engagement data...</li>}
        {sorted.map(log => (
          <li key={`${log.tick}-${log.message}`} className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-800/80 text-[10px] font-semibold text-skyline-200">
              T{log.tick}
            </span>
            <p>{log.message}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};
