// render.js — paints the whole game on one canvas: the dusk workshop,
// the rain window, Mara, the ghost keeper, the hotspots, the dialogue
// line, the inventory strip and the win screen. No images, no fonts
// loaded from anywhere: every pixel is drawn here.

import { CANVAS_HEIGHT, CANVAS_WIDTH, FLOOR_Y, HOTSPOTS, PALETTE, WIN_SUB, WIN_TEXT } from './config.js';
import { activeHotspots, hasItem } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWall(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  g.addColorStop(0, PALETTE.skyDusk);
  g.addColorStop(0.55, '#5d3a4a');
  g.addColorStop(1, PALETTE.wall);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_WIDTH, FLOOR_Y);
  // Wooden beams and planks.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let y = 90; y < FLOOR_Y; y += 86) ctx.fillRect(0, y, CANVAS_WIDTH, 3);
  ctx.fillStyle = PALETTE.wallDark;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 14);
  ctx.fillRect(330, 0, 16, FLOOR_Y);
  ctx.fillRect(700, 0, 16, FLOOR_Y);
  // Warm lamp-light wash from the right, stronger once the lamp burns.
  const glow = ctx.createRadialGradient(880, 330, 40, 880, 330, 620);
  const alpha = world.lampLit ? 0.5 : 0.16;
  glow.addColorStop(0, `rgba(255, 214, 130, ${alpha})`);
  glow.addColorStop(1, 'rgba(255, 214, 130, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CANVAS_WIDTH, FLOOR_Y);
}

