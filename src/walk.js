// First person camera shared by the editor and the viewer: WASD or arrow keys to move.
// The editor can also fly up with Space. Z comes down in both modes.
import * as THREE from 'three';
import { obstaclesOf, move, isBlocked, PLAYER_RADIUS } from './geometry.js';

const DEFAULT_EYE_HEIGHT = 1.6;
const WALK_SPEED = 2.2;
const RUN_SPEED = 4;
const FLY_SPEED = 3;
const TURN_SPEED = 1.6;
const MAX_LIFT = 30;

const KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'KeyZ', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'];
const TYPING = 'input:not([type=checkbox]):not([type=range]), textarea';

export function createWalker() {
  const camera = new THREE.PerspectiveCamera(72, 1, 0.05, 200);
  camera.rotation.order = 'YXZ';
  const pressed = new Set();
  let obstacles = [];
  // lift is how far the feet are above the ground.
  let pose = { x: 0, z: 0, lift: 0, yaw: 0, pitch: 0 };
  let eyeHeight = DEFAULT_EYE_HEIGHT;
  let canFly = false;

  addEventListener('keydown', (e) => {
    // Shortcuts such as Cmd + D are not movement. Releases can be missed while Cmd is down.
    if (e.ctrlKey || e.metaKey) return pressed.clear();
    if (!KEYS.includes(e.code) || e.target.matches(TYPING)) return;
    e.preventDefault();
    // Otherwise Space would also press the last button that was clicked.
    if (e.code === 'Space') document.activeElement?.blur();
    pressed.add(e.code);
  });
  addEventListener('keyup', (e) => pressed.delete(e.code));
  addEventListener('blur', () => pressed.clear());

  const held = (...codes) => (codes.some((c) => pressed.has(c)) ? 1 : 0);

  return {
    camera,
    setFieldOfView(value) {
      camera.fov = value;
      camera.updateProjectionMatrix();
    },
    setEyeHeight(value) {
      eyeHeight = value;
    },
    setItems(items) {
      obstacles = obstaclesOf(items);
    },
    getPose: () => ({ ...pose }),
    setPose(next, { fly = canFly } = {}) {
      canFly = fly;
      pose = { ...pose, ...next };
      pressed.clear();
    },
    look(dx, dy) {
      pose.yaw -= dx * 0.004;
      pose.pitch = THREE.MathUtils.clamp(pose.pitch - dy * 0.004, -1.5, 1.5);
    },
    update(dt) {
      const running = held('ShiftLeft', 'ShiftRight');
      pose.yaw += (held('ArrowLeft', 'KeyQ') - held('ArrowRight', 'KeyE')) * TURN_SPEED * dt;

      // Only the editor can climb, but the viewer can still come down from a height.
      const climb = (canFly ? held('Space') : 0) - held('KeyZ');
      if (climb) {
        const rise = climb * FLY_SPEED * (running ? 2 : 1) * dt;
        const lift = THREE.MathUtils.clamp(pose.lift + rise, 0, MAX_LIFT);
        // Coming down stops on top of walls and furniture instead of sinking into them.
        const stuck = isBlocked(pose.x, pose.z, obstacles, PLAYER_RADIUS, pose.lift);
        if (rise > 0 || stuck || !isBlocked(pose.x, pose.z, obstacles, PLAYER_RADIUS, lift)) pose.lift = lift;
      }

      const forward = held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown');
      const side = held('KeyD') - held('KeyA');
      if (forward || side) {
        // Higher up, movement is faster so large plans are quick to cross.
        const speed = (running ? RUN_SPEED : WALK_SPEED) * (1 + pose.lift * 0.15) * dt;
        const length = Math.hypot(forward, side);
        const dx = ((-Math.sin(pose.yaw) * forward + Math.cos(pose.yaw) * side) / length) * speed;
        const dz = ((-Math.cos(pose.yaw) * forward - Math.sin(pose.yaw) * side) / length) * speed;
        Object.assign(pose, move(pose, dx, dz, obstacles, pose.lift));
      }
      camera.position.set(pose.x, eyeHeight + pose.lift, pose.z);
      camera.rotation.set(pose.pitch, pose.yaw, 0);
    },
  };
}
