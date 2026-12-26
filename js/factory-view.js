const el = (tag, text = '', className = '') => Object.assign(document.createElement(tag), { textContent: text, className });

function station(title, chips, note) {
  const box = el('section', '', 'station');
  box.append(el('h3', title));
  chips.forEach(([text, cls], i) => {
    const chip = el('span', text, `chip ${cls ?? ''}`);
    chip.style.animationDelay = `${i * 120}ms`;
    box.append(chip);
  });
  if (note) box.append(el('p', note, 'state'));
  return box;
}

// Everything drawn here comes from what the learner's code actually did.
export function showFactory(host, ops, result, traced) {
  host.replaceChildren();
  if (!result) return host.append(el('p', 'No result: the code did not finish.', 'failed'));
  if (!result.batch && !result.output && !ops.length) return host.append(el('p', 'Nothing to show. Use arrays named batch and output, or call filter, map or forEach.', 'state'));
  if (traced) host.append(el('p', 'The factory shows the final result of the run, not the current trace step.', 'state'));
  if (result.batch) host.append(station('Receiving (batch)', result.batch.map(f => [f.text]), result.batch.length ? '' : 'The batch is empty.'));
  for (const op of ops) {
    if (!op) { host.append(el('p', 'More machine calls ran than are shown.', 'state')); continue; }
    const chips = op.rows.map(r => op.method === 'filter'
      ? [`${r.input}: ${r.result ? 'accepted' : 'rejected'}`, r.result ? 'ok' : 'no']
      : op.method === 'map' ? [`${r.input} → ${r.result}`] : [`${r.input}: visited`]);
    const note = op.total === 0 ? 'No items reached this machine.'
      : op.total > op.rows.length ? `${op.total} items; first ${op.rows.length} shown.`
      : op.method === 'forEach' ? 'forEach returns undefined, not a new array.' : '';
    host.append(station(`Machine: ${op.method}`, chips, note));
  }
  if (result.output) {
    host.append(station(`Output (${result.total} ${result.total === 1 ? 'item' : 'items'})`, result.output.map(t => [t, 'ok']), result.total ? '' : 'Zero products. The line is idle.'));
    const left = (result.batch ?? []).filter(f => !f.inOutput);
    if (left.length && left.length < result.batch.length) host.append(station('Batch items not in output', left.map(f => [f.text, 'no'])));
  } else host.append(el('p', 'No output array was made.', 'state'));
}
