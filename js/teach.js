// Teaching the lesson data already holds: a skippable prediction, stepped hints, and the explanation after a pass.
const make = (tag, text = '', cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });

export function mountHints(details, hints) {
  const list = make('ol', '', 'hint-list'), more = make('button', 'Show another hint');
  let shown = 0;
  const next = () => {
    list.append(make('li', hints[shown++]));
    more.hidden = shown >= hints.length;
  };
  more.addEventListener('click', next);
  next();
  details.replaceChildren(details.querySelector('summary'), list, more);
}

export function explain(lesson) {
  const out = [];
  if (lesson.explanation) out.push(make('p', `Why it works: ${lesson.explanation}`, 'verdict-why'));
  if (lesson.variation) {
    const link = make('a', `Try a variation: ${lesson.variation.task}`, 'verdict-next');
    link.href = `#lesson-${lesson.id}~v`;
    out.push(link);
  }
  return out;
}

// Asks once per visit, before a run that starts with an empty prediction box.
export function askBeforeRun(main, prompt) {
  const $ = s => main.querySelector(s);
  const dialog = make('dialog', '', 'ask'), input = make('input');
  const run = make('button', 'Run'), skip = make('button', 'Skip');
  input.autocomplete = 'off';
  input.setAttribute('aria-label', prompt);
  dialog.setAttribute('aria-label', 'Before it runs');
  dialog.append(make('h2', 'Before it runs'), make('p', prompt), input, run, skip);
  main.append(dialog);
  let asked = false;
  const start = guess => {
    const box = $('#predict');
    box.value = guess;
    box.dispatchEvent(new Event('input'));
    dialog.close();
    $('#play').click();
  };
  run.addEventListener('click', () => start(input.value));
  input.addEventListener('keydown', e => { if (e.key === 'Enter') start(input.value); });
  skip.addEventListener('click', () => start(''));
  $('#play').addEventListener('click', e => {
    if (asked || $('#predict').value.trim() || $('#step-badge').textContent !== '0 / 0') return;
    asked = true;
    e.stopImmediatePropagation();
    dialog.showModal();
  }, true);
}
