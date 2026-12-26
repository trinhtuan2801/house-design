// A compact Japanese studio (1K), traced from a real estate floor plan.
// The plan has no measurements, so sizes are estimated from the 6.5 jo main room.
import { tracer } from './trace.js';

// Pixel positions are on the drawing enlarged three times (732 x 1920).
const { floor, wall, item } = tracer(0.0052, { x: 360, y: 960 });

export function japaneseStudio() {
  const WOOD = '#c49a6c';
  const TILE = '#b9c2c6';
  const STONE = '#9a9690';
  const OUTDOOR = '#a89f92';
  const rail = { h: 1.1, color: '#6d7278' };

  return [
    // Main room, closet, kitchen hallway
    floor(95, 865, 564, 1715, WOOD),
    floor(172, 735, 357, 865, WOOD),
    floor(384, 325, 640, 865, WOOD),
    // Entrance, unit bath and service shaft
    floor(336, 218, 640, 325, STONE),
    floor(160, 330, 362, 668, TILE),
    floor(160, 218, 318, 310, STONE),
    // Balcony, open to the sky
    floor(65, 1752, 585, 1890, OUTDOOR, false),
    // Thresholds under the doors
    floor(365, 175, 545, 218, STONE, false),
    floor(200, 175, 320, 218, STONE, false),
    floor(362, 533, 384, 668, TILE, false),
    floor(140, 1715, 505, 1752, WOOD, false),

    // Entrance side
    wall(50, 175, 685, 218),
    wall(105, 218, 160, 728),
    wall(640, 218, 685, 855),
    // Service shaft and unit bath
    wall(318, 218, 336, 310),
    wall(160, 310, 384, 330),
    wall(362, 330, 384, 690),
    wall(160, 668, 384, 728),
    // Closet
    wall(105, 728, 172, 865),
    wall(357, 728, 382, 865),
    wall(172, 855, 357, 872),
    // Main room
    wall(50, 825, 105, 865),
    wall(50, 865, 95, 1752),
    wall(564, 815, 640, 855),
    wall(564, 855, 612, 1752),
    wall(95, 1715, 564, 1752),
    // Balcony rails
    wall(62, 1752, 76, 1890, rail),
    wall(575, 1752, 589, 1890, rail),
    wall(62, 1876, 589, 1890, rail),

    // Doors. "flip" puts the hinge on the other side, as drawn on the plan.
    item('door', 455, 196.5, { w: 0.92, d: 0.22, rot: 180, flip: true }),
    item('door', 260, 196.5, { w: 0.62, d: 0.22, rot: 180, flip: true }),
    item('door', 373, 600, { w: 0.72, d: 0.115, rot: 90, flip: true }),
    // The two closet doors
    item('door', 218.25, 863.5, { w: 0.48, d: 0.09 }),
    item('door', 310.75, 863.5, { w: 0.48, d: 0.09, flip: true }),
    // Glass door to the balcony
    item('door', 322, 1733.5, { w: 1.9, h: 2, d: 0.19, color: '#f4f1ea', sliding: true }),

    // Fixed fittings shown on the plan
    item('bathtub', 262, 410, { w: 0.9, d: 0.65 }),
    item('basin', 212, 527, { w: 0.34, d: 0.34, rot: 90 }),
    item('toilet', 224, 605, { w: 0.38, d: 0.46, rot: 90 }),
    // Washing machine or fridge spot, not named on the plan
    floor(535, 410, 640, 565, '#d9dde0', false),
    item('kitchen', 587, 701, { w: 1.15, d: 0.55, rot: 270 }),
    item('wardrobe', 597, 272, { w: 0.6, h: 1, d: 0.45, rot: 270 }),
  ];
}
