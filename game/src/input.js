// input.js — mouse and keyboard for "The Clockwork Lighthouse".
// Click a hotspot and Mara walks over and uses it at once; click an
// inventory object first to use it on the next hotspot. The cursor says
// what answers back: pointer over a hotspot, crosshair while carrying
// an object, default everywhere else.

import { CANVAS_HEIGHT, CANVAS_WIDTH, FLOOR_Y } from './config.js';
import { activeHotspots, doHotspotAction, hasItem } from './world.js';

export function createInput(canvas, world, onSound) {
  const input = {
    mouseX: 0,
    mouseY: 0,
    keys: new Set(),
  };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
    };
  }

  function hotspotAt(x, y) {
    for (const spot of activeHotspots(world)) {
      const dx = x - spot.x;
      const dy = y - spot.y;
      if (dx * dx + dy * dy <= spot.r * spot.r) return spot;
    }
    return null;
  }

  function inventorySlotAt(x, y) {
    if (y < 662 || y > 702) return -1;
    const startX = 150;
    for (let i = 0; i < 4; i++) {
      const sx = startX + i * 52;
      if (x >= sx && x <= sx + 40) return i;
    }
    return -1;
  }

  function walkToAndUse(spot) {
    world.walkTarget = spot.standX;
    world.pendingAction = spot.id;
    onSound('step');
  }

  function useHotspotNow(spot) {
    const sound = doHotspotAction(world, spot.id);
    if (sound) onSound(sound);
  }

  canvas.addEventListener('click', (event) => {
    if (world.won) {
      // Win screen: start over.
      window.location.reload();
      return;
    }
    const { x, y } = canvasPoint(event);
    const slot = inventorySlotAt(x, y);
    if (slot >= 0) {
      const item = world.inventory[slot];
      if (item) {
        world.selectedItem = world.selectedItem === item.id ? null : item.id;
        onSound('click');
      }
      return;
    }
    const spot = hotspotAt(x, y);
    if (spot) {
      walkToAndUse(spot);
      return;
    }
    // Empty floor: just walk there.
    if (y >= FLOOR_Y - 40 && y <= CANVAS_HEIGHT) {
      world.walkTarget = Math.max(60, Math.min(CANVAS_WIDTH - 60, x));
      world.pendingAction = null;
      onSound('step');
    }
  });

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = canvasPoint(event);
    input.mouseX = x;
    input.mouseY = y;
    const spot = hotspotAt(x, y);
    world.hoverHotspot = spot ? spot.id : null;
    const slot = inventorySlotAt(x, y);
    if (spot) {
      canvas.style.cursor = world.selectedItem ? 'crosshair' : 'pointer';
    } else if (slot >= 0 && world.inventory[slot]) {
      canvas.style.cursor = 'pointer';
    } else {
      canvas.style.cursor = 'default';
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    input.keys.add(key);
    if (key === 'm') {
      onSound('mute');
      return;
    }
    if (key === 'r') {
      window.location.reload();
      return;
    }
    if (key >= '1' && key <= '4') {
      const item = world.inventory[Number(key) - 1];
      if (item) world.selectedItem = world.selectedItem === item.id ? null : item.id;
      return;
    }
    if (key === 'enter' || key === ' ') {
      event.preventDefault();
      // Use the nearest hotspot Mara can reach.
      let nearest = null;
      let nearestDist = Infinity;
      for (const spot of activeHotspots(world)) {
        const dist = Math.abs(spot.standX - world.maraX);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearest = spot;
        }
      }
      if (nearest) walkToAndUse(nearest);
    }
  });

  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.key.toLowerCase());
  });

  // Arrow / A-D walking, held down.
  input.pollKeys = (world, dt) => {
    if (world.won) return;
    const left = input.keys.has('arrowleft') || input.keys.has('a');
    const right = input.keys.has('arrowright') || input.keys.has('d');
    if (left && !right) {
      world.walkTarget = null;
      world.pendingAction = null;
      world.maraX = Math.max(60, world.maraX - 260 * dt);
      world.facing = -1;
      world.walking = true;
      world.bob += dt * 10;
    } else if (right && !left) {
      world.walkTarget = null;
      world.pendingAction = null;
      world.maraX = Math.min(CANVAS_WIDTH - 60, world.maraX + 260 * dt);
      world.facing = 1;
      world.walking = true;
      world.bob += dt * 10;
    }
  };

  return input;
}
