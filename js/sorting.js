// Works out which box each fruit is in at one step, from what the code really did.
export function sorting(steps, at, items, batch) {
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
