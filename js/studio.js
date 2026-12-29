import { run } from './runner.js';
import { createEditor } from './editor.js';
import { showStep } from './trace-view.js';
import { draw, spriteFor } from './pixel.js';
import { sorting, branch, readFruit, judgeBranch, judgeJuice } from './sorting.js';
import { mountBolt } from './bolt.js';
import { paintRobot, resetRobot, robotHeight, readBatch, shuffleCode, solutionFor } from './robot.js';
import { check, TODAY } from './inventory.js';
import { mountFocus } from './focus.js';
import { paintFarm, fitsFarm, changeAt, FARM_HEIGHT, WALK_MS } from './farm-view.js';
import { sceneFor, sceneWalk } from './basics-scenes.js';
import { mountHints, explain, askBeforeRun } from './teach.js';
import { paintFinder } from './finder.js';
import { paintDomView } from './dom-view.js';
import { paintAsyncView } from './async-view.js';
import { paintInspectView, position, needsGuess } from './inspect-view.js';
import { paintTypesView, paintRefsView, paintPipelineView, paintFlowView, paintBlueprintView } from './concepts-view.js';

const W = 360, ROW = 58;
const SPEEDS = [0.5, 1, 2];
const make = (tag, text, className = '') => Object.assign(document.createElement(tag), { textContent: text, className });

