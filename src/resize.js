// Round grips on the sides of the selected item. Dragging one moves only that side.
import * as THREE from 'three';
import { toWorld } from './geometry.js';

const SIDES = [
  { size: 'w', axis: 'x', sign: -1, color: '#e5484d' },
  { size: 'w', axis: 'x', sign: 1, color: '#e5484d' },
  { size: 'h', axis: 'y', sign: 1, color: '#30a46c' },
  { size: 'd', axis: 'z', sign: -1, color: '#3e63dd' },
  { size: 'd', axis: 'z', sign: 1, color: '#3e63dd' },
];
const MIN_SIZE = 0.05;

export function createResizer(scene, camera) {
  const geometry = new THREE.SphereGeometry(1, 16, 12);
  const grips = SIDES.map((side) => {
    // Drawn over everything, so a grip is never hidden inside a wall.
    const grip = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: side.color, depthTest: false, transparent: true }));
    grip.renderOrder = 10;
    grip.visible = false;
    grip.userData = { ...side };
    scene.add(grip);
    return grip;
  });
  let drag = null;

  // How far along the drag direction the mouse is pointing.
  function along(ray, origin, direction) {
    const offset = origin.clone().sub(ray.origin);
    const b = direction.dot(ray.direction);
    const spread = 1 - b * b;
    // Looking straight down the direction gives no usable distance.
    return spread < 0.02 ? null : (b * ray.direction.dot(offset) - direction.dot(offset)) / spread;
  }

  return {
    show(item) {
      for (const grip of grips) {
        grip.visible = Boolean(item);
        if (!item) continue;
        const { axis, sign } = grip.userData;
        const lx = axis === 'x' ? (sign * item.w) / 2 : 0;
        const lz = axis === 'z' ? (sign * item.d) / 2 : 0;
        const { x, z } = toWorld(item, lx, lz);
        const face = new THREE.Vector3(x, item.y + (axis === 'y' ? item.h : item.h / 2), z);
        const turned = toWorld({ x: 0, z: 0, rot: item.rot }, axis === 'x' ? sign : 0, axis === 'z' ? sign : 0);
        const outward = axis === 'y' ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(turned.x, 0, turned.z);
        Object.assign(grip.userData, { face, outward });
        grip.position.copy(face);
      }
    },
    // Keeps the grips the same size on screen at any distance.
    update() {
      for (const grip of grips) {
        if (!grip.visible) continue;
        const radius = camera.position.distanceTo(grip.userData.face) * 0.01;
        grip.scale.setScalar(radius);
        // Held slightly away from the side, so grips do not pile up on small items.
        grip.position.copy(grip.userData.face).addScaledVector(grip.userData.outward, radius * 2.5);
      }
    },
    hover(raycaster) {
      return raycaster.intersectObjects(grips.filter((g) => g.visible))[0]?.object ?? null;
    },
    start(raycaster, item) {
      const grip = this.hover(raycaster);
      if (!grip) return false;
      const direction = grip.userData.outward.clone();
      const origin = grip.position.clone();
      drag = { side: grip.userData, direction, origin, from: along(raycaster.ray, origin, direction), item: { ...item } };
      return true;
    },
    // The new size and position for the current mouse ray.
    move(raycaster, snap) {
      const to = along(raycaster.ray, drag.origin, drag.direction);
      if (to === null || drag.from === null) return null;
      const { side, item, direction } = drag;
      const size = Math.round(Math.min(100, Math.max(MIN_SIZE, snap(item[side.size] + to - drag.from))) * 1000) / 1000;
      // Shifting the centre by half the change keeps the opposite side still.
      const shift = (size - item[side.size]) / 2;
      return {
        [side.size]: size,
        x: Math.round((item.x + direction.x * shift) * 1000) / 1000,
        z: Math.round((item.z + direction.z * shift) * 1000) / 1000,
      };
    },
  };
}
