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
    label: 'Bed', group: 'Bedroom', size: [1.6, 0.9, 2.1], color: '#5b7db1',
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
    label: 'Sofa', group: 'Living room', size: [2, 0.85, 0.9], color: '#c8553d',
    parts: [
      box(0, 0.12, 0, 1, 0.38, 1),
      box(0, 0.5, -0.36, 1, 0.5, 0.28),
      box(-0.44, 0.5, 0.08, 0.12, 0.22, 0.84),
      box(0.44, 0.5, 0.08, 0.12, 0.22, 0.84),
      ...legs(0.12, DARK),
    ],
  },
  chair: {
    label: 'Chair', group: 'Kitchen and dining', size: [0.5, 0.9, 0.5], color: '#d9a441',
    parts: [...legs(0.48), box(0, 0.48, 0, 1, 0.08, 1), box(0, 0.56, -0.44, 1, 0.44, 0.12)],
  },
  table: {
    label: 'Table', group: 'Kitchen and dining', size: [1.4, 0.75, 0.85], color: '#a9703f',
    parts: [...legs(0.92), box(0, 0.92, 0, 1, 0.08, 1)],
  },
  roundTable: {
    label: 'Round table', group: 'Living room', size: [0.9, 0.45, 0.9], color: '#a9703f',
    parts: [cyl(0, 0, 0, 0.45, 0.06, 0.45, DARK), cyl(0, 0.06, 0, 0.1, 0.84, 0.1, DARK), cyl(0, 0.9, 0, 1, 0.1, 1)],
  },
  wardrobe: {
    label: 'Wardrobe', group: 'Bedroom', size: [1.4, 2.1, 0.6], color: '#b98a5e',
    parts: [
      box(0, 0, -0.02, 1, 1, 0.96),
      box(0, 0.03, 0.47, 0.015, 0.94, 0.03, DARK),
      ball(-0.07, 0.48, 0.49, 0.04, 0.03, 0.07, DARK),
      ball(0.07, 0.48, 0.49, 0.04, 0.03, 0.07, DARK),
    ],
  },
  shelf: {
    label: 'Bookshelf', group: 'Study', size: [1, 1.8, 0.35], color: '#8a5a35',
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
    label: 'TV cabinet', group: 'Living room', size: [1.8, 0.5, 0.45], color: '#b98a5e',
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
    label: 'TV', group: 'Living room', size: [1.2, 0.75, 0.25], color: '#2b2b30',
    parts: [box(0, 0, 0, 0.35, 0.05, 1), box(0, 0.05, 0, 0.06, 0.12, 0.2), box(0, 0.15, 0, 1, 0.85, 0.2), box(0, 0.19, 0.11, 0.94, 0.77, 0.03, '#46607a')],
  },
  kitchen: {
    label: 'Kitchen counter', group: 'Kitchen and dining', size: [2.2, 0.9, 0.6], color: '#6f9e8f',
    parts: [
      box(0, 0, 0, 1, 0.93, 0.96),
      box(0, 0.93, 0, 1, 0.07, 1, WHITE),
      box(-0.25, 1, 0, 0.22, 0.02, 0.6, '#9aa4ad'),
      cyl(0.18, 1, 0, 0.1, 0.02, 0.36, DARK),
      cyl(0.34, 1, 0, 0.1, 0.02, 0.36, DARK),
    ],
  },
  fridge: {
    label: 'Fridge', group: 'Kitchen and dining', size: [0.75, 1.85, 0.7], color: '#dfe5e8',
    parts: [box(0, 0, -0.02, 1, 1, 0.94), box(0, 0.62, 0.45, 1, 0.01, 0.02, DARK), box(0.35, 0.68, 0.48, 0.06, 0.2, 0.05, DARK), box(0.35, 0.35, 0.48, 0.06, 0.2, 0.05, DARK)],
  },
  toilet: {
    label: 'Toilet', group: 'Bathroom', size: [0.45, 0.75, 0.7], color: '#f4f1ea',
    parts: [cyl(0, 0, 0.12, 0.6, 0.45, 0.45), cyl(0, 0.45, 0.14, 1, 0.12, 0.7), box(0, 0.4, -0.36, 1, 0.6, 0.28)],
  },
  basin: {
    label: 'Wash basin', group: 'Bathroom', size: [0.6, 0.85, 0.45], color: '#f4f1ea',
    parts: [box(0, 0, -0.1, 0.8, 0.82, 0.8, '#b98a5e'), box(0, 0.82, 0, 1, 0.18, 1), cyl(0, 1, 0.05, 0.6, 0.02, 0.65, '#9aa4ad'), box(0, 1, -0.38, 0.05, 0.18, 0.08, DARK)],
  },
  bathtub: {
    label: 'Bathtub', group: 'Bathroom', size: [1.7, 0.6, 0.8], color: '#f4f1ea',
    parts: [box(0, 0, 0, 1, 0.3, 1), box(-0.47, 0.3, 0, 0.06, 0.7, 1), box(0.47, 0.3, 0, 0.06, 0.7, 1), box(0, 0.3, -0.43, 0.88, 0.7, 0.14), box(0, 0.3, 0.43, 0.88, 0.7, 0.14), box(0, 0.3, 0, 0.88, 0.45, 0.72, '#7cc4e0')],
  },

  // Bedroom
  singleBed: {
    label: 'Single bed', group: 'Bedroom', size: [1, 0.8, 2], color: '#d98b8b',
    parts: [box(0, 0, 0, 1, 0.34, 1, WOOD), box(0, 0.34, 0.02, 0.94, 0.25, 0.94, WHITE), box(0, 0.59, 0.17, 0.96, 0.08, 0.66), box(0, 0.34, -0.47, 1, 0.66, 0.06, WOOD), box(0, 0.59, -0.31, 0.65, 0.15, 0.2, WHITE)],
  },
  nightstand: {
    label: 'Bedside table', group: 'Bedroom', size: [0.5, 0.5, 0.42], color: '#b98a5e',
    parts: [...legs(0.2, DARK), box(0, 0.2, 0, 1, 0.8, 1), box(0, 0.58, 0.5, 0.9, 0.03, 0.02, DARK), box(0, 0.74, 0.52, 0.2, 0.07, 0.05, DARK)],
  },
  dresser: {
    label: 'Chest of drawers', group: 'Bedroom', size: [1.2, 0.85, 0.5], color: '#c9a27a',
    parts: [box(0, 0.08, -0.02, 1, 0.92, 0.96), ...legs(0.08, DARK, 0.44), ...[0.36, 0.66].map((y) => box(0, y, 0.47, 0.96, 0.02, 0.02, DARK)), ...[0.22, 0.51, 0.8].map((y) => box(0, y, 0.49, 0.24, 0.05, 0.04, DARK))],
  },
  dressingTable: {
    label: 'Dressing table', group: 'Bedroom', size: [1.1, 1.45, 0.5], color: '#e6d3c1',
    parts: [...[-0.45, 0.45].flatMap((x) => [-0.4, 0.4].map((z) => box(x, 0, z, 0.06, 0.48, 0.09, WOOD))), box(0, 0.45, 0, 1, 0.1, 1), box(0, 0.55, -0.42, 0.55, 0.45, 0.08, WOOD), box(0, 0.58, -0.37, 0.48, 0.39, 0.03, '#b7d7e8'), cyl(0.33, 0.55, 0.05, 0.08, 0.09, 0.16, '#c8553d'), cyl(0.2, 0.55, 0.15, 0.06, 0.06, 0.12, '#5b7db1')],
  },
  stool: {
    label: 'Stool', group: 'Bedroom', size: [0.4, 0.45, 0.4], color: '#d9a441',
    parts: [...legs(0.8, WOOD, 0.3), cyl(0, 0.8, 0, 1, 0.2, 1)],
  },

  // Living room
  armchair: {
    label: 'Armchair', group: 'Living room', size: [0.9, 0.9, 0.85], color: '#4f7c73',
    parts: [box(0, 0.14, 0, 0.96, 0.32, 0.96), box(0, 0.46, -0.34, 0.96, 0.54, 0.28), box(-0.4, 0.46, 0.1, 0.2, 0.22, 0.8), box(0.4, 0.46, 0.1, 0.2, 0.22, 0.8), ...legs(0.14, DARK)],
  },
  beanbag: {
    label: 'Bean bag', group: 'Living room', size: [0.85, 0.7, 0.85], color: '#e07a5f',
    parts: [ball(0, 0, 0, 1, 0.65, 1), ball(0, 0.35, -0.12, 0.75, 0.65, 0.65)],
  },
  coffeeTable: {
    label: 'Coffee table', group: 'Living room', size: [1.1, 0.42, 0.6], color: '#a9703f',
    parts: [...legs(0.86, DARK, 0.44), box(0, 0.86, 0, 1, 0.14, 1), box(0, 0.3, 0, 0.88, 0.07, 0.82), box(-0.2, 1, 0, 0.25, 0.1, 0.4, '#5b7db1')],
  },
  piano: {
    label: 'Piano', group: 'Living room', size: [1.5, 1.2, 0.65], color: '#26262b',
    parts: [box(0, 0, -0.2, 1, 1, 0.6), box(0, 0.55, 0.22, 1, 0.08, 0.5), box(0, 0.63, 0.27, 0.92, 0.03, 0.34, WHITE), box(-0.47, 0, 0.35, 0.06, 0.55, 0.14), box(0.47, 0, 0.35, 0.06, 0.55, 0.14)],
  },
  fireplace: {
    label: 'Fireplace', group: 'Living room', size: [1.4, 1.1, 0.4], color: '#b5654a',
    parts: [box(0, 0, -0.1, 1, 0.9, 0.8), box(0, 0.9, 0, 1.0, 0.1, 1, WHITE), box(0, 0.02, 0.31, 0.56, 0.58, 0.04, DARK), cone(-0.1, 0.05, 0.36, 0.16, 0.35, 0.15, '#f28c28'), cone(0.08, 0.05, 0.36, 0.2, 0.45, 0.15, '#f2c12e')],
  },
  speaker: {
    label: 'Speaker', group: 'Living room', size: [0.28, 1, 0.3], color: '#3a3a40',
    parts: [box(0, 0, 0, 1, 1, 0.9), cyl(0, 0.72, 0.47, 0.45, 0.13, 0.08, '#9aa4ad'), box(0, 0.2, 0.46, 0.7, 0.4, 0.05, DARK)],
  },

  // Kitchen and dining
  diningSet: {
    label: 'Dining set', group: 'Kitchen and dining', size: [1.6, 0.9, 1.7], color: '#a9703f',
    parts: [
      ...[-0.4, 0.4].flatMap((x) => [-0.2, 0.2].map((z) => box(x, 0, z, 0.06, 0.76, 0.05, WOOD))),
      box(0, 0.76, 0, 1, 0.07, 0.52),
      ...[-0.25, 0.25].flatMap((x) => [-1, 1].flatMap((side) => [box(x, 0.46, side * 0.36, 0.28, 0.06, 0.24, '#d9a441'), box(x, 0, side * 0.36, 0.07, 0.46, 0.07, WOOD), box(x, 0.52, side * 0.46, 0.28, 0.48, 0.05, '#d9a441')])),
    ],
  },
  barStool: {
    label: 'Bar stool', group: 'Kitchen and dining', size: [0.38, 0.75, 0.38], color: '#c8553d',
    parts: [cyl(0, 0, 0, 0.8, 0.04, 0.8, DARK), cyl(0, 0.04, 0, 0.14, 0.86, 0.14, '#9aa4ad'), cyl(0, 0.3, 0, 0.6, 0.03, 0.6, '#9aa4ad'), cyl(0, 0.9, 0, 1, 0.1, 1)],
  },
  island: {
    label: 'Kitchen island', group: 'Kitchen and dining', size: [1.6, 0.9, 0.9], color: '#44606f',
    parts: [box(0, 0, -0.08, 0.92, 0.93, 0.76), box(0, 0.93, 0, 1, 0.07, 1, WHITE), ball(-0.2, 1, 0, 0.14, 0.1, 0.24, '#d98b3a')],
  },
  wallCabinet: {
    label: 'Wall cabinet', group: 'Kitchen and dining', size: [1.2, 0.7, 0.35], color: '#6f9e8f', elevation: 1.5,
    parts: [box(0, 0, -0.02, 1, 1, 0.96), box(0, 0.03, 0.47, 0.012, 0.94, 0.02, DARK), box(-0.08, 0.1, 0.5, 0.02, 0.25, 0.05, DARK), box(0.08, 0.1, 0.5, 0.02, 0.25, 0.05, DARK)],
  },
  stove: {
    label: 'Cooker', group: 'Kitchen and dining', size: [0.6, 0.9, 0.6], color: '#dfe5e8',
    parts: [box(0, 0, -0.02, 1, 0.96, 0.96), box(0, 0.2, 0.47, 0.82, 0.5, 0.03, DARK), box(0, 0.74, 0.5, 0.7, 0.03, 0.05, '#9aa4ad'), ...[-0.22, 0.22].flatMap((x) => [-0.22, 0.22].map((z) => cyl(x, 0.96, z, 0.3, 0.04, 0.3, DARK)))],
  },
  microwave: {
    label: 'Microwave', group: 'Kitchen and dining', size: [0.5, 0.3, 0.38], color: '#b9c0c6',
    parts: [box(0, 0, -0.02, 1, 1, 0.94), box(-0.14, 0.14, 0.46, 0.64, 0.72, 0.03, DARK), box(0.36, 0.6, 0.47, 0.16, 0.16, 0.03, '#46607a'), box(0.36, 0.2, 0.47, 0.16, 0.24, 0.03, DARK)],
  },
  waterDispenser: {
    label: 'Water dispenser', group: 'Kitchen and dining', size: [0.35, 1.35, 0.35], color: '#f4f1ea',
    parts: [box(0, 0, 0, 1, 0.68, 1), cyl(0, 0.68, 0, 0.75, 0.3, 0.75, '#7cc4e0'), cyl(0, 0.98, 0, 0.3, 0.02, 0.3, '#5b7db1'), box(0, 0.45, 0.5, 0.45, 0.12, 0.08, DARK)],
  },

  // Study
  desk: {
    label: 'Desk', group: 'Study', size: [1.4, 0.75, 0.7], color: '#c9a27a',
    parts: [box(0, 0.92, 0, 1, 0.08, 1), box(-0.47, 0, 0, 0.04, 0.92, 0.9, DARK), box(0.33, 0, 0, 0.3, 0.92, 0.9), box(0.33, 0.62, 0.46, 0.14, 0.04, 0.02, DARK), box(0.33, 0.3, 0.46, 0.14, 0.04, 0.02, DARK)],
  },
  officeChair: {
    label: 'Office chair', group: 'Study', size: [0.6, 1.1, 0.6], color: '#3a4a63',
    parts: [box(0, 0, 0, 0.9, 0.05, 0.12, DARK), box(0, 0, 0, 0.12, 0.05, 0.9, DARK), cyl(0, 0.05, 0, 0.12, 0.34, 0.12, '#9aa4ad'), box(0, 0.39, 0.02, 0.85, 0.1, 0.8), box(0, 0.49, -0.36, 0.75, 0.51, 0.12), box(-0.45, 0.58, 0, 0.1, 0.04, 0.55, DARK), box(0.45, 0.58, 0, 0.1, 0.04, 0.55, DARK)],
  },
  computer: {
    label: 'Computer', group: 'Study', size: [0.6, 0.45, 0.45], color: '#2b2b30',
    parts: [box(0, 0, -0.25, 0.35, 0.04, 0.3), box(0, 0.04, -0.3, 0.07, 0.2, 0.06), box(0, 0.22, -0.28, 1, 0.78, 0.08), box(0, 0.26, -0.23, 0.92, 0.69, 0.02, '#5d86b0'), box(-0.06, 0, 0.25, 0.65, 0.04, 0.3, '#9aa4ad'), box(0.4, 0, 0.25, 0.1, 0.06, 0.18, '#9aa4ad')],
  },
  lowShelf: {
    label: 'Cube shelf', group: 'Study', size: [1.2, 0.8, 0.35], color: '#f4f1ea',
    parts: [...[0, 0.47, 0.94].map((y) => box(0, y, 0, 1, 0.06, 1)), ...[-0.48, -0.16, 0.16, 0.48].map((x) => box(x, 0, 0, 0.04, 1, 1)), box(-0.32, 0.06, 0, 0.24, 0.32, 0.8, '#e07a5f'), box(0, 0.53, 0, 0.22, 0.3, 0.8, '#5b7db1'), box(0.32, 0.06, 0, 0.2, 0.26, 0.8, '#d9a441')],
  },
  whiteboard: {
    label: 'Whiteboard', group: 'Study', size: [1.4, 0.9, 0.05], color: '#9aa4ad', elevation: 1,
    parts: [box(0, 0, 0, 1, 1, 0.6), box(0, 0.06, 0.25, 0.95, 0.88, 0.4, '#ffffff'), box(-0.18, 0.64, 0.48, 0.4, 0.04, 0.1, '#5b7db1'), box(-0.1, 0.46, 0.48, 0.56, 0.04, 0.1, DARK), box(0.2, 0.22, 0.48, 0.24, 0.14, 0.1, '#c8553d')],
  },

  // Bathroom
  shower: {
    label: 'Shower', group: 'Bathroom', size: [0.9, 2.1, 0.9], color: '#f4f1ea',
    parts: [box(0, 0, 0, 1, 0.04, 1), box(-0.3, 0.04, -0.46, 0.04, 0.93, 0.04, '#9aa4ad'), box(-0.3, 0.95, -0.32, 0.04, 0.02, 0.3, '#9aa4ad'), cyl(-0.3, 0.92, -0.18, 0.24, 0.03, 0.24, '#9aa4ad'), box(-0.3, 0.5, -0.43, 0.12, 0.04, 0.08, DARK)],
  },
  mirror: {
    label: 'Mirror', group: 'Bathroom', size: [0.7, 0.9, 0.05], color: '#b98a5e', elevation: 1.05,
    parts: [box(0, 0, 0, 1, 1, 0.6), box(0, 0.05, 0.25, 0.88, 0.9, 0.4, '#b7d7e8'), box(-0.2, 0.55, 0.47, 0.05, 0.28, 0.1, '#ffffff')],
  },
  towelRack: {
    label: 'Towel rack', group: 'Bathroom', size: [0.6, 0.8, 0.12], color: '#7cc4e0', elevation: 0.7,
    parts: [box(0, 0.92, 0, 1, 0.04, 0.3, '#9aa4ad'), box(-0.47, 0.88, -0.3, 0.05, 0.12, 0.4, '#9aa4ad'), box(0.47, 0.88, -0.3, 0.05, 0.12, 0.4, '#9aa4ad'), box(-0.2, 0.1, 0.15, 0.36, 0.86, 0.35), box(0.22, 0.3, 0.15, 0.3, 0.66, 0.35, WHITE)],
  },
  washer: {
    label: 'Washing machine', group: 'Bathroom', size: [0.6, 0.85, 0.6], color: '#f4f1ea',
    parts: [box(0, 0, -0.03, 1, 1, 0.94), box(0, 0.2, 0.45, 0.62, 0.5, 0.04, '#9aa4ad'), box(0, 0.27, 0.48, 0.46, 0.36, 0.03, '#46607a'), box(0.25, 0.84, 0.45, 0.32, 0.09, 0.03, DARK), cyl(-0.3, 0.83, 0.46, 0.12, 0.11, 0.08, '#9aa4ad')],
  },
  laundryBasket: {
    label: 'Laundry basket', group: 'Bathroom', size: [0.45, 0.6, 0.45], color: '#cfa66b',
    parts: [cyl(0, 0, 0, 0.9, 0.82, 0.9), cyl(0, 0.82, 0, 1, 0.08, 1, WOOD), ball(-0.1, 0.78, 0.05, 0.6, 0.22, 0.55, WHITE), ball(0.15, 0.8, -0.1, 0.45, 0.2, 0.45, '#5b7db1')],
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

  tableLamp: {
    label: 'Table lamp', group: 'Decoration', size: [0.3, 0.5, 0.3], color: '#f2d27a',
    parts: [cyl(0, 0, 0, 0.6, 0.08, 0.6, DARK), cyl(0, 0.08, 0, 0.1, 0.45, 0.1, DARK), cone(0, 0.5, 0, 1, 0.5, 1)],
  },
  ceilingLamp: {
    label: 'Hanging lamp', group: 'Decoration', size: [0.5, 0.7, 0.5], color: '#e0a458', elevation: 2,
    parts: [cyl(0, 0.4, 0, 0.04, 0.6, 0.04, DARK), cone(0, 0.15, 0, 1, 0.35, 1), ball(0, 0.02, 0, 0.3, 0.2, 0.3, '#fff3bf')],
  },
  cactus: {
    label: 'Cactus', group: 'Decoration', size: [0.4, 0.8, 0.4], color: '#4f8a4b',
    parts: [cyl(0, 0, 0, 0.75, 0.25, 0.75, '#b5651d'), cyl(0, 0.25, 0, 0.32, 0.65, 0.32), ball(0, 0.82, 0, 0.32, 0.18, 0.32), box(0.25, 0.48, 0, 0.3, 0.08, 0.16), cyl(0.36, 0.5, 0, 0.18, 0.28, 0.18), box(-0.22, 0.36, 0, 0.25, 0.08, 0.16), cyl(-0.32, 0.38, 0, 0.18, 0.2, 0.18)],
  },
  flowerVase: {
    label: 'Flower vase', group: 'Decoration', size: [0.25, 0.5, 0.25], color: '#5b7db1',
    parts: [cyl(0, 0, 0, 0.6, 0.45, 0.6), cyl(0, 0.45, 0, 0.1, 0.35, 0.1, '#4f8a4b'), ball(0, 0.75, 0, 0.45, 0.22, 0.45, '#e25b5b'), ball(-0.25, 0.65, 0.05, 0.35, 0.18, 0.35, '#f2c12e'), ball(0.25, 0.68, -0.05, 0.35, 0.18, 0.35, '#e58bb4')],
  },
  books: {
    label: 'Books', group: 'Decoration', size: [0.35, 0.25, 0.22], color: '#c8553d',
    parts: [box(-0.32, 0, 0, 0.2, 0.9, 1), box(-0.1, 0, 0, 0.18, 1, 0.9, '#3f7d6e'), box(0.1, 0, 0, 0.18, 0.8, 1, '#5b7db1'), box(0.33, 0, 0, 0.18, 0.92, 0.85, '#d9a441')],
  },
  clock: {
    label: 'Wall clock', group: 'Decoration', size: [0.4, 0.4, 0.06], color: '#8a5a35', elevation: 1.7,
    parts: [box(0, 0, -0.1, 1, 1, 0.7), box(0, 0.08, 0.25, 0.84, 0.84, 0.3, WHITE), box(0, 0.48, 0.45, 0.05, 0.34, 0.2, DARK), box(0.12, 0.47, 0.45, 0.26, 0.05, 0.2, DARK)],
  },
  curtain: {
    label: 'Curtain', group: 'Decoration', size: [1.8, 2.4, 0.15], color: '#b56576',
    parts: [box(0, 0.96, 0, 1, 0.02, 0.3, DARK), ...[-0.43, -0.33, -0.23, 0.23, 0.33, 0.43].map((x, i) => cyl(x, 0, 0, 0.12, 0.96, i % 2 ? 0.7 : 1))],
  },
  roundRug: {
    label: 'Round rug', group: 'Decoration', size: [1.6, 0.02, 1.6], color: '#5b7db1',
    parts: [cyl(0, 0, 0, 1, 0.7, 1), cyl(0, 0.7, 0, 0.7, 0.2, 0.7, WHITE), cyl(0, 0.9, 0, 0.4, 0.1, 0.4)],
  },
  aquarium: {
    label: 'Aquarium', group: 'Decoration', size: [1, 1.2, 0.4], color: '#3a3a40',
    parts: [box(0, 0, 0, 1, 0.55, 1), box(0, 0.55, 0, 0.96, 0.4, 0.9, '#7cc4e0'), box(0, 0.95, 0, 1, 0.05, 1), box(-0.2, 0.7, 0.46, 0.1, 0.05, 0.03, '#f28c28'), box(0.18, 0.8, 0.46, 0.08, 0.04, 0.03, '#f2c12e'), cone(0.32, 0.55, 0.46, 0.07, 0.22, 0.05, '#4f8a4b')],
  },
  coatStand: {
    label: 'Coat stand', group: 'Decoration', size: [0.5, 1.75, 0.5], color: '#8a5a35',
    parts: [cyl(0, 0, 0, 0.8, 0.03, 0.8), cyl(0, 0.03, 0, 0.09, 0.95, 0.09), box(0, 0.9, 0, 0.7, 0.025, 0.06), box(0, 0.84, 0, 0.06, 0.025, 0.7), ball(0, 0.96, 0, 0.14, 0.04, 0.14), box(-0.3, 0.55, 0, 0.22, 0.34, 0.3, '#3a4a63')],
  },
  airConditioner: {
    label: 'Air conditioner', group: 'Decoration', size: [0.9, 0.3, 0.22], color: '#f4f1ea', elevation: 2.2,
    parts: [box(0, 0, 0, 1, 1, 0.9), box(0, 0.12, 0.46, 0.9, 0.12, 0.05, DARK), box(0.34, 0.68, 0.46, 0.08, 0.08, 0.04, '#59b36a')],
  },
  fan: {
    label: 'Standing fan', group: 'Decoration', size: [0.45, 1.3, 0.4], color: '#7cc4e0',
    parts: [cyl(0, 0, 0, 0.8, 0.04, 0.9, DARK), cyl(0, 0.04, 0, 0.08, 0.66, 0.09, '#9aa4ad'), ball(0, 0.64, 0, 1, 0.36, 0.3), ball(0, 0.77, 0.15, 0.25, 0.09, 0.2, DARK)],
  },

  // Outdoor
  tree: {
    label: 'Tree', group: 'Outdoor', size: [1.6, 3, 1.6], color: '#4f8a4b',
    parts: [cyl(0, 0, 0, 0.16, 0.45, 0.16, WOOD), ball(0, 0.35, 0, 1, 0.45, 1), ball(0.1, 0.62, 0, 0.7, 0.38, 0.7)],
  },
  bush: {
    label: 'Bush', group: 'Outdoor', size: [0.9, 0.6, 0.7], color: '#5f9e54',
    parts: [ball(-0.2, 0, 0, 0.6, 0.85, 0.9), ball(0.22, 0, 0.05, 0.55, 0.75, 0.85), ball(0, 0.2, -0.05, 0.65, 0.8, 0.9)],
  },
  bench: {
    label: 'Garden bench', group: 'Outdoor', size: [1.5, 0.85, 0.6], color: '#a9703f',
    parts: [...legs(0.5, DARK, 0.44), box(0, 0.5, 0.05, 1, 0.07, 0.9), box(0, 0.68, -0.42, 1, 0.13, 0.1), box(0, 0.87, -0.42, 1, 0.13, 0.1), box(-0.45, 0.5, -0.42, 0.04, 0.45, 0.08, DARK), box(0.45, 0.5, -0.42, 0.04, 0.45, 0.08, DARK)],
  },
  umbrella: {
    label: 'Parasol', group: 'Outdoor', size: [2, 2.3, 2], color: '#e07a5f',
    parts: [cyl(0, 0, 0, 0.25, 0.04, 0.25, DARK), cyl(0, 0.04, 0, 0.03, 0.84, 0.03, '#9aa4ad'), cone(0, 0.78, 0, 1, 0.22, 1)],
  },
  bicycle: {
    label: 'Bicycle', group: 'Outdoor', size: [1.7, 1, 0.45], color: '#c8553d',
    parts: [...[-0.32, 0.32].flatMap((x) => [ball(x, 0, 0, 0.36, 0.62, 0.12, DARK), ball(x, 0.2, 0, 0.12, 0.22, 0.16, '#9aa4ad')]), box(0, 0.45, 0, 0.55, 0.06, 0.14), box(-0.13, 0.3, 0, 0.05, 0.52, 0.12), box(0.25, 0.4, 0, 0.05, 0.52, 0.12), box(-0.13, 0.82, 0, 0.17, 0.07, 0.35, DARK), box(0.25, 0.9, 0, 0.05, 0.06, 1, DARK)],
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
