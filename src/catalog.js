// Every object is made of simple shapes. A part is described as fractions of the
// item's own width, height and depth, so resizing an item resizes all its parts.
//   [shape, x, y, z, width, height, depth, color]
// x and z are the part centre (-0.5 to 0.5), y is the bottom of the part (0 to 1).
// A null color means "use the color chosen for this item".

const box = (x, y, z, w, h, d, c = null) => ['box', x, y, z, w, h, d, c];
const cyl = (x, y, z, w, h, d, c = null) => ['cylinder', x, y, z, w, h, d, c];
const cone = (x, y, z, w, h, d, c = null) => ['cone', x, y, z, w, h, d, c];
const ball = (x, y, z, w, h, d, c = null) => ['sphere', x, y, z, w, h, d, c];

const WOOD = '#8a5a35';
const WHITE = '#f4f1ea';
const DARK = '#2b2b30';

const legs = (h, color = WOOD, inset = 0.42) =>
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => box(sx * inset, 0, sz * inset, 0.07, h, 0.07, color));

export const CATALOG = {
  room: { label: 'Room', group: 'Structure', size: [4, 2.7, 4], color: '#e8dcc4', floorColor: '#c49a6c' },
  wall: { label: 'Wall', group: 'Structure', size: [3, 2.7, 0.15], color: '#e8dcc4', parts: [box(0, 0, 0, 1, 1, 1)] },
  floor: { label: 'Floor', group: 'Structure', size: [3, 0.02, 3], color: '#c49a6c', elevation: -0.01, parts: [box(0, 0, 0, 1, 1, 1)] },
  door: { label: 'Door', group: 'Structure', size: [1, 2.1, 0.4], color: '#8a5a35', opening: true },
  window: { label: 'Window', group: 'Structure', size: [1.4, 1.2, 0.4], color: '#f4f1ea', opening: true, elevation: 0.9 },

  bed: {
    label: 'Bed', group: 'Furniture', size: [1.6, 0.9, 2.1], color: '#5b7db1',
    parts: [
      box(0, 0, 0, 1, 0.3, 1, WOOD),
      box(0, 0.3, 0.02, 0.96, 0.25, 0.94, WHITE),
      box(0, 0.55, 0.16, 0.98, 0.07, 0.68),
      box(0, 0.3, -0.47, 1, 0.7, 0.06, WOOD),
      box(-0.23, 0.55, -0.33, 0.38, 0.13, 0.18, WHITE),
      box(0.23, 0.55, -0.33, 0.38, 0.13, 0.18, WHITE),
    ],
  },
  sofa: {
    label: 'Sofa', group: 'Furniture', size: [2, 0.85, 0.9], color: '#c8553d',
    parts: [
      box(0, 0.12, 0, 1, 0.38, 1),
      box(0, 0.5, -0.36, 1, 0.5, 0.28),
      box(-0.44, 0.5, 0.08, 0.12, 0.22, 0.84),
      box(0.44, 0.5, 0.08, 0.12, 0.22, 0.84),
      ...legs(0.12, DARK),
    ],
  },
  chair: {
    label: 'Chair', group: 'Furniture', size: [0.5, 0.9, 0.5], color: '#d9a441',
    parts: [...legs(0.48), box(0, 0.48, 0, 1, 0.08, 1), box(0, 0.56, -0.44, 1, 0.44, 0.12)],
  },
  table: {
    label: 'Table', group: 'Furniture', size: [1.4, 0.75, 0.85], color: '#a9703f',
    parts: [...legs(0.92), box(0, 0.92, 0, 1, 0.08, 1)],
  },
  roundTable: {
    label: 'Round table', group: 'Furniture', size: [0.9, 0.45, 0.9], color: '#a9703f',
    parts: [cyl(0, 0, 0, 0.45, 0.06, 0.45, DARK), cyl(0, 0.06, 0, 0.1, 0.84, 0.1, DARK), cyl(0, 0.9, 0, 1, 0.1, 1)],
  },
  wardrobe: {
    label: 'Wardrobe', group: 'Furniture', size: [1.4, 2.1, 0.6], color: '#b98a5e',
    parts: [
      box(0, 0, -0.02, 1, 1, 0.96),
      box(0, 0.03, 0.47, 0.015, 0.94, 0.03, DARK),
      ball(-0.07, 0.48, 0.49, 0.04, 0.03, 0.07, DARK),
      ball(0.07, 0.48, 0.49, 0.04, 0.03, 0.07, DARK),
    ],
  },
  shelf: {
    label: 'Bookshelf', group: 'Furniture', size: [1, 1.8, 0.35], color: '#8a5a35',
    parts: [
      box(-0.47, 0, 0, 0.06, 1, 1),
      box(0.47, 0, 0, 0.06, 1, 1),
      box(0, 0, -0.45, 0.88, 1, 0.1),
      ...[0, 0.25, 0.5, 0.75, 0.97].map((y) => box(0, y, 0, 0.88, 0.03, 1)),
      box(-0.25, 0.28, 0, 0.3, 0.17, 0.7, '#3f7d6e'),
      box(0.18, 0.53, 0, 0.4, 0.18, 0.7, '#c8553d'),
      box(-0.1, 0.78, 0, 0.5, 0.15, 0.7, '#5b7db1'),
    ],
  },
  tvCabinet: {
    label: 'TV cabinet', group: 'Furniture', size: [1.8, 0.5, 0.45], color: '#b98a5e',
    parts: [
      ...legs(0.16, DARK, 0.45),
      box(0, 0.16, -0.02, 0.98, 0.74, 0.94),
      box(0, 0.9, 0, 1, 0.1, 1, WOOD),
      box(-0.165, 0.2, 0.455, 0.008, 0.66, 0.02, DARK),
      box(0.165, 0.2, 0.455, 0.008, 0.66, 0.02, DARK),
      ...[-0.33, 0, 0.33].map((x) => box(x, 0.62, 0.47, 0.08, 0.06, 0.04, DARK)),
    ],
  },
  tv: {
    label: 'TV', group: 'Furniture', size: [1.2, 0.75, 0.25], color: '#2b2b30',
    parts: [box(0, 0, 0, 0.35, 0.05, 1), box(0, 0.05, 0, 0.06, 0.12, 0.2), box(0, 0.15, 0, 1, 0.85, 0.2), box(0, 0.19, 0.11, 0.94, 0.77, 0.03, '#46607a')],
  },
  kitchen: {
    label: 'Kitchen counter', group: 'Furniture', size: [2.2, 0.9, 0.6], color: '#6f9e8f',
    parts: [
      box(0, 0, 0, 1, 0.93, 0.96),
      box(0, 0.93, 0, 1, 0.07, 1, WHITE),
      box(-0.25, 1, 0, 0.22, 0.02, 0.6, '#9aa4ad'),
      cyl(0.18, 1, 0, 0.1, 0.02, 0.36, DARK),
      cyl(0.34, 1, 0, 0.1, 0.02, 0.36, DARK),
    ],
  },
  fridge: {
    label: 'Fridge', group: 'Furniture', size: [0.75, 1.85, 0.7], color: '#dfe5e8',
    parts: [box(0, 0, -0.02, 1, 1, 0.94), box(0, 0.62, 0.45, 1, 0.01, 0.02, DARK), box(0.35, 0.68, 0.48, 0.06, 0.2, 0.05, DARK), box(0.35, 0.35, 0.48, 0.06, 0.2, 0.05, DARK)],
  },
  toilet: {
    label: 'Toilet', group: 'Furniture', size: [0.45, 0.75, 0.7], color: '#f4f1ea',
    parts: [cyl(0, 0, 0.12, 0.6, 0.45, 0.45), cyl(0, 0.45, 0.14, 1, 0.12, 0.7), box(0, 0.4, -0.36, 1, 0.6, 0.28)],
  },
  basin: {
    label: 'Wash basin', group: 'Furniture', size: [0.6, 0.85, 0.45], color: '#f4f1ea',
    parts: [box(0, 0, -0.1, 0.8, 0.82, 0.8, '#b98a5e'), box(0, 0.82, 0, 1, 0.18, 1), cyl(0, 1, 0.05, 0.6, 0.02, 0.65, '#9aa4ad'), box(0, 1, -0.38, 0.05, 0.18, 0.08, DARK)],
  },
  bathtub: {
    label: 'Bathtub', group: 'Furniture', size: [1.7, 0.6, 0.8], color: '#f4f1ea',
    parts: [box(0, 0, 0, 1, 0.3, 1), box(-0.47, 0.3, 0, 0.06, 0.7, 1), box(0.47, 0.3, 0, 0.06, 0.7, 1), box(0, 0.3, -0.43, 0.88, 0.7, 0.14), box(0, 0.3, 0.43, 0.88, 0.7, 0.14), box(0, 0.3, 0, 0.88, 0.45, 0.72, '#7cc4e0')],
  },

  lamp: {
    label: 'Floor lamp', group: 'Decoration', size: [0.45, 1.6, 0.45], color: '#f2d27a',
    parts: [cyl(0, 0, 0, 0.7, 0.04, 0.7, DARK), cyl(0, 0.04, 0, 0.08, 0.74, 0.08, DARK), cone(0, 0.74, 0, 1, 0.26, 1)],
  },
  plant: {
    label: 'Plant', group: 'Decoration', size: [0.6, 1.2, 0.6], color: '#4f8a4b',
    parts: [cyl(0, 0, 0, 0.55, 0.3, 0.55, '#b5651d'), cyl(0, 0.3, 0, 0.07, 0.2, 0.07, WOOD), ball(0, 0.4, 0, 1, 0.45, 1), cone(0, 0.65, 0, 0.75, 0.35, 0.75)],
  },
  rug: { label: 'Rug', group: 'Decoration', size: [2, 0.02, 1.4], color: '#a4586f', parts: [box(0, 0, 0, 1, 1, 1)] },
  painting: {
    label: 'Painting', group: 'Decoration', size: [0.9, 0.6, 0.05], color: '#e0a458', elevation: 1.3,
    parts: [box(0, 0, 0, 1, 1, 0.6, DARK), box(0, 0.08, 0.3, 0.9, 0.84, 0.4), ball(0.2, 0.55, 0.4, 0.18, 0.27, 0.4, WHITE)],
  },

  cube: { label: 'Cube', group: 'Shapes', size: [0.5, 0.5, 0.5], color: '#4a90d9', parts: [box(0, 0, 0, 1, 1, 1)] },
  sphere: { label: 'Sphere', group: 'Shapes', size: [0.5, 0.5, 0.5], color: '#e25b5b', parts: [ball(0, 0, 0, 1, 1, 1)] },
  cone: { label: 'Cone', group: 'Shapes', size: [0.5, 0.7, 0.5], color: '#59b36a', parts: [cone(0, 0, 0, 1, 1, 1)] },
  cylinder: { label: 'Cylinder', group: 'Shapes', size: [0.5, 0.7, 0.5], color: '#9b6dd6', parts: [cyl(0, 0, 0, 1, 1, 1)] },
};

export function createItem(type, props = {}) {
  const def = CATALOG[type];
  const [w, h, d] = def.size;
  return {
    id: crypto.randomUUID(),
    type,
    x: 0,
    y: def.elevation ?? 0,
    z: 0,
    rot: 0,
    w,
    h,
    d,
    color: def.color,
    ...(def.floorColor && { floorColor: def.floorColor }),
    ...props,
  };
}
