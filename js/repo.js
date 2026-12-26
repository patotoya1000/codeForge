// The only place that holds learner data. Methods are async so a server can replace this later.
// Phase 1: sample states held in memory, so a refresh restores them.
const learnerId = 'local';
const sample = { variables: 'passed', 'data-types': 'failed', operators: 'in_progress', 'filter-map': 'locked' };
const progress = new Map(Object.entries(sample).map(([lessonId, state]) =>
  [lessonId, { learnerId, lessonId, state }]));
const drafts = new Map();

export const repo = {
  async getProgress(lessonId) {
    return progress.get(lessonId) ?? { learnerId, lessonId, state: 'not_started' };
  },
  async getDraft(lessonId) { return drafts.get(lessonId); },
  async saveDraft(lessonId, draft) { drafts.set(lessonId, { learnerId, lessonId, ...draft }); },
  async clearDraft(lessonId) { drafts.delete(lessonId); },
};