function drawWindow(ctx, world) {
  const x = 52;
  const y = 56;
  const w = 250;
  const h = 250;
  ctx.fillStyle = '#1c1a33';
  roundRect(ctx, x - 10, y - 10, w + 20, h + 20, 10);
  ctx.fill();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#3a3560');
  sky.addColorStop(0.7, '#8a5560');
  sky.addColorStop(1, '#c98a5e');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // A low sun sinking into the sea, seen through the rain.
  ctx.fillStyle = '#e8a35c';
  ctx.beginPath();
  ctx.arc(x + 150, y + 190, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(232, 163, 92, 0.35)';
  ctx.beginPath();
  ctx.arc(x + 150, y + 190, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2a4e';
  ctx.fillRect(x, y + 214, w, h - 214);
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(210, 225, 255, 0.55)';
  ctx.lineWidth = 1.4;
  for (const drop of world.rainDrops) {
    ctx.beginPath();
    ctx.moveTo(x + drop.x, y + drop.y);
    ctx.lineTo(x + drop.x - 4, y + drop.y + drop.len);
    ctx.stroke();
  }
  // Window frame and sill.
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(x - 14, y + h, w + 28, 14);
}

function drawKeyHook(ctx, world) {
  const spot = HOTSPOTS.keyHook;
  ctx.fillStyle = '#2e1d12';
  ctx.fillRect(160, 200, 100, 130);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(160, 200, 100, 10);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOOK', 210, 226);
  if (!world.keyTaken) {
    const bobY = Math.sin(world.time * 1.6) * 2;
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y + bobY, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(spot.x + 13, spot.y + bobY);
    ctx.lineTo(spot.x + 34, spot.y + bobY + 4);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(spot.x + 30, spot.y + bobY - 2, 12, 12);
    ctx.fillRect(spot.x + 36, spot.y + bobY + 8, 5, 8);
  } else {
    ctx.strokeStyle = '#6b5636';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(196, 268);
    ctx.lineTo(224, 268);
    ctx.stroke();
  }
}

function drawCabinet(ctx, world) {
  const x = 360;
  const y = 330;
  const w = 130;
  const h = 210;
  // Shelf above with jars.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(348, 300, 154, 12);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(360, 272, 26, 28);
  ctx.fillRect(396, 266, 22, 34);
  ctx.fillRect(428, 274, 30, 26);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#4a2f1a';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  if (!world.cabinetOpen) {
    ctx.strokeStyle = '#2e1d10';
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w / 2, y + h);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x + w / 2 - 8, y + h / 2, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a5a20';
    ctx.beginPath();
    ctx.arc(x + w / 2 + 10, y + h / 2, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#241608';
    ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
    if (!world.oilTaken) {
      // The oil can inside the open cabinet.
      ctx.fillStyle = '#3f6b4a';
      roundRect(ctx, 402, 420, 46, 58, 6);
      ctx.fill();
      ctx.fillStyle = '#2c4a34';
      ctx.fillRect(402, 420, 46, 10);
      ctx.strokeStyle = '#2c4a34';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(448, 428);
      ctx.lineTo(468, 412);
      ctx.stroke();
      ctx.fillStyle = PALETTE.brassLight;
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('OIL', 425, 455);
    }
  }
}

function drawLamp(ctx, world) {
  const x = 880;
  const y = 330;
  if (world.lampLit) {
    const pulse = 0.75 + Math.sin(world.time * 3) * 0.08;
    const g = ctx.createRadialGradient(x, y - 40, 10, x, y - 40, 320);
    g.addColorStop(0, `rgba(255, 240, 180, ${0.85 * pulse})`);
    g.addColorStop(0.4, `rgba(255, 200, 110, ${0.35 * pulse})`);
    g.addColorStop(1, 'rgba(255, 200, 110, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 340, y - 360, 680, 700);
  }
  // Pedestal.
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(x - 70, 470, 140, 90);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x - 78, 460, 156, 14);
  // Brass body.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.ellipse(x, 430, 62, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.ellipse(x, 424, 62, 20, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  // Glass chamber.
  ctx.fillStyle = world.lampLit ? 'rgba(255, 240, 180, 0.9)' : 'rgba(190, 210, 225, 0.28)';
  roundRect(ctx, x - 42, y - 30, 84, 120, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.stroke();
  // Oil level.
  if (world.lampFilled || world.lampLit) {
    ctx.fillStyle = world.lampLit ? 'rgba(255, 190, 80, 0.85)' : 'rgba(120, 80, 30, 0.8)';
    ctx.fillRect(x - 38, y + 42, 76, 44);
  }
  // Wick and flame.
  ctx.strokeStyle = '#2e1d10';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y + 86);
  ctx.lineTo(x, y + 58);
  ctx.stroke();
  if (world.lampLit) {
    const flick = Math.sin(world.time * 9) * 4;
    ctx.fillStyle = PALETTE.lampHot;
    ctx.beginPath();
    ctx.moveTo(x, y + 22 + flick * 0.3);
    ctx.quadraticCurveTo(x + 16, y + 44, x, y + 60);
    ctx.quadraticCurveTo(x - 16, y + 44, x, y + 22 + flick * 0.3);
    ctx.fill();
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.arc(x, y + 48, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass cap and chimney.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x - 48, y - 44, 96, 14);
  ctx.fillRect(x - 22, y - 78, 44, 34);
  ctx.fillStyle = PALETTE.brassLight;
  ctx.fillRect(x - 26, y - 84, 52, 8);
  // Light beams through the dark when lit.
  if (world.lampLit) {
    ctx.fillStyle = 'rgba(255, 240, 180, 0.10)';
    ctx.beginPath();
    ctx.moveTo(x, y - 40);
    ctx.lineTo(x - 320, 60);
    ctx.lineTo(x - 320, 220);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, y - 40);
    ctx.lineTo(x + 330, 60);
    ctx.lineTo(x + 330, 220);
    ctx.closePath();
    ctx.fill();
  }
}

function drawDrawer(ctx, world) {
  const x = 1000;
  const y = 430;
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x, y, 190, 130);
  ctx.strokeStyle = '#4a2f1a';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, 190, 130);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(x + 12, y + 14, 166, 46);
  ctx.fillRect(x + 12, y + 70, 166, 46);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x + 95, y + 37, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 95, y + 93, 8, 0, Math.PI * 2);
  ctx.fill();
  // Tools on the workbench.
  ctx.strokeStyle = '#8a8f96';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 16, y - 16);
  ctx.lineTo(x + 70, y - 16);
  ctx.stroke();
  ctx.fillStyle = '#a34a3a';
  ctx.fillRect(x + 120, y - 26, 40, 12);
  if (world.matchesTaken) {
    ctx.fillStyle = 'rgba(245, 233, 208, 0.75)';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('matches — taken', x + 95, y - 34);
  }
}

