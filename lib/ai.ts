import { findPath } from "./pathfinding";
import type {
  Ability,
  Bot,
  Enemy,
  Grid,
  SimulationConfig,
  SimulationLog,
  SimulationState,
  Tile,
  Vector2
} from "./types";

const MOVEMENT_RATE: Record<SimulationConfig["movementSpeed"], number> = {
  standard: 1,
  fast: 2,
  "very-fast": 3
};

const BASE_BOT_DAMAGE = 7;
const BASE_ENEMY_DAMAGE = 5;
const BOARD_WIDTH = 12;
const BOARD_HEIGHT = 12;

const distance = (a: Vector2, b: Vector2) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

const cloneBot = (bot: Bot): Bot => ({
  ...bot,
  position: { ...bot.position },
  destination: bot.destination ? { ...bot.destination } : null,
  path: bot.path.map(step => ({ ...step })),
  abilities: bot.abilities.map(ability => ({ ...ability }))
});

const cloneEnemy = (enemy: Enemy): Enemy => ({
  ...enemy,
  position: { ...enemy.position }
});

const buildGrid = (): Grid => {
  const grid: Grid = Array.from({ length: BOARD_HEIGHT }, () => Array<Tile>(BOARD_WIDTH).fill("floor"));

  const coverTiles: Vector2[] = [
    { x: 3, y: 3 },
    { x: 8, y: 2 },
    { x: 5, y: 6 },
    { x: 9, y: 8 },
    { x: 2, y: 9 }
  ];

  const obstacles: Vector2[] = [
    { x: 4, y: 4 },
    { x: 4, y: 5 },
    { x: 4, y: 6 },
    { x: 7, y: 4 },
    { x: 7, y: 5 },
    { x: 7, y: 6 },
    { x: 1, y: 8 },
    { x: 10, y: 3 }
  ];

  for (const cover of coverTiles) {
    grid[cover.y][cover.x] = "cover";
  }

  for (const obstacle of obstacles) {
    grid[obstacle.y][obstacle.x] = "obstacle";
  }

  return grid;
};

const defaultAbilities = (): Ability[] => [
  {
    id: "shield_drone",
    name: "Shield Drone",
    cooldown: 6,
    remaining: 0
  },
  {
    id: "suppression_pulse",
    name: "Suppression Pulse",
    cooldown: 4,
    remaining: 0
  }
];

const pickTarget = (bot: Bot, enemies: Enemy[], playerPosition: Vector2): Enemy | null => {
  if (enemies.length === 0) {
    return null;
  }

  let best: Enemy | null = null;
  let bestScore = -Infinity;

  for (const enemy of enemies) {
    const dist = distance(bot.position, enemy.position);
    const playerDist = distance(playerPosition, enemy.position);
    const engagementBonus = enemy.isAggressive ? 4 : 0;
    const healthFactor = 1 - enemy.health / 100;
    const score = enemy.threatLevel * 3 - dist * 1.2 + engagementBonus + healthFactor * 2 - playerDist * 0.4;
    if (score > bestScore) {
      bestScore = score;
      best = enemy;
    }
  }

  return best;
};

const findCoverNear = (grid: Grid, target: Vector2): Vector2 | null => {
  let best: Vector2 | null = null;
  let bestDist = Infinity;
  for (let y = 0; y < grid.length; y += 1) {
    for (let x = 0; x < grid[0].length; x += 1) {
      if (grid[y][x] === "cover") {
        const tile = { x, y };
        const dist = distance(tile, target);
        if (dist < bestDist) {
          bestDist = dist;
          best = tile;
        }
      }
    }
  }
  return best;
};

const lineOfSight = (grid: Grid, from: Vector2, to: Vector2) => {
  let x0 = from.x;
  let y0 = from.y;
  const x1 = to.x;
  const y1 = to.y;

  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;

  while (!(x0 === x1 && y0 === y1)) {
    const tile = grid[y0]?.[x0];
    if (tile === "obstacle") {
      return false;
    }
    const e2 = err * 2;
    if (e2 > -dy) {
      err -= dy;
      x0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      y0 += sy;
    }
  }

  return true;
};

const stepTowards = (bot: Bot, destination: Vector2, grid: Grid, movementRate: number) => {
  if (!bot.path.length || !destination || (bot.path.length && bot.path[bot.path.length - 1].x !== destination.x) || (bot.path.length && bot.path[bot.path.length - 1].y !== destination.y)) {
    bot.path = findPath(grid, bot.position, destination);
  }

  for (let i = 0; i < movementRate; i += 1) {
    const next = bot.path.shift();
    if (!next) {
      break;
    }
    bot.position = next;
    if (bot.position.x === destination.x && bot.position.y === destination.y) {
      bot.destination = null;
      bot.state = "holding";
      return;
    }
  }
};

const tickBotAbilities = (bot: Bot) => {
  for (const ability of bot.abilities) {
    if (ability.remaining > 0) {
      ability.remaining -= 1;
    }
  }
};

const tryUseAbilities = (
  bot: Bot,
  bots: Bot[],
  enemies: Enemy[],
  logs: SimulationLog[],
  tick: number
) => {
  const shield = bot.abilities.find(ability => ability.id === "shield_drone");
  if (shield && shield.remaining === 0) {
    const wounded = bots.find(ally => ally.health < 50);
    if (wounded) {
      wounded.health = Math.min(100, wounded.health + 15);
      shield.remaining = shield.cooldown;
      logs.push({
        tick,
        message: `${bot.name} deployed Shield Drone on ${wounded.name}`
      });
    }
  }

  const pulse = bot.abilities.find(ability => ability.id === "suppression_pulse");
  if (pulse && pulse.remaining === 0) {
    const clustered = enemies.filter(enemy => distance(enemy.position, bot.position) <= 3);
    if (clustered.length >= 2) {
      pulse.remaining = pulse.cooldown;
      for (const enemy of clustered) {
        enemy.threatLevel = Math.max(1, enemy.threatLevel - 1);
      }
      logs.push({
        tick,
        message: `${bot.name} triggered Suppression Pulse to weaken enemy formation`
      });
    }
  }
};

