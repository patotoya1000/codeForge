// DOM & Events live mini-screen preview + compact event-flow canvas strip.
export function paintDomView({ ctx, prepCanvas, W, step, domHost, textHost, hits, make }) {
  const dom = step?.dom ?? { title: 'Closed', count: '0', list: [], input: '', action: null };
  const act = dom.action;

  // 1. Compact DOM event-flow banner on <canvas> (keeps <canvas> visible and shows event wiring)
  prepCanvas(W, 64);
  hits.length = 0;
  const box = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const say = (t, x, y, c = '#fff', size = 10) => {
    ctx.fillStyle = c;
    ctx.font = `bold ${size}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(t, Math.round(x), Math.round(y));
    ctx.textAlign = 'left';
  };

  box('#14202b', 0, 0, W, 64);
  const stage1 = act ? `${act.type} ${act.target}` : step ? 'code runs' : 'ready';
  const stage2 = act?.type === 'input' ? 'input value'
    : act?.reloaded ? 'RELOADED!'
    : act?.heard === true ? 'listener ran'
    : act?.heard === false ? 'no listener'
    : 'DOM ready';
  const stage3 = `#title="${dom.title}"`;

  const nodes = [
    ['USER / SCRIPT', stage1, 8, 104, act ? '#38bdf8' : '#5b7083'],
    ['EVENT HANDLER', stage2, 128, 104, act?.reloaded ? '#ff5a52' : act?.heard ? '#3dd68c' : '#5b7083'],
    ['LIVE SCREEN', stage3.slice(0, 14), 248, 104, '#ffd62e'],
  ];
  for (const [label, sub, x, w, border] of nodes) {
    box(border, x, 10, w, 44);
    box('#22303c', x + 2, 12, w - 4, 40);
    say(label, x + w / 2, 26, '#9fb3c8', 8);
    say(sub, x + w / 2, 43, '#fff', 10);
    hits.push({ x, y: 10, text: `${label}: ${sub}` });
  }
  box('#8fa3ad', 114, 31, 12, 2);
  box('#8fa3ad', 234, 31, 12, 2);

  // 2. Interactive-look HTML Mini-Browser card inside #dom-stage
  domHost.hidden = false;
  const statusText = !step ? 'Ready — press Play'
    : act?.reloaded ? 'Page reloaded! Call event.preventDefault()'
    : act?.type === 'input' ? `Typed "${act.value}" into ${act.target}`
    : act?.heard === true ? `Handled ${act.type} on ${act.target}`
    : act?.heard === false ? `Ignored ${act.type} on ${act.target} (no listener)`
    : 'Script updated DOM';
  const statusCls = act?.reloaded ? 'is-bad' : act?.heard === true ? 'is-ok' : '';

  domHost.replaceChildren();
  const chrome = make('div', '', 'dom-chrome');
  chrome.append(
    make('span', 'codelab://fruit-stand', 'dom-url'),
    make('span', statusText, `dom-status ${statusCls}`)
  );

  const body = make('div', '', 'dom-body');
  const signRow = make('div', '', 'dom-sign-row');
  const titleEl = make('div', '', 'dom-title-box');
  titleEl.append(make('span', '#title', 'dom-id'), make('strong', dom.title || '(empty)'));
  if (dom.title !== 'Closed') titleEl.classList.add('is-updated');

  const countEl = make('div', '', 'dom-count-box');
  countEl.append(make('span', '#count', 'dom-id'), make('strong', dom.count || '0'));
  if (act?.target === '#add' && act?.heard) countEl.classList.add('is-updated');
  signRow.append(titleEl, countEl);

  const formRow = make('div', '', 'dom-form-row');
  const inputBox = make('div', '', `dom-input-box${act?.type === 'input' ? ' is-active' : ''}`);
  inputBox.append(make('span', '#fruit', 'dom-id'), make('span', dom.input || '(empty)', dom.input ? '' : 'dom-placeholder'));
  const addBtn = make('div', '', `dom-btn-box${act?.type === 'click' && act?.target === '#add' ? ' is-pressed' : ''}`);
  addBtn.append(make('span', '#add', 'dom-id'), make('span', 'Add'));
  const submitTag = make('div', '', `dom-btn-box${act?.type === 'submit' ? ' is-pressed' : ''}`);
  submitTag.append(make('span', '#form', 'dom-id'), make('span', 'Submit'));
  formRow.append(inputBox, addBtn, submitTag);

  const listBox = make('div', '', 'dom-list-box');
  listBox.append(make('span', '#list', 'dom-id'));
  const ul = make('ul', '', 'dom-items');
  if (dom.list.length) ul.append(...dom.list.map(item => make('li', item)));
  else ul.append(make('li', '(empty)', 'dom-placeholder'));
  listBox.append(ul);

  body.append(signRow, formRow, listBox);
  domHost.append(chrome, body);

  // 3. Accessible text mirror
  const summary = [
    ['Screen #title', dom.title || '(empty)'],
    ['Screen #count', dom.count || '0'],
    ['Input #fruit', dom.input || '(empty)'],
    ['Screen #list', dom.list.join(', ') || '(empty)'],
    ['Status', statusText],
  ];
  textHost.replaceChildren(...summary.map(([k, v]) => make('li', `${k}: ${v}`)));
}