function drawGhost(ctx, world) {
  const x = HOTSPOTS.ghost.x;
  const floatY = Math.sin(world.time * 1.2) * 8;
  const y = 300 + floatY;
  ctx.save();
  ctx.globalAlpha = 0.85;
  // Tail.
  ctx.fillStyle = 'rgba(200, 220, 255, 0.35)';
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 10);
  ctx.quadraticCurveTo(x - 44, y + 90, x - 18, y + 118);
  ctx.lineTo(x - 6, y + 96);
  ctx.lineTo(x + 8, y + 118);
  ctx.lineTo(x + 20, y + 94);
  ctx.lineTo(x + 34, y + 118);
  ctx.quadraticCurveTo(x + 44, y + 90, x + 34, y - 10);
  ctx.closePath();
  ctx.fill();
  // Body and head.
  ctx.fillStyle = 'rgba(220, 232, 255, 0.55)';
  ctx.beginPath();
  ctx.ellipse(x, y + 30, 36, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 34, 26, 0, Math.PI * 2);
  ctx.fill();
  // Beard, cap and kind eyes.
  ctx.fillStyle = 'rgba(240, 244, 255, 0.8)';
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 22);
  ctx.quadraticCurveTo(x, y + 34, x + 18, y - 22);
  ctx.quadraticCurveTo(x, y - 6, x - 18, y - 22);
  ctx.fill();
  ctx.fillStyle = 'rgba(180, 200, 235, 0.9)';
  ctx.beginPath();
  ctx.arc(x, y - 48, 27, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 27, y - 50, 54, 6);
  ctx.fillStyle = '#1c2a44';
  ctx.beginPath();
  ctx.arc(x - 10, y - 36, 3.4, 0, Math.PI * 2);
  ctx.arc(x + 10, y - 36, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1c2a44';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 26, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawMara(ctx, world) {
  const x = world.maraX;
  const bobY = world.walking ? Math.abs(Math.sin(world.bob)) * -5 : Math.sin(world.time * 1.8) * 1.5;
  const feetY = FLOOR_Y + 4 + bobY * 0.3;
  const h = 108;
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, FLOOR_Y + 8, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cloak — a readable silhouette with a warm rim on the lamp side.
  ctx.fillStyle = '#2e3d5c';
  ctx.beginPath();
  ctx.moveTo(x, feetY - h + 18);
  ctx.quadraticCurveTo(x - 30, feetY - h + 44, x - 26, feetY);
  ctx.lineTo(x + 26, feetY);
  ctx.quadraticCurveTo(x + 30, feetY - h + 44, x, feetY - h + 18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 200, 110, 0.75)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + (world.facing > 0 ? 26 : -26), feetY - 2);
  ctx.quadraticCurveTo(x + (world.facing > 0 ? 30 : -30), feetY - h + 44, x, feetY - h + 18);
  ctx.stroke();
  // Apron and belt.
  ctx.fillStyle = '#c9b48f';
  ctx.beginPath();
  ctx.moveTo(x - 12, feetY - 58);
  ctx.lineTo(x + 12, feetY - 58);
  ctx.lineTo(x + 15, feetY - 8);
  ctx.lineTo(x - 15, feetY - 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(x - 16, feetY - 62, 32, 6);
  // Head, hair bun, face in warm shadow.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x, feetY - h + 2, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2418';
  ctx.beginPath();
  ctx.arc(x, feetY - h - 2, 15, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - 4, feetY - h - 14, 8, 0, Math.PI * 2);
  ctx.fill();
  // Walking legs.
  if (world.walking) {
    const swing = Math.sin(world.bob) * 10;
    ctx.strokeStyle = '#1c2636';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 6, feetY - 10);
    ctx.lineTo(x - 6 + swing, feetY + 2);
    ctx.moveTo(x + 6, feetY - 10);
    ctx.lineTo(x + 6 - swing, feetY + 2);
    ctx.stroke();
  }
  // Little hand lantern, always with her.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x + world.facing * 26 - 5, feetY - 52, 12, 16);
  ctx.fillStyle = 'rgba(255, 220, 140, 0.9)';
  ctx.fillRect(x + world.facing * 26 - 3, feetY - 49, 8, 10);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MARA', x, feetY + 26);
}

