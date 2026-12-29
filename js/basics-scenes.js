// Farm scenes for Read the Tag and Price the Box. Everything drawn comes from the run's own values.
import { farmKit, between, mix } from './farm-assets.js';
import { whole } from './farm-view.js';

const TAGS = { string: '#ffd62e', number: '#7fd0ff', boolean: '#8ee08e' };

// The step where the first answer is printed: the only step the farmer acts on.
const firstLog = logs => logs.find(l => l.cls === 'log');

// Walking time for this step at 1x speed; 0 means nothing to walk through.
export function sceneWalk(id, vars, logs, at) {
  const scene = sceneFor(id, vars), first = firstLog(logs);
  if (!scene || first?.at !== at) return 0;
  if (scene === paintTags) return 2800;
  const get = name => Number(vars.find(v => v.name === name).value);
  const full = Math.floor(get('apples') / get('boxSize'));
  return first.text === String(full) ? Math.min(full, 3) * 2000 : 0;
}

// Read the Tag: the farmer brings the reading to the weighing machine.
function paintTags({ ctx, W, at, p = 1, vars, logs, hits, code = '' }) {
  const { box, say, field, card, farmer, badge } = farmKit(ctx, W);
  field();
  vars.forEach((v, i) => {
    const y = 6 + i * 40;
    card(y, v.name, v.value, v.locked);
    hits.push({ x: W - 182, y, text: `${v.name}: ${v.value} (${v.type})` });
  });
  const primary = vars[0];
  const seen = logs.filter(l => l.at <= at && l.cls === 'log');
  const first = firstLog(logs), arriving = first?.at === at && p < 1;
  // The switch flips only when the code calls Number() and a real number was printed.
  const number = /\bNumber\s*\(/.test(code) && !arriving ? seen.findLast(l => l.kind === 'number') : undefined;
  const type = number ? 'number' : primary?.type ?? 'empty';
  const color = TAGS[type] || '#8fa3ad';

  const sx = 22, sw = 122, sy = 144;
  const drop = Math.round(Math.sin(p * Math.PI) * 3);
  box('#9fb3c4', sx + 12, sy - 10 + drop, sw - 24, 6);
  box('#607587', sx + 51, sy - 4 + drop, 20, 6);
  box(TAGS[primary?.type] || '#8fa3ad', sx + 24, sy - 32 + drop, 74, 22);
  say(primary?.value ?? '', sx + 34, sy - 17 + drop, '#1d2b34', 12, 9);
  box('#465a6b', sx, sy, sw, 60);
  box('#324250', sx, sy + 52, sw, 8);
  box('#2b3b49', sx + 8, sy + 7, sw - 16, 38);
  box(color, sx + 12, sy + 11, sw - 24, 30);
  say(type, sx + 16, sy + 23, '#1d2b34', 10);
  say(number ? number.text : primary?.value ?? '', sx + 16, sy + 37, '#1d2b34', 12, 10);
  box('#243442', sx + sw, sy + 12, 16, 28);
  box(number ? color : '#8fa3ad', sx + sw + 3, sy + (number ? 16 : 28), 10, 8);
  say('Number()', sx + sw + 2, sy + 7, number ? color : '#9eb3c7', 9);

  const x = !first || first.at > at ? 250 : arriving ? mix(250, 166, p) : 166;
  farmer(x, { right: false, walking: arriving, reach: seen.length > 0 && !arriving });

  if (!seen.length) return;
  badge(number ? '#2f7d46' : '#2b6cb0', number ? 'CONVERTED' : 'READING  →');
  const recent = seen.slice(-2);
  box('#fff', 8, 42, 150, 18 + recent.length * 20);
  say('printed:', 14, 55, '#3b4e60', 10);
  recent.forEach((l, i) => {
    box(TAGS[l.kind] || TAGS.string, 14, 60 + i * 20, 138, 17);
    say(l.text, 20, 73 + i * 20, '#1d2b34', 12, 18);
  });
}

// Price the Box: the farmer carries one box load at a time and each box fills when he arrives.
function paintPacking({ ctx, W, steps, at, p = 1, vars, logs, hits, failed }) {
  const { say, field, card, crate, plaque, farmer, badge } = farmKit(ctx, W);
  const num = name => Number(vars.find(v => v.name === name).value);
  const apples = num('apples'), size = num('boxSize');
  const out = logs.filter(l => l.at <= at && l.cls === 'log').map(l => l.text);
  const full = Math.floor(apples / size), left = apples % size, trips = Math.min(full, 3);
  const packed = !failed && out[0] === String(full);
  const counted = packed && out[1] === String(left);
  const moving = packed && trips > 0 && p < 1 && firstLog(logs)?.at === at;
  const trip = moving ? Math.min(trips - 1, Math.floor(p * trips)) : trips - 1;
  const q = moving ? p * trips - trip : 1;
  const filled = !packed ? 0 : moving ? trip : trips;
  const supply = !packed ? apples : moving ? apples - filled * size : left;
  const boxX = i => 178 + i * 60, stand = i => boxX(i) - 24, atSupply = 108;

  field();
  [['apples', apples], ['boxSize', size]].forEach(([name, value], i) => {
    card(6 + i * 40, name, value, vars.find(v => v.name === name).locked);
    hits.push({ x: W - 182, y: 6 + i * 40, text: `${name}: ${value}` });
  });
  crate(8, supply);
  plaque(8, supply, counted);
  say('supply', 34, 200, '#fff', 11);
  hits.push({ x: 8, y: 166, text: `${supply} apples in the supply crate` });
  for (let i = 0; i < trips; i++) {
    const has = i < filled ? size : 0;
    crate(boxX(i), has, 'apple', 56);
    plaque(boxX(i), `${has}/${size}`, has > 0 && !counted, 56);
    say(`box ${i + 1}`, boxX(i) + 13, 202, '#fff', 10);
  }
  if (filled === trips && full > 3) say(`+${full - 3} more`, boxX(2), 92, '#ffd62e', 11);

  let x = atSupply, walking = false, carry = 0, right = true;
  if (moving) {
    const back = trip ? stand(trip - 1) : atSupply;
    if (q < 0.35) { x = mix(back, atSupply, q / 0.35); walking = back !== atSupply; right = back === atSupply; }
    else { x = mix(atSupply, stand(trip), between(q, 0.4, 1)); walking = q > 0.4; carry = size; }
  } else if (packed && trips) x = stand(trips - 1);
  farmer(x, { right, walking, carry });

  if (failed && at === steps.length - 1) badge('#a8481f', 'RUN STOPPED');
  else if (moving) badge('#2f7d46', `PACKING ${trip + 1}/${trips}  →`);
  else if (counted) badge('#2f7d46', `${left} LEFT OVER`);
  else if (packed) badge('#2b6cb0', `${full} FULL ${full === 1 ? 'BOX' : 'BOXES'}`);
  else if (out.length) badge('#a8481f', 'CHECK ANSWER');
}

export function sceneFor(id, vars) {
  if (id === 'data-types') return vars.length && vars.length <= 2 && vars.every(v => TAGS[v.type] || v.value === 'not set yet') ? paintTags : null;
  if (id !== 'operators') return null;
  const get = name => vars.find(v => v.name === name)?.value;
  const apples = get('apples'), size = get('boxSize');
  return whole(apples) && whole(size) && Number(size) > 0 ? paintPacking : null;
}