const resolveCombat = (
  bot: Bot,
  enemy: Enemy,
  config: SimulationConfig,
  logs: SimulationLog[],
  tick: number,
  grid: Grid
) => {
  const inRange = distance(bot.position, enemy.position) <= 3 && lineOfSight(grid, bot.position, enemy.position);
  if (!inRange) {
    return;
  }

  const damage = Math.round((BASE_BOT_DAMAGE + Math.random() * 3) * config.damageMultiplier);
  enemy.health -= damage;
  logs.push({
    tick,
    message: `${bot.name} attacked ${enemy.name} for ${damage} damage`
  });
};

const retaliate = (bot: Bot, enemies: Enemy[], logs: SimulationLog[], tick: number) => {
  const nearby = enemies.filter(enemy => distance(enemy.position, bot.position) <= 3);
  if (nearby.length === 0) {
    return;
  }

  const threat = nearby.reduce((highest, enemy) => (enemy.threatLevel > highest.threatLevel ? enemy : highest), nearby[0]);
  const damage = Math.round(BASE_ENEMY_DAMAGE + threat.threatLevel * 0.6);
  bot.health = Math.max(0, bot.health - damage);
  logs.push({
    tick,
    message: `${threat.name} returned fire on ${bot.name} for ${damage}`
  });
};

const actOnCommand = (
  bot: Bot,
  command: SimulationConfig["command"],
  target: Enemy | null,
  playerPosition: Vector2,
  grid: Grid
) => {
  switch (command) {
    case "hold": {
      if (target) {
        const cover = findCoverNear(grid, target.position);
        if (cover) {
          bot.destination = cover;
          bot.state = "providing_cover";
        }
      }
      break;
    }
    case "advance": {
      if (target) {
        bot.destination = target.position;
        bot.state = "advancing";
      }
      break;
    }
    case "protect": {
      const offsets = [
        { x: 1, y: 0 },
        { x: -1, y: 0 },
        { x: 0, y: 1 },
        { x: 0, y: -1 }
      ];
      const best = offsets
        .map(offset => ({ x: playerPosition.x + offset.x, y: playerPosition.y + offset.y }))
        .find(pos => grid[pos.y]?.[pos.x] !== "obstacle");
      if (best) {
        bot.destination = best;
        bot.state = "holding";
      }
      break;
    }
    default:
      break;
  }
};

export const createInitialState = (): SimulationState => ({
  tick: 0,
  grid: buildGrid(),
  bots: [
    {
      id: "bot-alpha",
      name: "Skyline Alpha",
      health: 100,
      position: { x: 2, y: 5 },
      destination: null,
      path: [],
      targetEnemyId: null,
      state: "holding",
      abilities: defaultAbilities()
    },
    {
      id: "bot-bravo",
      name: "Skyline Bravo",
      health: 100,
      position: { x: 3, y: 6 },
      destination: null,
      path: [],
      targetEnemyId: null,
      state: "holding",
      abilities: defaultAbilities()
    },
    {
      id: "bot-charlie",
      name: "Skyline Charlie",
      health: 100,
      position: { x: 1, y: 6 },
      destination: null,
      path: [],
      targetEnemyId: null,
      state: "holding",
      abilities: defaultAbilities()
    }
  ],
  enemies: [
    {
      id: "enemy-viper",
      name: "Viper Squad",
      health: 120,
      position: { x: 9, y: 4 },
      threatLevel: 4,
      isAggressive: true
    },
    {
      id: "enemy-widow",
      name: "Widow Snipers",
      health: 80,
      position: { x: 10, y: 7 },
      threatLevel: 5,
      isAggressive: false
    },
    {
      id: "enemy-havoc",
      name: "Havoc Bruiser",
      health: 150,
      position: { x: 8, y: 9 },
      threatLevel: 3,
      isAggressive: true
    }
  ],
  logs: [],
  playerPosition: { x: 2, y: 5 }
});

export const advanceSimulation = (
  state: SimulationState,
  config: SimulationConfig
): SimulationState => {
  const next: SimulationState = {
    tick: state.tick + 1,
    grid: state.grid,
    bots: state.bots.map(cloneBot),
    enemies: state.enemies.map(cloneEnemy),
    logs: [...state.logs],
    playerPosition: { ...state.playerPosition }
  };

  const logs: SimulationLog[] = [];
  const movementRate = MOVEMENT_RATE[config.movementSpeed];

  for (const bot of next.bots) {
    tickBotAbilities(bot);
  }

  for (const bot of next.bots) {
    const target = pickTarget(bot, next.enemies, next.playerPosition);
    bot.targetEnemyId = target?.id ?? null;

    actOnCommand(bot, config.command, target, next.playerPosition, next.grid);

    if (bot.destination) {
      stepTowards(bot, bot.destination, next.grid, movementRate);
    }

    const engaged = target && next.enemies.find(enemy => enemy.id === target.id);
    if (engaged) {
      resolveCombat(bot, engaged, config, logs, next.tick, next.grid);
    }

    tryUseAbilities(bot, next.bots, next.enemies, logs, next.tick);
  }

  for (const bot of next.bots) {
    retaliate(bot, next.enemies, logs, next.tick);
  }

  next.enemies = next.enemies.filter(enemy => enemy.health > 0);
  next.bots = next.bots.filter(bot => bot.health > 0);

  next.logs = [...logs, ...next.logs].slice(0, 20);

  return next;
};