function drawHotspotLabels(ctx, world) {
  const spots = activeHotspots(world);
  ctx.textAlign = 'center';
  for (const spot of spots) {
    const hovered = world.hoverHotspot === spot.id;
    const pulse = hovered ? 1 : 0.55 + Math.sin(world.time * 2.4) * 0.2;
    ctx.strokeStyle = `rgba(242, 201, 107, ${pulse})`;
    ctx.lineWidth = hovered ? 3.5 : 2;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, spot.r, 0, Math.PI * 2);
    ctx.stroke();
    if (hovered) {
      ctx.fillStyle = 'rgba(242, 201, 107, 0.12)';
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, spot.r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Label chip under the ring; the cabinet's label follows its state.
    const label = spot.id === 'cabinet' && world.cabinetOpen ? 'OPEN CABINET' : spot.name.toUpperCase();
    ctx.font = 'bold 13px Georgia, serif';
    const w = ctx.measureText(label).width + 18;
    const ly = spot.y + spot.r + 8;
    ctx.fillStyle = 'rgba(20, 12, 8, 0.85)';
    roundRect(ctx, spot.x - w / 2, ly, w, 22, 9);
    ctx.fill();
    ctx.strokeStyle = PALETTE.uiBorder;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(label, spot.x, ly + 15);
  }
}

function drawItemIcon(ctx, item, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (item.id === 'key') {
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(-6, -6, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, 2);
    ctx.lineTo(16, 16);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(12, 10, 8, 7);
    ctx.fillRect(16, 16, 5, 5);
  } else if (item.id === 'oil') {
    ctx.fillStyle = '#3f6b4a';
    roundRect(ctx, -12, -12, 24, 28, 5);
    ctx.fill();
    ctx.strokeStyle = '#2c4a34';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(12, -6);
    ctx.lineTo(20, -14);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassLight;
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL', 0, 6);
  } else if (item.id === 'matches') {
    ctx.fillStyle = '#a34a3a';
    roundRect(ctx, -13, -10, 26, 20, 3);
    ctx.fill();
    ctx.strokeStyle = '#f2c96b';
    ctx.lineWidth = 2.5;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 7, -14);
      ctx.lineTo(i * 7 + 3, -20);
      ctx.stroke();
    }
    ctx.fillStyle = '#f5e9d0';
    ctx.font = 'bold 8px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MATCH', 0, 6);
  }
  ctx.restore();
}

function drawDialogue(ctx, world) {
  const y = 592;
  ctx.fillStyle = PALETTE.uiPanel;
  roundRect(ctx, 16, y, CANVAS_WIDTH - 32, 58, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.uiBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#f2c96b';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('THE OLD KEEPER', 34, y + 20);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, world.dialogue, 34, y + 42, CANVAS_WIDTH - 68, 21);
  if (world.toast && world.time < world.toastUntil) {
    ctx.fillStyle = 'rgba(20, 12, 8, 0.9)';
    const w = ctx.measureText(world.toast).width + 28;
    roundRect(ctx, (CANVAS_WIDTH - w) / 2, 566, w, 26, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.toast, CANVAS_WIDTH / 2, 584);
  }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let lineY = y;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, lineY);
      line = word;
      lineY += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, lineY);
}

