import { createItem } from './catalog.js';

// A small starter house, so there is something to walk through on the first visit.
export function sampleHouse() {
  const add = (type, x, z, props = {}) => createItem(type, { x, z, ...props });
  return [
    add('room', -2.5, 0, { w: 5, d: 6 }),
    add('room', 2, -1.25, { w: 4, d: 3.5, floorColor: '#8fa7b3', color: '#dce6e4' }),
    add('room', 2, 1.75, { w: 4, d: 2.5, floorColor: '#b9b2a4', color: '#f1ead9' }),

    add('door', -2.5, 2.925),
    add('door', 0, -0.8, { rot: 90 }),
    add('door', 0, 1.7, { rot: 90 }),
    add('window', -5 + 0.075, 0, { rot: 90, w: 1.8 }),
    add('window', -2.5, -2.925),
    add('window', 2, -2.925),
    add('window', 4 - 0.075, 1.75, { rot: 90 }),

    add('rug', -3, -0.6),
    add('sofa', -3, -2.3),
    add('roundTable', -3, -0.9),
    add('tv', -3, 0.9, { rot: 180, y: 0.5 }),
    add('table', -3, 0.9, { w: 1.6, h: 0.5, d: 0.45 }),
    add('plant', -4.5, -2.5),
    add('lamp', -1.5, -2.45),

    add('bed', 2.6, -1.7),
    add('wardrobe', 0.95, -2.45),
    add('painting', 3.82, -0.6, { rot: 270 }),

    add('kitchen', 2.5, 2.55, { rot: 180 }),
    add('fridge', 0.7, 2.45, { rot: 180 }),
    add('table', 2.4, 1.3, { w: 1.1, d: 0.7 }),
    add('chair', 2.4, 0.95),
  ];
}
