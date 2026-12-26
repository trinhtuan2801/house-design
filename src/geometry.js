// Plain math for walls, openings and collisions. No Three.js here, so it is easy to test.
// Angles are in degrees and follow the Three.js rotation around the Y axis.
import { CATALOG } from './catalog.js';

export const WALL_THICKNESS = 0.15;

export function toWorld(item, lx, lz) {
  const a = (item.rot * Math.PI) / 180;
  return { x: item.x + lx * Math.cos(a) + lz * Math.sin(a), z: item.z - lx * Math.sin(a) + lz * Math.cos(a) };
}

export function toLocal(item, x, z) {
  const a = (item.rot * Math.PI) / 180;
  const dx = x - item.x;
  const dz = z - item.z;
  return { x: dx * Math.cos(a) - dz * Math.sin(a), z: dx * Math.sin(a) + dz * Math.cos(a) };
}

// The wall lines of a room or a single wall, as boxes on the ground plane.
export function wallsOf(item) {
  if (item.type === 'wall') return [{ x: item.x, z: item.z, rot: item.rot, length: item.w, t: item.d, y: item.y, h: item.h }];
  if (item.type !== 'room') return [];
  const t = WALL_THICKNESS;
  // Walls sit inside the room footprint, so neighbouring rooms never overlap.
  const sides = [
    [0, -item.d / 2 + t / 2, 0, item.w],
    [0, item.d / 2 - t / 2, 0, item.w],
    [-item.w / 2 + t / 2, 0, 90, item.d - 2 * t],
    [item.w / 2 - t / 2, 0, 90, item.d - 2 * t],
  ];
  return sides.map(([lx, lz, rot, length]) => ({ ...toWorld(item, lx, lz), rot: item.rot + rot, length, t, y: item.y, h: item.h }));
}

const isParallel = (a, b) => Math.abs(Math.sin(((a - b) * Math.PI) / 180)) < 0.02;

// Splits one wall into solid boxes, leaving holes where doors and windows are.
export function wallPieces(wall, openings) {
  const half = wall.length / 2;
  const holes = [];
  for (const o of openings) {
    if (!isParallel(o.rot, wall.rot)) continue;
    const p = toLocal(wall, o.x, o.z);
    if (Math.abs(p.z) > o.d / 2) continue;
    const from = Math.max(-half, p.x - o.w / 2);
    const to = Math.min(half, p.x + o.w / 2);
    const bottom = Math.max(wall.y, o.y);
    const top = Math.min(wall.y + wall.h, o.y + o.h);
    if (to - from > 0.001 && top - bottom > 0.001) holes.push({ from, to, bottom, top });
  }

  const cuts = [...new Set([-half, half, ...holes.flatMap((h) => [h.from, h.to])])].sort((a, b) => a - b);
  const pieces = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const [from, to] = [cuts[i], cuts[i + 1]];
    if (to - from < 0.001) continue;
    const mid = (from + to) / 2;
    const covering = holes.filter((h) => h.from < mid && h.to > mid).sort((a, b) => a.bottom - b.bottom);
    let y = wall.y;
    const add = (top) => {
      if (top - y > 0.001) pieces.push({ ...toWorld(wall, mid, 0), rot: wall.rot, w: to - from, d: wall.t, y, h: top - y });
    };
    for (const h of covering) {
      add(h.bottom);
      y = Math.max(y, h.top);
    }
    add(wall.y + wall.h);
  }
  return pieces;
}

// Moves a door or window onto the closest wall. Returns null when no wall is near.
export function snapToWall(x, z, items, maxDistance = 0.8) {
  const walls = items.flatMap(wallsOf);
  let best = null;
  for (const wall of walls) {
    const p = toLocal(wall, x, z);
    // Rounded to whole centimetres, so the size panel shows tidy numbers.
    const along = Math.round(Math.max(-wall.length / 2, Math.min(wall.length / 2, p.x)) * 100) / 100;
    const distance = Math.hypot(p.x - along, p.z);
    if (distance <= maxDistance && (!best || distance < best.distance)) best = { wall, along, distance };
  }
  if (!best) return null;
  const point = toWorld(best.wall, best.along, 0);
  // Two rooms side by side give a double wall, so centre the opening between both.
  for (const other of walls) {
    if (other === best.wall || !isParallel(other.rot, best.wall.rot)) continue;
    const p = toLocal(other, point.x, point.z);
    if (Math.abs(p.z) > 0.001 && Math.abs(p.z) <= 0.2 && Math.abs(p.x) <= other.length / 2) {
      const middle = toWorld(other, p.x, p.z / 2);
      return { x: middle.x, z: middle.z, rot: best.wall.rot % 180 };
    }
  }
  return { x: point.x, z: point.z, rot: best.wall.rot % 180 };
}

// Everything the walking character can bump into.
export function obstaclesOf(items) {
  const openings = items.filter((i) => CATALOG[i.type].opening);
  const boxes = items.flatMap(wallsOf).flatMap((wall) => wallPieces(wall, openings));
  for (const i of items) {
    // Windows keep their glass solid, doors stay open.
    if (i.type !== 'room' && i.type !== 'wall' && i.type !== 'door') boxes.push(i);
    // The glass half of a sliding door is solid too.
    if (i.sliding) boxes.push({ ...i, ...toWorld(i, -i.w / 4, 0), w: i.w / 2, d: 0.1 });
  }
  return boxes;
}

export const PLAYER_RADIUS = 0.22;
const STEP_HEIGHT = 0.25;
const BODY_HEIGHT = 1.7;

// feet is how high the character's feet are, which matters when flying.
export function isBlocked(x, z, obstacles, radius = PLAYER_RADIUS, feet = 0) {
  return obstacles.some((o) => {
    if (o.y + o.h <= feet + STEP_HEIGHT || o.y >= feet + BODY_HEIGHT) return false;
    const p = toLocal(o, x, z);
    const dx = Math.max(Math.abs(p.x) - o.w / 2, 0);
    const dz = Math.max(Math.abs(p.z) - o.d / 2, 0);
    return dx * dx + dz * dz < radius * radius;
  });
}

// Moves one axis at a time so the character slides along walls.
export function move(position, dx, dz, obstacles, feet = 0) {
  let { x, z } = position;
  const blocked = (px, pz) => isBlocked(px, pz, obstacles, PLAYER_RADIUS, feet);
  // Something was placed on top of the character, so let them walk out of it.
  if (blocked(x, z)) return { x: x + dx, z: z + dz };
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.05));
  for (let i = 0; i < steps; i++) {
    if (!blocked(x + dx / steps, z)) x += dx / steps;
    if (!blocked(x, z + dz / steps)) z += dz / steps;
  }
  return { x, z };
}

// The free spot nearest to the wanted starting point.
export function findFreeSpot(x, z, obstacles) {
  for (let r = 0; r <= 12; r += 0.25) {
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
      const spot = { x: x + Math.cos(a) * r, z: z + Math.sin(a) * r };
      if (!isBlocked(spot.x, spot.z, obstacles)) return spot;
    }
  }
  return { x, z };
}
