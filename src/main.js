import * as THREE from 'three';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { CATALOG, createItem } from './catalog.js';
import { snapToWall, toLocal } from './geometry.js';
import { buildItem } from './meshes.js';
import { createStore, parseHouse } from './store.js';
import { sampleHouse } from './sample.js';
import { skyForestApartment } from './apartment.js';
import { japaneseStudio } from './studio.js';
import { createWalker } from './walk.js';
import { createResizer } from './resize.js';
import { renderThumbnails } from './thumbnails.js';

const $ = (selector) => document.querySelector(selector);
const canvas = $('#view');

// Scene, lights and ground.
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#cfe4f5');
scene.add(new THREE.HemisphereLight('#ffffff', '#8d8273', 2));
const sun = new THREE.DirectionalLight('#fff4de', 1.4);
sun.position.set(8, 18, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25 });
scene.add(sun);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshLambertMaterial({ color: '#a9c08c' }));
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.07;
ground.receiveShadow = true;
scene.add(ground);
const grid = new THREE.GridHelper(40, 80, '#6b7f55', '#8fa673');
grid.position.y = -0.06;
scene.add(grid);

const house = new THREE.Group();
const ceilings = new THREE.Group();
const preview = new THREE.Group();
scene.add(house, ceilings, preview);

// The editor and the viewer use the same first person camera.
const walker = createWalker();
const camera = walker.camera;
const resizer = createResizer(scene, camera);
let resizing = false;

const gizmo = new TransformControls(camera, canvas);
const gizmoHelper = gizmo.getHelper();
scene.add(gizmoHelper);

const outline = new THREE.BoxHelper(undefined, '#1d5fd1');
outline.visible = false;
scene.add(outline);

const raycaster = new THREE.Raycaster();
const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

let selectedId = null;
let placing = null; // the item that follows the mouse before it is dropped
let drag = null;
let walking = false;

const store = createStore(() => refresh());

// The editor starts in the air, looking down at the house.
const START_POSE = { x: 0, z: 8, lift: 6, yaw: 0, pitch: -0.75 };

const snap = (value) => ($('#snap').checked ? Math.round(value * 10) / 10 : value);
const round = (value) => Math.round(value * 1000) / 1000;

function rebuild() {
  house.clear();
  for (const item of store.items) house.add(buildItem(item, store.items));
}

const objectOf = (id) => house.children.find((o) => o.userData.id === id);

function renderDesigns() {
  $('#design').replaceChildren(...store.designs.map((d) => new Option(d.name, d.id)));
  $('#design').value = store.current.id;
}

function refresh() {
  renderDesigns();
  if (!store.find(selectedId)) selectedId = null;
  rebuild();
  walker.setItems(store.items);
  select(selectedId);
}

function select(id) {
  selectedId = id;
  const object = objectOf(id);
  gizmo.detach();
  outline.visible = Boolean(object);
  // Resize mode uses its own grips instead of the move and rotate handles.
  const resizeMode = gizmo.mode === 'scale';
  resizer.show(resizeMode && object ? store.find(id) : null);
  if (object) {
    if (!resizeMode) gizmo.attach(object);
    outline.setFromObject(object);
  }
  renderInspector();
  updateStatus();
}

function updateStatus() {
  let text = 'Pick something on the left to place it. Click an object to select it, then drag it to move. Move with W A S D, turn with the left and right arrows, drag to look around, hold Space to fly up and Z to come down.';
  if (placing) {
    const where = CATALOG[placing.type].opening ? 'on a wall' : 'where you want it';
    text = `Click ${where} to place the ${CATALOG[placing.type].label.toLowerCase()}. Press R to rotate, hold Shift to place several, or press Esc to cancel.`;
  } else if (selectedId && gizmo.mode === 'scale') {
    text = 'Drag a round grip to resize: red for width, green for height, blue for depth. Only the side you drag moves. Press 1 to go back to moving.';
  } else if (selectedId) {
    text = 'Drag to move. Press R to rotate 90 degrees, Delete to remove, or Ctrl/Cmd + D to duplicate. Hold Alt while moving a room to leave its furniture behind.';
  }
  $('#status').textContent = text;
}

