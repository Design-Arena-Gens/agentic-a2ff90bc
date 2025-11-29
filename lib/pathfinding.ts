import type { Grid, Tile, Vector2 } from "./types";

type Node = {
  position: Vector2;
  g: number;
  f: number;
  parent?: Node;
};

const MOVES: Vector2[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 }
];

const costForTile = (tile: Tile): number => {
  switch (tile) {
    case "cover":
      return 1.2;
    case "obstacle":
      return Number.POSITIVE_INFINITY;
    default:
      return 1;
  }
};

const heuristic = (a: Vector2, b: Vector2) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

const samePosition = (a: Vector2, b: Vector2) => a.x === b.x && a.y === b.y;

const inBounds = (grid: Grid, { x, y }: Vector2) => y >= 0 && x >= 0 && y < grid.length && x < grid[0].length;

const serialize = ({ x, y }: Vector2) => `${x},${y}`;

export const findPath = (grid: Grid, start: Vector2, goal: Vector2): Vector2[] => {
  if (samePosition(start, goal)) {
    return [];
  }

  const openSet = new Map<string, Node>();
  const closedSet = new Set<string>();

  const startNode: Node = { position: start, g: 0, f: heuristic(start, goal) };
  openSet.set(serialize(start), startNode);

  while (openSet.size > 0) {
    let currentKey: string | null = null;
    let currentNode: Node | null = null;

    for (const key of Array.from(openSet.keys())) {
      const node = openSet.get(key)!;
      if (!currentNode || node.f < currentNode.f) {
        currentNode = node;
        currentKey = key;
      }
    }

    if (!currentNode || !currentKey) {
      break;
    }

    if (samePosition(currentNode.position, goal)) {
      const path: Vector2[] = [];
      let node: Node | undefined = currentNode;
      while (node?.parent) {
        path.unshift(node.position);
        node = node.parent;
      }
      return path;
    }

    openSet.delete(currentKey);
    closedSet.add(currentKey);

    for (const move of MOVES) {
      const neighborPos = { x: currentNode.position.x + move.x, y: currentNode.position.y + move.y };
      if (!inBounds(grid, neighborPos)) {
        continue;
      }

      const tile = grid[neighborPos.y][neighborPos.x];
      const moveCost = costForTile(tile);
      if (!Number.isFinite(moveCost)) {
        continue;
      }

      const neighborKey = serialize(neighborPos);
      if (closedSet.has(neighborKey)) {
        continue;
      }

      const tentativeG = currentNode.g + moveCost;
      const existing = openSet.get(neighborKey);

      if (!existing || tentativeG < existing.g) {
        openSet.set(neighborKey, {
          position: neighborPos,
          g: tentativeG,
          f: tentativeG + heuristic(neighborPos, goal),
          parent: currentNode
        });
      }
    }
  }

  return [];
};
