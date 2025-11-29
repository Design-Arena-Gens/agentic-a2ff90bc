"use client";

import { useMemo } from "react";

import { useSimulationStore } from "@/lib/store";

const movementLabels: Record<"standard" | "fast" | "very-fast", string> = {
  standard: "Standard",
  fast: "Fast",
  "very-fast": "Very Fast"
};

export const ModOptionsPanel = () => {
  const damageMultiplier = useSimulationStore(state => state.config.damageMultiplier);
  const movementSpeed = useSimulationStore(state => state.config.movementSpeed);
  const command = useSimulationStore(state => state.config.command);
  const setDamageMultiplier = useSimulationStore(state => state.setDamageMultiplier);
  const setMovementSpeed = useSimulationStore(state => state.setMovementSpeed);
  const setCommand = useSimulationStore(state => state.setCommand);
  const reset = useSimulationStore(state => state.reset);

  const damageLabel = useMemo(() => `${damageMultiplier.toFixed(1)}x`, [damageMultiplier]);

  return (
    <div className="rounded-2xl bg-slate-900/70 p-6 shadow-xl ring-1 ring-slate-800/80 backdrop-blur">
      <header className="mb-6">
        <p className="text-sm uppercase tracking-[0.3em] text-skyline-300/70">Skyline Mod Options</p>
        <h2 className="text-2xl font-semibold text-slate-100">SmartTeammates Control Deck</h2>
      </header>

      <section className="space-y-6">
        <div>
          <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
            <span>Damage Multiplier</span>
            <span className="rounded bg-skyline-500/20 px-2 py-0.5 text-xs font-medium text-skyline-200">
              {damageLabel}
            </span>
          </div>
          <input
            aria-label="Damage Multiplier"
            type="range"
            min={1}
            max={5}
            step={0.1}
            value={damageMultiplier}
            onChange={event => setDamageMultiplier(parseFloat(event.target.value))}
            className="w-full accent-skyline-400"
          />
          <p className="mt-1 text-xs text-slate-400">
            Scale the damage output of Skyline bots from precise tactical hits (1x) to hyper-aggressive suppressive fire (5x).
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm text-slate-300" htmlFor="movement-speed">
            Movement Speed
          </label>
          <select
            id="movement-speed"
            value={movementSpeed}
            onChange={event => setMovementSpeed(event.target.value as typeof movementSpeed)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100"
          >
            {Object.entries(movementLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-400">
            Govern squad traversal cadence to match the current engagement tempo.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm text-slate-300">Squad Command Mode</label>
          <div className="grid grid-cols-3 gap-2 text-sm">
            {[
              { key: "hold", label: "Hold" },
              { key: "advance", label: "Advance" },
              { key: "protect", label: "Protect" }
            ].map(option => (
              <button
                key={option.key}
                type="button"
                onClick={() => setCommand(option.key as typeof command)}
                className={`rounded-lg border px-3 py-2 font-medium transition-colors ${
                  command === option.key
                    ? "border-skyline-500 bg-skyline-500/20 text-skyline-100"
                    : "border-slate-700/60 bg-slate-900/40 text-slate-400 hover:border-skyline-500/70 hover:text-slate-100"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Direct the AI tactical envelope: hold strategic cover, surge forward, or lock down the player.
          </p>
        </div>
      </section>

      <footer className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={reset}
          className="rounded-lg border border-slate-700/80 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-skyline-500/80 hover:text-slate-100"
        >
          Reset Simulation
        </button>
      </footer>
    </div>
  );
};