// Mouse picking.
function aim(event) {
  const rect = canvas.getBoundingClientRect();
  const pointer = new THREE.Vector2(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
}

const floorPoint = () => raycaster.ray.intersectPlane(floorPlane, new THREE.Vector3());

function pick(ignore = new Set()) {
  for (const hit of raycaster.intersectObjects(house.children, true)) {
    let object = hit.object;
    while (object.parent !== house) object = object.parent;
    if (!ignore.has(object.userData.id)) return { hit, item: store.find(object.userData.id) };
  }
  return null;
}

// Snaps a door or window to a wall without changing which side it opens to.
function snapOpening(item, x, z, others) {
  const spot = snapToWall(x, z, others);
  if (spot && Math.cos(THREE.MathUtils.degToRad(item.rot - spot.rot)) < 0) spot.rot += 180;
  return spot;
}

// Where an item should go for the current mouse position.
function dropPosition(item, offset, ignore) {
  const point = floorPoint();
  if (!point) return null;
  if (CATALOG[item.type].opening) {
    const others = store.items.filter((i) => i.id !== item.id);
    // Aim at the wall itself when the mouse is over one, otherwise use the floor.
    const target = pick(ignore);
    const at = target && (target.item.type === 'room' || target.item.type === 'wall') ? target.hit.point : point;
    return snapOpening(item, at.x, at.z, others) ?? { x: snap(point.x), z: snap(point.z) };
  }
  if (item.type === 'room' || item.type === 'wall') return { x: snap(point.x + offset.x), z: snap(point.z + offset.z) };

  // Furniture can rest on top of other objects, such as a TV on a table.
  const target = pick(ignore);
  const onTop = target && target.item.type !== 'room' && target.hit.face.normal.y > 0.9 && Math.abs(target.hit.point.y) > 0.05;
  let surface = onTop ? target.hit.point : point;
  if (target && !onTop && (target.item.type === 'room' || target.item.type === 'wall')) {
    const normal = target.hit.face.normal.clone().transformDirection(target.hit.object.matrixWorld);
    if (Math.abs(normal.y) < 0.5) {
      // Stand the item just in front of the wall, not on the far side of it.
      const angle = THREE.MathUtils.degToRad(item.rot);
      const cos = Math.abs(Math.cos(angle));
      const sin = Math.abs(Math.sin(angle));
      const reach = (Math.abs(normal.x) * (cos * item.w + sin * item.d) + Math.abs(normal.z) * (sin * item.w + cos * item.d)) / 2;
      surface = target.hit.point.clone().addScaledVector(normal, reach + 0.01);
    }
  }
  const elevation = onTop ? round(surface.y) : (CATALOG[item.type].elevation ?? 0);
  return { x: snap(surface.x + offset.x), y: elevation, z: snap(surface.z + offset.z) };
}

// Placing new items.
function startPlacing(type) {
  select(null);
  placing = createItem(type);
  clearPreview();
  document.querySelectorAll('[data-type]').forEach((b) => b.classList.toggle('active', b.dataset.type === type));
  updateStatus();
}

function stopPlacing() {
  placing = null;
  clearPreview();
  document.querySelectorAll('[data-type]').forEach((b) => b.classList.remove('active'));
  updateStatus();
}

function clearPreview() {
  // Preview materials are private copies, so free them when the preview changes.
  preview.traverse((o) => o.isMesh && o.material.dispose());
  preview.clear();
}

function drawPreview() {
  clearPreview();
  const object = buildItem(placing, store.items);
  object.traverse((o) => {
    if (!o.isMesh) return;
    o.material = o.material.clone();
    Object.assign(o.material, { transparent: true, opacity: 0.55 });
    o.castShadow = false;
  });
  preview.add(object);
}

let pressStart = null;
let looking = false;

canvas.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return;
  pressStart = { x: event.clientX, y: event.clientY };
  document.activeElement?.blur();
  if (!walking && gizmo.axis) return;
  if (!walking && selectedId) {
    aim(event);
    if (resizer.start(raycaster, store.find(selectedId))) {
      resizing = true;
      canvas.setPointerCapture(event.pointerId);
      return;
    }
  }
  canvas.setPointerCapture(event.pointerId);
  looking = true;
  if (walking || placing) return;
  aim(event);
  const target = pick();
  // Only the selected item can be dragged, so looking around never moves things by accident.
  if (!target || target.item.id !== selectedId) return;
  looking = false;
  const item = target.item;
  const point = floorPoint();
  if (!point) return;
  const contents =
    item.type === 'room' && !event.altKey
      ? store.items.filter((i) => {
          if (i.type === 'room') return false;
          const p = toLocal(item, i.x, i.z);
          return Math.abs(p.x) <= item.w / 2 && Math.abs(p.z) <= item.d / 2;
        })
      : [];
  // Keep the grab point, so the item does not jump to the mouse.
  const grab = item.type === 'room' || item.type === 'wall' ? point : target.hit.point;
  drag = {
    id: item.id,
    offset: { x: item.x - grab.x, z: item.z - grab.z },
    contents: contents.map((i) => ({ item: i, dx: i.x - item.x, dz: i.z - item.z })),
    moved: false,
  };
});

