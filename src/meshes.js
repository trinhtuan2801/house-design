// Turns house items into low poly Three.js objects.
import * as THREE from 'three';
import { CATALOG } from './catalog.js';
import { wallsOf, wallPieces, toLocal } from './geometry.js';

// All shapes share a unit size and are stretched to fit.
const GEOMETRY = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cylinder: new THREE.CylinderGeometry(0.5, 0.5, 1, 10),
  cone: new THREE.ConeGeometry(0.5, 1, 10),
  sphere: new THREE.SphereGeometry(0.5, 10, 7),
};

const materials = new Map();
function material(color, opacity = 1) {
  const key = `${color}/${opacity}`;
  if (!materials.has(key)) {
    materials.set(key, new THREE.MeshLambertMaterial({ color, flatShading: true, opacity, transparent: opacity < 1 }));
  }
  return materials.get(key);
}

function mesh(shape, color, x, y, z, w, h, d, opacity) {
  const m = new THREE.Mesh(GEOMETRY[shape], material(color, opacity));
  m.position.set(x, y + h / 2, z);
  m.scale.set(w, h, d);
  m.castShadow = !opacity;
  m.receiveShadow = true;
  return m;
}

// Positions inside the returned group are relative to the item's base centre.
export function buildItem(item, items) {
  const def = CATALOG[item.type];
  const group = new THREE.Group();
  group.position.set(item.x, item.y, item.z);
  group.rotation.y = (item.rot * Math.PI) / 180;
  group.userData.id = item.id;
  const { w, h, d, color } = item;

  if (item.type === 'room' || item.type === 'wall') {
    if (item.type === 'room') group.add(mesh('box', item.floorColor, 0, -0.05, 0, w, 0.06, d));
    const openings = items.filter((i) => CATALOG[i.type].opening);
    for (const piece of wallsOf(item).flatMap((wall) => wallPieces(wall, openings))) {
      const p = toLocal(item, piece.x, piece.z);
      const m = mesh('box', color, p.x, piece.y - item.y, p.z, piece.w, piece.h, piece.d);
      m.rotation.y = ((piece.rot - item.rot) * Math.PI) / 180;
      group.add(m);
    }
  } else if (item.type === 'door' && item.sliding) {
    const f = 0.06;
    for (const x of [-w / 2 + f / 2, w / 2 - f / 2]) group.add(mesh('box', color, x, 0, 0, f, h, d));
    group.add(mesh('box', color, 0, h - f, 0, w - 2 * f, f, d));
    // Both glass panels are slid to one side, leaving the other half open.
    for (const z of [-0.03, 0.03]) {
      group.add(mesh('box', '#9fd3ee', -w / 4, 0.02, z, w / 2 - f, h - f - 0.02, 0.02, 0.35));
      group.add(mesh('box', color, -f / 2, 0.02, z, f, h - f - 0.02, 0.03));
    }
  } else if (item.type === 'door') {
    const f = 0.06;
    group.add(mesh('box', color, -w / 2 + f / 2, 0, 0, f, h, d));
    group.add(mesh('box', color, w / 2 - f / 2, 0, 0, f, h, d));
    group.add(mesh('box', color, 0, h - f, 0, w - 2 * f, f, d));
    // The door leaf is shown swung open.
    const leaf = new THREE.Group();
    leaf.position.set((item.flip ? 1 : -1) * (w / 2 - f), 0, d / 2);
    leaf.rotation.y = -Math.PI / 2;
    leaf.add(mesh('box', color, (w - 2 * f) / 2, 0.02, 0, w - 2 * f, h - f - 0.02, 0.05));
    leaf.add(mesh('sphere', '#d8b24a', w - 0.24, h * 0.45, 0, 0.08, 0.08, 0.16));
    group.add(leaf);
  } else if (item.type === 'window') {
    const f = 0.06;
    for (const y of [0, h - f]) group.add(mesh('box', color, 0, y, 0, w, f, d));
    for (const x of [-w / 2 + f / 2, 0, w / 2 - f / 2]) group.add(mesh('box', color, x, f, 0, f, h - 2 * f, d * 0.6));
    group.add(mesh('box', '#9fd3ee', 0, f, 0, w - 2 * f, h - 2 * f, 0.02, 0.35));
  } else {
    for (const [shape, x, y, z, pw, ph, pd, c] of def.parts) {
      group.add(mesh(shape, c ?? color, (item.flip ? -x : x) * w, y * h, z * d, pw * w, ph * h, pd * d));
    }
  }
  return group;
}
