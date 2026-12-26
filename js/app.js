import { repo } from './repo.js';
import { createEditor } from './editor.js';
import { run } from './runner.js';
import { showStep } from './trace-view.js';
import { showFactory } from './factory-view.js';
import { mountStudio } from './studio.js';

const main = document.getElementById('main');
const LABELS = { not_started: 'Not started', in_progress: 'In progress', passed: 'Passed', failed: 'Failed', locked: 'Locked' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const badge = state => `<span class="state ${state}">${LABELS[state]} (sample)</span>`;
let lessons = [];
let turn = 0;
let active;
const KINDS = { syntax: 'Syntax error', unsupported: 'Not supported', runtime: 'Runtime error', timeout: 'Time limit' };

async function home() {
  const items = await Promise.all(lessons.map(async (l, i) => {
    const { state } = await repo.getProgress(l.id);
    const name = l.factory || l.warehouse ? esc(l.title) : `${i + 1}. ${esc(l.title)}`;
    return `<li>${state === 'locked' ? name : `<a href="#lesson-${l.id}">${name}</a>`}${badge(state)}</li>`;
  }));
  const basics = items.filter((_, i) => !lessons[i].factory && !lessons[i].warehouse);
  const shelves = items.filter((_, i) => lessons[i].warehouse);
  const line = items.filter((_, i) => lessons[i].factory);
  return `<h1>Fruit Factory</h1><p>Predict what the code will do, then change it. </p>
  <h2>Basics</h2><ol class="line">${basics.join('')}</ol>
  <h2>Production line</h2><ul class="line">${line.join('')}</ul>
  <h2>Warehouse</h2><ul class="line">${shelves.join('')}</ul>
  <h2>Later worlds</h2><ul class="line"><li>Shipping<span class="state">Locked: not built yet</span></li></ul>`;
}

const coverage = () => `<h1>Curriculum</h1><div class="panel"><table>
<tr><th>Topic</th><th>Where it is taught</th></tr>
<tr><td>Variables, types, operators, conditions, loops</td><td>Fruit Factory</td></tr>
<tr><td>Functions, scope, arrays, objects, filter, map</td><td>Fruit Factory</td></tr>
<tr><td>Map, Set</td><td>Lab (planned)</td></tr>
<tr><td>DOM, events, async</td><td>Lab (later phase)</td></tr>
<tr><td>Closures, this, classes, modules</td><td>Later</td></tr></table></div>`;

const limits = () => `<h1>Known limitations</h1><div class="panel"><ul>
<li>Only a small part of JavaScript runs. Runs stop after 2 seconds or 200 lines of output.</li><li>Running code does not change lesson states yet.</li><li>Trace records up to 500 steps. It marks shared objects only between variables, not objects nested inside other values.</li><li>Very large memory use can still slow or crash the tab.</li><li>Lesson states are sample data.</li>
<li>Refreshing the page discards your edits and prediction.</li><li>There are no accounts.</li></ul></div>`;

async function lesson(l) {
  const { state } = await repo.getProgress(l.id);
  if (state === 'locked') return `<h1>${esc(l.title)}</h1><p>This lesson is locked. <a href="#home">Back to lessons</a></p>`;
  const i = lessons.indexOf(l);
  return `<h1>${esc(l.title)}</h1>${badge(state)}
  <p>${i ? `<a href="#lesson-${lessons[i - 1].id}">Previous lesson</a> ` : ''}${lessons[i + 1] ? `<a href="#lesson-${lessons[i + 1].id}">Next lesson</a>` : ''}</p>
  <div class="lesson">
    <section class="panel"><h2>Task</h2><p>${esc(l.objective)}</p><p>${esc(l.task)}</p>
      <label for="predict">${esc(l.predictionPrompt)}</label><input id="predict" autocomplete="off"></section>
    <section class="panel"><h2>Code</h2><div id="editor"></div>
      <button id="run">Run</button><button id="stop" disabled>Stop</button><button id="trace">Trace</button><button id="prev" disabled>Previous step</button><button id="next" disabled>Next step</button><button id="reset">Reset</button>
      <p class="state">Reset restores the starting code and clears your prediction and output. Trace runs your code once and lets you step through the record.</p><div id="steps" aria-live="polite"></div></section>
    <div class="stack"><section class="panel"><h2>Output</h2><div id="output" role="log" aria-live="polite"><p class="state">Nothing has run.</p></div></section>
      <section class="panel"><h2>Factory</h2><div id="factory" class="viewport">Run your code to move the line.</div></section></div>
  </div>`;
}

async function render() {
  const mine = ++turn;
  const route = location.hash.slice(1) || 'home';
  const current = lessons.find(l => `lesson-${l.id}` === route);
  const pages = { home, coverage, limits };
  const html = current ? await lesson(current) : await (pages[route] ?? home)();
  const draft = current && await repo.getDraft(current.id);
  if (mine !== turn) return;
  active?.discard();
  active = undefined;
  main.innerHTML = html;
  document.querySelectorAll('nav a').forEach(a =>
    a.toggleAttribute('aria-current', false) || (a.hash === `#${route}` && a.setAttribute('aria-current', 'page')));
  document.title = `${main.querySelector('h1').textContent} | CodeLab`;
  if (current?.id === 'f-line' || current?.warehouse) { active = mountStudio(main, current, repo); return; }
  const host = main.querySelector('#editor');
  if (!host) return;
  const predict = main.querySelector('#predict');
  const save = () => repo.saveDraft(current.id, { code: editor.value, prediction: predict.value });
  let steps = [], logs = [], at = 0, traced = '', cut = false;
  const editor = createEditor(host, draft?.code ?? current.starterCode, () => { save(); if (traced) clear(); active?.discard(); busy(false); idle('Code changed. Run it again to update the line.'); });
  predict.value = draft?.prediction ?? '';
  predict.addEventListener('input', save);
  const output = main.querySelector('#output');
  const runButton = main.querySelector('#run');
  const stopButton = main.querySelector('#stop');
  const traceButton = main.querySelector('#trace');
  const prev = main.querySelector('#prev');
  const next = main.querySelector('#next');
  const view = main.querySelector('#steps');
  const busy = on => { runButton.disabled = traceButton.disabled = on; stopButton.disabled = !on; };
  const factory = main.querySelector('#factory');
  const idle = text => { factory.textContent = text; };
  const clear = () => {
    idle('Run your code to move the line.');
    active?.discard();
    busy(false);
    steps = []; traced = '';
    prev.disabled = next.disabled = true;
    view.replaceChildren();
    output.innerHTML = '<p class="state">Nothing has run.</p>';
  };
  const line = (text, cls = '') => {
    const p = document.createElement('p');
    p.className = cls;
    p.textContent = text;
    output.append(p);
  };
  const go = i => {
    at = i;
    showStep(view, steps, at, traced);
    if (cut) view.prepend(Object.assign(document.createElement('p'), { textContent: 'Trace is incomplete: only the first 500 steps were recorded.', className: 'failed' }));
    prev.disabled = at === 0;
    next.disabled = at === steps.length - 1;
    output.replaceChildren();
    logs.filter(l => l.after <= at).forEach(l => line(l.text, l.cls));
    if (!output.childElementCount) line('No output at this step.', 'state');
  };
  const start = trace => {
    clear();
    output.replaceChildren();
    logs = [];
    cut = false;
    if (trace) traced = editor.value;
    busy(true);
    stopButton.focus();
    const ops = [];
    let result;
    active = run(editor.value, event => {
      if (event.type === 'step') return steps.push(event.step);
      if (event.type === 'op') return ops.push(event.op);
      if (event.type === 'factory') { result = event.result; return; }
      if (event.type === 'limit') { cut = true; return; }
      if (event.type === 'log') {
        if (trace) logs.push({ text: event.text, cls: 'log', after: cut ? Infinity : steps.length });
        return line(event.text, 'log');
      }
      if (event.type === 'error') line(`${KINDS[event.kind]}: ${event.text}`, 'failed');
      else if (event.type === 'stopped') line('Stopped.', 'state');
      else if (!output.childElementCount) line('Finished with no output.', 'state');
      const hadFocus = document.activeElement === stopButton;
      busy(false);
      showFactory(factory, ops, event.type === 'done' ? result : undefined, trace);
      if (hadFocus) (trace ? traceButton : runButton).focus();
      if (!trace) return;
      if (event.type === 'error') logs.push({ text: `${KINDS[event.kind]}: ${event.text}`, cls: 'failed', after: Math.max(steps.length - 1, 0) });
      if (steps.length) {
        go(0);
      }
    }, trace);
  };
  runButton.addEventListener('click', () => start(false));
  traceButton.addEventListener('click', () => start(true));
  prev.addEventListener('click', () => go(at - 1));
  next.addEventListener('click', () => go(at + 1));
  stopButton.addEventListener('click', () => active?.stop());
  main.querySelector('#reset').addEventListener('click', async () => {
    clear();
    await repo.clearDraft(current.id);
    editor.value = current.starterCode;
    predict.value = '';
  });
}

document.getElementById('skip').addEventListener('click', e => { e.preventDefault(); main.focus(); });
addEventListener('hashchange', async () => { await render(); main.focus(); });
try {
  const res = await fetch('data/lessons.json');
  if (!res.ok) throw new Error(res.status);
  ({ lessons } = await res.json());
  const more = await fetch('data/factory.json');
  if (!more.ok) throw new Error(more.status);
  lessons = [...lessons, ...(await more.json()).lessons.map(l => ({ ...l, factory: true }))];
  const stock = await fetch('data/warehouse.json');
  if (!stock.ok) throw new Error(stock.status);
  lessons = [...lessons, ...(await stock.json()).lessons.map(l => ({ ...l, warehouse: true }))];
  await render();
} catch {
  main.innerHTML = '<p>Lessons could not load. Start a local server in the project folder, then reload.</p>';
}
