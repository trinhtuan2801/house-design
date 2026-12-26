// Sky Forest apartment, traced from the furniture layout plan (SF3-1502).
// Numbers are pixel positions on the rendered drawing, turned into metres below.
import { tracer } from './trace.js';

const { floor, wall, item } = tracer(0.006155, { x: 797, y: 798 });

export function skyForestApartment() {
  const WOOD = '#c49a6c';
  const TILE = '#b9c2c6';
  const OUTDOOR = '#a89f92';
  const rail = { h: 1.1, color: '#6d7278' };

  return [
    // Living room and kitchen
    floor(701, 485, 1431, 892, WOOD),
    floor(1031, 171, 1431, 485, WOOD),
    floor(928, 892, 1431, 1249, WOOD),
    // Bedroom 1
    floor(163, 437, 683, 892, WOOD),
    floor(163, 892, 437, 1170, WOOD),
    // Multipurpose room
    floor(455, 909, 910, 1427, WOOD),
    // Bathroom 2 and bathroom 1
    floor(163, 171, 627, 418, TILE),
    floor(701, 171, 1013, 465, TILE),
    // Loggia and drying yard, open to the sky
    floor(928, 1277, 1431, 1433, OUTDOOR, false),
    floor(163, 1196, 427, 1433, OUTDOOR, false),
    // Thresholds under the doors
    floor(1107, 142, 1283, 171, WOOD, false),
    floor(481, 418, 608, 437, TILE, false),
    floor(1013, 320, 1031, 448, TILE, false),
    floor(683, 736, 701, 870, WOOD, false),
    floor(752, 892, 890, 909, WOOD, false),
    floor(264, 1170, 392, 1196, OUTDOOR, false),
    floor(1000, 1249, 1357, 1277, OUTDOOR, false),

    // Outer walls
    wall(105, 142, 163, 1455),
    wall(1431, 142, 1490, 1455),
    wall(163, 142, 1431, 171),
    // Bathrooms and service shaft
    wall(627, 171, 644, 418),
    wall(163, 418, 686, 437),
    wall(684, 171, 701, 484),
    wall(701, 465, 1031, 485),
    wall(1013, 171, 1031, 465),
    // Bedroom 1 and multipurpose room
    wall(683, 484, 701, 892),
    wall(437, 892, 928, 909),
    wall(437, 909, 455, 1438),
    wall(910, 909, 928, 1438),
    wall(455, 1427, 910, 1455),
    wall(163, 1170, 437, 1196),
    // Loggia and drying yard
    wall(928, 1249, 1431, 1277),
    wall(937, 1433, 1431, 1449, rail),
    wall(163, 1433, 427, 1449, rail),

    // Doors. "flip" puts the hinge on the other side, as drawn on the plan.
    item('door', 1195, 156.5, { w: 1.08, d: 0.22 }),
    item('door', 544.5, 427.5, { w: 0.8, d: 0.16, rot: 180 }),
    item('door', 1022, 384, { w: 0.8, d: 0.15, rot: 270, flip: true }),
    item('door', 692, 803, { w: 0.85, d: 0.15, rot: 270, flip: true }),
    item('door', 821, 900.5, { w: 0.85, d: 0.15, flip: true }),
    item('door', 328, 1183, { w: 0.79, d: 0.2, flip: true }),
    item('door', 1178.5, 1263, { w: 2.2, h: 2.3, d: 0.21, color: '#f4f1ea', sliding: true }),

    // Windows
    item('window', 682, 1441, { w: 1.9, h: 1.4, d: 0.21 }),
    item('window', 221, 1183, { w: 0.5, h: 1.2, d: 0.2 }),

    // Fixed fittings shown on the plan
    item('kitchen', 1382, 382, { w: 2.6, d: 0.6, rot: 270, flip: true }),
    item('toilet', 405, 229, {}),
    item('toilet', 941, 229, {}),
    item('basin', 556, 205, { w: 0.6, d: 0.42 }),
    item('basin', 741, 395, { w: 0.45, d: 0.45, rot: 90 }),
  ];
}
