// The only place that holds learner data. Methods are async so a server can replace this later.
const learnerId = 'local';
const KEY = 'codelab.v1';
const BAD_KEY = `${KEY}.unreadable`;
const MAX_ATTEMPTS = 200;
const empty = () => ({ schemaVersion: 1, progress: {}, drafts: {}, attempts: [], warehouse: null });
const isMap = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const valid = d => isMap(d) && d.schemaVersion === 1 && isMap(d.progress) && isMap(d.drafts) && Array.isArray(d.attempts);
let memory = empty();
let saving = true;

function read() {
  if (!saving) return memory;
  let text;
  try { text = localStorage.getItem(KEY); } catch { saving = false; return memory; }
  if (text === null) return empty();
  try { const data = JSON.parse(text); if (valid(data)) return data; } catch { /* handled below */ }
  // Keep the unreadable copy before anything writes over it.
  try { localStorage.setItem(BAD_KEY, text); localStorage.removeItem(KEY); } catch { saving = false; }
  return empty();
}
function write(data) {
  memory = data;
  try { localStorage.setItem(KEY, JSON.stringify(data)); saving = true; } catch { saving = false; }
}
function change(edit) { const data = read(); edit(data); write(data); }
const now = () => new Date().toISOString();

export const repo = {
  isSaving: () => { read(); return saving; },
  async getProgress(lessonId, contentVersion) {
    const p = read().progress[lessonId];
    if (!p) return { learnerId, lessonId, state: 'not_started' };
    return contentVersion && p.contentVersion !== contentVersion ? { ...p, state: 'in_progress' } : p;
  },
  async saveProgress(lessonId, contentVersion, state) {
    change(d => {
      const old = d.progress[lessonId];
      // A pass is kept until the lesson content changes.
      if (old?.state === 'passed' && old.contentVersion === contentVersion) return;
      d.progress[lessonId] = { learnerId, lessonId, contentVersion, state, updatedAt: now() };
    });
  },
  async addAttempt(attempt) {
    change(d => { d.attempts = [...d.attempts, { id: crypto.randomUUID(), learnerId, createdAt: now(), ...attempt }].slice(-MAX_ATTEMPTS); });
  },
  async getDraft(lessonId) { return read().drafts[lessonId]; },
  async saveDraft(lessonId, draft) { change(d => { d.drafts[lessonId] = { learnerId, lessonId, ...draft }; }); },
  async clearDraft(lessonId) { change(d => { delete d.drafts[lessonId]; }); },
  async getWarehouse() { return read().warehouse; },
  async saveWarehouse(records) { change(d => { d.warehouse = { learnerId, records, shipments: [], updatedAt: now() }; }); },
  async exportData() { return JSON.stringify(read(), null, 2); },
  async importData(text) {
    let data;
    try { data = JSON.parse(text); } catch { return false; }
    if (!valid(data)) return false;
    write(data);
    return true;
  },
  async reset() { write(empty()); },
};