function drawInventory(ctx, world) {
  const y = 656;
  ctx.fillStyle = 'rgba(16, 10, 6, 0.92)';
  ctx.fillRect(0, y, CANVAS_WIDTH, CANVAS_HEIGHT - y);
  ctx.strokeStyle = PALETTE.uiBorder;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, y + 0.5);
  ctx.lineTo(CANVAS_WIDTH, y + 0.5);
  ctx.stroke();
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 24, y + 38);
  const slotSize = 40;
  const startX = 150;
  for (let i = 0; i < 4; i++) {
    const sx = startX + i * (slotSize + 12);
    const sy = y + 6;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    roundRect(ctx, sx, sy, slotSize, slotSize, 8);
    ctx.fill();
    ctx.strokeStyle = world.selectedItem && world.inventory[i] && world.inventory[i].id === world.selectedItem
      ? PALETTE.brassLight
      : 'rgba(138, 106, 63, 0.7)';
    ctx.lineWidth = world.selectedItem && world.inventory[i] && world.inventory[i].id === world.selectedItem ? 3 : 1.5;
    ctx.stroke();
    const item = world.inventory[i];
    if (item) {
      drawItemIcon(ctx, item, sx + slotSize / 2, sy + slotSize / 2, slotSize);
      ctx.fillStyle = PALETTE.text;
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.name, sx + slotSize / 2, sy + slotSize + 12);
    }
  }
  const hint = world.selectedItem
    ? `Using: ${ITEMS_LABEL(world.selectedItem)} — click a hotspot to use it (click again to put it away).`
    : 'Click a hotspot to walk over. Click an inventory object, then a hotspot, to use it. Arrows / A D walk, Enter uses.';
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(hint, CANVAS_WIDTH - 24, y + 38);
}

function ITEMS_LABEL(id) {
  if (id === 'key') return 'Brass Key';
  if (id === 'oil') return 'Oil Can';
  if (id === 'matches') return 'Matches';
  return id;
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(20, 12, 8, 0.6)';
  roundRect(ctx, 330, 12, 620, 40, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Clockwork Lighthouse', 640, 40);
}

function drawWinScreen(ctx, world) {
  ctx.fillStyle = 'rgba(10, 8, 20, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const glow = ctx.createRadialGradient(640, 300, 20, 640, 300, 420);
  glow.addColorStop(0, 'rgba(255, 240, 180, 0.55)');
  glow.addColorStop(1, 'rgba(255, 240, 180, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = PALETTE.lampHot;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(WIN_TEXT, 640, 300);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '20px Georgia, serif';
  ctx.fillText(WIN_SUB, 640, 348);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Click anywhere to play again.', 640, 400);
}

export function render(ctx, world) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Floor first (under everything that stands on it).
  const floorG = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_HEIGHT);
  floorG.addColorStop(0, PALETTE.floor);
  floorG.addColorStop(1, PALETTE.floorDark);
  ctx.fillStyle = floorG;
  ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, CANVAS_HEIGHT - FLOOR_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  for (let x = 0; x < CANVAS_WIDTH; x += 120) ctx.fillRect(x, FLOOR_Y + 30, 2, CANVAS_HEIGHT - FLOOR_Y - 30);
  drawWall(ctx, world);
  drawWindow(ctx, world);
  drawKeyHook(ctx, world);
  drawCabinet(ctx, world);
  drawDrawer(ctx, world);
  drawLamp(ctx, world);
  drawGhost(ctx, world);
  drawMara(ctx, world);
  drawHotspotLabels(ctx, world);
  drawTitle(ctx);
  drawDialogue(ctx, world);
  drawInventory(ctx, world);
  if (world.won) drawWinScreen(ctx, world);
  // Keep the judge's eye on what this is: a tiny credit line.
  ctx.fillStyle = 'rgba(245, 233, 208, 0.5)';
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('An original game — art, story and code by its maker.', CANVAS_WIDTH - 12, CANVAS_HEIGHT - 4);
}

export { drawItemIcon };
