// Works out which box each fruit is in at one step, from what the code really did.
export function sorting(steps, at, items, batch, juice) {
  if (juice) {
    const call = items.find(i => i.method === 'map')?.call;
    if (!call) return null;
    const list = items.filter(i => i.call === call);
    const made = list.map((i, from) => ({ label: i.result, input: i.input, from, at: i.at, fresh: i.at === at })).filter(f => f.at <= at);
    return { juice: true, belt: list.map(i => i.input), accepted: made, rejected: [], current: made.find(f => f.fresh)?.from };
  }
  const call = items.find(i => i.method === 'filter')?.call;
  if (call) {
    const list = items.filter(i => i.call === call);
    const seen = list.filter(i => i.at <= at).map(i => ({ label: i.input, from: list.indexOf(i), ok: i.result, fresh: i.at === at }));
    return { belt: list.map(i => i.input), accepted: seen.filter(f => f.ok), rejected: seen.filter(f => !f.ok), current: seen.find(f => f.fresh)?.from };
  }
  if (!batch.length || !steps.some(s => s.idx !== undefined && s.out)) return null;
  const sources = [], rejected = [];
  let reached = 0, count = 0;
  for (let k = 0; k <= at; k++) {
    const { out, idx } = steps[k];
    // A new output entry was added by the statement that ran just before this step.
    for (; out && count < out.length; count++) sources.push({ from: steps[k - 1]?.idx, fresh: k === at });
    for (; idx !== undefined && reached < Math.min(idx, batch.length); reached++) {
      if (!sources.some(s => s.from === reached)) rejected.push({ label: batch[reached], from: reached, fresh: k === at });
    }
  }
  const accepted = (steps[at].out ?? steps.slice(0, at + 1).findLast(s => s.out)?.out ?? []).map((label, i) => ({ label, ...sources[i] }));
  const current = steps[at].idx < batch.length ? steps[at].idx : undefined;
  return { belt: batch, accepted, rejected, current };
}

// Conditions lesson: one fruit, moved by the word the code really printed.
export function readFruit(code) {
  if (/damaged\s*=\s*true/.test(code)) return 'Apple (damaged)';
  return /ripe\s*=\s*false/.test(code) ? 'Apple (unripe)' : 'Apple';
}
const decision = logs => logs.find(l => l.text === 'accept' || l.text === 'reject');
export function branch(code, logs, at) {
  const label = readFruit(code), d = decision(logs);
  const moved = d && d.at <= at ? [{ label, from: 0, fresh: d.at === at }] : [];
  return { branch: true, belt: [label], current: 0, accepted: d?.text === 'accept' ? moved : [], rejected: d?.text === 'reject' ? moved : [] };
}
export function judgeBranch(code, logs) {
  const d = decision(logs), want = readFruit(code) === 'Apple' ? 'accept' : 'reject';
  if (!d) return 'Nothing printed "accept" or "reject", so the fruit stayed in its crate.';
  return d.text === want ? `Clean shift: ${want} was the right call.` : `This fruit should be "${want}", but your code printed "${d.text}".`;
}

export function judgeJuice(items) {
  const list = items.filter(i => i.method === 'map');
  if (!list.length) return 'No map ran, so the juicer got nothing. Use batch.map(...).';
  const wrong = list.filter(i => i.result !== `${i.input.split(' (')[0]} juice`);
  return wrong.length ? `${wrong[0].input} came out as ${wrong[0].result}, not a juice named after it.` : 'Clean shift: every fruit became its juice.';
}
