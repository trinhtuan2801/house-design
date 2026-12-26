// Turns pixel positions on a floor plan drawing into house items measured in metres.
import { createItem } from './catalog.js';

const round = (value) => Math.round(value * 1000) / 1000;

export function tracer(metresPerPixel, centre) {
  const length = (pixels) => round(pixels * metresPerPixel);
  const at = (px, py) => ({ x: length(px - centre.x), z: length(py - centre.y) });
  const item = (type, px, py, props = {}) => createItem(type, { ...at(px, py), ...props });

  // Floors and walls are rectangles on the drawing, given by two opposite corners.
  const floor = (x1, y1, x2, y2, floorColor, ceiling = true) =>
    item('floor', (x1 + x2) / 2, (y1 + y2) / 2, { w: length(x2 - x1), d: length(y2 - y1), color: floorColor, ceiling });

  const wall = (x1, y1, x2, y2, props = {}) => {
    const across = x2 - x1 >= y2 - y1;
    return item('wall', (x1 + x2) / 2, (y1 + y2) / 2, {
      rot: across ? 0 : 90,
      w: length(across ? x2 - x1 : y2 - y1),
      d: length(across ? y2 - y1 : x2 - x1),
      ...props,
    });
  };

  return { floor, wall, item };
}
