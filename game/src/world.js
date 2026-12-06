// world.js — the game's state, its puzzles and its memory.
// Mara's progress is a small chain of flags; every action checks the flags
// first, so puzzles solve from the story, not from combining everything
// with everything. The old keeper remembers each step and says so.

import { DIALOGUE, HOTSPOTS, ITEMS } from './config.js';

export function createWorld() {
  return {
    maraX: 640,
    maraY: 0,
    walkTarget: null,
    pendingAction: null,
    facing: 1,
    walking: false,
    bob: 0,
    selectedItem: null,
    inventory: [],
    keyTaken: false,
    cabinetOpen: false,
    oilTaken: false,
    lampFilled: false,
    matchesTaken: false,
    lampLit: false,
    won: false,
    winTime: 0,
    dialogue: DIALOGUE.intro,
    toast: '',
    toastUntil: 0,
    hoverHotspot: null,
    rainDrops: makeRain(),
    time: 0,
  };
}

function makeRain() {
  const drops = [];
  for (let i = 0; i < 90; i++) {
    drops.push({
      x: Math.random() * 260,
      y: Math.random() * 240,
      speed: 260 + Math.random() * 220,
      len: 10 + Math.random() * 14,
    });
  }
  return drops;
}

export function hasItem(world, id) {
  return world.inventory.some((item) => item.id === id);
}

export function addItem(world, id) {
  if (!hasItem(world, id)) world.inventory.push(ITEMS[id]);
}

export function removeItem(world, id) {
  world.inventory = world.inventory.filter((item) => item.id !== id);
}

export function say(world, line) {
  world.dialogue = line;
}

export function toast(world, line) {
  world.toast = line;
  world.toastUntil = world.time + 2.6;
}

/** The keeper's line for the current stage of the story. */
export function keeperLine(world) {
  if (world.lampLit) return DIALOGUE.lampLit;
  if (world.matchesTaken) return DIALOGUE.afterMatches;
  if (world.lampFilled) return DIALOGUE.afterOil;
  if (world.oilTaken) return DIALOGUE.afterCabinet;
  if (world.cabinetOpen) return DIALOGUE.afterCabinet;
  if (world.keyTaken) return DIALOGUE.afterKey;
  return DIALOGUE.intro;
}

/** Which hotspots can be used right now (hidden ones are not clickable). */
export function activeHotspots(world) {
  const list = [HOTSPOTS.ghost, HOTSPOTS.lamp, HOTSPOTS.drawer];
  if (!world.keyTaken) list.push(HOTSPOTS.keyHook);
  list.push(HOTSPOTS.cabinet);
  if (world.cabinetOpen && !world.oilTaken) list.push(HOTSPOTS.oilCan);
  return list;
}

/** Run the action Mara walked up to. Returns a sound name, or null. */
export function doHotspotAction(world, hotspotId) {
  switch (hotspotId) {
    case 'keyHook': {
      if (world.keyTaken) return null;
      world.keyTaken = true;
      addItem(world, 'key');
      say(world, keeperLine(world));
      toast(world, 'Picked up the Brass Key.');
      return 'pickup';
    }
    case 'cabinet': {
      if (world.cabinetOpen) {
        toast(world, 'The cabinet stands open. The oil can is inside.');
        return null;
      }
      if (world.selectedItem === 'key' || hasItem(world, 'key')) {
        world.cabinetOpen = true;
        world.selectedItem = null;
        say(world, keeperLine(world));
        toast(world, 'The key turns. The cabinet opens — oil can inside!');
        return 'unlock';
      }
      say(world, DIALOGUE.locked);
      toast(world, 'Locked. It needs the brass key.');
      return 'locked';
    }
    case 'oilCan': {
      if (!world.cabinetOpen || world.oilTaken) return null;
      world.oilTaken = true;
      addItem(world, 'oil');
      say(world, keeperLine(world));
      toast(world, 'Picked up the Oil Can.');
      return 'pickup';
    }
    case 'drawer': {
      if (world.matchesTaken) {
        toast(world, 'The drawer is empty now, save for dust.');
        return null;
      }
      world.matchesTaken = true;
      addItem(world, 'matches');
      say(world, keeperLine(world));
      toast(world, DIALOGUE.drawerLocked);
      return 'pickup';
    }
    case 'lamp': {
      if (world.lampLit) {
        say(world, DIALOGUE.lampLit);
        return null;
      }
      if (world.selectedItem === 'oil' || (hasItem(world, 'oil') && !world.lampFilled)) {
        world.lampFilled = true;
        removeItem(world, 'oil');
        world.selectedItem = null;
        say(world, DIALOGUE.lampFull);
        toast(world, 'Oil glugs into the lamp. It is full.');
        return 'pour';
      }
      if (world.selectedItem === 'matches' || (hasItem(world, 'matches') && world.lampFilled)) {
        world.lampLit = true;
        world.won = true;
        world.winTime = world.time;
        removeItem(world, 'matches');
        world.selectedItem = null;
        say(world, DIALOGUE.lampLit);
        toast(world, 'The wick catches. Light floods the room!');
        return 'ignite';
      }
      if (world.selectedItem) {
        toast(world, DIALOGUE.wrongUse);
        return null;
      }
      if (!world.lampFilled) {
        say(world, DIALOGUE.needOilFirst);
        toast(world, 'The lamp is dry. It needs oil first.');
      } else {
        say(world, DIALOGUE.afterMatches);
        toast(world, 'The lamp is full. It needs a flame — the matches.');
      }
      return null;
    }
    case 'ghost': {
      say(world, keeperLine(world));
      return 'ghost';
    }
    default:
      return null;
  }
}

/** Advance the world one frame: walking, rain, win timing. */
export function updateWorld(world, dt) {
  world.time += dt;
  for (const drop of world.rainDrops) {
    drop.y += drop.speed * dt;
    if (drop.y > 250) {
      drop.y = -20;
      drop.x = Math.random() * 260;
    }
  }
  if (world.walkTarget !== null) {
    const dx = world.walkTarget - world.maraX;
    const step = 260 * dt;
    world.walking = true;
    world.bob += dt * 10;
    if (Math.abs(dx) <= step) {
      world.maraX = world.walkTarget;
      world.walkTarget = null;
      world.walking = false;
      if (world.pendingAction) {
        const action = world.pendingAction;
        world.pendingAction = null;
        return action;
      }
    } else {
      world.maraX += Math.sign(dx) * step;
      world.facing = dx > 0 ? 1 : -1;
    }
  } else {
    world.walking = false;
  }
  return null;
}