canvas.addEventListener('pointermove', (event) => {
  if (resizing) {
    aim(event);
    const change = resizer.move(raycaster, snap);
    if (!change) return;
    const item = store.find(selectedId);
    Object.assign(item, change);
    rebuild();
    resizer.show(item);
    outline.setFromObject(objectOf(item.id));
    renderInspector();
    return;
  }
  if (!walking && !looking) {
    aim(event);
    canvas.style.cursor = resizer.hover(raycaster) ? 'grab' : '';
  }
  if (looking && Math.hypot(event.clientX - pressStart.x, event.clientY - pressStart.y) >= 4) {
    walker.look(event.movementX, event.movementY);
    pressStart.turned = true;
  }
  if (walking) return;
  aim(event);
  if (placing) {
    const position = dropPosition(placing, { x: 0, z: 0 }, new Set());
    if (position) {
      Object.assign(placing, position);
      drawPreview();
    }
    return;
  }
  if (!drag || !pressStart) return;
  if (!drag.moved && Math.hypot(event.clientX - pressStart.x, event.clientY - pressStart.y) < 4) return;
  drag.moved = true;
  const item = store.find(drag.id);
  const ignore = new Set([drag.id, ...drag.contents.map((c) => c.item.id)]);
  const position = dropPosition(item, drag.offset, ignore);
  if (!position) return;
  Object.assign(item, position);
  for (const c of drag.contents) Object.assign(c.item, { x: round(item.x + c.dx), z: round(item.z + c.dz) });
  rebuild();
  gizmo.attach(objectOf(item.id));
  outline.setFromObject(objectOf(item.id));
});

canvas.addEventListener('pointerup', (event) => {
  if (event.button !== 0 || !pressStart) return;
  const clicked = !pressStart.turned && Math.hypot(event.clientX - pressStart.x, event.clientY - pressStart.y) < 4;
  pressStart = null;
  looking = false;
  if (walking) return;
  if (resizing) {
    resizing = false;
    store.commit();
    return;
  }
  if (drag) {
    drag = null;
    store.commit();
    renderInspector();
    return;
  }
  if (!clicked) return;
  aim(event);
  if (placing) {
    const position = dropPosition(placing, { x: 0, z: 0 }, new Set());
    if (!position) return;
    const item = { ...placing, ...position, id: crypto.randomUUID() };
    store.commit([...store.items, item]);
    if (event.shiftKey) return;
    stopPlacing();
    select(item.id);
  } else if (!gizmo.axis) {
    select(pick()?.item.id ?? null);
  }
});