// Pairs each "Called name" step with its "Returns" step, for functions the learner named.
function machineCalls(steps, upTo, skip) {
  const open = [], calls = [];
  for (let i = 0; i <= upTo && i < steps.length; i++) {
    const { note, scopes } = steps[i];
    if (note.startsWith('Called ')) {
      const name = note.slice(7);
      const call = { name, at: i, input: scopes.at(-1).vars.filter(v => v.value !== 'not set yet').map(v => [v.name, v.value.replace(/#\d+ /g, '')]) };
      open.push(call);
      if (!name.startsWith('arrow on') && !skip.has(name)) calls.push(call);
    } else if (note.startsWith('Returns ')) {
      // A function that threw never returned, so close it before matching this return.
      const from = scopes.at(-1).label.replace('Function ', '');
      while (open.length > 1 && open.at(-1).name !== from && open.some(c => c.name === from)) open.pop().result = 'threw an error';
      const call = open.pop();
      if (call) { call.result = note.slice(8); call.end = i; }
    }
  }
  return calls.slice(-8);
}
const fruits = text => text.match(/apple|orange|banana|mango|kiwi/gi) ?? [];

export function mountStudio(main, base, repo, lessons, number) {
  // A practice problem is the lesson with its own task and code. Its progress is saved separately.
  const act = base.activities?.[number - 1];
  // The variation is the lesson with a second task, saved and graded on its own.
  const variant = number === 'v' ? base.variation : undefined;
  const lesson = variant ? { ...base, ...variant, title: `${base.title}: variation`, id: `${base.id}~v`, variation: undefined, explanation: undefined,
    bolt: undefined, hints: undefined, hint: `Use the same idea as the lesson: ${base.objective}` } : act ? { ...base, ...act, title: `${base.title}: ${act.title}`, id: `${base.id}~${number}`, hint: act.hint, probe: act.probe,
    bolt: undefined, variation: undefined, predictionPrompt: act.kind === 'predict' ? 'Type each printed line, separated by commas.' : 'What will your code print?' } : base;
  const predicting = lesson.kind === 'predict';

  main.classList.remove('running');
  main.innerHTML = `<div class="studio-head"><a href="#home">← Lessons</a><h1></h1><span id="nav"></span></div>
  <nav id="practice" aria-label="Practice problems"></nav>
  <div class="studio-brief"><p id="task"></p>${predicting ? '<span class="predict-badge">Prediction problem — keep starter code unchanged</span>' : ''}<div class="guess"><label for="predict"></label><input id="predict" autocomplete="off"></div></div>
  <details id="guide" class="guide-box" hidden><summary>Learn first</summary></details>
  <details class="guide-box"><summary>Hint</summary><p>Change one function at a time: inspect filters, processFruit returns a juice name, pack returns a box.</p></details>
  <p id="verdict" role="status"></p>
  <div class="studio">
    <section class="panel code" aria-label="Code"><div class="pane-head"><span>JavaScript</span></div><div id="editor"></div></section>
    <section class="panel plant" aria-label="Factory"><div class="pane-head"><span id="stage-label">Factory stage</span></div><canvas width="${W}" height="${ROW * 2}" role="img" aria-label="Pixel factory"></canvas>
      <div id="dom-stage" class="dom-stage" hidden></div>
      <div id="printed" aria-label="Printed by console.log"></div>
      <p id="caption" aria-live="polite">Press Play to start the line.</p></section>
  </div>
  <div class="controls" aria-label="Playback controls">
    <button id="play">▶ Play</button>
    <button id="back" disabled>◀ Step</button>
    <button id="fwd" disabled>Step ▶</button>
    <button id="stop" disabled>Stop</button>
    <button id="reset">Reset</button>
    <div class="transport-scrub">
      <input id="scrub" type="range" min="0" max="0" value="0" disabled aria-label="Execution step">
      <span id="step-badge">0 / 0</span>
      <button id="speed" aria-label="Playback speed">1×</button>
    </div>
    <div class="transport-right">
      <button id="full" aria-pressed="false">⛶ Full view</button>
      <button id="tools" aria-expanded="false" aria-controls="drawer">☰ Tools and console</button>
    </div>
  </div>
  <aside id="drawer" aria-label="Tools and console" hidden>
    <details id="console" open><summary>Console</summary><div id="output" role="log"></div></details>
    <details><summary>Variables</summary><div id="vars"></div></details>
    <details><summary>Factory as text</summary><ul id="text"></ul></details>
  </aside>`;

  const $ = s => main.querySelector(s);
  $('h1').textContent = lesson.title;
  // Learn and Hint share a wrapper so they can sit side by side during a run.
  const guides = make('div', '', 'guides');
  $('#guide').before(guides);
  guides.append($('#guide'), $('#guide ~ details'));
  if (base.activities) {
    base.activities.forEach((a, i) => $('#practice').append(Object.assign(make('a', a.title), { href: `#lesson-${base.id}~${i + 1}` })));
    $('#practice').prepend(Object.assign(make('a', 'Lesson'), { href: `#lesson-${base.id}` }));
    [...$('#practice').children].forEach((a, i) => {
      if (i === (variant ? -1 : act ? number : 0)) a.setAttribute('aria-current', 'page');
      repo.getProgress(i ? `${base.id}~${i}` : base.id, base.contentVersion).then(p => { if (p.state === 'passed') a.textContent += ' ✓'; });
    });
  }
  const n = lessons.indexOf(base);
  for (const [other, text] of [[lessons[n - 1], 'Previous'], [lessons[n + 1], 'Next']]) {
    if (other) $('#nav').append(Object.assign(make('a', text), { href: `#lesson-${other.id}` }), ' ');
  }
  mountHints($('#guide + details'), lesson.hints ?? [lesson.hint ?? lesson.objective]);
  $('#task').textContent = lesson.task;
  if (lesson.guide) {
    const { what, how, why, example, steps: todo, watch } = lesson.guide;
    const list = make('ol', '');
    list.append(...todo.map(t => make('li', t)));
    const parts = [['What', [make('p', what)]],
      ['How', [...(how ? [make('p', how)] : []), make('pre', example), make('p', `Watch out: ${watch}`)]],
      ...(why ? [['Why', [make('p', why)]]] : [])];
    if (lesson.guide.parts) parts.splice(0, parts.length, ...lesson.guide.parts.map(([t, v]) => {
      if (t !== 'Line by line') return [t, [make('p', v)]];
      const pre = make('pre', '', 'guide-lines');
      const lines = v.split('\n');
      lines.forEach((txt, idx) => {
        const span = make('span', txt + (idx < lines.length - 1 ? '\n' : ''), 'guide-line');
        span.tabIndex = 0;
        span.setAttribute('role', 'button');
        span.title = 'Click to highlight a matching line in your code';
        const jump = () => {
          const tokens = txt.split('//')[0].match(/\b(const|let|if|else|for|function|return|forEach|console\.log)\b/g) ?? [];
          const src = editor.value.split('\n');
          const hit = src.findIndex(line => tokens.some(tok => line.includes(tok)));
          editor.mark(hit !== -1 ? hit + 1 : Math.min(idx + 1, src.length));
        };
        span.addEventListener('click', jump);
        span.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump(); } });
        pre.append(span);
      });
      return [t, [pre]];
    }));
    const bar = make('div', '', 'parts'), panels = [];
    bar.setAttribute('aria-label', 'Lesson parts');
    bar.setAttribute('role', 'group');
    const pick = idx => { panels.forEach((p, i) => { p.hidden = i !== idx; }); [...bar.children].forEach((t, i) => t.setAttribute('aria-pressed', i === idx)); };
    parts.forEach(([title, content], i) => {
      const tab = make('button', title), panel = make('div', '');
      tab.addEventListener('click', () => pick(i));
      panel.append(...content);
      bar.append(tab); panels.push(panel);
    });
    pick(0);
    $('#guide').append(bar, ...panels, ...(act ? [] : [make('strong', 'Your steps'), list]));
    $('#guide').hidden = false;
    // Open until the lesson has been passed, so returning learners see less.
    repo.getProgress(lesson.id, lesson.contentVersion).then(p => { $('#guide').open = !act && !variant && p.state !== 'passed'; });
  }
  $('label[for="predict"]').textContent = lesson.predictionPrompt;

  const predict = $('#predict'), canvas = $('canvas'), ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const inspecting = lesson.visual === 'inspect';
  const useRobot = !inspecting && Boolean(lesson.bolt || lesson.visual === 'robot');
  let guesses = {}, waitingGuess = false;
  const memo = {};
  const baseDelay = useRobot ? 1500 : 600; // robot steps must outlast the arm animation
  let speedIdx = 1;
  let hold = 0; // autoplay waits until this time
  const stepDelay = () => Math.round(baseDelay / SPEEDS[speedIdx]);
  let busy = 0, job, timer, frame, steps = [], items = [], logs = [], batch = [], output, error, cut, at = 0, hits = [], selectedHit = null, ran = '';
  const version = lesson.contentVersion;
  const save = () => { repo.saveDraft(lesson.id, { code: editor.value, prediction: predict.value }); repo.saveProgress(lesson.id, version, 'in_progress'); };

  const prepCanvas = (w, h) => {
    canvas.width = Math.round(w * 2);
    canvas.height = Math.round(h * 2);
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.imageSmoothingEnabled = false;
  };
  const drawSelected = () => {
    if (!selectedHit) return;
    ctx.save();
    ctx.strokeStyle = '#ffd62e';
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(selectedHit.x - 2), Math.round(selectedHit.y - 2), 36, 36);
    ctx.restore();
  };

  // Lessons without a stored expected output are compared with what their solution prints.
  const printed = code => new Promise(done => { const out = []; let made; run(code, e => {
    if (e.type === 'log') out.push(e.text); else if (e.type === 'factory') made = e.result.output;
    else if (!['op', 'item', 'step', 'limit'].includes(e.type)) done(e.type === 'done' ? { out, made } : null); }, true, lesson.actions); });
  const DUMP = '\ninventory.forEach(r => console.log(r.id, r.quantity, r.expiryDate));\nconsole.log("shipments");\nshipments.forEach(s => console.log(s.id, s.inventoryRecordId, s.quantity, s.shippedAt));';
  async function judge(code, prediction, logged, made, failed) {
    let want = lesson.expectedOutput, out = logged;
    const probe = lesson.checkState ? DUMP : lesson.probe;
    if (probe) {
      const [mine, solved] = [await printed(`${code}\n${probe}`), await printed(`${lesson.solutionCode}\n${probe}`)];
      want = solved?.out; out = mine?.out ?? [];
    } else if (!want) {
      const solved = await printed(lesson.bolt ? solutionFor(code, lesson.solutionCode) : lesson.solutionCode);
      // Some production line solutions print nothing, so their output list is compared.
      want = solved?.out.length ? solved.out : solved?.made;
      if (!solved?.out.length) out = made ?? [];
    }
    // The expected lines must be the last ones printed; earlier console.log lines are allowed.
    const same = w => w?.length && w.length <= out.length && w.every((line, i) => line === out[out.length - w.length + i]);
    // A predict problem grades the guess, so the code has to stay as given.
    const list = text => text.split(',').map(t => t.trim().replace(/^["']|["']$/g, '')).join(', ');
    const passed = !failed && (predicting ? code.trim() === lesson.starterCode.trim() && list(prediction) === list(logged.join(',')) : same(want));
    await repo.addAttempt({ lessonId: lesson.id, contentVersion: version, prediction, code, passed });
    await repo.saveProgress(lesson.id, version, passed ? 'passed' : 'failed');
    if (stock && !lesson.shipping && !failed && steps.at(-1)?.stock) await repo.saveWarehouse(steps.at(-1).stock);
    const v = $('#verdict');
    const diff = make('div', '', 'verdict-diff');
    diff.append(
      make('span', `You predicted: ${prediction || '(nothing)'}`, 'verdict-cell'),
      make('span', `Output: ${logged.join(' | ') || '(nothing)'}`, 'verdict-cell')
    );
    const notes = [];
    if (predicting && !passed && code.trim() !== lesson.starterCode.trim()) notes.push('Press Reset: this problem uses the code as given.');
    const earlier = want?.length ? out.length - want.length : 0;
    if (passed && !predicting && earlier > 0) notes.push(`Earlier printed lines were not graded (${earlier}).`);
    if (!passed && !predicting && !failed) notes.push('The last lines printed must match the task exactly, including spelling and capital letters.');
    if (!repo.isSaving()) notes.push('Progress could not be saved in this browser.');
    v.replaceChildren(
      make('strong', passed ? '✓ Passed.' : 'Not passed yet.', 'verdict-title'),
      diff,
      ...(passed ? explain(lesson) : []),
      ...(notes.length ? [make('span', notes.join(' '), 'verdict-note')] : [])
    );
    v.classList.toggle('is-pass', passed);
    v.classList.toggle('is-fail', !passed);
  }
  const editor = createEditor($('#editor'), lesson.starterCode, () => { save(); if (ran) stale(); if (inspecting) idle(); });
  if (lesson.visual === 'finder') mountFocus(main, editor);
  // Only the Basics lessons carry a variation; they also get the prediction prompt.
  if (lesson.variation) askBeforeRun(main, lesson.predictionPrompt);
  repo.getDraft(lesson.id).then(d => { if (d) { editor.value = d.code; predict.value = d.prediction; if (useRobot || inspecting) idle(); } });
  predict.addEventListener('input', save);
  const stock = Boolean(lesson.warehouse) && lesson.visual !== 'refs';
  if (lesson.bolt && !lesson.hints) $('#guide + details').hidden = true;
  const bolt = lesson.bolt && mountBolt($('.plant'), lesson.bolt, {
    line: () => { const a = $('textarea'); return a.value.split('\n')[a.value.slice(0, a.selectionStart).split('\n').length - 1] ?? ''; },
    replay: () => { if (!ran) return false; pause(); go(0); play(); return true; },
  });
  if (stock) {
    $('.plant').setAttribute('aria-label', 'Warehouse');
    $('#stage-label').textContent = lesson.shipping ? 'Shipping dock' : 'Warehouse shelves';
    canvas.setAttribute('aria-label', 'Pixel warehouse shelves');
    $('#text').previousElementSibling.textContent = 'Warehouse as text';
    $('#caption').textContent = 'Press Play to open the warehouse.';
  } else if (lesson.visual === 'dom') {
    $('.plant').setAttribute('aria-label', 'Practice screen');
    $('#stage-label').textContent = 'Live screen & events';
    canvas.setAttribute('aria-label', 'DOM event wiring');
    $('#caption').textContent = 'Press Play to run your code and simulate user actions.';
  } else if (lesson.visual === 'async') {
    $('.plant').setAttribute('aria-label', 'Async lab');
    $('#stage-label').textContent = 'Event loop & waiting area';
    canvas.setAttribute('aria-label', 'Async event loop and timer queue');
    $('#caption').textContent = 'Press Play to watch timers, promises, and fetch run.';
  }

  function paintStock() {
    const list = check(steps[at].stock ?? []);
    const prevMap = new Map((steps[at - 1]?.stock ?? []).map(r => [r.id, r.quantity]));
    const sent = lesson.shipping ? steps[at].shipped ?? [] : [];
    const refused = lesson.shipping && steps[at].note === 'Returns false';
    prepCanvas(W, (list.length + 1) * 40 + (lesson.shipping ? (sent.length + 1) * 40 : 0));
    hits = [];
    ctx.font = '12px monospace';
    ctx.fillStyle = '#1d2b34'; ctx.fillRect(0, 0, W, canvas.height / 2);
    const sumQty = list.reduce((sum, x) => sum + (Number(x.record.quantity) || 0), 0);
    ctx.fillStyle = '#fff'; ctx.fillText(`Shelves (today ${TODAY})`, 6, 16);
    if (lesson.id === 'w-total') {
      ctx.fillStyle = '#ffd62e'; ctx.fillText(`Total: ${sumQty}`, W - 78, 16);
    }
    const lines = list.map(({ record: r, problems, state }, i) => {
      const y = 28 + i * 40;
      const oldQty = prevMap.get(r.id);
      const isNew = steps[at - 1]?.stock && oldQty === undefined;
      const isUpdated = steps[at - 1]?.stock && oldQty !== undefined && oldQty !== r.quantity;
      if (isNew || isUpdated) {
        ctx.strokeStyle = '#ffd62e'; ctx.lineWidth = 2; ctx.strokeRect(3, y - 2, W - 6, 36);
      }
      draw(ctx, spriteFor(String(r.name)), 8, y);
      ctx.fillStyle = state === 'OK' ? '#fff' : '#ff8a80';
      ctx.fillText(`${r.id} ${r.name} x${r.quantity}`, 48, y + 13);
      ctx.fillText(state, 48, y + 29);
      if (isNew || isUpdated) {
        ctx.fillStyle = '#ffd62e';
        ctx.fillText(isNew ? 'NEW' : 'UPDATED', W - 64, y + 13);
      }
      ctx.fillStyle = '#b9854b'; ctx.fillRect(4, y + 34, W - 8, 3);
      const text = `${Object.entries(r).map(([k, v]) => `${k}: ${v}`).join(', ')}. ${state}${problems.length ? `: ${problems.join('; ')}` : ''}`;
      hits.push({ x: 8, y, text });
      return make('li', text);
    });
    if (lesson.shipping) {
      const top = 28 + list.length * 40;
      ctx.fillStyle = '#ffd62e'; ctx.fillText(`Loading truck (${sent.length})`, 6, top + 16);
      if (refused) { ctx.fillStyle = '#ff6b63'; ctx.fillText('REFUSED', W - 66, top + 16); }
      // cargo bed, cab and wheels
      ctx.fillRect(4, top + 24 + sent.length * 40, W - 60, 6); ctx.fillRect(W - 52, top + 4 + sent.length * 40, 44, 26);
      ctx.fillStyle = '#8fa3ad'; for (const x of [30, 90, W - 40]) ctx.fillRect(x, top + 30 + sent.length * 40, 12, 8);
      sent.forEach((t, i) => {
        const y = top + 22 + i * 40, name = list.find(c => c.record.id === t.inventoryRecordId)?.record.name ?? 'other';
        draw(ctx, spriteFor(String(name)), 8, y);
        const text = `${t.id}: ${t.quantity} of ${t.inventoryRecordId}, ${t.shippedAt}`;
        ctx.fillStyle = '#fff'; ctx.fillText(text, 48, y + 20);
        hits.push({ x: 8, y, text });
        lines.push(make('li', `Shipment ${text}`));
      });
    }
    drawSelected();
    $('#text').replaceChildren(...(lines.length ? lines : [make('li', 'The shelves are empty.')]));
  }

  const pause = () => { clearInterval(timer); timer = 0; $('#play').textContent = '▶ Play'; };
  const drawer = open => {
    $('#drawer').hidden = !open;
    $('#tools').setAttribute('aria-expanded', String(open));
    main.classList.toggle('drawer-open', open);
  };
  drawer(false);
  $('#tools').addEventListener('click', () => drawer($('#drawer').hidden));
  const full = on => {
    document.body.classList.toggle('full', on);
    $('#full').setAttribute('aria-pressed', on);
    $('#full').textContent = on ? '✕ Exit full view' : '⛶ Full view';
  };
  $('#full').addEventListener('click', () => full(!document.body.classList.contains('full')));
  const escape = e => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) full(false); };
  document.addEventListener('keydown', escape);
  function stale() {
    job?.discard(); pause(); cancelAnimationFrame(frame); resetRobot();
    guesses = {}; waitingGuess = false;
    ran = ''; steps = []; items = []; logs = []; batch = []; output = error = undefined; hits = []; selectedHit = null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    editor.mark(0);
    $('#verdict').replaceChildren();
    $('#verdict').className = '';
    bolt?.clear();
    $('#play').disabled = false; $('#stop').disabled = true; $('#back').disabled = $('#fwd').disabled = true;
    $('#scrub').max = 0; $('#scrub').value = 0; $('#scrub').disabled = true; $('#step-badge').textContent = '0 / 0';
    $('#caption').textContent = lesson.visual === 'dom' ? 'Press Play to run your code and simulate user actions.'
      : lesson.visual === 'async' ? 'Press Play to watch timers, promises, and fetch run.'
      : stock ? 'Press Play to open the warehouse.' : 'Press Play to start the line.';
    $('#printed').replaceChildren(); $('#vars').replaceChildren(); $('#text').replaceChildren(); $('#output').replaceChildren();
    if (useRobot && editor) idle();
    else paintIdleConcept();
  }

  function paintIdleConcept() {
    if (lesson.visual === 'dom') paintDomView({ ctx, prepCanvas, W, step: null, domHost: $('#dom-stage'), textHost: $('#text'), hits, make });
    else if (lesson.visual === 'async') paintAsyncView({ ctx, prepCanvas, W, steps: [], at: 0, logs: [], ran: '', hits, textHost: $('#text'), make });
    else if (lesson.visual === 'types') paintTypesView({ ctx, prepCanvas, W, steps: [], at: 0, logs: [], ran: '', hits, textHost: $('#text'), make });
    else if (lesson.visual === 'refs') paintRefsView({ ctx, prepCanvas, W, steps: [], at: 0, hits, textHost: $('#text'), make });
    else if (lesson.visual === 'pipeline') paintPipelineView({ ctx, prepCanvas, W, steps: [], at: 0, items: [], batch: readBatch(editor.value), output: undefined, error: undefined, ran: '', hits, textHost: $('#text'), make });
    else if (lesson.visual === 'flow') paintFlowView({ ctx, prepCanvas, W, steps: [], at: 0, logs: [], error: undefined, ran: '', hits, textHost: $('#text'), make });
    else if (lesson.visual === 'blueprint') paintBlueprintView({ ctx, prepCanvas, W, steps: [], at: 0, ran: '', editorValue: editor.value, hits, textHost: $('#text'), make });
  }

  const batchVarName = () => /\bconst\s+fruits\b/.test(ran || editor.value) ? 'fruits' : 'batch';

  function look() {
    if (lesson.visual === 'switch') return null;
    const s = lesson.bolt?.branch ? branch(ran, logs, at) : sorting(steps, at, items, batch, lesson.bolt?.juice);
    if (s) s.varName = batchVarName();
    return s;
  }

  function paintLine(slide) {
    paintInspectView({ ctx, prepCanvas, W, steps, at, items, belt: batch.length ? batch : readBatch(ran || editor.value), ran, slide, guesses,
      host: $('#dom-stage'), textHost: $('#text'), hits, make, onGuess, onFlip, memo });
  }

  function onGuess(index, value) {
    guesses[index] = value;
    paintLine(0);
    // Play stopped to ask, so carry on once there is an answer.
    if (waitingGuess) { waitingGuess = false; play(); }
  }

  // Damaging a fruit edits the learner's own data, so the next run really is different.
  function onFlip(index) {
    let n = 0;
    const code = editor.value.replace(/(name:\s*["']\w+["']\s*,\s*damaged:\s*)(true|false)/g, (all, start, value) => n++ === index ? start + (value === 'true' ? 'false' : 'true') : all);
    if (code === editor.value) { $('#caption').textContent = 'Change this fruit in your code instead.'; return; }
    editor.value = code;
    stale(); save(); idle();
    $('#caption').textContent = 'Your code changed. Press Play and watch what happens to that fruit.';
  }

  function idle() {
    if (inspecting) return paintLine(0);
    if (lesson.visual === 'switch') return paintSwitch(0);
    const belt = lesson.bolt?.branch ? [readFruit(editor.value)] : readBatch(editor.value);
    prepCanvas(W, robotHeight(belt.length));
    hits = [];
    paintRobot(ctx, { branch: lesson.bolt?.branch, juice: lesson.bolt?.juice, varName: batchVarName(), belt, accepted: [], rejected: [] }, 0, 0, still, hits);
    drawSelected();
  }

  // forEach as a machine: items go in one at a time and the output tray stays empty.
  function paintMachine(slide) {
    const list = items.filter(i => i.method === 'forEach'), seen = list.filter(i => i.at <= at);
    const now = seen.at(-1), moving = now && now.at === at;
    const done = list.length > 0 && at === steps.length - 1;
    prepCanvas(W, 220);
    hits = [];
    const box = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const say = (t, x, y, c = '#fff') => { ctx.fillStyle = c; ctx.font = 'bold 11px monospace'; ctx.fillText(t, x, y); };
    const fruit = (label, x, y) => { draw(ctx, spriteFor(label), x, y); hits.push({ x, y, text: label }); };
    box('#14202b', 0, 0, W, 220);
    say('Waiting to go in', 8, 18);
    batch.slice(seen.length, seen.length + 8).forEach((label, i) => fruit(label, 8 + i * 34, 26));
    box('#5b7083', 110, 68, 140, 78); box('#2b3a48', 120, 78, 120, 46);
    say('forEach', 156, 140);
    if (now) {
      const k = moving ? 1 - slide : 1;
      fruit(now.input, Math.round(8 + 156 * k), Math.round(26 + 58 * k));
      say(`run ${seen.length} of ${list.length}`, 260, 90);
      say('result thrown away', 118, 162, '#ff8a80');
      say(`callback gave: ${now.result}`.slice(0, 48), 8, 176, '#9fb3c8');
    } else say('No item yet', 140, 104, '#9fb3c8');
    say('Output tray', 8, 200);
    box('#7a5a32', 100, 204, 244, 6);
    say(done ? 'forEach returned: undefined' : 'empty', 110, 196, done ? '#ffd62e' : '#9fb3c8');
    drawSelected();
    $('#text').replaceChildren(...[['Ran', `${seen.length} of ${list.length} times`], ['Current item', now?.input ?? 'none'], ['Output tray', done ? 'empty; forEach returned undefined' : 'empty']]
      .map(([t, v]) => make('li', `${t}: ${v}`)));
  }

  // Variables as labelled boxes: const boxes carry a lock, and a new value drops into its box.
  function paintBoxes(slide) {
    const vars = steps[at].scopes.flatMap(f => f.vars).filter(v => v.type !== 'function');
    const before = new Map((steps[at - 1]?.scopes ?? []).flatMap(f => f.vars.map(v => [`${f.label}.${v.name}`, v.value])));
    const old = steps[at].scopes.flatMap(f => f.vars.filter(v => v.type !== 'function').map(v => before.get(`${f.label}.${v.name}`)));
    // A failed write to a const happens on the last recorded line.
    const line = at === steps.length - 1 && error?.includes('constant') ? ran.split('\n')[steps[at].line - 1] ?? '' : '';
    const farm = base.id === 'variables' && fitsFarm(vars);
    prepCanvas(W, farm ? FARM_HEIGHT : Math.max(1, vars.length) * 76 + 4);
    hits = [];
    const box = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const say = (t, x, y, c = '#fff', size = 12) => { ctx.fillStyle = c; ctx.font = `bold ${size}px monospace`; ctx.fillText(t.length > 28 ? `${t.slice(0, 27)}…` : t, x, y); };
    box('#14202b', 0, 0, W, canvas.height / 2);
    if (!vars.length) say('No variables yet', 8, 20);
    const moved = farm ? changeAt(steps, at) : 0;
    let lockedName;
    const list = vars.map((v, i) => {
      const y = 4 + i * 76, empty = v.value === 'not set yet';
      const changed = old[i] !== undefined && old[i] !== v.value;
      const blocked = v.locked && line && new RegExp(`(^|[^.\\w$])${v.name}\\s*([-+*/%]?=(?!=)|\\+\\+|--)`).test(line.replace(/^\s*const\s.*?;/, ''));
      const value = empty ? 'empty' : v.value.replace(/^#\d+ /, '');
      if (blocked) lockedName = v.name;
      const text = `${v.locked ? 'const' : 'let'} ${v.name}: ${empty ? 'empty' : v.value.replace(/^#\d+ /, '')}`;
      if (farm) return make('li', `${text}${empty ? '' : ` (${v.type})`}${changed && old[i] !== 'not set yet' ? `, was ${old[i]}` : ''}${blocked ? ', locked: cannot reassign' : ''}${moved && v.name === 'count' ? `, the farmer ${moved > 0 ? 'brought in' : 'took out'} ${Math.abs(moved)}` : ''}`);
      box(blocked ? '#ff5a52' : changed ? '#ffd62e' : '#b9854b', 108, y + 4, 244, 62);
      box('#2b3a48', 114, y + 10, 232, 50);
      box('#5b7083', 8, y + 18, 92, 34); box('#8fa3ad', 100, y + 33, 8, 4);
      say(v.name.length > 11 ? `${v.name.slice(0, 10)}…` : v.name, 14, y + 33);
      say(v.locked ? 'const' : 'let', 14, y + 47, '#cfe0ee', 10);
      if (v.locked) { // padlock: shackle, then body with keyhole
        const c = blocked ? '#ff5a52' : '#ffd62e';
        box(c, 326, y + 14, 10, 3); box(c, 323, y + 16, 3, 8); box(c, 336, y + 16, 3, 8); box(c, 320, y + 23, 22, 16); box('#2b3a48', 329, y + 28, 4, 7);
      }
      say(value, 122, y + 34 - (changed ? Math.round(slide * 24) : 0), empty ? '#8fa3ad' : '#fff', 14);
      const note = blocked ? 'locked: cannot reassign' : changed && old[i] !== 'not set yet' ? `was ${old[i].replace(/^#\d+ /, '')}` : empty ? 'not set yet' : v.type;
      say(note, 122, y + 53, blocked ? '#ff8a80' : '#9fb3c8', 10);
      const full = `${v.locked ? 'const' : 'let'} ${v.name}: ${value}${empty ? '' : ` (${v.type})`}${changed ? `, ${note}` : ''}${blocked ? ', locked: cannot reassign' : ''}`;
      hits.push({ x: 8, y: y + 18, text: full });
      return make('li', full);
    });
    if (farm) paintFarm({ ctx, W, steps, at, p: 1 - slide, vars, blocked: lockedName, hits });
    drawSelected();
    $('#text').replaceChildren(...(list.length ? list : [make('li', 'No variables yet')]));
  }

  // Conditions as a track switch: each real test throws the switch, and the fruit rolls that way.
  function paintSwitch(slide) {
    const tests = steps.slice(0, steps.length ? at + 1 : 0).map((s, i) => ({ ...s, i })).filter(s => s.note.startsWith('Condition is'));
    const now = tests.at(-1), way = now && now.note.endsWith('true');
    const code = ran || editor.value, label = readFruit(code);
    const said = logs.filter(l => l.at <= at && l.cls === 'log');
    const taken = now ? said.filter(l => l.at > now.i).at(-1)?.text : undefined;
    prepCanvas(W, 260);
    hits = [];
    const box = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const say = (t, x, y, c = '#fff', size = 12) => { ctx.fillStyle = c; ctx.font = `bold ${size}px monospace`; ctx.textAlign = 'center'; ctx.fillText(t.length > 46 ? `${t.slice(0, 45)}…` : t, x, y); ctx.textAlign = 'left'; };
    const track = (x, y, c, width) => { ctx.strokeStyle = c; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(180, 118); ctx.lineTo(x, y); ctx.stroke(); };
    box('#14202b', 0, 0, W, 260);
    const flags = (steps[at]?.scopes ?? []).flatMap(f => f.vars).filter(v => v.type === 'boolean').map(v => `${v.name} = ${v.value}`);
    say(flags.join('   ') || 'Waiting at the gate', 180, 18, '#9fb3c8', 11);
    const test = now ? ran.split('\n')[now.line - 1].trim() : 'No if has run yet';
    say(test, 180, 36, now ? '#ffd62e' : '#9fb3c8', 11);
    track(180, 70, '#8fa3ad', 6);
    for (const [x, on, name] of [[72, now && way, 'true'], [288, now && !way, 'false']]) {
      track(x, 190, on ? '#ffd62e' : '#5b7083', on ? 8 : 4);
      box(on ? '#ffd62e' : '#5b7083', x - 56, 190, 112, 50); box('#2b3a48', x - 52, 194, 104, 42);
      say(name, x, 254, on ? '#ffd62e' : '#9fb3c8');
      if (on && taken) say(`"${taken}"`.slice(0, 14), x, 232, '#fff', 11);
    }
    box('#ffd62e', 172, 110, 16, 16);
    const k = now && now.i === at ? 1 - slide : now ? 1 : 0;
    const x = Math.round(180 + (way ? -108 : 108) * k) - 16, y = Math.round(now ? 70 + 124 * k : 56);
    draw(ctx, spriteFor(label), x, y);
    if (label.includes('(damaged)')) box('#1d2b34', x + 8, y + 12, 8, 8);
    hits.push({ x, y, text: label });
    drawSelected();
    if (said.length && !taken) say(`printed: ${said.at(-1).text}`, 180, 160, '#fff', 11);
    $('#text').replaceChildren(...[['Fruit', label], ...tests.map(t => [`Line ${t.line}`, `${ran.split('\n')[t.line - 1].trim()} was ${t.note.endsWith('true')}`]),
      ['Switch', now ? `${way} side` : 'not set'], ['Printed', said.map(l => l.text).join(', ') || 'nothing']].map(([t, v]) => make('li', `${t}: ${v}`)));
  }

  // Loops as a carousel: one crate per pass, turning so the current pass sits on top.
  function paintCarousel(slide) {
    const source = ran.split('\n');
    const tests = steps.slice(0, at + 1).map((s, i) => ({ ...s, i })).filter(s => s.note.startsWith('Condition is') && /^\s*(for|while)\b/.test(source[s.line - 1]));
    const now = tests.at(-1);
    // Only this run of this loop, so an inner loop starts its count again.
    const same = tests.filter(t => t.line === now?.line);
    const passes = same.slice(same.slice(0, -1).findLastIndex(t => t.note.endsWith('false')) + 1).filter(t => t.note.endsWith('true'));
    const running = now?.note.endsWith('true');
    const counter = t => {
      const vars = (t.scopes.findLast(f => f.label.startsWith('Loop')) ?? t.scopes[0]).vars;
      return vars.find(v => v.name === 'i') ?? (t.scopes.some(f => f.label.startsWith('Loop')) ? vars[0] : undefined);
    };
    const c = now && counter(now);
    const line = now ? source[now.line - 1].trim() : '';
    const test = line.match(/^for\s*\([^;]*;([^;]*);/)?.[1].trim() ?? line;
    prepCanvas(W, 300);
    hits = [];
    const box = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
    const say = (t, x, y, color = '#fff', size = 12) => { ctx.fillStyle = color; ctx.font = `bold ${size}px monospace`; ctx.textAlign = 'center'; ctx.fillText(t.length > 46 ? `${t.slice(0, 45)}…` : t, x, y); ctx.textAlign = 'left'; };
    box('#14202b', 0, 0, W, 300);
    const totals = (steps[at]?.scopes[0].vars ?? []).filter(v => v.type === 'number' && v.name !== c?.name).map(v => `${v.name} = ${v.value}`);
    say(totals.join('   ') || 'Carousel', 180, 18, '#9fb3c8');
    ctx.strokeStyle = '#5b7083'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(180, 140, 82, 0, Math.PI * 2); ctx.stroke();
    // At most 8 crates are drawn; later passes replace the earliest ones.
    const shown = passes.slice(-8), turn = running && now.i === at && passes.length > 1 ? slide : 0;
    shown.forEach((t, k) => {
      const angle = -Math.PI / 2 + (k - (shown.length - 1) + turn) * Math.PI * 2 / Math.max(4, shown.length);
      const x = Math.round(180 + 82 * Math.cos(angle)) - 16, y = Math.round(140 + 82 * Math.sin(angle)) - 16;
      const current = running && k === shown.length - 1, v = counter(t), text = v ? `${v.name}=${v.value}` : `pass ${passes.length - shown.length + k + 1}`;
      if (current) box('#ffd62e', x - 4, y - 4, 40, 40);
      draw(ctx, 'box', x, y);
      box('#14202b', x - 2, y + 33, 36, 13); say(text.slice(0, 7), x + 16, y + 43, current ? '#ffd62e' : '#fff', 10);
      hits.push({ x, y, text: `Pass ${passes.length - shown.length + k + 1}: ${text}` });
    });
    if (now) {
      say(c ? `${c.name} = ${c.value}` : `pass ${passes.length}`, 180, 137, running ? '#ffd62e' : '#ff8a80', 26);
      say(`passes: ${passes.length}`, 180, 160, '#9fb3c8');
      say(`${test.slice(0, 24)} → ${running}`, 180, 270, running ? '#fff' : '#ff8a80');
      say(running ? 'run the block again' : 'loop stops', 180, 288, running ? '#9fb3c8' : '#ff8a80', 11);
    } else say(steps.length ? 'No loop has run yet' : 'Press Play', 180, 152, '#9fb3c8');
    drawSelected();
    $('#text').replaceChildren(...(now ? [['Counter', c ? `${c.name} is ${c.value}` : 'none'], ['Passes', passes.length], ['Test', `${test} was ${running}`], ['Totals', totals.join(', ') || 'none']] : [['Loop', 'not run yet']])
      .map(([t, v]) => make('li', `${t}: ${v}`)));
  }

  // Functions as a machine: arguments go in, the return value lands in the output tray.
  function paintFunction(slide) {
    const calls = machineCalls(steps, at, new Set()), now = calls.at(-1), history = calls.slice(-4);
    const strip = v => String(v).replace(/#\d+ /g, '');
    const inputs = c => c.input.map(([k, v]) => `${k} = ${v}`).join(', ') || 'nothing';
    prepCanvas(W, 206 + history.length * 18);
    hits = [];
    const box = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
    const say = (t, x, y, color = '#fff', size = 12) => { ctx.fillStyle = color; ctx.font = `bold ${size}px monospace`; ctx.textAlign = 'center'; ctx.fillText(t.length > 44 ? `${t.slice(0, 43)}…` : t, x, y); ctx.textAlign = 'left'; };
    box('#14202b', 0, 0, W, canvas.height / 2);
    say(now ? `in: ${inputs(now)}` : steps.length ? 'No function has been called yet' : 'Press Play', 180, 20, '#9fb3c8');
    box('#8fa3ad', 172, 28, 16, 18);
    box('#5b7083', 90, 46, 180, 62); box('#2b3a48', 100, 54, 160, 46);
    say(now ? now.name : 'function', 180, 82, now && now.result === undefined ? '#ffd62e' : '#fff', 14);
    box('#8fa3ad', 172, 108, 16, 18); box('#7a5a32', 40, 164, 280, 6);
    say('returns', 180, 184, '#9fb3c8', 11);
    if (now?.result !== undefined) {
      const fall = now.end === at ? slide * 30 : 0;
      say(strip(now.result), 180, 156 - fall, now.result === 'undefined' ? '#ff8a80' : '#ffd62e', 16);
    } else if (now) say('working…', 180, 156, '#9fb3c8');
    const lines = history.map(c => `${c.name}(${c.input.map(([, v]) => strip(v)).join(', ')}) → ${c.result === undefined ? '…' : strip(c.result)}`);
    lines.forEach((t, i) => say(t, 180, 208 + i * 18, '#fff', 11));
    $('#text').replaceChildren(...(lines.length ? lines : ['No function call yet']).map(t => make('li', t)));
  }

  // Scope as rooms: inner rooms can look out, but nobody outside can look into a closed one.
  function paintRooms() {
    const { scopes, hidden } = steps[at];
    const closed = new Map();
    for (const h of hidden) {
      const [, name, room] = h.match(/^(.*) \(belongs to (.*)\)$/) ?? [];
      if (room && !scopes.some(f => f.label === room)) closed.set(room, [...(closed.get(room) ?? []), name]);
    }
    const lost = at === steps.length - 1 ? error?.match(/(\S+) is not defined/)?.[1] : undefined;
    const own = f => 26 + Math.max(1, f.vars.length) * 16;
    const height = scopes.reduce((sum, f) => sum + own(f) + 8, 0) + closed.size * 44 + (lost ? 20 : 0) + 8;
    prepCanvas(W, height);
    hits = [];
    const box = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
    const say = (t, x, y, color = '#fff', size = 12) => { ctx.fillStyle = color; ctx.font = `bold ${size}px monospace`; ctx.fillText(t.length > 40 ? `${t.slice(0, 39)}…` : t, x, y); };
    box('#14202b', 0, 0, W, height);
    const show = v => v.type === 'function' ? 'a function' : v.value === 'not set yet' ? 'not set yet' : v.value.replace(/#\d+ /g, '');
    let y = 4;
    scopes.forEach((f, i) => {
      const x = 4 + i * 12, w = W - x * 2, h = scopes.slice(i).reduce((sum, s) => sum + own(s) + 8, 0) - 4 + (i ? 0 : closed.size * 44);
      const here = i === scopes.length - 1;
      box(here ? '#ffd62e' : '#8fa3ad', x, y, w, h); box('#2b3a48', x + 3, y + 3, w - 6, h - 6);
      say(`${f.label}${here ? ' (you are here)' : ''}`, x + 10, y + 18, here ? '#ffd62e' : '#cfe0ee');
      f.vars.forEach((v, k) => say(`${v.name} = ${show(v)}`, x + 16, y + 36 + k * 16));
      if (!f.vars.length) say('no names here', x + 16, y + 36, '#8fa3ad', 11);
      y += own(f) + 8;
    });
    for (const [room, names] of closed) {
      const bad = names.includes(lost);
      box(bad ? '#ff5a52' : '#5b7083', 16, y, W - 32, 40); box('#14202b', 19, y + 3, W - 38, 34);
      say(`${room} (closed)`, 26, y + 17, '#9fb3c8', 11);
      say(`cannot see in: ${names.join(', ')}`, 26, y + 32, bad ? '#ff8a80' : '#9fb3c8', 11);
      y += 44;
    }
    if (lost) say(`${lost} cannot be seen from here`, 10, height - 8, '#ff8a80');
    $('#text').replaceChildren(...[...scopes.map((f, i) => `${f.label}${i === scopes.length - 1 ? ' (you are here)' : ''}: ${f.vars.map(v => `${v.name} = ${show(v)}`).join(', ') || 'no names'}`),
      ...[...closed].map(([room, names]) => `${room} is closed: cannot see ${names.join(', ')}`), ...(lost ? [`${lost} cannot be seen from here`] : [])].map(t => make('li', t)));
  }

  function sceneVars() {
    return (steps[at]?.scopes[0]?.vars ?? []).filter(v => v.value !== 'not set yet' && v.type !== 'function');
  }

  // Farm scene for Read the Tag and Price the Box; false leaves the concept view to draw.
  function paintScene(slide) {
    const vars = sceneVars();
    const scene = sceneFor(base.id, vars);
    if (!scene) return false;
    prepCanvas(W, FARM_HEIGHT);
    hits = [];
    const failed = logs.some(l => l.cls === 'failed' && l.at <= at);
    scene({ ctx, W, steps, at, p: 1 - slide, vars, logs, hits, failed, code: ran });
    const said = logs.filter(l => l.at <= at && l.cls === 'log').map(l => l.text);
    $('#text').replaceChildren(...vars.map(v => make('li', `${v.locked ? 'const' : 'let'} ${v.name}: ${v.value} (${v.type})`)), make('li', `Printed: ${said.join(', ') || 'nothing yet'}`));
    return true;
  }

  function paint(slide) {
    if (inspecting) { paintLine(slide); return drawSelected(); }
    if (lesson.visual === 'dom') { paintDomView({ ctx, prepCanvas, W, step: steps[at], domHost: $('#dom-stage'), textHost: $('#text'), hits, make }); return drawSelected(); }
    if (lesson.visual === 'async') { paintAsyncView({ ctx, prepCanvas, W, steps, at, logs, ran, hits, textHost: $('#text'), make }); return drawSelected(); }
    if (lesson.visual === 'types') { if (!paintScene(slide)) paintTypesView({ ctx, prepCanvas, W, steps, at, logs, ran, hits, textHost: $('#text'), make }); return drawSelected(); }
    if (lesson.visual === 'refs') { paintRefsView({ ctx, prepCanvas, W, steps, at, hits, textHost: $('#text'), make }); return drawSelected(); }
    if (lesson.visual === 'pipeline') { paintPipelineView({ ctx, prepCanvas, W, steps, at, items, batch, output, error, ran, hits, textHost: $('#text'), make }); return drawSelected(); }
    if (lesson.visual === 'flow') { paintFlowView({ ctx, prepCanvas, W, steps, at, logs, error, ran, hits, textHost: $('#text'), make }); return drawSelected(); }
    if (lesson.visual === 'blueprint') { paintBlueprintView({ ctx, prepCanvas, W, steps, at, ran, editorValue: editor.value, hits, textHost: $('#text'), make }); return drawSelected(); }
    if (lesson.visual === 'rooms') return paintRooms();
    if (lesson.visual === 'function') return paintFunction(slide);
    if (lesson.visual === 'carousel') return paintCarousel(slide);
    if (lesson.visual === 'switch') return paintSwitch(slide);
    if (lesson.visual === 'boxes') return paintBoxes(slide);
    if (lesson.visual === 'finder') {
      paintFinder({ ctx, prepCanvas, W, list: check(steps[at].stock ?? []), steps, at, slide, hits, textHost: $('#text'), make });
      return drawSelected();
    }
    if (stock) return paintStock();
    if (lesson.visual === 'machine') return paintMachine(slide);
    const shown = items.filter(i => i.at <= at);
    const done = at === steps.length - 1;
    const calls = machineCalls(steps, at, new Set(items.map(i => i.name)));
    const rows = [];
    const sort = look();
    if (sort) rows.push({ sort });
    else if (batch.length) rows.push({ title: 'Receiving', list: batch.map(t => ({ label: t })) });
    for (const c of calls) {
      const input = c.input.map(([k, v]) => `${k} = ${v}`).join(', ') || 'nothing';
      const result = c.result ?? (done && error ? 'did not return' : 'working…');
      rows.push({ title: `Machine: ${c.name}`, machine: true, active: c.at === at || c.end === at, lines: [`in:  ${input}`, `out: ${result}`],
        list: fruits(c.result ?? input).map(label => ({ label, note: `${c.name}: in ${input}; out ${result}` })) });
    }
    for (const id of new Set(shown.filter(i => i.method !== 'filter' && !lesson.bolt?.juice).map(i => i.call))) {
      const list = shown.filter(i => i.call === id);
      const { method, name } = list[0];
      rows.push({ title: `${method}${name ? `(${name})` : ''}`, machine: true, active: list.at(-1).at === at, list: list.map(i => method === 'map'
        ? { label: i.result, note: `${i.input} became ${i.result}` }
        : { label: i.input, rejected: method === 'filter' && !i.result, note: `${i.input}: ${method === 'filter' ? (i.result ? 'accepted' : 'rejected') : 'visited'}` }) });
    }
    if (done && output && !error && !lesson.bolt?.juice && !(sort && !items.some(i => i.method === 'map'))) rows.push({ title: `Output: ${output.length}`, list: output.map(t => ({ label: t })) });
    if (!batch.length) {
      // Lessons without a fruit batch show each variable as a crate.
      for (const f of steps[at].scopes) for (const v of f.vars) {
        if (v.value !== 'not set yet' && v.type !== 'function') rows.push({ title: f.label, crate: true, lines: [`${v.name} = ${v.value}`], list: [] });
      }
    }
    for (const due of steps[at].queue ?? []) rows.push({ title: 'Timer queue', crate: true, lines: [`waiting, due at ${due} ms`], list: [] });
    if (!rows.length) rows.push({ title: 'No values yet', list: [] });
    const bins = sort ? 40 + Math.max(1, Math.ceil(Math.max(sort.accepted.length, sort.rejected.length) / 4)) * 36 : 0;
    const height = r => r.sort ? (useRobot ? robotHeight(r.sort.belt.length) + 4 : 58 + bins) : r.lines && !r.crate ? 92 : 58;
    prepCanvas(W, rows.reduce((sum, r) => sum + height(r), 4));
    hits = [];
    ctx.font = '12px monospace';
    const clip = t => t.length > 46 ? `${t.slice(0, 45)}…` : t;
    let y = 0, lastMachine;
    for (const row of rows) {
      const h = height(row);
      if (row.sort) {
        if (useRobot) { paintRobot(ctx, row.sort, y, slide, still, hits); ctx.font = '12px monospace'; }
        else paintSort(row.sort, y, bins, slide);
        y += h; continue;
      }
      ctx.fillStyle = '#1d2b34'; ctx.fillRect(0, y, W, h - 4);
      ctx.fillStyle = '#8fa3ad'; for (let x = 0; x < W; x += 16) ctx.fillRect(x, y + h - 10, 10, 4);
      ctx.fillStyle = row.active ? '#ffd62e' : '#fff'; ctx.fillText(row.title, 6, y + 12);
      if (row.machine) { draw(ctx, 'machine', 6, y + 16); lastMachine = [y, h]; }
      if (row.crate) {
        draw(ctx, 'box', 8, y + 16);
        ctx.fillStyle = '#fff'; ctx.fillText(row.lines[0].length > 42 ? `${row.lines[0].slice(0, 41)}…` : row.lines[0], 48, y + 36);
        hits.push({ x: 8, y: y + 16, text: row.lines[0] });
      }
      const gap = Math.min(40, (W - 90) / Math.max(1, row.list.length));
      row.list.forEach((item, i) => {
        const x = 52 + i * gap - (row.active && i === row.list.length - 1 ? slide * 30 : 0);
        draw(ctx, spriteFor(item.label), x, y + 16);
        if (item.label.includes('(damaged)')) { ctx.fillStyle = '#1d2b34'; ctx.fillRect(x + 8, y + 28, 8, 8); }
        if (item.rejected) { ctx.fillStyle = '#ff5a52'; for (let k = 0; k < 32; k += 4) { ctx.fillRect(x + k, y + 16 + k, 5, 5); ctx.fillRect(x + 28 - k, y + 16 + k, 5, 5); } }
        hits.push({ x, y: y + 16, text: item.note ?? item.label });
      });
      if (row.lines && !row.crate) { ctx.fillStyle = '#fff'; row.lines.forEach((t, i) => ctx.fillText(clip(t), 6, y + 62 + i * 14)); }
      y += h;
    }
    if (error && done && lastMachine) { ctx.strokeStyle = '#ff5a52'; ctx.lineWidth = 6; ctx.strokeRect(3, lastMachine[0] + 3, W - 6, lastMachine[1] - 10); }
    drawSelected();
    const names = list => list.map(f => f.label).join(', ') || 'empty';
    $('#text').replaceChildren(...rows.flatMap(r => r.sort ? [['Belt', r.sort.belt.join(', ')], [r.sort.juice ? 'Juicer output' : 'Accepted box', names(r.sort.accepted)], ...(r.sort.juice ? [] : [[useRobot && !lesson.bolt?.branch ? 'Skipped, still in crates' : 'Rejected box', names(r.sort.rejected)]])].map(([t, v]) => make('li', `${t}: ${v}`)) : [r]).map(r => r instanceof Node ? r : make('li', `${r.title}: ${r.lines?.join('; ') ?? (r.list.map(i => i.note ?? i.label).join(', ') || 'empty')}`)));
  }

  function fruit(label, x, y, text) {
    draw(ctx, spriteFor(label), x, y);
    if (label.includes('(damaged)')) { ctx.fillStyle = '#1d2b34'; ctx.fillRect(x + 8, y + 12, 8, 8); }
    hits.push({ x, y, text });
  }

  function paintSort(sort, y, bins, slide) {
    const slot = i => 12 + i * Math.min(44, (W - 40) / Math.max(1, sort.belt.length));
    ctx.fillStyle = '#1d2b34'; ctx.fillRect(0, y, W, 54);
    ctx.fillStyle = '#8fa3ad'; for (let x = 0; x < W; x += 16) ctx.fillRect(x, y + 48, 10, 4);
    ctx.fillStyle = '#fff'; ctx.fillText('Belt', 6, y + 15);
    const gone = new Set([...sort.accepted, ...sort.rejected].map(f => f.from));
    sort.belt.forEach((label, i) => {
      if (i === sort.current) { ctx.strokeStyle = '#ffd62e'; ctx.lineWidth = 3; ctx.strokeRect(slot(i) - 3, y + 14, 38, 38); }
      if (!gone.has(i)) fruit(label, slot(i), y + 17, label);
    });
    [['Accepted box', sort.accepted, 0, '#3f9b4b'], ['Rejected box', sort.rejected, W / 2 + 3, '#ff5a52']].forEach(([title, list, left, colour]) => {
      const top = y + 62;
      ctx.fillStyle = '#1d2b34'; ctx.fillRect(left, top, W / 2 - 3, bins - 8);
      ctx.strokeStyle = colour; ctx.lineWidth = 4; ctx.strokeRect(left + 2, top + 2, W / 2 - 7, bins - 12);
      ctx.fillStyle = '#fff'; ctx.fillText(`${title} (${list.length})`, left + 10, top + 18);
      list.forEach((f, i) => {
        let x = left + 10 + (i % 4) * 40, fy = top + 26 + Math.floor(i / 4) * 36;
        if (f.fresh && f.from !== undefined) {
          x += (slot(f.from) - x) * slide;
          fy += (y + 17 - fy) * slide - Math.sin(slide * Math.PI) * 24;
        }
        fruit(f.label, x, fy, `${f.label}: ${title.toLowerCase()}`);
      });
    });
  }

  // One ticket per printed line. Only new tickets animate, so stepping back is calm.
  function printed_(shown) {
    const tray = $('#printed');
    while (tray.children.length > shown.length) tray.lastChild.remove();
    for (const l of shown.slice(tray.children.length)) {
      const ticket = make('p', l.text, `ticket ${l.cls}`);
      tray.append(ticket);
      if (!still) ticket.animate([{ opacity: 0, transform: 'translateY(-28px) scale(1.15)', background: '#ffd62e' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'ease-out' });
    }
    tray.scrollTop = tray.scrollHeight;
  }

  function go(i) {
    selectedHit = null;
    at = Math.max(0, Math.min(i, steps.length - 1));
    const s = steps[at];
    editor.mark(s.line);
    $('#back').disabled = at === 0; $('#fwd').disabled = at === steps.length - 1;
    $('#scrub').max = Math.max(0, steps.length - 1);
    $('#scrub').value = at;
    $('#scrub').disabled = steps.length <= 1;
    $('#step-badge').textContent = `${at + 1} / ${steps.length}`;
    const item = stock ? undefined : items.filter(x => x.at === at).at(-1);
    const sort = !stock && look();
    const moved = sort && [...sort.accepted.map(f => [f, 'accepted']), ...sort.rejected.map(f => [f, 'rejected'])].find(([f]) => f.fresh);
    const what = moved && moved[1] === 'rejected' && (useRobot || inspecting) && !lesson.bolt?.branch ? `${moved[0].label} is skipped and stays in the crate` : moved ? `${moved[0].label} goes into the ${moved[1]} box` : item ? (item.method === 'filter' ? `${item.input} ${item.result ? 'accepted' : 'rejected'}` : item.method === 'map' ? `${item.input} became ${item.result}` : `${item.input} visited`)
      : s.note || `Next: line ${s.line}`;
    $('#caption').textContent = `${at + 1}/${steps.length}. ${error && at === steps.length - 1 ? error : what}${cut ? ' (recording stopped at 500 steps)' : ''}`;
    const here = inspecting && position(steps, at, items);
    if (here?.arrived) $('#caption').textContent = `${at + 1}/${steps.length}. ${here.list[here.index].input} is at the scanner.`;
    if (inspecting) {
      // Stop automatic play to ask for a guess before the answer is shown.
      waitingGuess = Boolean(timer) && needsGuess(steps, at, items, guesses);
      if (waitingGuess) pause();
    }
    showStep($('#vars'), steps, at, ran);
    $('#output').replaceChildren(...logs.filter(l => l.at <= at).map(l => make('p', l.text, l.cls)));
    printed_(logs.filter(l => l.at <= at));
    const failedHere = Boolean(error) && at === steps.length - 1;
    $('#caption').classList.toggle('bad', failedHere);
    // On a desktop the panel would cover the code and stage, and the caption already says what went wrong.
    if (failedHere && !matchMedia('(min-width: 901px)').matches) drawer(true);
    if (at === steps.length - 1) bolt?.report(items, error, lesson.bolt?.branch ? judgeBranch(ran, logs) : lesson.bolt?.juice && judgeJuice(items));
    cancelAnimationFrame(frame);
    if (still) return paint(0);
    const start = performance.now();
    const d = stepDelay();
    const ms = base.id === 'variables' ? (changeAt(steps, at) ? WALK_MS : 0) : sceneWalk(base.id, sceneVars(), logs, at);
    const walk = Math.round(ms / SPEEDS[speedIdx]);
    hold = walk ? start + walk : 0;
    const duration = walk || (useRobot ? Math.max(250, d - 150) : Math.min(450, d * .75));
    busy = useRobot ? start + duration : 0;
    const tick = now => { const k = Math.min(1, (now - start) / duration); paint(1 - k); if (k < 1) frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
  }

  function play() {
    if (timer) return pause();
    if (!ran) return record();
    if (at === steps.length - 1) go(0);
    $('#play').textContent = '⏸ Pause';
    tick_();
  }
  function tick_() {
    clearInterval(timer);
    timer = setInterval(() => { if (at >= steps.length - 1) pause(); else if (performance.now() >= hold) go(at + 1); }, stepDelay());
  }

  function record(auto = true) {
    stale();
    // While a run is on screen the guide folds away and the workbench fits the window.
    main.classList.add('running');
    main.querySelectorAll('details.guide-box').forEach(d => { d.open = false; });
    if (matchMedia('(min-width: 901px)').matches) scrollTo(0, 0);
    if (matchMedia('(max-width: 900px)').matches) $('.plant').scrollIntoView();
    $('#play').disabled = true;
    $('#stop').disabled = false;
    $('#caption').textContent = 'Running your code…';
    const code = editor.value;
    job = run(code, e => {
      if (e.type === 'step') return steps.push(e.step);
      if (e.type === 'limit') { cut = true; return; }
      if (e.type === 'item') return items.push({ ...e, at: cut ? Infinity : Math.max(0, steps.length - 1) });
      if (e.type === 'log') return logs.push({ text: e.text, kind: e.kind, cls: 'log', at: cut ? Infinity : steps.length });
      if (e.type === 'op') return;
      if (e.type === 'factory') { batch = e.result.batch?.map(f => f.text) ?? []; output = e.result.output; return; }
      $('#play').disabled = false;
      $('#stop').disabled = true;
      if (e.type === 'stopped') { $('#caption').textContent = 'Stopped.'; return; }
      if (e.type === 'error') error = `${e.kind === 'syntax' ? 'Syntax error' : 'Stopped with an error'}: ${e.text}`;
      if (!steps.length) {
        if (error) { judge(code, predict.value, [], undefined, true); bolt?.report(items, error); }
        $('#caption').textContent = error ?? 'Nothing was recorded.';
        if (error) { $('#output').replaceChildren(make('p', error, 'failed')); drawer(true); }
        return;
      }
      judge(code, predict.value, logs.map(l => l.text), output, e.type === 'error');
      // The batch is reported at the end of a run, so read it from the recording if the run failed.
      if (!batch.length) batch = [...new Set(items.filter(i => i.call === 1).map(i => i.input))];
      if (error) logs.push({ text: error, cls: 'failed', at: steps.length - 1 });
      if (cut) logs.forEach(l => { l.at = Math.min(l.at, steps.length - 1); });
      ran = code; cut = Boolean(cut);
      go(0); if (auto) play();
      if (inspecting) paintLine(0);
    }, true, lesson.actions);
    cut = false;
  }

  $('#play').addEventListener('click', () => play());
  $('#stop').addEventListener('click', () => job?.stop());
  $('#back').addEventListener('click', () => { pause(); go(at - 1); });
  $('#fwd').addEventListener('click', () => { pause(); go(at + 1); });
  $('#scrub').addEventListener('input', () => { pause(); go(Number($('#scrub').value)); });
  $('#speed').addEventListener('click', () => {
    speedIdx = (speedIdx + 1) % SPEEDS.length;
    $('#speed').textContent = `${SPEEDS[speedIdx]}×`;
    if (timer) tick_();
  });
  $('#reset').addEventListener('click', async () => { stale(); main.classList.remove('running'); await repo.clearDraft(lesson.id); editor.value = lesson.starterCode; predict.value = ''; if (useRobot || inspecting) idle(); });
  canvas.addEventListener('click', e => {
    const box = canvas.getBoundingClientRect(), k = canvas.width / 2 / box.width;
    const x = (e.clientX - box.left) * k, y = (e.clientY - box.top) * k;
    const hit = hits.findLast(h => x >= h.x && x < h.x + 32 && y >= h.y && y < h.y + 32);
    if (hit) {
      pause();
      selectedHit = hit;
      $('#caption').textContent = hit.text;
      if (steps.length) paint(0);
      else if (useRobot || inspecting) idle();
    }
  });
  if (lesson.bolt) {
    const step = make('button', 'Step'), mix = make('button', 'Shuffle');
    $('#play').after(step, ...(lesson.bolt.branch || lesson.expectedOutput ? [] : [mix]));
    step.addEventListener('click', () => { if (!ran) return record(false); if (performance.now() < busy) return; pause(); go(at + 1); });
    mix.addEventListener('click', () => { editor.value = shuffleCode(editor.value); stale(); save(); if (inspecting) idle(); });
    resetRobot();
    idle();
  } else if (useRobot) {
    resetRobot();
    idle();
  } else {
    paintIdleConcept();
  }
  return { discard: () => { stale(); full(false); document.removeEventListener('keydown', escape); main.classList.remove('drawer-open'); } };
}
