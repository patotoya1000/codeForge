const el = (tag, text, cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });

export function showStep(host, steps, i, code) {
  const s = steps[i];
  const where = s.line ? `line ${s.line}: ${code.split('\n')[s.line - 1].trim()}` : '';
  const title = s.note ? `${s.note}${where ? ` (${where})` : ''}` : `Next to run, ${where}`;
  host.replaceChildren(el('p', `Step ${i + 1} of ${steps.length}. ${title}`));
  const before = new Map((steps[i - 1]?.scopes ?? []).flatMap(f => f.vars.map(v => [`${f.label}.${v.name}`, v.value])));
  const refs = new Map();
  for (const f of s.scopes) {
    const table = document.createElement('table');
    table.append(el('caption', f.label));
    const head = table.insertRow();
    ['Name', 'Value', 'Type'].forEach(h => head.append(el('th', h)));
    for (const v of f.vars) {
      const old = before.get(`${f.label}.${v.name}`);
      const row = table.insertRow();
      row.append(el('td', v.name), el('td', v.value + (old !== undefined && old !== v.value ? ' (changed)' : '')), el('td', v.type));
      if (v.ref) refs.set(v.ref, [...(refs.get(v.ref) ?? []), v.name]);
    }
    if (f.vars.length) host.append(table);
  }
  for (const [ref, names] of refs) {
    if (names.length > 1) host.append(el('p', `${names.join(' and ')} refer to the same object #${ref}.`));
  }
  if (s.hidden.length) host.append(el('p', `Not accessible here: ${s.hidden.join(', ')}.`, 'state'));
}
