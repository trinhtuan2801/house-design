import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wallsOf, wallPieces, snapToWall, obstaclesOf, move, isBlocked } from '../src/geometry.js';
import { sampleHouse } from '../src/sample.js';
import { japaneseStudio } from '../src/studio.js';
import { CATALOG, createItem } from '../src/catalog.js';
import { buildItem } from '../src/meshes.js';
import { skyForestApartment } from '../src/apartment.js';

test('a door cuts a hole with a lintel above it', () => {
  const [wall] = wallsOf(createItem('wall', { w: 4 }));
  const pieces = wallPieces(wall, [createItem('door')]);
  assert.equal(pieces.length, 3);
  const lintel = pieces.find((p) => p.y > 0);
  assert.ok(Math.abs(lintel.y - 2.1) < 1e-9);
});

test('the character is stopped by a wall and passes through a door', () => {
  const room = createItem('room');
  const closed = move({ x: 0, z: 0 }, 0, 4, obstaclesOf([room]));
  assert.ok(closed.z < 2 - 0.15);
  const door = createItem('door', { z: 1.925 });
  const open = move({ x: 0, z: 0 }, 0, 4, obstaclesOf([room, door]));
  assert.ok(open.z > 3.9);
});

test('a door between two rooms opens both walls', () => {
  const items = [createItem('room', { x: -2 }), createItem('room', { x: 2 })];
  const spot = snapToWall(-0.1, 0, items);
  assert.ok(Math.abs(spot.x) < 1e-9);
  items.push(createItem('door', spot));
  const end = move({ x: -2, z: 0 }, 4, 0, obstaclesOf(items));
  assert.ok(end.x > 1.9);
});

test('flying high enough passes over walls', () => {
  const obstacles = obstaclesOf([createItem('room')]);
  assert.ok(move({ x: 0, z: 0 }, 0, 4, obstacles, 1).z < 2);
  assert.ok(move({ x: 0, z: 0 }, 0, 4, obstacles, 3).z > 3.9);
});

test('rugs can be walked over', () => {
  assert.equal(isBlocked(0, 0, obstaclesOf([createItem('rug')])), false);
});

test('every room of the apartment is reachable from the living room', () => {
  // The front door is left out here, so any way outside would be a gap in the walls.
  const obstacles = obstaclesOf(skyForestApartment().filter((i) => !(i.type === 'door' && i.w === 1.08)));
  const step = 0.1;
  const seen = new Set();
  const queue = [[15, 0]];
  while (queue.length) {
    const [i, j] = queue.pop();
    const key = `${i},${j}`;
    if (seen.has(key) || Math.abs(i) > 50 || Math.abs(j) > 50 || isBlocked(i * step, j * step, obstacles)) continue;
    seen.add(key);
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
  }
  const rooms = { bedroom: [-23, -8], multipurpose: [-7, 22], bathroom2: [-19, -28], bathroom1: [2, -28], loggia: [24, 34], dryingYard: [-31, 31] };
  for (const [name, [i, j]] of Object.entries(rooms)) assert.ok(seen.has(`${i},${j}`), name);
  assert.ok(![...seen].some((key) => Math.abs(Number(key.split(',')[0])) > 45), 'no way out through the walls');
});

test('every room of the sample house is reachable from the living room', () => {
  const obstacles = obstaclesOf(sampleHouse());
  const step = 0.1;
  const seen = new Set();
  const queue = [[-20, 0]];
  while (queue.length) {
    const [i, j] = queue.pop();
    const key = `${i},${j}`;
    if (seen.has(key) || Math.abs(i) > 70 || Math.abs(j) > 50 || isBlocked(i * step, j * step, obstacles)) continue;
    seen.add(key);
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
  }
  assert.ok(seen.has('10,-5'), 'bedroom');
  assert.ok(seen.has('10,15'), 'kitchen');
  assert.ok(seen.has('-25,40'), 'outside');
});

test('the whole Japanese studio is reachable, with no way out except the front door', () => {
  const step = 0.05;
  const reach = (list) => {
    const obstacles = obstaclesOf(list);
    const seen = new Set();
    const queue = [[0, 40]];
    while (queue.length) {
      const [i, j] = queue.pop();
      const key = `${i},${j}`;
      if (seen.has(key) || Math.abs(i) > 60 || Math.abs(j) > 120 || isBlocked(i * step, j * step, obstacles)) continue;
      seen.add(key);
      queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
    }
    return seen;
  };
  // Pixel positions on the plan, as grid cells.
  const cell = (px, py) => `${Math.round(((px - 360) * 0.0052) / step)},${Math.round(((py - 960) * 0.0052) / step)}`;
  const seen = reach(japaneseStudio());
  for (const [name, spot] of Object.entries({ hallway: cell(455, 700), entrance: cell(455, 270), bathroom: cell(315, 520), balcony: cell(215, 1815) })) {
    assert.ok(seen.has(spot), name);
  }
  const closed = reach(japaneseStudio().filter((item) => !(item.type === 'door' && item.w === 0.92)));
  assert.ok(!closed.has(cell(455, 100)), 'no other way out');
});

test('every catalog item can be built', () => {
  for (const type of Object.keys(CATALOG)) {
    assert.ok(buildItem(createItem(type), []).children.length > 0, type);
  }
});
