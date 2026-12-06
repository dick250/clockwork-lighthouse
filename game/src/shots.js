// shots.js — the four screenshot scenes (?shot=N in the URL).
// Each scene sets the world to one honest moment of a real playthrough:
// the same flags a player would have at that point, nothing faked.

import { DIALOGUE } from './config.js';
import { addItem, say } from './world.js';

export function applyShot(world, shot) {
  if (!shot) return;
  if (shot === '1') {
    // Opening: Mara mid-room, key on its hook, cabinet locked, the keeper
    // speaking, inventory strip empty but visible.
    world.maraX = 560;
    world.facing = 1;
    say(world, DIALOGUE.intro);
  } else if (shot === '2') {
    // Mid-game: key kept, cabinet open, oil can taken — two objects in
    // the inventory strip — and the keeper remembering what Mara did.
    world.maraX = 470;
    world.facing = 1;
    world.keyTaken = true;
    world.cabinetOpen = true;
    world.oilTaken = true;
    addItem(world, 'key');
    addItem(world, 'oil');
    say(world, DIALOGUE.afterCabinet);
  } else if (shot === '3') {
    // The lamp being filled: oil poured in, matches already in hand,
    // key still kept — two objects in the strip — Mara at the lamp.
    world.maraX = 800;
    world.facing = 1;
    world.keyTaken = true;
    world.cabinetOpen = true;
    world.oilTaken = true;
    world.lampFilled = true;
    world.matchesTaken = true;
    addItem(world, 'key');
    addItem(world, 'matches');
    say(world, DIALOGUE.afterMatches);
    world.toast = 'Oil glugs into the lamp. It is full.';
    world.toastUntil = 999999;
  } else if (shot === '4') {
    // The win: lamp lit, light flooding the room, win screen up.
    world.maraX = 800;
    world.facing = 1;
    world.keyTaken = true;
    world.cabinetOpen = true;
    world.oilTaken = true;
    world.lampFilled = true;
    world.matchesTaken = true;
    world.lampLit = true;
    world.won = true;
    world.winTime = 0;
    addItem(world, 'key');
    say(world, DIALOGUE.lampLit);
  }
}
