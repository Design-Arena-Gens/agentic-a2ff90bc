export type Vector2 = {
  x: number;
  y: number;
};

export type Tile = "floor" | "obstacle" | "cover";

export type AbilityId = "shield_drone" | "suppression_pulse";

export type Ability = {
  id: AbilityId;
  name: string;
  cooldown: number;
  remaining: number;
};

export type Bot = {
  id: string;
  name: string;
  health: number;
  position: Vector2;
  destination: Vector2 | null;
  path: Vector2[];
  targetEnemyId: string | null;
  state: "idle" | "advancing" | "providing_cover" | "retreating" | "holding";
  abilities: Ability[];
};

export type Enemy = {
  id: string;
  name: string;
  health: number;
  position: Vector2;
  threatLevel: number;
  isAggressive: boolean;
};

export type PlayerCommand = "hold" | "advance" | "protect";

export type Grid = Tile[][];

export type SimulationLog = {
  tick: number;
  message: string;
};

export type SimulationConfig = {
  damageMultiplier: number;
  movementSpeed: "standard" | "fast" | "very-fast";
  command: PlayerCommand;
};

export type SimulationState = {
  tick: number;
  grid: Grid;
  bots: Bot[];
  enemies: Enemy[];
  logs: SimulationLog[];
  playerPosition: Vector2;
};
