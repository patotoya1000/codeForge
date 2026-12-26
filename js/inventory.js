// Rules for a product record. TODAY is fixed so results are repeatable.
export const TODAY = '2026-06-15';
const realDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);

export function check(records) {
  const seen = new Set();
  return records.map(r => {
    const problems = ['id', 'name', 'type', 'status', 'location'].filter(k => typeof r[k] !== 'string' || !r[k]).map(k => `missing ${k}`);
    if (seen.has(r.id)) problems.push('duplicate id');
    seen.add(r.id);
    if (!Number.isInteger(r.quantity) || r.quantity < 0) problems.push('quantity must be a whole number, 0 or more');
    for (const k of ['productionDate', 'expiryDate']) if (!realDate(r[k])) problems.push(`${k} must be a real YYYY-MM-DD date`);
    if (realDate(r.productionDate) && realDate(r.expiryDate) && r.expiryDate < r.productionDate) problems.push('expires before it was made');
    // A product is still good on its expiry date.
    const state = problems.length ? 'QUARANTINE' : r.expiryDate < TODAY ? 'EXPIRED' : r.quantity === 0 ? 'EMPTY' : 'OK';
    return { record: r, problems, state };
  });
}