canvas.addEventListener('pointercancel', () => {
  if (drag || resizing) store.commit();
  resizing = false;
  drag = null;
  pressStart = null;
  looking = false;
});

// Gizmo: move, resize and rotate.
function setMode(mode) {
  gizmo.setMode(mode);
  gizmo.showX = mode !== 'rotate';
  gizmo.showZ = mode !== 'rotate';
  gizmo.rotationSnap = THREE.MathUtils.degToRad(15);
  document.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  select(selectedId);
}

gizmo.addEventListener('dragging-changed', (event) => {
  if (event.value) return;
  const item = store.find(selectedId);
  const object = gizmo.object;
  if (!item || !object) return;
  if (gizmo.mode === 'translate') {
    for (const key of ['x', 'y', 'z']) {
      if (Math.abs(object.position[key] - item[key]) > 1e-6) item[key] = snap(object.position[key]);
    }
    item.y = Math.max(0, item.y);
    if (CATALOG[item.type].opening) {
      Object.assign(item, snapOpening(item, item.x, item.z, store.items.filter((i) => i.id !== item.id)));
    }
  } else if (gizmo.mode === 'rotate') {
    const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(object.quaternion);
    item.rot = (Math.round(THREE.MathUtils.radToDeg(Math.atan2(forward.x, forward.z))) + 360) % 360;
  }
  store.commit();
  refresh();
});

// Actions on the selected item.
function removeSelected() {
  if (selectedId) store.commit(store.items.filter((i) => i.id !== selectedId));
}

function duplicateSelected() {
  const item = store.find(selectedId);
  if (!item) return;
  const copy = { ...item, id: crypto.randomUUID(), x: round(item.x + 0.5), z: round(item.z + 0.5) };
  store.commit([...store.items, copy]);
  select(copy.id);
}

function rotate90() {
  if (placing) {
    placing.rot = (placing.rot + 90) % 360;
    drawPreview();
    return;
  }
  const item = store.find(selectedId);
  if (!item) return;
  item.rot = (item.rot + 90) % 360;
  store.commit();
}

// Side panels.
function renderPalette() {
  const palette = $('#palette');
  const pictures = renderThumbnails();
  palette.innerHTML = '<h2>Add to house</h2>';
  for (const group of new Set(Object.values(CATALOG).map((d) => d.group))) {
    const title = document.createElement('h3');
    title.textContent = group;
    const buttons = document.createElement('div');
    buttons.className = 'grid';
    for (const [type, def] of Object.entries(CATALOG)) {
      if (def.group !== group) continue;
      const button = document.createElement('button');
      // The button shows a picture of the item. Its name appears when you hover over it.
      button.title = def.label;
      button.setAttribute('aria-label', def.label);
      button.append(Object.assign(new Image(), { src: pictures[type], alt: '' }));
      button.dataset.type = type;
      button.onclick = () => startPlacing(type);
      buttons.append(button);
    }
    palette.append(title, buttons);
  }
}

function renderInspector() {
  const panel = $('#inspector');
  const item = store.find(selectedId);
  panel.hidden = !item;
  if (!item) return;
  panel.innerHTML = `<h2>${CATALOG[item.type].label}</h2>`;

  const field = (label, key, attributes) => {
    const row = document.createElement('label');
    row.className = 'field';
    row.textContent = label;
    const input = Object.assign(document.createElement('input'), attributes, { value: item[key] });
    input.onchange = () => {
      const target = store.find(item.id);
      if (input.type === 'color') {
        target[key] = input.value;
      } else {
        const value = Number(input.value);
        if (input.value === '' || !Number.isFinite(value)) return renderInspector();
        target[key] = Math.min(100, Math.max(Number(input.min), value));
      }
      store.commit();
    };
    row.append(input);
    panel.append(row);
  };
  const number = (min, step = 0.1) => ({ type: 'number', min, step });

  field('Width (m)', 'w', number(0.02));
  field('Height (m)', 'h', number(0.02));
  field('Depth (m)', 'd', number(0.02));
  field('Position X', 'x', number(-100));
  field('Position Z', 'z', number(-100));
  field('Above floor', 'y', number(0));
  field('Rotation', 'rot', number(-360, 15));
  field(item.type === 'room' ? 'Wall color' : 'Color', 'color', { type: 'color' });
  if (item.type === 'room') field('Floor color', 'floorColor', { type: 'color' });

  const actions = document.createElement('div');
  actions.className = 'grid';
  for (const [label, action] of [['Duplicate', duplicateSelected], ['Delete', removeSelected]]) {
    const button = Object.assign(document.createElement('button'), { textContent: label, onclick: action });
    actions.append(button);
  }
  if (item.type === 'door' && !item.sliding) {
    const button = Object.assign(document.createElement('button'), { textContent: 'Swap hinge' });
    button.onclick = () => {
      const target = store.find(item.id);
      target.flip = !target.flip;
      store.commit();
    };
    actions.append(button);
  }
  panel.append(actions);
}

