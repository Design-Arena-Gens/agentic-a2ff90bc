"use client";

import { useEffect, useMemo } from "react";

import { useSimulationStore } from "@/lib/store";
import type { Bot, Enemy, Tile } from "@/lib/types";

const TILE_COLORS: Record<Tile, string> = {
  floor: "bg-slate-800/40",
  cover: "bg-emerald-400/20 border border-emerald-400/50",
  obstacle: "bg-slate-700/90"
};

const MOVEMENT_INTERVAL: Record<"standard" | "fast" | "very-fast", number> = {
  standard: 1200,
  fast: 900,
  "very-fast": 650
};

const entityBadge = (label: string, className: string) => (
  <span
    className={`pointer-events-none inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${className}`}
  >
    {label}
  </span>
);

const renderBot = (bot: Bot) => (
  <div key={bot.id} className="flex flex-col items-center gap-1">
    {entityBadge("B", "bg-skyline-500 text-slate-900 shadow-lg shadow-skyline-500/40")}
    <p className="text-[10px] font-semibold uppercase tracking-wide text-skyline-100">{bot.name.split(" ")[1]}</p>
    <p className="text-[10px] text-slate-200">{bot.health.toFixed(0)} HP</p>
  </div>
);

const renderEnemy = (enemy: Enemy) => (
  <div key={enemy.id} className="flex flex-col items-center gap-1">
    {entityBadge("E", "bg-rose-500 text-slate-900 shadow-lg shadow-rose-500/40")}
    <p className="text-[10px] font-semibold uppercase tracking-wide text-rose-100">{enemy.name.split(" ")[0]}</p>
    <p className="text-[10px] text-slate-200">{enemy.health.toFixed(0)} HP</p>
  </div>
);

export const SimulationCanvas = () => {
  const state = useSimulationStore(store => store.state);
  const config = useSimulationStore(store => store.config);
  const advance = useSimulationStore(store => store.advance);

  useEffect(() => {
    const interval = setInterval(() => {
      advance();
    }, MOVEMENT_INTERVAL[config.movementSpeed]);
    return () => clearInterval(interval);
  }, [advance, config.movementSpeed]);

  const gridContent = useMemo(() => {
    const byPosition = new Map<string, { bots: Bot[]; enemies: Enemy[] }>();

    for (const bot of state.bots) {
      const key = `${bot.position.x}:${bot.position.y}`;
      const entry = byPosition.get(key) ?? { bots: [], enemies: [] };
      entry.bots.push(bot);
      byPosition.set(key, entry);
    }

    for (const enemy of state.enemies) {
      const key = `${enemy.position.x}:${enemy.position.y}`;
      const entry = byPosition.get(key) ?? { bots: [], enemies: [] };
      entry.enemies.push(enemy);
      byPosition.set(key, entry);
    }

    return byPosition;
  }, [state.bots, state.enemies]);

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-100">Operational Sandbox</h3>
          <p className="text-xs text-slate-400">
            Tick {state.tick}: Skyline AI squads evaluate threats, reposition, and engage in real time.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-300">
          <div className="flex items-center gap-1">
            {entityBadge("B", "bg-skyline-500 text-slate-900")}
            <span>Bot</span>
          </div>
          <div className="flex items-center gap-1">
            {entityBadge("E", "bg-rose-500 text-slate-900")}
            <span>Enemy</span>
          </div>
          <div className="flex items-center gap-1">
            {entityBadge("P", "bg-amber-400 text-slate-900")}
            <span>Player</span>
          </div>
        </div>
      </header>

      <div className="grid min-h-[480px] grid-cols-12 gap-1 rounded-2xl bg-slate-900/60 p-4 ring-1 ring-slate-800/80">
        {state.grid.map((row, y) =>
          row.map((tile, x) => {
            const key = `${x}-${y}`;
            const content = gridContent.get(`${x}:${y}`);
            const isPlayer = state.playerPosition.x === x && state.playerPosition.y === y;
            return (
              <div
                key={key}
                className={`relative flex min-h-[56px] items-center justify-center rounded-lg ${TILE_COLORS[tile]}`}
              >
                {isPlayer && (
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-[10px] text-amber-200">
                    {entityBadge("P", "bg-amber-400 text-slate-900")}
                  </div>
                )}
                <div className="flex flex-col items-center gap-1 text-center">
                  {content?.bots.map(renderBot)}
                  {content?.enemies.map(renderEnemy)}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
