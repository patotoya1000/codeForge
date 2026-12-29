import { repo } from './repo.js';
import { mountStudio } from './studio.js';

const main = document.getElementById('main');
const LABELS = { not_started: 'Not started', in_progress: 'In progress', passed: 'Passed', failed: 'Failed', locked: 'Locked' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const badge = state => `<span class="state ${state}">${LABELS[state]}</span>`;
let lessons = [];
let regions = [];
let turn = 0;
let active;

const VISUAL_BADGE = {
  boxes: 'Boxes', types: 'Types', switch: 'Switch', carousel: 'Loop', function: 'Machine',
  rooms: 'Scope', refs: 'Refs', robot: 'Robot', pipeline: 'Pipeline', machine: 'forEach',
  flow: 'Errors', inspect: 'Inspector', async: 'Async', dom: 'Live DOM', blueprint: 'Class',
};

async function home() {
  const states = [];
  const items = await Promise.all(lessons.map(async (l, i) => {
    const { state } = await repo.getProgress(l.id, l.contentVersion);
    states[i] = state;
    const num = l.factory || l.warehouse || l.shipping || l.errors || l.lab ? '' : `${i + 1}. `;
    const name = `${num}${esc(l.title)}`;
    const concepts = (l.concepts ?? []).slice(0, 3).map(c => `<span class="tag">${esc(c)}</span>`).join('');
    const vTag = VISUAL_BADGE[l.visual] ?? (l.bolt ? 'Robot' : l.shipping ? 'Shipping' : l.warehouse ? 'Warehouse' : '');
    let dots = '';
    if (l.activities?.length) {
      const pStates = await Promise.all(l.activities.map((_, k) => repo.getProgress(`${l.id}~${k + 1}`, l.contentVersion)));
      dots = `<span class="act-dots" aria-label="Practice problems">${l.activities.map((a, k) =>
        `<a class="dot ${pStates[k].state === 'passed' ? 'done' : ''}" href="#lesson-${l.id}~${k + 1}" title="${esc(a.title)}">${pStates[k].state === 'passed' ? '✓' : '○'} ${esc(a.title)}</a>`
      ).join('')}</span>`;
    }
    return `<li class="card-${state}">
      <div class="card-top">${vTag ? `<span class="vis-pill">${esc(vTag)}</span>` : ''}${badge(state)}</div>
      <div class="card-title">${state === 'locked' ? name : `<a href="#lesson-${l.id}">${name}</a>`}</div>
      ${concepts ? `<div class="card-tags">${concepts}</div>` : ''}
      ${dots}
    </li>`;
  }));
  const basics = items.filter((_, i) => !lessons[i].factory && !lessons[i].warehouse && !lessons[i].shipping && !lessons[i].errors && !lessons[i].lab);
  const shelves = items.filter((_, i) => lessons[i].warehouse && !lessons[i].shipping);
  const line = items.filter((_, i) => lessons[i].factory);
  const quality = items.filter((_, i) => lessons[i].errors);
  const lab = items.filter((_, i) => lessons[i].lab);
  const dock = items.filter((_, i) => lessons[i].shipping);
  const passed = states.filter(s => s === 'passed').length;
  const nextIdx = states.findIndex(s => s === 'in_progress' || s === 'failed');
  const firstTodo = nextIdx !== -1 ? nextIdx : states.findIndex(s => s === 'not_started');
  const nextLesson = firstTodo !== -1 ? lessons[firstTodo] : null;
  const shelf = await repo.getWarehouse();
  // One card per area, in Farm-to-Market order. Every lesson stays open.
  const stateOf = new Map(lessons.map((l, i) => [l.id, { l, state: states[i] }]));
  const cards = regions.map((r, n) => {
    const own = r.lessonIds.map(id => stateOf.get(id)).filter(Boolean);
    const done = own.filter(x => x.state === 'passed').length;
    const next = own.find(x => x.state === 'in_progress' || x.state === 'failed') ?? own.find(x => x.state === 'not_started');
    return `<li class="region${done === own.length ? ' region-done' : ''}">
      <p class="region-step">Stop ${n + 1} · ${esc(r.section)}</p>
      <h3>${esc(r.place)}</h3>
      <p>${esc(r.summary)}</p>
      <label>${done} of ${own.length} passed<progress max="${own.length}" value="${done}"></progress></label>
      <p class="region-links">${next ? `<a href="#lesson-${next.l.id}">${next.state === 'not_started' ? 'Start' : 'Continue'}: ${esc(next.l.title)}</a>` : '<span>✓ Complete</span>'}
      <button type="button" data-region="${n}">All lessons</button></p>
    </li>`;
  }).join('');
  return `<section class="world-hero">
    <div>
      <h1>Fruit Factory</h1>
      <p>Predict what the code will do, then run and inspect it live.</p>
      ${nextLesson ? `<p class="hero-cta"><a class="cta-btn" href="#lesson-${nextLesson.id}">${states[firstTodo] === 'not_started' ? 'Start next' : 'Continue'}: ${esc(nextLesson.title)} →</a></p>`
        : `<p class="hero-done">✓ All ${lessons.length} stations completed!</p>`}
    </div>
    <div class="hero-progress panel">
      <div class="prog-head"><strong>Overall Progress</strong><span>${passed} / ${lessons.length}</span></div>
      <label><span class="skip">Passed ${passed} of ${lessons.length}</span><progress max="${lessons.length}" value="${passed}"></progress></label>
      ${shelf ? `<p class="state">Saved shelves: ${shelf.records.length} products.</p>` : ''}
    </div>
  </section>
  ${repo.isSaving() ? '' : '<p role="alert">This browser is not saving progress.</p>'}
  ${cards ? `<h2>Farm to Market</h2><ol class="regions">${cards}</ol>` : ''}
  <h2>Basics</h2><ol class="line">${basics.join('')}</ol>
  <h2>Production line</h2><ul class="line">${line.join('')}</ul>
  <h2>Warehouse</h2><ul class="line">${shelves.join('')}</ul>
  <h2>Shipping dock</h2><ul class="line">${dock.join('')}</ul>
  <h2>Quality control</h2><ul class="line">${quality.join('')}</ul>
  <h2>Async lab</h2><ul class="line">${lab.join('')}</ul>`;
}

const coverage = () => `<h1>Curriculum</h1><div class="panel"><table>
<tr><th>Topic</th><th>Where it is taught</th></tr>
<tr><td>Variables, types, operators, conditions, loops</td><td>Fruit Factory</td></tr>
<tr><td>Functions, scope, arrays, objects, filter, map</td><td>Fruit Factory</td></tr>
<tr><td>Errors: throw, try, catch, finally</td><td>Quality control</td></tr>
<tr><td>Arrays: find, reduce; Map, Set; destructuring, spread</td><td>Warehouse</td></tr>
<tr><td>Picking, checking and deducting orders</td><td>Shipping dock</td></tr>
<tr><td>Timers, promises, async, fetch</td><td>Async lab</td></tr>
<tr><td>DOM, events, forms</td><td>Async lab</td></tr>
<tr><td>Classes, this, inheritance</td><td>Async lab</td></tr>
<tr><td>JSON and localStorage, while, closures, modules</td><td>Later</td></tr></table></div>`;

const limits = () => `<h1>Known limitations</h1><div class="panel"><ul>
<li>Only a small part of JavaScript runs. Runs stop after 2 seconds or 200 lines of output.</li><li>Passing compares printed output only, so typing the answers directly would also pass.</li><li>Trace records up to 500 steps. It marks shared objects only between variables, not objects nested inside other values.</li><li>Very large memory use can still slow or crash the tab.</li><li>Progress is saved in this browser only. Clearing site data removes it, so export a backup.</li><li>There are no accounts.</li></ul></div>`;

const saved = () => `<h1>Saved data</h1><div class="panel">
<p><button id="export">Export backup</button></p>
<p><label>Import backup (replaces current data) <input id="import" type="file" accept=".json"></label></p>
<p><button id="wipe">Erase all progress</button></p><p id="note" role="status"></p></div>`;

function wireSaved() {
  const $ = s => main.querySelector(s);
  $('#export').addEventListener('click', async () => {
    const url = URL.createObjectURL(new Blob([await repo.exportData()], { type: 'application/json' }));
    Object.assign(document.createElement('a'), { href: url, download: 'codelab-backup.json' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  $('#import').addEventListener('change', async e => {
    const file = e.target.files[0];
    if (file) $('#note').textContent = await repo.importData(await file.text()) ? 'Backup imported.' : 'That file is not a CodeLab backup. Nothing changed.';
  });
  // A second click confirms, so one slip does not erase anything.
  $('#wipe').addEventListener('click', async e => {
    if (e.target.dataset.sure) { await repo.reset(); delete e.target.dataset.sure; e.target.textContent = 'Erase all progress'; $('#note').textContent = 'Erased.'; }
    else { e.target.dataset.sure = '1'; e.target.textContent = 'Click again to erase'; }
  });
}

async function lesson(l) {
  const { state } = await repo.getProgress(l.id);
  return state === 'locked' ? `<h1>${esc(l.title)}</h1><p>This lesson is locked. <a href="#home">Back to lessons</a></p>` : `<h1>${esc(l.title)}</h1>`;
}

async function render() {
  const mine = ++turn;
  const route = location.hash.slice(1) || 'home';
  const [base, practice] = route.split('~');
  const current = lessons.find(l => `lesson-${l.id}` === base);
  const pages = { home, coverage, limits, saved };
  const html = current ? await lesson(current) : await (pages[route] ?? home)();
  if (mine !== turn) return;
  active?.discard();
  active = undefined;
  main.innerHTML = html;
  document.querySelectorAll('nav a').forEach(a =>
    a.toggleAttribute('aria-current', false) || (a.hash === `#${route}` && a.setAttribute('aria-current', 'page')));
  if (route === 'saved') wireSaved();
  // The lesson lists follow the cards in the same order; a button scrolls, because the address routes pages.
  main.querySelectorAll('[data-region]').forEach(button => button.addEventListener('click', () => {
    const heading = [...main.querySelectorAll('.regions ~ h2')][Number(button.dataset.region)];
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView();
  }));
  document.title = `${main.querySelector('h1').textContent} | CodeLab`;
  main.classList.remove('running');
  if (current && main.querySelector('p') === null) active = mountStudio(main, current, repo, lessons, practice === 'v' ? practice : Number(practice));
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
  const dock = await fetch('data/shipping.json');
  if (!dock.ok) throw new Error(dock.status);
  lessons = [...lessons, ...(await dock.json()).lessons.map(l => ({ ...l, warehouse: true, shipping: true }))];
  const faults = await fetch('data/errors.json');
  if (!faults.ok) throw new Error(faults.status);
  lessons = [...lessons, ...(await faults.json()).lessons.map(l => ({ ...l, errors: true }))];
  const waiting = await fetch('data/async.json');
  if (!waiting.ok) throw new Error(waiting.status);
  lessons = [...lessons, ...(await waiting.json()).lessons.map(l => ({ ...l, lab: true }))];
  const extra = await fetch('data/activities.json');
  if (!extra.ok) throw new Error(extra.status);
  const practice = await extra.json();
  lessons = lessons.map(l => ({ ...l, activities: practice[l.id] }));
  // The cards are an extra: the lesson lists still load without them.
  const map = await fetch('data/world-map.json').catch(() => null);
  if (map?.ok) regions = (await map.json().catch(() => ({}))).regions ?? [];
  await render();
} catch {
  main.innerHTML = '<p>Lessons could not load. Start a local server in the project folder, then reload.</p>';
}