// Switching between editor and viewer.
function setWalking(value) {
  if (value === walking) return;
  walking = value;
  if (value) {
    stopPlacing();
    select(null);
    const rooms = store.items.filter((i) => i.type === 'room');
    const covered = store.items.filter((i) => i.type === 'room' || (i.type === 'floor' && i.ceiling));
    for (const room of covered) {
      const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(room.w, room.d), new THREE.MeshBasicMaterial({ color: '#f3efe6' }));
      ceiling.rotation.set(Math.PI / 2, 0, (-room.rot * Math.PI) / 180);
      ceiling.position.set(room.x, room.type === 'room' ? room.y + room.h : 2.7, room.z);
      ceilings.add(ceiling);
    }
  } else {
    for (const c of ceilings.children) {
      c.geometry.dispose();
      c.material.dispose();
    }
    ceilings.clear();
  }
  gizmo.enabled = !value;
  // The camera stays where it is. Only the editor can fly up.
  walker.setPose({}, { fly: !value });
  grid.visible = !value;
  document.querySelectorAll('.editor-only').forEach((el) => (el.style.display = value ? 'none' : ''));
  $('#walkHud').hidden = !value;
  document.activeElement?.blur();
}

addEventListener('keydown', (event) => {
  if ($('#addDialog').open) return; // the dialog handles its own keys
  if (walking) {
    if (event.key === 'Escape') setWalking(false);
    return;
  }
  if (event.target.matches('input:not([type=checkbox])')) return;
  const key = event.key.toLowerCase();
  const command = event.ctrlKey || event.metaKey;
  if (command && key === 'z') event.shiftKey ? store.redo() : store.undo();
  else if (command && key === 'y') store.redo();
  else if (command && key === 'd') duplicateSelected();
  else if (command) return;
  else if (key === 'escape') placing ? stopPlacing() : select(null);
  else if (key === 'delete' || key === 'backspace') removeSelected();
  else if (key === 'r') rotate90();
  else if (key === '1') setMode('translate');
  else if (key === '2') setMode('scale');
  else if (key === '3') setMode('rotate');
  else return;
  event.preventDefault();
});

// Viewer settings, remembered between visits.
function viewSetting(inputId, outputId, apply, format) {
  const input = $(inputId);
  const key = `architect-simulator:${input.id}`;
  const initial = input.value;
  const set = (value) => {
    input.value = value; // the slider keeps the value inside its own range
    apply(Number(input.value));
    $(outputId).textContent = format(Number(input.value));
  };
  input.oninput = () => {
    set(input.value);
    localStorage.setItem(key, input.value);
  };
  // Settings saved under the older name are still picked up.
  const old = input.id === 'eyeHeight' ? localStorage.getItem('architect-simulator:eye-height') : null;
  set(localStorage.getItem(key) ?? old ?? initial);
}
viewSetting('#eyeHeight', '#eyeValue', (v) => walker.setEyeHeight(v), (v) => `${v.toFixed(2)} m`);
viewSetting('#fov', '#fovValue', (v) => walker.setFieldOfView(v), (v) => `${v}°`);

