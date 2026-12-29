// Label the Crate as a side view: the farmer carries fruit between a supply crate and the count crate.
import { farmKit, between, mix } from './farm-assets.js';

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

export function paintFarm({ ctx, W, steps, at, p, vars, blocked, hits }) {
  const { field, card, crate, plaque, farmer, badge, say } = farmKit(ctx, W);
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
  field();

  // Variable labels and their values, as in the sketch
  const prevCount = whole(countIn(steps[at - 1])) ? countIn(steps[at - 1]) : '0';
  const shown = !change ? count?.value : change > 0 ? (p >= 0.9 ? count.value : prevCount) : (p >= 0.25 ? count.value : prevCount);
  const crateCount = whole(shown) ? Number(shown) : 0;
  [[fruit, 'fruit', 6, fruit?.value.replace(/^#\d+ /, '')], [count, 'count', 46, shown]].forEach(([v, name, y, value]) => {
    if (!v) return;
    card(y, name, value === 'not set yet' ? 'empty' : value, v.locked, { bad: blocked === name, flash: change && name === 'count' });
    hits.push({ x: W - 182, y, text: `${v.locked ? 'const' : 'let'} ${name}: ${value}` });
  });

  // Crates: the heap on the right shows up to 8 fruits; the plaque below shows the exact count.
  crate(8, 8, kind);
  crate(W - 104, crateCount, kind);
  say('supply', 34, 200, '#fff', 11);
  const flipped = change && (change > 0 ? p >= 0.9 : p >= 0.25);
  plaque(W - 104, crateCount, flipped);
  say('count', W - 74, 202, '#fff', 10);
  farmer(x, { right, walking, carry: carrying ? n : 0, kind });

  const printing = (steps[at]?.output?.length ?? 0) > (steps[at - 1]?.output?.length ?? 0);
  if (change) {
    const isInit = !whole(countIn(steps[at - 1]));
    const text = isInit ? `SET TO ${n}  →` : change > 0 ? `ADDING ${n}  →` : `←  TAKING ${n}`;
    badge(change > 0 ? '#2f7d46' : '#a8481f', text);
  } else if (printing) {
    badge('#2b6cb0', 'READING  →');
  }
}
