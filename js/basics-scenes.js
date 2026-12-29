// Farm scenes for Read the Tag and Price the Box. Everything drawn comes from the run's own values.
import { draw } from './pixel.js';
import { whole } from './farm-view.js';

const TAGS = { string: '#ffd62e', number: '#7fd0ff', boolean: '#8ee08e' };

function tools(ctx, W) {
  const box = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const say = (t, x, y, c = '#fff', size = 12, max = 14) => { ctx.fillStyle = c; ctx.font = `bold ${size}px monospace`; ctx.fillText(t.length > max ? `${t.slice(0, max - 1)}…` : t, x, y); };
  const field = () => { box('#1b3147', 0, 0, W, 216); box('#4d7a3f', 0, 204, W, 5); box('#5b4330', 0, 209, W, 7); };
  const farmer = x => {
    box('#5b7083', x + 9, 180, 8, 22); box('#5b7083', x + 19, 180, 8, 22); box('#1d2b34', x + 8, 200, 20, 4);
    box('#3f9b4b', x + 8, 150, 20, 32); box('#e8b07a', x + 10, 132, 17, 18); box('#1d2b34', x + 22, 138, 3, 3);
    box('#d9a95b', x + 3, 128, 32, 6); box('#b9854b', x + 10, 117, 18, 11);
  };
  return { box, say, field, farmer };
}

// One crate per variable, with a tag coloured by its type.
function paintTags({ ctx, W, at, p, vars, logs, hits }) {
  const { box, say, field, farmer } = tools(ctx, W);
  field();
  const w = (W - 16) / vars.length;
  vars.forEach((v, i) => {
    const x = 8 + i * w, set = v.value !== 'not set yet', tag = (set && TAGS[v.type]) || '#8fa3ad';
    box('#b9854b', x + 4, 52, w - 8, 44); box('#7a5530', x + 4, 62, w - 8, 3); box('#7a5530', x + 4, 84, w - 8, 3);
    box(tag, x + 10, 8, w - 20, 36); box('#1d2b34', x + 14, 12, 4, 4);
    const chars = Math.max(4, Math.floor((w - 24) / 7.5));
    say(set ? v.type : 'empty', x + 22, 22, '#1d2b34', 11, chars);
    say(set ? v.value : '', x + 14, 38, '#1d2b34', 12, chars);
    say(`${v.locked ? 'const' : 'let'} ${v.name}`, x + 8, 112, '#fff', 11, chars + 1);
    hits.push({ x: x + 10, y: 26, text: `${v.name}: ${set ? `${v.value} (${v.type})` : 'empty'}` });
  });
  farmer(20);
  const out = logs.filter(l => l.at <= at && l.cls === 'log').map(l => l.text);
  if (out.length) {
    const lift = logs.some(l => l.at === at) ? Math.round((1 - p) * 10) : 0;
    box('#fff', 66, 134 + lift, W - 80, 30); box('#fff', 58, 146 + lift, 8, 6);
    say(`printed: ${out.slice(-3).join(', ')}`, 74, 154 + lift, '#1d2b34', 13, 32);
  }
}

// Loose apples become boxes only once the code has printed the right number of them.
function paintPacking({ ctx, W, steps, at, vars, logs, hits, failed }) {
  const { box, say, field, farmer } = tools(ctx, W);
  const num = name => Number(vars.find(v => v.name === name).value);
  const apples = num('apples'), size = num('boxSize'), out = logs.filter(l => l.at <= at && l.cls === 'log').map(l => l.text);
  const full = Math.floor(apples / size), left = apples % size;
  const packed = !failed && out[0] === String(full), counted = packed && out[1] === String(left);
  field();
  say(`apples ${apples}   boxSize ${size}`, 10, 20, '#fff', 13, 40);
  const others = vars.filter(v => v.name !== 'apples' && v.name !== 'boxSize' && v.value !== 'not set yet');
  say(others.map(v => `${v.name} ${v.value}`).join('   '), 10, 38, '#cfe0ee', 11, 48);
  if (packed) {
    for (let i = 0; i < Math.min(full, 8); i++) {
      const x = 56 + (i % 4) * 56, y = 52 + Math.floor(i / 4) * 46;
      draw(ctx, 'box', x, y, 4); say(`${size}`, x + 36, y + 20, '#ffd62e', 12);
    }
    if (full > 8) say(`+${full - 8} boxes`, 280, 110, '#ffd62e', 12);
  }
  const loose = packed ? left : apples;
  for (let i = 0; i < Math.min(loose, 24); i++) draw(ctx, 'apple', 56 + (i % 12) * 24, 184 - Math.floor(i / 12) * 20, 2);
  if (loose > 24) say(`+${loose - 24}`, 320, 160, '#ffd62e', 13);
  farmer(10);
  const note = failed && at === steps.length - 1 ? 'run stopped' : !out.length ? 'not packed yet'
    : counted ? `${full} full, ${left} left over` : packed ? `${full} full boxes. Leftovers?` : `printed ${out[0]}: not packed`;
  box(counted ? '#2f7d46' : '#2b3a48', 56, 140, 250, 20);
  say(note, 64, 154, '#fff', 12, 32);
  hits.push({ x: 56, y: 184, text: `${loose} loose apples` });
}

export function sceneFor(id, vars) {
  if (id === 'data-types') return vars.length && vars.length <= 4 && vars.every(v => TAGS[v.type] || v.value === 'not set yet') ? paintTags : null;
  if (id !== 'operators') return null;
  const get = name => vars.find(v => v.name === name)?.value;
  const apples = get('apples'), size = get('boxSize');
  return whole(apples) && whole(size) && Number(size) > 0 ? paintPacking : null;
}
