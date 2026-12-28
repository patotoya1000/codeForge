// Warehouse scene for find(): tagged boxes, a scanner arm and a search screen.
import { draw, spriteFor } from './pixel.js';

const COLS = 3, BW = 112, BH = 84, TOP = 66;
const clip = (t, n) => String(t).length > n ? `${String(t).slice(0, n - 1)}…` : String(t);

export function paintFinder({ ctx, prepCanvas, W, list, steps, at, slide, hits, textHost, make }) {
  const wide = matchMedia('(min-width: 901px)').matches;
  const bw = wide ? 204 : BW;
  if (wide) W = 636;
  const place = i => [6 + (i % COLS) * (bw + 6), TOP + Math.floor(i / COLS) * BH];
  const scan = steps[at].scan;
  const checked = new Map(scan?.checked ?? []);
  const current = scan?.checked.at(-1);
  const indexOf = id => list.findIndex(c => c.record.id === id);
  const tagTop = TOP + Math.max(1, Math.ceil(list.length / COLS)) * BH + 22;
  const bottom = wide ? tagTop - 14 : tagTop + 128;
  const H = bottom + (wide ? 124 : 106);
  prepCanvas(W, H);
  hits.length = 0;
  const rect = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const say = (t, x, y, c = '#fff', size = 11) => { ctx.fillStyle = c; ctx.font = `${size}px monospace`; ctx.fillText(t, x, y); };

  rect('#1d2b34', 0, 0, W, H);
  say(list.length ? 'Shelves' : 'The shelves are empty.', 6, 17, '#fff', 12);
  list.forEach(({ record: r, state }, i) => {
    const [x, y] = place(i);
    const seen = checked.has(r.id), now = current?.[0] === r.id;
    const edge = checked.get(r.id) ? '#4ade80' : now ? '#ffd62e' : seen ? '#64748b' : '#b9854b';
    rect(edge, x, y, bw, BH - 8);
    rect('#2b3f4c', x + 3, y + 3, bw - 6, BH - 14);
    draw(ctx, spriteFor(String(r.name)), x + 6, y + 6, 3);
    say(`${clip(r.id, 6)}${seen ? (checked.get(r.id) ? ' ✓' : ' ✗') : ''}`, x + 36, y + 17, edge === '#b9854b' ? '#fff' : edge, 12);
    say(`x${r.quantity}`, x + 36, y + 31);
    say(clip(r.name, 15), x + 6, y + 49);
    say(clip(state, 15), x + 6, y + 65, state === 'OK' ? '#8fa3ad' : '#ff8a80');
    hits.push({ x: x + 6, y: y + 6, text: Object.entries(r).map(([k, v]) => `${k}: ${v}`).join(', ') });
  });

  // Full key-value tag of the box under the scanner.
  const open = list[indexOf(current?.[0])];
  say(open ? `Tag on ${clip(open.record.id, 8)}` : 'Tag: nothing scanned yet', 6, wide ? bottom + 10 : tagTop - 4, '#8fa3ad');
  Object.entries(open?.record ?? {}).slice(0, 8).forEach(([k, v], i) => {
    const x = wide ? 6 + Math.floor(i / 4) * 196 : 4;
    const y = wide ? bottom + 30 + (i % 4) * 18 : tagTop + 12 + i * 14;
    if (k === (current[2]?.key ?? 'id')) rect(current[1] ? '#166534' : '#854d0e', x, y - 10, wide ? 190 : W - 8, 13);
    say(`${clip(k, 16)}: ${clip(v, 30)}`, x + 6, y);
  });
  if (wide && current?.[2]) say(current[2].text, 6, bottom + 116, '#ffd62e', 12);

  const compare = document.querySelector('#compare');
  if (compare) compare.textContent = current?.[2]?.text ?? '';

  // Search screen, bottom right.
  const missed = scan?.done && !current[1];
  const tone = !scan ? '#8fa3ad' : current[1] ? '#4ade80' : missed ? '#ff6b63' : '#ffd62e';
  const sx = wide ? 402 : 150, sw = W - sx - 6;
  rect(tone, sx, bottom, sw, 92);
  rect('#0f172a', sx + 4, bottom + 4, sw - 8, 84);
  rect('#64748b', sx + sw / 2 - 20, bottom + 92, 40, 10);
  say(scan?.target ? `find id "${clip(scan.target, 8)}"` : 'find( … )', sx + 12, bottom + 22);
  (scan?.checked ?? []).slice(-8).forEach(([id, ok], i) =>
    say(`${clip(id, 4)} ${ok ? '✓' : '✗'}`, sx + 12 + (i % 4) * 46, bottom + 40 + Math.floor(i / 4) * 15, ok ? '#4ade80' : '#8fa3ad'));
  const result = !scan ? 'waiting for find' : current[1] ? 'FOUND' : missed ? 'NOT FOUND' : 'scanning…';
  say(result, sx + 12, bottom + 80, tone, 14);

  // Ceiling gantry, same style as the sorting robot. It glides to the box being checked.
  const spot = entry => {
    const i = indexOf(entry?.[0]);
    if (i < 0) return [30, TOP - 14];
    const [x, y] = place(i);
    return [x + bw / 2, y - 14];
  };
  const [fx, fy] = spot(steps[at - 1]?.scan?.checked.at(-1)), [tx, ty] = spot(current);
  const k = JSON.stringify(steps[at - 1]?.scan) === JSON.stringify(scan) ? 1 : 1 - slide;
  const hx = Math.round(fx + (tx - fx) * k), tip = Math.round(fy + (ty - fy) * k);
  rect('#475569', 2, 22, 8, 24); rect('#475569', W - 10, 22, 8, 24);
  rect('#334155', 6, 28, W - 12, 10); rect('#64748b', 6, 29, W - 12, 2);
  for (let x = 18; x < W - 18; x += 22) rect('#0f172a', x, 33, 4, 2);
  if (current) {
    ctx.globalAlpha = 0.18; rect(tone, hx - 24, tip + 10, 48, BH - 4); ctx.globalAlpha = 1;
  }
  rect('#0284c7', hx - 18, 22, 36, 20); rect('#0f172a', hx - 15, 25, 30, 14); rect(tone, hx - 4, 30, 8, 5);
  rect('#64748b', hx - 4, 42, 8, Math.max(0, tip - 42)); rect('#cbd5e1', hx - 1, 42, 2, Math.max(0, tip - 42));
  rect('#334155', hx - 16, tip, 32, 6); rect('#94a3b8', hx - 14, tip + 1, 28, 4);
  rect('#f59e0b', hx - 18, tip + 6, 4, 8); rect('#f59e0b', hx + 14, tip + 6, 4, 8);

  const lines = list.map(({ record: r, state }) => `${Object.entries(r).map(([key, v]) => `${key}: ${v}`).join(', ')}. ${state}${checked.has(r.id) ? `. Scanned: ${checked.get(r.id) ? 'match' : 'no match'}` : ''}`);
  if (scan) lines.unshift(`Search${scan.target ? ` for ${scan.target}` : ''}: ${result}`);
  textHost.replaceChildren(...lines.map(t => make('li', t)));
}