// Toolbar.
// The toolbar can wrap onto more lines, so the side panels start below it.
renderDesigns();
new ResizeObserver(([entry]) => {
  const { height } = entry.target.getBoundingClientRect();
  if (height) document.documentElement.style.setProperty('--panel-top', `${height + 20}px`);
}).observe($('#toolbar'));
$('#walk').onclick = () => setWalking(true);
$('#exit').onclick = () => setWalking(false);
$('#undo').onclick = () => store.undo();
$('#redo').onclick = () => store.redo();
document.querySelectorAll('[data-mode]').forEach((b) => (b.onclick = () => setMode(b.dataset.mode)));
$('#topView').onclick = () => walker.setPose({ x: 0, z: 0.3, lift: 11, yaw: 0, pitch: -1.5 });
$('#export').onclick = () => {
  const blob = new Blob([JSON.stringify({ items: store.items }, null, 2)], { type: 'application/json' });
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'house.json' });
  link.click();
  URL.revokeObjectURL(link.href);
};
$('#open').onclick = () => $('#file').click();
$('#file').onchange = async (event) => {
  const [file] = event.target.files;
  event.target.value = '';
  if (!file) return;
  try {
    const items = parseHouse(await file.text());
    leaveSelection();
    if (!store.create(file.name.replace(/\.json$/i, ''), items)) storageFull();
  } catch (error) {
    alert(`Sorry, that file could not be opened. ${error.message}`);
  }
};

// Houses. Each one is saved separately, so switching never replaces your work.
// Copied houses share item ids, so nothing may stay selected when switching.
function leaveSelection() {
  stopPlacing();
  select(null);
}
const storageFull = () => alert('Sorry, the browser could not save the house. Please use Export to keep a copy as a file.');

$('#design').onchange = (event) => {
  leaveSelection();
  if (!store.open(event.target.value)) {
    alert('Sorry, that house could not be opened.');
    renderDesigns();
  }
  event.target.blur(); // so the arrow and letter keys move the camera again
};
// What a new house can start with.
const STARTS = {
  empty: { name: 'My house', build: () => [] },
  sample: { name: 'Sample house', build: sampleHouse },
  apartment: { name: 'Sky Forest apartment', build: skyForestApartment },
  studio: { name: 'Japanese studio', build: japaneseStudio },
};
const addDialog = $('#addDialog');
const chosenStart = () => STARTS[addDialog.querySelector('[name=start]:checked').value];
const suggestName = () => ($('#houseName').placeholder = chosenStart().name);

$('#add').onclick = () => {
  leaveSelection();
  addDialog.querySelector('form').reset();
  addDialog.returnValue = '';
  suggestName();
  addDialog.showModal();
};
addDialog.querySelector('fieldset').onchange = suggestName;
addDialog.onclose = () => {
  document.activeElement?.blur();
  if (addDialog.returnValue !== 'create') return;
  const start = chosenStart();
  if (!store.create($('#houseName').value.trim() || start.name, start.build())) storageFull();
};
$('#duplicate').onclick = () => {
  const name = `${store.current.name} copy`;
  leaveSelection();
  if (!store.duplicate(name)) storageFull();
};
$('#rename').onclick = () => {
  const name = prompt('New name for this house:', store.current.name);
  if (name !== null) store.rename(name);
};
$('#remove').onclick = () => {
  if (!confirm(`Delete the house "${store.current.name}"? This cannot be undone.`)) return;
  leaveSelection();
  store.remove();
};
$('#clear').onclick = () => confirm('Remove everything from this house? You can still use Undo.') && store.commit([]);

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

renderPalette();
setMode('translate');
refresh();
resize();
walker.setPose(START_POSE, { fly: true });

const timer = new THREE.Timer();
renderer.setAnimationLoop((time) => {
  timer.update(time);
  walker.update(Math.min(timer.getDelta(), 0.05));
  resizer.update();
  renderer.render(scene, camera);
});
