// main.js — the game loop of "The Clockwork Lighthouse".
// Wires the world, the painter, the input and the sound together, then
// runs requestAnimationFrame: update the world, answer any action Mara
// walked into, paint the scene.

import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { render } from './render.js';
import { applyShot } from './shots.js';
import { createWorld, doHotspotAction, updateWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const world = createWorld();
const audio = createAudio();
const input = createInput(canvas, world, (name) => audio.play(name));

// A screenshot scene (?shot=1..4) stages the world before the first frame.
const params = new URLSearchParams(window.location.search);
applyShot(world, params.get('shot'));

let lastTime = performance.now();
let announced = '';

function announce(text) {
  if (text === announced) return;
  announced = text;
  status.textContent = text;
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  // Keyboard walking first, then the world's own walking and rain.
  input.pollKeys(world, dt);
  const action = updateWorld(world, dt);
  if (action) {
    // Mara arrived where she was walking to: run the hotspot's action.
    const sound = doHotspotAction(world, action);
    if (sound) audio.play(sound);
  }
  render(ctx, world);
  announce(world.dialogue);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
