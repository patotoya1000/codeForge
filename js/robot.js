// Sorting-robot scene: overhead gantry rail, smoothly gliding claw arm, wooden crates, cardboard box and reject bin.
import { draw, spriteFor } from './pixel.js';

const W = 360, TOP = 82;
const crate = i => [6 + (i % 3) * 68, TOP + Math.floor(i / 3) * 68];
export const robotHeight = n => TOP + Math.max(2, Math.ceil((n || 0) / 3)) * 68 + 20;

const JUICE_COLORS = { apple: '#d93a32', orange: '#f28c18', banana: '#ffd62e', mango: '#fb923c', kiwi: '#3f9b4b' };

// Persistent arm position so the carriage glides gracefully between crates and boxes without teleporting.
let armPos = { x: 30, y: 50 };
export function resetRobot() { armPos = { x: 30, y: 50 }; }

export function paintRobot(ctx, sort, y0, slide, still, hits) {
  const belt = Array.isArray(sort?.belt) ? sort.belt : [];
  const accepted = Array.isArray(sort?.accepted) ? sort.accepted : [];
  const rejected = Array.isArray(sort?.rejected) ? sort.rejected : [];
  const h = robotHeight(belt.length);
  const clampedSlide = Number.isFinite(slide) ? Math.max(0, Math.min(1, slide)) : 0;

  ctx.imageSmoothingEnabled = false;

  const rect = (colour, x, y, w, ht) => {
    ctx.fillStyle = colour;
    ctx.fillRect(Math.round(x), Math.round(y0 + y), Math.round(w), Math.round(ht));
  };
  const text = (value, x, y, colour, size = 9) => {
    ctx.fillStyle = colour;
    ctx.font = `bold ${size}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(value, Math.round(x), Math.round(y0 + y));
    ctx.textAlign = 'left';
  };
  const fruit = (label, x, y, note) => {
    const rx = Math.round(x), ry = Math.round(y);
    const key = spriteFor(label);
    draw(ctx, key, rx, y0 + ry);
    if (key === 'juice') {
      const flavor = Object.keys(JUICE_COLORS).find(k => String(label).toLowerCase().includes(k));
      if (flavor) { ctx.fillStyle = JUICE_COLORS[flavor]; ctx.fillRect(rx + 8, y0 + ry + 12, 16, 16); }
    }
    if (String(label).includes('(damaged)')) {
      rect('#1e1b4b', rx + 16, ry + 16, 8, 8);
      rect('#f43f5e', rx + 18, ry + 18, 4, 4);
    }
    if (Array.isArray(hits)) hits.push({ x: rx, y: y0 + ry, text: note });
  };

  // Warehouse pixel brick backdrop
  rect('#0f172a', 0, 0, W, h);
  for (let y = 0; y < h - 18; y += 16) {
    const off = (y / 16) % 2 ? -16 : 0;
    for (let x = off; x < W; x += 32) rect('#131d33', x + 1, y + 1, 30, 14);
  }

  // Steel gantry rail with rivets & end brackets
  rect('#475569', 2, 6, 8, 24);
  rect('#475569', W - 10, 6, 8, 24);
  rect('#334155', 6, 12, W - 12, 10);
  rect('#64748b', 6, 13, W - 12, 2);
  for (let rx = 18; rx < W - 18; rx += 22) rect('#0f172a', rx, 17, 4, 2);

  // Wooden crate storage section
  const storageTitle = sort.branch ? 'FRUIT TO CHECK' : `CRATE STORAGE  ${sort.varName || 'batch'}[i]`;
  // filter only selects: whatever fails the test stays in its crate.
  const pick = !sort.branch && !sort.juice;
  const skipped = new Map(pick ? rejected.map(f => [f.from, f]) : []);
  const gone = new Set([...accepted, ...(pick ? [] : rejected)].map(f => f.from).filter(v => v !== undefined));

  belt.forEach((label, i) => {
    const [x, y] = crate(i);
    const active = i === sort.current;

    rect('#020617', x + 2, y + 2, 62, 64);
    rect(active ? '#38bdf8' : '#451a03', x, y, 62, 64);
    rect('#78350f', x + 2, y + 2, 58, 60);

    for (let sy = y + 4; sy < y + 60; sy += 10) {
      rect('#92400e', x + 2, sy, 58, 7);
      rect('#5c2407', x + 2, sy + 7, 58, 1);
    }

    rect('#b45309', x + 2, y + 2, 5, 60);
    rect('#b45309', x + 55, y + 2, 5, 60);
    const nail = '#cbd5e1';
    rect(nail, x + 3, y + 4, 2, 2);
    rect(nail, x + 57, y + 4, 2, 2);
    rect(nail, x + 3, y + 58, 2, 2);
    rect(nail, x + 57, y + 58, 2, 2);

    rect(active ? '#172554' : '#291002', x + 8, y + 13, 46, 38);
    if (active) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y0 + y, 62, 64);
    }

    text(sort.branch ? '' : `[${i}]`, x + 16, y + 11, active ? '#7dd3fc' : '#fde68a', 8);
    if (!gone.has(i)) fruit(label, x + 15, y + 16, label);
    if (skipped.has(i)) text('skipped', x + 31, y + 60, '#fda4af', 8);
  });

  // Helper: Open-top corrugated cardboard shipping box
  const drawCardboardBox = (left, top, w, bh) => {
    rect('#451a03', left - 2, top + bh, w + 4, 5);
    rect('#78350f', left, top + bh + 1, 12, 3);
    rect('#78350f', left + w / 2 - 6, top + bh + 1, 12, 3);
    rect('#78350f', left + w - 12, top + bh + 1, 12, 3);
    rect('#b45309', left - 4, top - 6, 16, 7);
    rect('#d97706', left - 3, top - 5, 14, 5);
    rect('#b45309', left + w - 12, top - 6, 16, 7);
    rect('#d97706', left + w - 11, top - 5, 14, 5);
    rect('#451a03', left, top, w, bh);
    rect('#78350f', left + 2, top + 2, w - 4, 14);
    rect('#d97706', left + 2, top + 14, w - 4, bh - 16);
    rect('#b45309', left + 2, top + 14, w - 4, 2);
    rect('#fef3c7', left + w / 2 - 5, top + 14, 10, bh - 16);
    rect('#fde68a', left + w / 2 - 4, top + 14, 8, bh - 16);
    rect('#059669', left + 6, top + bh - 18, 14, 10);
    rect('#ecfdf5', left + 9, top + bh - 13, 3, 2);
    rect('#ecfdf5', left + 12, top + bh - 15, 3, 4);
  };

  // Helper: Industrial ribbed metal reject bin
  const drawRejectBin = (left, top, w, bh) => {
    rect('#020617', left + 2, top + bh, w - 4, 4);
    rect('#1e293b', left - 3, top - 2, w + 6, 9);
    rect('#475569', left - 2, top - 1, w + 4, 5);
    rect('#0f172a', left + 2, top + 5, w - 4, 8);
    rect('#334155', left + 2, top + 11, w - 4, bh - 11);
    rect('#475569', left + 5, top + 13, w - 10, bh - 15);
    for (let rx = left + 12; rx < left + w - 10; rx += 14) {
      rect('#1e293b', rx, top + 15, 3, bh - 19);
      rect('#64748b', rx + 3, top + 15, 2, bh - 19);
    }
    rect('#9f1239', left + 5, top + bh - 20, w - 10, 12);
    rect('#f43f5e', left + 5, top + bh - 19, w - 10, 2);
    text('X', left + w / 2, top + bh - 11, '#ffe4e6', 8);
  };

  let held;
  let headStatus = null;
  let scanLine = null;
  const zoneH = h - TOP - 24;
  const zones = [
    ['ACCEPTED BOX', 'true', accepted, 214, '#34d399', drawCardboardBox],
    ['REJECT BIN', 'false', rejected, 287, '#fb7185', drawRejectBin]
  ];
  if (sort.juice) zones.splice(0, 2, ['JUICER OUTPUT', '', accepted, 250, '#34d399', drawCardboardBox]);
  if (pick) zones.splice(0, 2, ['SELECTED BOX', 'true', accepted, 250, '#34d399', drawCardboardBox]);
  zones.forEach(([title, test, list, left, light, drawContainer]) => {
    text(title, left + 34, TOP - 10, light, 8);
    drawContainer(left, TOP, 68, zoneH);
    if (!sort.juice) text(sort.branch ? (test === 'true' ? 'accept' : 'reject') : `test: ${test}`, left + 34, TOP + 12, '#f8fafc', 7);
    list.forEach((f, i) => {
      let x = left + 2 + (i % 2) * 32;
      let y = TOP + 20 + Math.floor(i / 2) * 32;
      if (f.fresh && f.from !== undefined && f.from >= 0 && f.from < belt.length && !still) {
        const [cx, cy] = crate(f.from);
        const startX = cx + 15, startY = cy + 16;
        const endX = x, endY = y;
        const liftY = 46;
        const isBad = /\((damaged|unripe)\)/.test(f.label);
        const t = 1 - clampedSlide;
        const ease = v => v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2;
        if (t < 0.25) {
          x = startX;
          y = startY;
          headStatus = { text: 'SCAN', colour: '#38bdf8' };
          scanLine = { x: startX, y: startY, progress: t / 0.25 };
        } else if (t < 0.42) {
          const u = ease((t - 0.25) / 0.17);
          x = startX;
          y = startY + (liftY - startY) * u;
          headStatus = { text: isBad ? 'BAD' : 'GOOD', colour: isBad ? '#fb7185' : '#34d399' };
        } else if (t < 0.80) {
          const u = ease((t - 0.42) / 0.38);
          x = startX + (endX - startX) * u;
          y = liftY;
          headStatus = { text: isBad ? 'BAD' : 'GOOD', colour: isBad ? '#fb7185' : '#34d399' };
        } else {
          const u = ease((t - 0.80) / 0.20);
          x = endX;
          y = liftY + (endY - liftY) * u;
          headStatus = { text: isBad ? 'BAD' : 'GOOD', colour: isBad ? '#fb7185' : '#34d399' };
        }
        held = [x, y];
        if (sort.juice) headStatus = { text: t < 0.6 ? 'LOAD' : 'JUICE', colour: '#fbbf24' };
      }
      fruit(sort.juice && f.fresh && !still && clampedSlide > 0.4 ? f.input : f.label, x, y, `${f.label}: ${title.toLowerCase()}`);
    });
  });

  const skip = [...skipped.values()].find(f => f.fresh);
  if (skip && !still) {
    const [sx, sy] = crate(skip.from), t = 1 - clampedSlide;
    headStatus = t < 0.5 ? { text: 'SCAN', colour: '#38bdf8' } : { text: 'SKIP', colour: '#fb7185' };
    if (t < 0.5) scanLine = { x: sx + 15, y: sy + 16, progress: t * 2 };
  }

  // Warehouse caution-stripe floor
  rect('#1e293b', 0, h - 16, W, 16);
  for (let x = 0; x < W; x += 24) {
    rect('#f59e0b', x, h - 15, 12, 4);
    rect('#0f172a', x + 12, h - 15, 12, 4);
  }

  // Smoothly interpolate arm position so it never teleports between crate and box
  const hasCurrent = !still && sort.current !== undefined && sort.current >= 0 && sort.current < belt.length;
  const target = held ?? (hasCurrent ? [crate(sort.current)[0] + 15, crate(sort.current)[1] + 16] : [30, 50]);
  if (still) {
    armPos.x = target[0];
    armPos.y = target[1];
  } else {
    armPos.x += (target[0] - armPos.x) * (held ? 0.22 : 0.08);
    armPos.y += (target[1] - armPos.y) * (held ? 0.22 : 0.08);
  }

  const cx = Math.round(armPos.x + 16);
  const tip = Math.max(34, Math.round(armPos.y - 8));

  if (scanLine) {
    const sy = scanLine.y + Math.sin(scanLine.progress * Math.PI * 3) * 12;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.fillRect(Math.round(cx - 18), Math.round(y0 + tip + 20), 36, Math.max(0, Math.round((scanLine.y + 32) - (tip + 20))));
    rect('#38bdf8', cx - 18, sy + 12, 36, 2);
  }

  rect('#0284c7', cx - 18, 2, 36, 24);
  rect('#0f172a', cx - 15, 5, 30, 18);
  if (headStatus) {
    text(headStatus.text, cx, 17, headStatus.colour, 8);
  } else {
    rect('#fef08a', cx - 4, 12, 8, 5);
  }

  rect('#64748b', cx - 4, 26, 8, Math.max(0, tip - 26));
  rect('#cbd5e1', cx - 1, 26, 2, Math.max(0, tip - 26));

  rect('#334155', cx - 16, tip, 32, 6);
  rect('#94a3b8', cx - 14, tip + 1, 28, 4);
  const spread = held ? 10 : 15;
  rect('#f59e0b', cx - spread - 3, tip + 6, 4, 16);
  rect('#f59e0b', cx + spread - 1, tip + 6, 4, 16);
  rect('#fbbf24', cx - spread - 1, tip + 20, 6, 3);
  rect('#fbbf24', cx + spread - 5, tip + 20, 6, 3);

  // Drawn after the arm, on its own plate, so the arm never covers the label.
  ctx.font = 'bold 9px monospace';
  const plate = Math.ceil(ctx.measureText(storageTitle).width) + 8;
  rect('#0f172a', 104 - plate / 2, TOP - 17, plate, 12);
  text(storageTitle, 104, TOP - 8, '#fbbf24');
}

// The fruit listed in the code, so the crates are filled before the first run.
export const readBatch = code =>
  [...String(code ?? '').matchAll(/name:\s*["'](\w+)["']\s*,\s*damaged:\s*(true|false)/g)]
    .map(([, n, d]) => d === 'true' ? `${n} (damaged)` : n);

const ROWS = /\{\s*name:[^}]*\}/g;
export function shuffleCode(code) {
  const rows = code.match(ROWS) ?? [];
  if (rows.length < 2) return code;
  const mixed = [...rows];
  do mixed.sort(() => Math.random() - .5); while (mixed.join() === rows.join());
  let i = 0;
  return code.replace(ROWS, () => mixed[i++]);
}

// Grade a shuffled crate against the solution run on the same order.
export function solutionFor(code, solution) {
  const mine = code.match(ROWS) ?? [], theirs = solution.match(ROWS) ?? [];
  const key = list => list.map(r => r.replace(/\s/g, '').replaceAll("'", '"')).sort().join();
  if (key(mine) !== key(theirs)) return solution;
  let i = 0;
  return solution.replace(ROWS, () => mine[i++]);
}
