// config.js — every fixed number and word of "The Clockwork Lighthouse":
// canvas size, palette, hotspot geometry, item definitions and dialogue lines.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const FLOOR_Y = 560;
export const WALK_SPEED = 260;

export const PALETTE = {
  skyDusk: '#2b2a4e',
  skyLow: '#7a4a5e',
  wall: '#4a3226',
  wallDark: '#332216',
  floor: '#5d3f27',
  floorDark: '#3e2a18',
  wood: '#7a5230',
  woodLight: '#9c6f42',
  brass: '#d9a441',
  brassLight: '#f2c96b',
  lampGlow: '#ffd98a',
  lampHot: '#fff3c4',
  text: '#f5e9d0',
  textDim: '#c9b48f',
  uiPanel: 'rgba(20, 12, 8, 0.82)',
  uiBorder: '#8a6a3f',
};

export const HOTSPOTS = {
  keyHook: { id: 'keyHook', name: 'Brass Key', x: 210, y: 300, r: 46, standX: 210 },
  cabinet: { id: 'cabinet', name: 'Locked Cabinet', x: 420, y: 380, r: 70, standX: 420 },
  oilCan: { id: 'oilCan', name: 'Oil Can', x: 420, y: 400, r: 44, standX: 420 },
  lamp: { id: 'lamp', name: 'The Great Lamp', x: 880, y: 330, r: 90, standX: 800 },
  drawer: { id: 'drawer', name: 'Drawer', x: 1080, y: 470, r: 56, standX: 1020 },
  ghost: { id: 'ghost', name: 'Old Keeper', x: 640, y: 300, r: 70, standX: 640 },
};

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Heavy, warm, cut for one lock.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Lamp oil, sloshing, half full.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'Three dry matches in a tin.' },
};

export const DIALOGUE = {
  intro:
    'KEEPER: "The lamp is dark, child, and dawn is coming. The key hangs by the door — take it, and mind the rain."',
  afterKey:
    'KEEPER: "Good. That key opens the cabinet under the shelf. The oil can sleeps inside it — wake it up."',
  afterCabinet:
    'KEEPER: "There it is. Oil for the lamp, and only the lamp. The lamp drinks first; the dark drinks last."',
  afterOil:
    'KEEPER: "The lamp is full. Now the matches — the drawer by the workbench. Strike one steady, like I taught you."',
  afterMatches:
    'KEEPER: "Steady now. Touch the flame to the wick and the whole coast will see us again."',
  lampFull:
    'The lamp is full of oil. It only needs a flame.',
  lampLit:
    'KEEPER: "There she burns! The light is back — dawn can come."',
  locked:
    'The cabinet is locked tight. It needs the brass key.',
  needOilFirst:
    'The lamp is dry. It needs oil before any flame will take.',
  wrongUse:
    'That does nothing here.',
  drawerLocked:
    'The drawer sticks — no, there: it slides open. Matches, dry as bone.',
};

export const WIN_TEXT = 'The light is back — dawn can come.';
export const WIN_SUB =
  'Mara relit the lighthouse. Somewhere out at sea, a ship turns home.';
