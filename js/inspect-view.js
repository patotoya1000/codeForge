// Inspection line for filter(): each item reaches the scanner, the test resolves, and the item moves.
// Everything shown comes from the recorded run.
import { draw, spriteFor } from './pixel.js';

// Every second item is a "what will happen?" question.
const asks = i => i % 2 === 1;

export function position(steps, at, items) {
  const first = items.find(i => i.method === 'filter');
  if (!first) return { list: [], done: [], index: -1, arrived: false, decided: false };
  const call = items.filter(i => i.method === 'filter' && i.at <= at).at(-1)?.call ?? first.call;
  const list = items.filter(i => i.call === call), done = list.filter(i => i.at <= at);
  const next = list[done.length], last = done.at(-1);
  const inside = next && steps[next.at]?.scopes.at(-1).label;
  // The next item has arrived once its own test has been called.
  const arrived = Boolean(next) && steps.slice((last?.at ?? -1) + 1, at + 1).some(s => s.note.startsWith('Called ') && s.scopes.at(-1).label === inside);
  const decided = !arrived && last?.at === at;
  return { list, done, arrived, decided, index: arrived ? done.length : decided ? done.length - 1 : -1 };
}

// Turns [start, end, value] reports into the test being worked out one part at a time.
export function workings(code, parts = []) {
  if (!parts.length) return [];
  const [from, to] = parts.reduce(([a, b], [s, e]) => [Math.min(a, s), Math.max(b, e)], [Infinity, 0]);
  // Without one part covering the rest (a test written with several lines), list each value.
  if (!parts.some(([s, e]) => s === from && e === to)) return parts.map(([s, e, v]) => `${code.slice(s, e)}  is  ${v}`);
  let swaps = [];
  const text = () => {
    let out = '', pos = from;
    for (const [s, e, v] of [...swaps].sort((a, b) => a[0] - b[0])) { out += code.slice(pos, s) + v; pos = e; }
    return out + code.slice(pos, to);
  };
  const lines = [text()];
  for (const [s, e, v] of parts) {
    swaps = [...swaps.filter(([a, b]) => a < s || b > e), [s, e, v]];
    if (text() !== lines.at(-1)) lines.push(text());
  }
  return lines;
}

export const needsGuess = (steps, at, items, guesses) => {
  const p = position(steps, at, items);
  return p.arrived && asks(p.index) && !(p.index in guesses);
};

export function paintInspectView({ ctx, prepCanvas, W, steps, at, items, belt, ran, slide, guesses, host, textHost, hits, make, onGuess, onFlip, memo }) {
  const p = steps.length ? position(steps, at, items) : { list: [], done: [], index: -1 };
  const names = p.list.length >= belt.length ? p.list.map(i => i.input) : belt;
  const item = p.index >= 0 ? names[p.index] : undefined;
  const verdict = p.decided ? p.list[p.index].result : undefined;
  const kept = p.done.filter(i => i.result).map(i => i.input), left = p.done.filter(i => !i.result).map(i => i.input);
  const waiting = names.slice(p.done.length + (p.arrived ? 1 : 0));

  // The moving picture: belt, scanner arch, output crate to the right, the left-out tray below.
  prepCanvas(W, 150);
  hits.length = 0;
  const box = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const say = (t, x, y, c = '#fff', size = 10) => { ctx.fillStyle = c; ctx.font = `bold ${size}px monospace`; ctx.textAlign = 'center'; ctx.fillText(t, x, y); ctx.textAlign = 'left'; };
  const fruit = (label, x, y) => {
    draw(ctx, spriteFor(label), Math.round(x), Math.round(y));
    if (label.includes('(damaged)')) { box('#1d2b34', x + 14, y + 14, 12, 12); box('#ff5a52', x + 17, y + 17, 6, 6); }
    hits.push({ x: Math.round(x), y: Math.round(y), text: label });
  };
  box('#14202b', 0, 0, W, 150);
  box('#5b7083', 0, 76, 244, 8);
  for (let x = 4; x < 240; x += 16) box('#2b3a48', x, 78, 8, 4);
  const light = verdict === undefined ? '#8fa3ad' : verdict ? '#3dd68c' : '#ff5a52';
  box(light, 144, 22, 60, 8); box(light, 144, 22, 6, 62); box(light, 198, 22, 6, 62);
  say(verdict === undefined ? 'SCANNER' : verdict ? 'KEEP' : 'LEAVE', 174, 15, light);
  box('#b9854b', 262, 44, 90, 52); box('#2b3a48', 266, 48, 82, 44);
  say(`output (${kept.length})`, 307, 110, '#3dd68c');
  say(`left out (${left.length})`, 250, 136, '#ff8a80');
  waiting.slice(0, 3).forEach((label, i) => fruit(label, 100 - i * 40, 42));
  if (item !== undefined) {
    const k = 1 - slide;
    if (p.arrived) fruit(item, 100 + 58 * k, 42);
    else if (verdict) fruit(item, 158 + 120 * k, 42 + 10 * k);
    else fruit(item, 158, 42 + 68 * k);
  }
  kept.filter((_, i) => !(verdict && i === kept.length - 1)).slice(-2).forEach((label, i) => fruit(label, 270 + i * 40, 54));

  // The words and buttons are rebuilt only when something changed, so a click or focus is never lost.
  const key = JSON.stringify([at, steps.length, names, guesses]);
  host.hidden = false;
  host.classList.add('line-stage');
  if (memo.key === key && host.childElementCount) return;
  memo.key = key;
  const guess = guesses[p.index];
  const scan = make('div', '', 'line-scan');
  scan.setAttribute('aria-live', 'polite');
  if (!steps.length) scan.append(make('p', 'Press Play to send the first fruit to the scanner.'));
  else if (item === undefined) scan.append(make('p', p.done.length === p.list.length && p.list.length ? `Every item was tested. output holds ${kept.length} of ${names.length}.` : 'The scanner is waiting.'));
  else {
    scan.append(make('p', `f is ${item}`, 'line-item'));
    if (p.arrived && asks(p.index) && guess === undefined) {
      scan.append(make('p', 'What will your test do with it?'));
      const row = make('div', '', 'line-guess');
      for (const [text, value] of [['Keep it', true], ['Leave it out', false]]) {
        const b = make('button', text);
        b.addEventListener('click', () => onGuess(p.index, value));
        row.append(b);
      }
      scan.append(row);
    } else if (p.arrived) scan.append(make('p', guess === undefined ? 'Working out your test…' : `You guessed: ${guess ? 'keep' : 'leave out'}. Step on to check.`));
    else {
      const lines = workings(ran, p.list[p.index].parts);
      lines.forEach(t => scan.append(make('p', t, 'line-work')));
      scan.append(make('p', `Answer: ${verdict}, so ${verdict ? 'it goes into output' : 'it is left out'}.`, verdict ? 'line-keep' : 'line-leave'));
      if (guess !== undefined) scan.append(make('p', guess === verdict ? 'Your guess was right.' : 'Your guess was different. Read the working above.'));
    }
  }

  const bench = make('div', '', 'line-bench');
  bench.append(make('span', 'Fruit in batch (click to damage or repair):'));
  names.forEach((label, i) => {
    const b = make('button', label);
    b.addEventListener('click', () => onFlip(i));
    bench.append(b);
  });
  host.replaceChildren(scan, bench);
  textHost.replaceChildren(...[['Belt', names.join(', ')], ['Accepted box', kept.join(', ') || 'empty'], ['Skipped, still in crates', left.join(', ') || 'empty'],
    ['At the scanner', item ?? 'nothing']].map(([k, v]) => make('li', `${k}: ${v}`)));
}
