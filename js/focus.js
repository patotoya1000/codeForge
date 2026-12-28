// Focus layout (pilot): side sheets for Learn and Hint, a prediction prompt and a code drawer.
const make = (tag, text = '', cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });

export function mountFocus(main, editor) {
  const $ = s => main.querySelector(s);
  const studio = $('.studio');
  studio.classList.add('focus');

  const sheet = (cls, title, ...content) => {
    const d = make('dialog', '', cls), close = make('button', 'Close');
    close.addEventListener('click', () => d.close());
    d.setAttribute('aria-label', title);
    d.append(make('h2', title), ...content, close);
    main.append(d);
    return d;
  };
  const bar = make('div', '', 'focus-bar');
  const button = (text, run) => { const b = make('button', text); b.addEventListener('click', run); bar.append(b); return b; };
  const guide = $('#guide'), hint = $('#guide + details');
  for (const [name, part] of [['Learn', guide], ['Hint', hint]]) {
    const d = sheet('sheet', name, part);
    button(name, () => { part.open = true; d.showModal(); });
  }

  const code = $('.panel.code');
  const toggle = button('', () => show(code.hidden));
  const strip = make('pre', '', 'focus-line');
  const lineNow = () => { strip.textContent = editor.line ? `${editor.line}  ${editor.value.split('\n')[editor.line - 1].trim()}` : 'Press Play to see the running line.'; };
  const show = open => {
    code.hidden = !open;
    strip.hidden = open;
    studio.classList.toggle('code-closed', !open);
    toggle.textContent = open ? 'Hide code' : 'Show code';
    toggle.setAttribute('aria-expanded', open);
    lineNow();
  };
  const shut = make('button', 'Close code', 'focus-close');
  shut.addEventListener('click', () => show(false));
  code.querySelector('.pane-head').append(shut);
  const wide = () => matchMedia('(min-width: 901px)').matches;
  studio.before(bar);
  const compare = make('p', '', 'focus-compare');
  compare.id = 'compare';
  $('#printed').before(compare, strip);
  new MutationObserver(lineNow).observe($('#caption'), { childList: true });
  show(wide());
  $('#full').addEventListener('click', () => {
    if (!document.body.classList.contains('full')) document.exitFullscreen?.().catch(() => {});
    else document.documentElement.requestFullscreen?.().catch(() => {});
  });

  // Ask for the prediction when a new run starts, instead of keeping the box on screen.
  const run = make('button', 'Run'), skip = make('button', 'Skip');
  const ask = sheet('ask', 'Before it runs', $('.guess'), run, skip);
  let go = false;
  const start = () => { ask.close(); go = true; $('#play').click(); go = false;
    if (wide()) { show(false); $('.plant').scrollIntoView(); }
  };
  run.addEventListener('click', start);
  skip.addEventListener('click', () => { const p = $('#predict'); p.value = ''; p.dispatchEvent(new Event('input')); start(); });
  $('#play').addEventListener('click', e => {
    if (go || $('#step-badge').textContent !== '0 / 0') return;
    e.stopImmediatePropagation();
    compare.textContent = '';
    ask.showModal();
  }, true);
  $('#reset').addEventListener('click', () => { compare.textContent = ''; });
}
