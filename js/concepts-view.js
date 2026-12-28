// Concept visual renderers for types/operators, arrays/objects/refs, production pipelines, try/catch/finally flow, and class blueprints.
import { draw, spriteFor } from './pixel.js';

const clip = (t, max) => {
  const s = String(t ?? '');
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
};
const stripRef = v => String(v ?? '').replace(/#\d+ /g, '');

function helpers(ctx) {
  const box = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const stroke = (c, x, y, w, h, lw = 2) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.strokeRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const say = (t, x, y, c = '#fff', size = 11, align = 'left') => {
    ctx.fillStyle = c;
    ctx.font = `bold ${size}px monospace`;
    ctx.textAlign = align;
    ctx.fillText(String(t), Math.round(x), Math.round(y));
    ctx.textAlign = 'left';
  };
  return { box, stroke, say };
}

// 1. Data types & operators packing visual
export function paintTypesView({ ctx, prepCanvas, W, steps, at, logs, ran, hits, textHost, make }) {
  const s = steps[at];
  const vars = (s?.scopes[0]?.vars ?? []).filter(v => v.value !== 'not set yet' && v.type !== 'function');
  const shownLogs = logs.filter(l => l.at <= at);
  const apples = vars.find(v => v.name === 'apples' && v.type === 'number');
  const boxSize = vars.find(v => v.name === 'boxSize' && v.type === 'number');
  const isPacking = Boolean(apples && boxSize && Number(boxSize.value) > 0);

  const aVal = isPacking ? Math.max(0, Math.min(60, Number(apples.value))) : 0;
  const bVal = isPacking ? Math.max(1, Math.min(12, Number(boxSize.value))) : 1;
  const fullBoxes = isPacking ? Math.floor(aVal / bVal) : 0;
  const leftover = isPacking ? aVal % bVal : 0;

  const h = isPacking ? Math.max(210, 94 + Math.ceil(Math.max(1, fullBoxes) / 3) * 56 + (leftover ? 46 : 0))
    : Math.max(180, 68 + Math.max(1, vars.length) * 52 + (shownLogs.length ? 48 : 0));

  prepCanvas(W, h);
  hits.length = 0;
  const { box, stroke, say } = helpers(ctx);
  box('#14202b', 0, 0, W, h);

  if (isPacking) {
    say(`PACKING: ${aVal} apples in boxes of ${bVal}`, 10, 18, '#ffd62e', 11);
    say(`Full boxes: ${fullBoxes}   Leftover: ${leftover}`, 10, 36, '#9fb3c8', 10);
    const drawnBoxes = Math.min(6, fullBoxes);
    for (let b = 0; b < drawnBoxes; b++) {
      const bx = 10 + (b % 3) * 114, by = 50 + Math.floor(b / 3) * 56;
      box('#78350f', bx, by, 106, 46);
      stroke('#b9854b', bx, by, 106, 46, 2);
      say(`Box ${b + 1} (${bVal})`, bx + 53, by + 13, '#fde68a', 9, 'center');
      const count = Math.min(5, bVal);
      for (let k = 0; k < count; k++) draw(ctx, 'apple', bx + 6 + k * 19, by + 16, 2);
      if (bVal > 5) say(`+${bVal - 5}`, bx + 98, by + 32, '#fff', 9, 'right');
      hits.push({ x: bx, y: by, text: `Full box ${b + 1}: ${bVal} apples` });
    }
    if (fullBoxes > drawnBoxes) say(`… +${fullBoxes - drawnBoxes} more boxes`, 10, 174, '#9fb3c8', 10);
    const ly = 58 + Math.ceil(Math.max(1, drawnBoxes) / 3) * 56;
    say(`Leftover (% remainder): ${leftover}`, 10, ly, leftover ? '#38bdf8' : '#3dd68c', 10);
    for (let k = 0; k < Math.min(10, leftover); k++) draw(ctx, 'apple', 10 + k * 32, ly + 8);
    if (leftover) hits.push({ x: 10, y: ly + 8, text: `Leftover apples: ${leftover}` });
  } else {
    say('VALUES & TYPES', 10, 18, '#ffd62e', 11);
    if (!vars.length) say(s ? 'No values yet' : 'Press Play to inspect types', 10, 44, '#9fb3c8', 10);
    vars.forEach((v, i) => {
      const y = 32 + i * 52;
      const badgeColor = v.type === 'string' ? '#38bdf8' : v.type === 'number' ? '#3dd68c' : v.type === 'boolean' ? '#ffd62e' : '#8fa3ad';
      box('#1d2b35', 10, y, W - 20, 44);
      box(badgeColor, 10, y, 5, 44);
      say(v.name, 22, y + 18, '#cfe0ee', 11);
      say(v.type.toUpperCase(), 22, y + 34, badgeColor, 10);
      box('#2b3a48', 150, y + 7, 192, 30);
      say(clip(stripRef(v.value), 22), 246, y + 26, '#fff', 12, 'center');
      hits.push({ x: 10, y, text: `${v.name} is a ${v.type}: ${stripRef(v.value)}` });
    });
    if (shownLogs.length) {
      const ly = 40 + Math.max(1, vars.length) * 52;
      box('#1d2b35', 10, ly, W - 20, 36);
      say(`Printed: ${clip(shownLogs.map(l => l.text).join(' | '), 38)}`, 18, ly + 22, '#3dd68c', 10);
    }
  }

  const textLines = isPacking
    ? [`Apples: ${aVal}`, `Box size: ${bVal}`, `Full boxes: ${fullBoxes}`, `Leftover: ${leftover}`, `Printed: ${shownLogs.map(l => l.text).join(', ') || 'none'}`]
    : [...vars.map(v => `${v.name}: ${stripRef(v.value)} (${v.type})`), `Printed: ${shownLogs.map(l => l.text).join(', ') || 'none'}`];
  textHost.replaceChildren(...(textLines.length ? textLines : ['Press Play']).map(t => make('li', t)));
}

// 2. Arrays, Objects, Shared References, Shallow Copies, Set, and Map
export function paintRefsView({ ctx, prepCanvas, W, steps, at, hits, textHost, make }) {
  const s = steps[at];
  const vars = (s?.scopes ?? []).flatMap(f => f.vars).filter(v => v.value !== 'not set yet' && v.type !== 'function');

  // Group object/array variables by their #ref id so shared aliases wire to one card!
  const cards = [];
  const cardByRef = new Map();
  for (const v of vars) {
    if (v.ref) {
      if (!cardByRef.has(v.ref)) {
        const card = { ref: v.ref, type: v.type, value: v.value, owners: [] };
        cardByRef.set(v.ref, card);
        cards.push(card);
      }
      cardByRef.get(v.ref).owners.push(v.name);
    } else {
      cards.push({ ref: null, type: v.type, value: v.value, owners: [v.name] });
    }
  }

  // Detect nested shared refs inside stringified objects (e.g., #5 inside box and copy)
  const nestedCount = new Map();
  for (const c of cards) {
    const inner = [...String(c.value).slice(4).matchAll(/#(\d+) /g)].map(m => Number(m[1]));
    for (const id of new Set(inner)) nestedCount.set(id, (nestedCount.get(id) ?? 0) + 1);
  }
  const sharedNested = new Set([...nestedCount].filter(([, n]) => n > 1).map(([id]) => id));

  const cardHeight = c => {
    if (c.type === 'array') return 58;
    if (String(c.value).includes('Map(')) return 70;
    return 56;
  };
  const totalH = Math.max(190, 38 + cards.reduce((sum, c) => sum + cardHeight(c) + 10, 0));
  prepCanvas(W, totalH);
  hits.length = 0;
  const { box, stroke, say } = helpers(ctx);
  box('#14202b', 0, 0, W, totalH);
  say('NAMES & VALUES IN MEMORY', 10, 18, '#ffd62e', 11);

  if (!vars.length) {
    say(s ? 'No variables yet' : 'Press Play to inspect references', 10, 48, '#9fb3c8', 10);
    textHost.replaceChildren(make('li', 'No variables yet'));
    return;
  }

  const tagColors = ['#38bdf8', '#ffd62e', '#3dd68c', '#fb7185'];
  let y = 30;
  const textSummary = [];

  cards.forEach((c, ci) => {
    const ch = cardHeight(c);
    const shared = c.owners.length > 1;
    const raw = stripRef(c.value);

    // Draw name tags on left and wire each tag to this single card
    const tagH = Math.max(20, Math.floor((ch - 4) / Math.max(1, c.owners.length)) - 3);
    c.owners.forEach((owner, oi) => {
      const ty = y + oi * (tagH + 3);
      const col = tagColors[(ci + oi) % tagColors.length];
      box('#22303c', 8, ty, 94, tagH);
      box(col, 8, ty, 4, tagH);
      say(clip(owner, 11), 16, ty + Math.min(15, tagH - 4), '#fff', 10);
      // Connecting string/wire
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(102, ty + tagH / 2);
      ctx.lineTo(126, y + ch / 2);
      ctx.stroke();
    });

    // Right value card
    box('#1d2b35', 126, y, W - 134, ch);
    stroke(shared ? '#ffd62e' : '#5b7083', 126, y, W - 134, ch, shared ? 2 : 1);

    if (c.type === 'array') {
      const inner = raw.replace(/^\[|\]$/g, '').trim();
      const elems = inner ? inner.split(',').map(x => x.trim().replace(/^'|'$/g, '')) : [];
      say(`Array (length ${elems.length})${c.ref ? ` #${c.ref}` : ''}`, 134, y + 14, '#7dd3fc', 9);
      const maxSlots = Math.min(4, elems.length);
      for (let i = 0; i < maxSlots; i++) {
        const sx = 134 + i * 52, sy = y + 20;
        box('#2b3a48', sx, sy, 48, 32);
        say(`[${i}]`, sx + 4, sy + 10, '#ffd62e', 8);
        const sp = spriteFor(elems[i]);
        if (sp !== 'other') draw(ctx, sp, sx + 22, sy + 8, 2);
        say(clip(elems[i], 7), sx + 4, sy + 27, '#fff', 8);
      }
      if (elems.length > 4) say(`+${elems.length - 4}`, W - 18, y + 40, '#9fb3c8', 9, 'right');
      if (!elems.length) say('empty []', 134, y + 38, '#9fb3c8', 10);
    } else if (raw.startsWith('Set(')) {
      say(`Set (unique values) #${c.ref}`, 134, y + 15, '#3dd68c', 9);
      say(clip(raw, 34), 134, y + 36, '#fff', 10);
    } else if (raw.startsWith('Map(')) {
      say(`Map (key => value) #${c.ref}`, 134, y + 15, '#38bdf8', 9);
      const entries = raw.slice(raw.indexOf('{') + 1, raw.lastIndexOf('}')).split(',').map(x => x.trim()).filter(Boolean);
      entries.slice(0, 3).forEach((entry, ei) => say(clip(entry, 34), 134, y + 30 + ei * 13, '#fff', 9));
    } else {
      const innerShared = [...String(c.value).slice(4).matchAll(/#(\d+) /g)].find(m => sharedNested.has(Number(m[1])))?.[1];
      const header = c.ref ? `Object #${c.ref}${shared ? ' (SHARED!)' : ''}${innerShared ? ` (shares #${innerShared})` : ''}` : c.type;
      say(header, 134, y + 15, shared || innerShared ? '#ffd62e' : '#9fb3c8', 9);
      say(clip(raw, 33), 134, y + 36, '#fff', 10);
    }

    const desc = `${c.owners.join(' & ')} → ${raw}${shared ? ' (shared object)' : ''}`;
    hits.push({ x: 126, y, text: desc });
    textSummary.push(desc);
    y += ch + 10;
  });

  textHost.replaceChildren(...textSummary.map(t => make('li', t)));
}

// 3. Multi-stage horizontal production pipeline (f-functions, f-line)
export function paintPipelineView({ ctx, prepCanvas, W, steps, at, items, batch, output, error, ran, hits, textHost, make }) {
  const s = steps[at];
  const calls = [];
  const open = [];
  for (let i = 0; i <= at && i < steps.length; i++) {
    const { note, scopes } = steps[i];
    if (note.startsWith('Called ')) {
      const name = note.slice(7);
      const call = { name, at: i, input: scopes.at(-1).vars.filter(v => v.value !== 'not set yet').map(v => `${v.name}=${stripRef(v.value)}`) };
      open.push(call);
      if (!name.startsWith('arrow on')) calls.push(call);
    } else if (note.startsWith('Returns ')) {
      const c = open.pop();
      if (c) { c.result = note.slice(8); c.end = i; }
    }
  }

  const stageNames = [];
  for (const c of calls) if (!stageNames.includes(c.name)) stageNames.push(c.name);
  const shownItems = items.filter(i => i.at <= at);
  for (const it of shownItems) {
    const lbl = it.name || it.method;
    if (!stageNames.includes(lbl)) stageNames.push(lbl);
  }

  const totalH = 240;
  prepCanvas(W, totalH);
  hits.length = 0;
  const { box, stroke, say } = helpers(ctx);
  box('#14202b', 0, 0, W, totalH);
  say('PRODUCTION PIPELINE', 10, 18, '#ffd62e', 11);

  // Receiving batch at top
  box('#1d2b35', 8, 28, W - 16, 48);
  say(`Receiving (${batch.length} items)`, 16, 42, '#9fb3c8', 9);
  batch.slice(0, 7).forEach((lbl, i) => {
    draw(ctx, spriteFor(lbl), 16 + i * 36, 46, 2);
    if (lbl.includes('(damaged)')) box('#ff5a52', 26 + i * 36, 56, 6, 6);
    hits.push({ x: 16 + i * 36, y: 46, text: `Input: ${lbl}` });
  });

  // Pipeline stations middle row
  const stages = stageNames.length ? stageNames.slice(0, 4) : ['Waiting'];
  const sw = Math.floor((W - 16 - (stages.length - 1) * 10) / stages.length);
  stages.forEach((name, idx) => {
    const sx = 8 + idx * (sw + 10), sy = 88;
    const latestCall = calls.findLast(c => c.name === name);
    const active = (latestCall && (latestCall.at === at || latestCall.end === at)) || shownItems.some(i => i.at === at && (i.name === name || i.method === name));
    box('#1d2b35', sx, sy, sw, 82);
    stroke(active ? '#ffd62e' : '#5b7083', sx, sy, sw, 82, active ? 2 : 1);
    draw(ctx, 'machine', sx + sw / 2 - 12, sy + 6, 3);
    say(clip(name, 12), sx + sw / 2, sy + 42, active ? '#ffd62e' : '#fff', 9, 'center');
    const summary = latestCall?.result ? stripRef(latestCall.result) : latestCall ? 'running…' : 'ready';
    say(clip(summary, 13), sx + sw / 2, sy + 62, '#7dd3fc', 8, 'center');
    hits.push({ x: sx, y: sy, text: `Station ${name}: ${summary}` });
    if (idx < stages.length - 1) box('#8fa3ad', sx + sw + 2, sy + 39, 6, 3);
  });

  // Output tray at bottom
  const done = at === steps.length - 1;
  box('#1d2b35', 8, 182, W - 16, 48);
  stroke(error && done ? '#ff5a52' : done && output?.length ? '#3dd68c' : '#5b7083', 8, 182, W - 16, 48, 2);
  say(done && output ? `Output (${output.length})` : 'Output tray', 16, 197, done && output ? '#3dd68c' : '#9fb3c8', 9);
  if (done && output) {
    output.slice(0, 6).forEach((lbl, i) => {
      draw(ctx, spriteFor(lbl), 16 + i * 36, 202, 2);
      hits.push({ x: 16 + i * 36, y: 202, text: `Output: ${lbl}` });
    });
    say(clip(output.join(', '), 34), W - 16, 218, '#fff', 9, 'right');
  } else {
    say(error && done ? 'Stopped with error' : 'In progress…', 16, 218, error && done ? '#ff8a80' : '#9fb3c8', 9);
  }

  const lines = [
    `Receiving: ${batch.join(', ') || 'none'}`,
    ...stages.map(st => `Station ${st}: ${calls.findLast(c => c.name === st)?.result ?? 'ready'}`),
    `Output: ${done && output ? output.join(', ') : 'pending'}`,
  ];
  textHost.replaceChildren(...lines.map(t => make('li', t)));
}

// 4. Error handling flow: try -> throw jump -> catch -> finally
export function paintFlowView({ ctx, prepCanvas, W, steps, at, logs, error, ran, hits, textHost, make }) {
  const s = steps[at];
  const srcLine = s?.line ? (ran.split('\n')[s.line - 1] ?? '').trim() : '';
  const inCatch = Boolean(s?.scopes.some(f => f.label.startsWith('Catch')));
  const threw = Boolean(s?.note.includes('threw') || inCatch || (at === steps.length - 1 && error) || logs.some(l => l.at <= at && l.text.includes('Not enough stock')));
  const inFinally = /finally|attempts\+\+/.test(srcLine) || (steps.slice(0, at + 1).some(x => x.line && /finally/.test(ran.split('\n')[x.line - 1] ?? '')) && at === steps.length - 1);
  const vars = (s?.scopes[0]?.vars ?? []).filter(v => v.type !== 'function' && v.value !== 'not set yet');
  const shownLogs = logs.filter(l => l.at <= at);

  prepCanvas(W, 250);
  hits.length = 0;
  const { box, stroke, say } = helpers(ctx);
  box('#14202b', 0, 0, W, 250);
  say('TRY / CATCH / FINALLY FLOW', 10, 18, '#ffd62e', 11);

  const lanes = [
    ['TRY (normal path)', 'Runs risky code first', 34, !inCatch && !inFinally && Boolean(s), '#3dd68c'],
    ['CATCH (on throw)', threw ? 'Caught error — recovered' : 'Skipped when no throw', 92, inCatch || threw, threw ? '#ff6b63' : '#5b7083'],
    ['FINALLY (always)', inFinally ? 'Always runs at end' : 'Runs after try or catch', 150, inFinally, '#38bdf8'],
  ];

  lanes.forEach(([title, sub, y, active, col]) => {
    box('#1d2b35', 10, y, W - 20, 48);
    stroke(active ? col : '#334155', 10, y, W - 20, 48, active ? 2 : 1);
    box(active ? col : '#475569', 10, y, 6, 48);
    say(title, 24, y + 19, active ? col : '#cfe0ee', 10);
    say(sub, 24, y + 36, '#9fb3c8', 9);
    hits.push({ x: 10, y, text: `${title}: ${sub}` });
  });

  if (threw) {
    say('⚡ THROW', W - 20, 84, '#ff6b63', 10, 'right');
  }

  // Bottom status: tracked values + latest message
  box('#1d2b35', 10, 206, W - 20, 36);
  const vText = vars.map(v => `${v.name}=${stripRef(v.value)}`).join('  ') || 'No outer counters yet';
  say(clip(vText, 44), 18, 222, '#fff', 9);
  if (shownLogs.length) say(clip(`Log: ${shownLogs.at(-1).text}`, 44), 18, 236, '#ffd62e', 9);

  const textLines = [
    `Current line: ${srcLine || s?.note || 'ready'}`,
    `In catch: ${inCatch}`,
    `Error thrown: ${threw}`,
    `Variables: ${vText}`,
    `Printed: ${shownLogs.map(l => l.text).join(', ') || 'none'}`,
  ];
  textHost.replaceChildren(...textLines.map(t => make('li', t)));
}

// 5. Class blueprints & stamped instances (c-class, c-method, c-extends)
export function paintBlueprintView({ ctx, prepCanvas, W, steps, at, ran, editorValue, hits, textHost, make }) {
  const s = steps[at];
  const code = ran || editorValue || '';
  const classes = [...code.matchAll(/class\s+(\w+)(?:\s+extends\s+(\w+))?/g)].map(([, name, parent]) => ({ name, parent }));
  const vars = (s?.scopes ?? []).flatMap(f => f.vars).filter(v => v.value !== 'not set yet' && v.type === 'object');
  const activeMethod = s?.scopes.findLast(f => f.label.startsWith('Method '))?.label;

  const h = Math.max(210, 56 + Math.max(classes.length, vars.length, 1) * 66);
  prepCanvas(W, h);
  hits.length = 0;
  const { box, stroke, say } = helpers(ctx);
  box('#14202b', 0, 0, W, h);
  say('BLUEPRINTS (class)  →  OBJECTS (new)', 10, 18, '#ffd62e', 10);

  // Left: Class blueprints
  classes.forEach((cls, i) => {
    const y = 32 + i * 64;
    box('#172554', 10, y, 148, 54);
    ctx.setLineDash([4, 3]);
    stroke('#38bdf8', 10, y, 148, 54, 2);
    ctx.setLineDash([]);
    say(`class ${cls.name}`, 18, y + 20, '#7dd3fc', 10);
    say(cls.parent ? `extends ${cls.parent}` : 'blueprint', 18, y + 38, '#9fb3c8', 9);
    hits.push({ x: 10, y, text: `Blueprint ${cls.name}${cls.parent ? ` extends ${cls.parent}` : ''}` });
  });

  // Right: Stamped instances
  if (!vars.length) {
    box('#1d2b35', 182, 32, 168, 54);
    say(s ? 'No instances yet' : 'Press Play to stamp', 192, 62, '#9fb3c8', 9);
  } else {
    vars.forEach((v, i) => {
      const y = 32 + i * 64;
      box('#1d2b35', 182, y, 168, 54);
      stroke(activeMethod ? '#ffd62e' : '#3dd68c', 182, y, 168, 54, 2);
      say(`${v.name} (instance)`, 190, y + 18, '#3dd68c', 10);
      say(clip(stripRef(v.value), 24), 190, y + 36, '#fff', 9);
      if (activeMethod) say(`this → ${v.name} (${activeMethod})`, 190, y + 48, '#ffd62e', 8);
      hits.push({ x: 182, y, text: `${v.name}: ${stripRef(v.value)}` });
    });
  }

  // Stamp arrow
  if (classes.length && vars.length) {
    box('#ffd62e', 160, 58, 20, 3);
    say('new', 170, 53, '#ffd62e', 8, 'center');
  }

  const lines = [
    ...classes.map(c => `Blueprint: class ${c.name}${c.parent ? ` extends ${c.parent}` : ''}`),
    ...(vars.length ? vars.map(v => `Instance ${v.name}: ${stripRef(v.value)}`) : ['Instances: none yet']),
    ...(activeMethod ? [`Active: ${activeMethod}`] : []),
  ];
  textHost.replaceChildren(...lines.map(t => make('li', t)));
}
