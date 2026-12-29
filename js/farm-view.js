// Label the Crate as a side view: the farmer carries fruit between a supply crate and the count crate.
import { draw } from './pixel.js';

export const whole = v => /^\d+$/.test(v ?? '');
// The scene only understands this lesson's two variables; anything else keeps the plain boxes.
export const fitsFarm = vars => vars.every(v => v.name === 'fruit' || (v.name === 'count' && (whole(v.value) || v.value === 'not set yet')));
export const countIn = step => step?.scopes.flatMap(f => f.vars).find(v => v.name === 'count')?.value;
export const changeAt = (steps, i) => {
  const a = countIn(steps[i - 1]), b = countIn(steps[i]);
  if (!whole(b)) return 0;
  const from = whole(a) ? Number(a) : 0;
  return Number(b) - from;
};

export const FARM_HEIGHT = 216;
export const WALK_MS = 2800; // at 1x speed

const between = (p, from, to) => Math.min(1, Math.max(0, (p - from) / (to - from)));
const mix = (a, b, k) => Math.round(a + (b - a) * k);

export function paintFarm({ ctx, W, steps, at, p, vars, blocked, hits }) {
  const box = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const say = (t, x, y, c = '#fff', size = 12) => { ctx.fillStyle = c; ctx.font = `bold ${size}px monospace`; ctx.fillText(t.length > 12 ? `${t.slice(0, 11)}…` : t, x, y); };
  const get = name => vars.find(v => v.name === name);
  const fruit = get('fruit'), count = get('count');
  const named = (fruit?.value ?? '').toLowerCase();
  const kind = ['orange', 'banana', 'mango'].find(k => named.includes(k)) ?? 'apple';
  const change = changeAt(steps, at), n = Math.abs(change);

  // Where he stands: beside whichever crate his last delivery went to.
  const atSupply = 108, atCount = W - 142, middle = (atSupply + atCount) >> 1;
  let rest = middle;
  for (let i = 1; i < at; i++) { const c = changeAt(steps, i); if (c) rest = c > 0 ? atCount : atSupply; }
  const from = change > 0 ? atSupply : atCount, to = change > 0 ? atCount : atSupply;
  let x = rest, walking = false, carrying = false, right = true;
  if (change && p < 1) {
    if (p < 0.2) { x = mix(rest, from, between(p, 0, 0.2)); walking = x !== from; right = from >= rest; }
    else { x = mix(from, to, between(p, 0.25, 0.9)); walking = p > 0.25 && p < 0.9; carrying = p < 0.9; right = to > from; }
  } else if (change) { x = to; right = change > 0; }

  // Sky and ground
  box('#1b3147', 0, 0, W, FARM_HEIGHT); box('#4d7a3f', 0, 204, W, 5); box('#5b4330', 0, 209, W, 7);

  // Variable labels and their values, as in the sketch
  const prevCount = whole(countIn(steps[at - 1])) ? countIn(steps[at - 1]) : '0';
  const shown = !change ? count?.value : change > 0 ? (p >= 0.9 ? count.value : prevCount) : (p >= 0.25 ? count.value : prevCount);
  const crateCount = whole(shown) ? Number(shown) : 0;
  [[fruit, 'fruit', 6, fruit?.value.replace(/^#\d+ /, '')], [count, 'count', 46, shown]].forEach(([v, name, y, value]) => {
    if (!v) return;
    const bad = blocked === name;
    box('#5b7083', W - 182, y, 62, 34); box('#8fa3ad', W - 120, y + 16, 8, 3);
    box(bad ? '#ff5a52' : change && name === 'count' ? '#ffd62e' : '#b9854b', W - 112, y, 108, 34);
    box('#2b3a48', W - 108, y + 4, 100, 26);
    say(name, W - 178, y + 15); say(v.locked ? 'const' : 'let', W - 178, y + 29, '#cfe0ee', 10);
    say(value === 'not set yet' ? 'empty' : value, W - 102, y + 22, '#fff', 13);
    if (v.locked) { const c = bad ? '#ff5a52' : '#ffd62e'; box(c, W - 22, y + 8, 6, 3); box(c, W - 24, y + 10, 2, 6); box(c, W - 16, y + 10, 2, 6); box(c, W - 26, y + 15, 14, 11); }
    hits.push({ x: W - 182, y, text: `${v.locked ? 'const' : 'let'} ${name}: ${value}` });
  });

  // Crates: the heap on the right shows up to 8 fruits; the plaque below shows the exact count.
  const crate = (left, heap) => {
    for (let i = 0; i < Math.min(heap, 8); i++) draw(ctx, kind, left + 4 + (i % 4) * 23, 146 - Math.floor(i / 4) * 18, 3);
    box('#b9854b', left, 166, 96, 38);
    [176, 188].forEach(y => box('#7a5530', left, y, 96, 3));
    box('#7a5530', left, 166, 4, 38); box('#7a5530', left + 92, 166, 4, 38);
  };
  crate(8, 8);
  crate(W - 104, crateCount);
  say('supply', 34, 200, '#fff', 11);

  // Live count label painted directly on the front of the count crate.
  const countText = String(crateCount);
  const labelW = Math.max(34, countText.length * 10 + 14);
  const labelX = W - 104 + Math.round((96 - labelW) / 2);
  const flipped = change && (change > 0 ? p >= 0.9 : p >= 0.25);
  box(flipped ? '#ffd62e' : '#7a5530', labelX - 2, 171, labelW + 4, 22);
  box('#2b3a48', labelX, 173, labelW, 18);
  ctx.fillStyle = flipped ? '#ffd62e' : '#fff';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(countText, W - 56, 187);
  ctx.textAlign = 'left';
  say('count', W - 74, 202, '#fff', 10);

  // The farmer, side on: two leg frames while walking, arms forward while carrying.
  const stride = walking ? (Math.floor(x / 9) % 2 ? 6 : -6) : 0, bob = walking && stride > 0 ? 2 : 0;
  const part = (c, dx, y, w, h) => box(c, right ? x + dx : x + 34 - dx - w, y - bob, w, h);
  part('#5b7083', 9 - stride, 180, 8, 22); part('#1d2b34', 9 - stride, 200, 11, 4 + bob);
  part('#8fa3ad', 17 + stride, 180, 8, 22); part('#1d2b34', 17 + stride, 200, 11, 4 + bob);
  part('#3f9b4b', 8, 150, 20, 32);
  part('#e8b07a', 10, 132, 17, 18); part('#1d2b34', 22, 138, 3, 3);
  part('#d9a95b', 3, 128, 32, 6); part('#b9854b', 10, 117, 18, 11);
  if (carrying) {
    part('#e8b07a', 18, 158, 20, 7);
    const stackX = right ? x + 28 : x - 16;
    for (let i = 0; i < Math.min(n, 3); i++) draw(ctx, kind, stackX, 140 - bob - i * 16, 3);
    if (n > 3) say(`×${n}`, right ? stackX + 26 : stackX - 24, 124 - bob, '#ffd62e', 12);
    part('#b9854b', 28, 164, 22, 10);
  } else part('#e8b07a', 15 - stride / 2, 156, 7, 20);

  const printing = (steps[at]?.output?.length ?? 0) > (steps[at - 1]?.output?.length ?? 0);
  if (change) {
    const isInit = !whole(countIn(steps[at - 1]));
    const text = isInit ? `SET TO ${n}  →` : change > 0 ? `ADDING ${n}  →` : `←  TAKING ${n}`;
    box(change > 0 ? '#2f7d46' : '#a8481f', 8, 8, 134, 28);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px monospace'; ctx.fillText(text, 16, 27);
  } else if (printing) {
    box('#2b6cb0', 8, 8, 134, 28);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px monospace'; ctx.fillText('READING  →', 16, 27);
  }
}
