// main.ts — hands in "The Clockwork Lighthouse" for make.fun.
//
// THE HAND-IN, IN ONE PLACE
//   The game is the plain static files under game/ (game/index.html plus
//   its ES modules, no library, no network request). This program copies
//   game/ and screenshots/ from beside this file into the output
//   directory (MAKEFUN_OUTPUT_DIR, or /output in the grader) and writes
//   /output/dossier.json with buildDossier from the kit's vendored
//   library (vendor/makefun-game.ts, the kit's copy, unchanged). The
//   scorer rebuilds the dossier with the same library and requires the
//   two to match byte for byte, so this program does nothing clever:
//   copy, then buildDossier, then report success. It runs on Node 22+,
//   standard library only, with no install and no build step.
//
//   Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail loudly, before copying anything, when the game itself is missing:
// a dossier without a playable game would be a silent empty hand-in.
if (!existsSync(join(here, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html is missing — nothing to hand in.');
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files in game/ or 48 MiB of game files in all,
// or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log(`dossier written to ${join(out, 'dossier.json')}`);
