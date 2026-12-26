import { run } from './runner.js';
import { createEditor } from './editor.js';
import { showStep } from './trace-view.js';
import { draw, spriteFor } from './pixel.js';
import { check, TODAY } from './inventory.js';

const W = 360, ROW = 58;
const make = (tag, text, className = '') => Object.assign(document.createElement(tag), { textContent: text, className });

export function mountStudio(main, lesson, repo) {
  main.innerHTML = `<div class="studio-head"><a href="#home">← Lessons</a><h1></h1></div><p id="task"></p>
  <details><summary>Hint</summary><p>Change one function at a time: inspect filters, processFruit returns a juice name, pack returns a box.</p></details>
  <div class="guess"><label for="predict"></label><input id="predict" autocomplete="off"></div>
  <div class="tabs"><button data-tab="code">Code</button><button data-tab="factory">Factory</button></div>
  <div class="studio" data-show="code">
    <section class="panel code" aria-label="Code"><div id="editor"></div></section>
    <section class="panel plant" aria-label="Factory"><canvas width="${W}" height="${ROW * 2}" role="img" aria-label="Pixel factory"></canvas>
      <p id="caption" aria-live="polite">Press Play to start the line.</p>
      <details><summary>Variables</summary><div id="vars"></div></details>
      <details><summary>Factory as text</summary><ul id="text"></ul></details></section>
  </div>
  <div class="controls"><button id="play">▶ Play</button><button id="back" disabled>◀ Step</button><button id="fwd" disabled>Step ▶</button><button id="reset">Reset</button></div>
  <details id="console"><summary>Console</summary><div id="output" role="log"></div></details>`;
  const $ = s => main.querySelector(s);
  $('h1').textContent = lesson.title;
  $('#task').textContent = lesson.task;
  $('label').textContent = lesson.predictionPrompt;
  const predict = $('#predict'), canvas = $('canvas'), ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let job, timer, frame, steps = [], items = [], logs = [], batch = [], output, error, cut, at = 0, hits = [], ran = '';
  const save = () => repo.saveDraft(lesson.id, { code: editor.value, prediction: predict.value });
  const editor = createEditor($('#editor'), lesson.starterCode, () => { save(); if (ran) stale(); });
  repo.getDraft(lesson.id).then(d => { if (d) { editor.value = d.code; predict.value = d.prediction; } });
  predict.addEventListener('input', save);
  const stock = Boolean(lesson.warehouse);
  if (stock) {
    $('details p').textContent = lesson.hint;
    $('[data-tab=factory]').textContent = 'Warehouse';
    $('.plant').setAttribute('aria-label', 'Warehouse');
    canvas.setAttribute('aria-label', 'Pixel warehouse shelves');
    $('#text').previousElementSibling.textContent = 'Warehouse as text';
    $('#caption').textContent = 'Press Play to open the warehouse.';
  }

  function paintStock() {
    const list = check(steps[at].stock ?? []);
    canvas.width = W * 2; canvas.height = (list.length + 1) * 80; ctx.scale(2, 2);
    hits = [];
    ctx.font = '12px monospace';
    ctx.fillStyle = '#1d2b34'; ctx.fillRect(0, 0, W, canvas.height / 2);
    ctx.fillStyle = '#fff'; ctx.fillText(`Shelves (today ${TODAY})`, 6, 16);
    const lines = list.map(({ record: r, problems, state }, i) => {
      const y = 28 + i * 40;
      draw(ctx, spriteFor(String(r.name)), 8, y);
      ctx.fillStyle = state === 'OK' ? '#fff' : '#ff8a80';
      ctx.fillText(`${r.id} ${r.name} x${r.quantity}`, 48, y + 13);
      ctx.fillText(state, 48, y + 29);
      ctx.fillStyle = '#b9854b'; ctx.fillRect(4, y + 34, W - 8, 3);
      const text = `${Object.entries(r).map(([k, v]) => `${k}: ${v}`).join(', ')}. ${state}${problems.length ? `: ${problems.join('; ')}` : ''}`;
      hits.push({ x: 8, y, text });
      return make('li', text);
    });
    $('#text').replaceChildren(...(lines.length ? lines : [make('li', 'The shelves are empty.')]));
  }

  const pause = () => { clearInterval(timer); timer = 0; $('#play').textContent = '▶ Play'; };
  const show = tab => { $('.studio').dataset.show = tab; };
  function stale() {
    job?.discard(); pause(); cancelAnimationFrame(frame);
    ran = ''; steps = []; items = []; logs = []; batch = []; output = error = undefined; hits = [];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    editor.mark(0);
    $('#play').disabled = false; $('#back').disabled = $('#fwd').disabled = true;
    $('#caption').textContent = 'Press Play to start the line.';
    $('#vars').replaceChildren(); $('#text').replaceChildren(); $('#output').replaceChildren(); $('#console').open = false;
  }

  function paint(slide) {
    if (stock) return paintStock();
    const shown = items.filter(i => i.at <= at);
    const calls = [...new Set(shown.map(i => i.call))];
    const done = at === steps.length - 1;
    const rows = [{ title: 'Receiving', list: batch.map(t => ({ label: t })) },
      ...calls.map(c => {
        const list = shown.filter(i => i.call === c);
        const { method, name } = list[0];
        return { title: `${method}${name ? `(${name})` : ''}`, machine: true, list: list.map(i => method === 'map'
          ? { label: i.result, note: `${i.input} became ${i.result}` }
          : { label: i.input, rejected: method === 'filter' && !i.result, note: `${i.input}: ${method === 'filter' ? (i.result ? 'accepted' : 'rejected') : 'visited'}` }) };
      }),
      ...(done && output && !error ? [{ title: `Output: ${output.length}`, list: output.map(t => ({ label: t })) }] : [])];
    canvas.width = W * 2;
    canvas.height = (Math.max(2, rows.length) * ROW + 4) * 2;
    ctx.scale(2, 2);
    hits = [];
    ctx.font = '12px monospace';
    rows.forEach((row, r) => {
      const y = r * ROW;
      ctx.fillStyle = '#1d2b34'; ctx.fillRect(0, y, W, ROW - 4);
      ctx.fillStyle = '#8fa3ad'; for (let x = 0; x < W; x += 16) ctx.fillRect(x, y + ROW - 10, 10, 4);
      ctx.fillStyle = '#fff'; ctx.fillText(row.title, 6, y + 12);
      if (row.machine) draw(ctx, 'machine', 6, y + 16);
      const gap = Math.min(40, (W - 60) / Math.max(1, row.list.length));
      row.list.forEach((item, i) => {
        const x = 52 + i * gap - (r === calls.length && i === row.list.length - 1 && row.machine ? slide * 30 : 0);
        draw(ctx, spriteFor(item.label), x, y + 16);
        if (item.label.includes('(damaged)')) { ctx.fillStyle = '#1d2b34'; ctx.fillRect(x + 8, y + 28, 8, 8); }
        if (item.rejected) { ctx.fillStyle = '#ff5a52'; for (let k = 0; k < 32; k += 4) { ctx.fillRect(x + k, y + 16 + k, 5, 5); ctx.fillRect(x + 28 - k, y + 16 + k, 5, 5); } }
        hits.push({ x, y: y + 16, text: item.note ?? item.label });
      });
    });
    if (error && done) { ctx.strokeStyle = '#ff5a52'; ctx.lineWidth = 6; ctx.strokeRect(3, calls.length * ROW + 3, W - 6, ROW - 10); }
    $('#text').replaceChildren(...rows.map(r => make('li', `${r.title}: ${r.list.map(i => i.note ?? i.label).join(', ') || 'empty'}`)));
  }

  function go(i) {
    at = Math.max(0, Math.min(i, steps.length - 1));
    const s = steps[at];
    editor.mark(s.line);
    $('#back').disabled = at === 0; $('#fwd').disabled = at === steps.length - 1;
    const item = stock ? undefined : items.filter(x => x.at === at).at(-1);
    const what = item ? (item.method === 'filter' ? `${item.input} ${item.result ? 'accepted' : 'rejected'}` : item.method === 'map' ? `${item.input} became ${item.result}` : `${item.input} visited`)
      : s.note || `Next: line ${s.line}`;
    $('#caption').textContent = `${at + 1}/${steps.length}. ${error && at === steps.length - 1 ? error : what}${cut ? ' (recording stopped at 500 steps)' : ''}`;
    showStep($('#vars'), steps, at, ran);
    $('#output').replaceChildren(...logs.filter(l => l.at <= at).map(l => make('p', l.text, l.cls)));
    if ($('#output').childElementCount) $('#console').open = true;
    cancelAnimationFrame(frame);
    if (!item || still) return paint(0);
    const start = performance.now();
    const tick = now => { const k = Math.min(1, (now - start) / 250); paint(1 - k); if (k < 1) frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
  }

  function play() {
    if (timer) return pause();
    if (!ran) return record();
    if (at === steps.length - 1) go(0);
    $('#play').textContent = '⏸ Pause';
    timer = setInterval(() => { if (at >= steps.length - 1) pause(); else go(at + 1); }, 600);
  }

  function record() {
    stale(); show('factory');
    $('#play').disabled = true;
    $('#caption').textContent = 'Running your code…';
    const code = editor.value;
    job = run(code, e => {
      if (e.type === 'step') return steps.push(e.step);
      if (e.type === 'limit') { cut = true; return; }
      if (e.type === 'item') return items.push({ ...e, at: cut ? Infinity : Math.max(0, steps.length - 1) });
      if (e.type === 'log') return logs.push({ text: e.text, cls: 'log', at: cut ? Infinity : steps.length });
      if (e.type === 'op') return;
      if (e.type === 'factory') { batch = e.result.batch?.map(f => f.text) ?? []; output = e.result.output; return; }
      $('#play').disabled = false;
      if (e.type === 'error') error = `${e.kind === 'syntax' ? 'Syntax error' : 'Stopped with an error'}: ${e.text}`;
      if (!steps.length) { $('#caption').textContent = error ?? 'Nothing was recorded.'; return; }
      // The batch is reported at the end of a run, so read it from the recording if the run failed.
      if (!batch.length) batch = [...new Set(items.filter(i => i.call === 1).map(i => i.input))];
      if (error) logs.push({ text: error, cls: 'failed', at: steps.length - 1 });
      if (cut) logs.forEach(l => { l.at = Math.min(l.at, steps.length - 1); });
      ran = code; cut = Boolean(cut);
      go(0); play();
    }, true);
    cut = false;
  }

  $('#play').addEventListener('click', play);
  $('#back').addEventListener('click', () => { pause(); go(at - 1); });
  $('#fwd').addEventListener('click', () => { pause(); go(at + 1); });
  $('#reset').addEventListener('click', async () => { stale(); await repo.clearDraft(lesson.id); editor.value = lesson.starterCode; predict.value = ''; show('code'); });
  main.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => show(b.dataset.tab)));
  canvas.addEventListener('click', e => {
    const box = canvas.getBoundingClientRect(), k = W / box.width;
    const x = (e.clientX - box.left) * k, y = (e.clientY - box.top) * k;
    const hit = hits.findLast(h => x >= h.x && x < h.x + 32 && y >= h.y && y < h.y + 32);
    if (hit) { pause(); $('#caption').textContent = hit.text; }
  });
  return { discard: stale };
}
