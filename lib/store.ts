"use client";

import { create } from "zustand";

import { advanceSimulation, createInitialState } from "./ai";
import type { SimulationConfig, SimulationState } from "./types";

const initialConfig: SimulationConfig = {
  damageMultiplier: 1,
  movementSpeed: "standard",
  command: "hold"
};

type SimulationStore = {
  state: SimulationState;
  config: SimulationConfig;
  setDamageMultiplier: (value: number) => void;
  setMovementSpeed: (value: SimulationConfig["movementSpeed"]) => void;
  setCommand: (command: SimulationConfig["command"]) => void;
  advance: () => void;
  reset: () => void;
};

export const useSimulationStore = create<SimulationStore>(set => ({
  state: createInitialState(),
  config: { ...initialConfig },
  setDamageMultiplier: value =>
    set(store => ({
      config: {
        ...store.config,
        damageMultiplier: Math.min(5, Math.max(1, Number(value)))
      }
    })),
  setMovementSpeed: value =>
    set(store => ({
      config: {
        ...store.config,
        movementSpeed: value
      }
    })),
  setCommand: command =>
    set(store => ({
      config: {
        ...store.config,
        command
      }
    })),
  advance: () =>
    set(store => ({
      state: advanceSimulation(store.state, store.config)
    })),
  reset: () =>
    set(() => ({
      state: createInitialState(),
      config: { ...initialConfig }
    }))
}));
