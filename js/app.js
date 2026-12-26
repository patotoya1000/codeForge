import { repo } from './repo.js';
import { mountStudio } from './studio.js';

const main = document.getElementById('main');
const LABELS = { not_started: 'Not started', in_progress: 'In progress', passed: 'Passed', failed: 'Failed', locked: 'Locked' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const badge = state => `<span class="state ${state}">${LABELS[state]} (sample)</span>`;
let lessons = [];
let turn = 0;
let active;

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
  return state === 'locked' ? `<h1>${esc(l.title)}</h1><p>This lesson is locked. <a href="#home">Back to lessons</a></p>` : `<h1>${esc(l.title)}</h1>`;
}

async function render() {
  const mine = ++turn;
  const route = location.hash.slice(1) || 'home';
  const current = lessons.find(l => `lesson-${l.id}` === route);
  const pages = { home, coverage, limits };
  const html = current ? await lesson(current) : await (pages[route] ?? home)();
  if (mine !== turn) return;
  active?.discard();
  active = undefined;
  main.innerHTML = html;
  document.querySelectorAll('nav a').forEach(a =>
    a.toggleAttribute('aria-current', false) || (a.hash === `#${route}` && a.setAttribute('aria-current', 'page')));
  document.title = `${main.querySelector('h1').textContent} | CodeLab`;
  if (current && main.querySelector('p') === null) active = mountStudio(main, current, repo, lessons);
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
