"use strict";
/* Speed and accuracy. WPM follows the usual rule: 5 characters = 1 word. */
const minutes = ms => Math.max(ms, 1) / 6e4;
function summarize(run) {
  const start = run.start ?? 0, ms = (run.end ?? start) - start, cc = correctChars(run);
  const acc = run.strokes ? (run.strokes - run.mistakes) / run.strokes : 1;
  return {ms, secs: ms / 1000, chars: run.typed.length, correct: cc, strokes: run.strokes, mistakes: run.mistakes,
    wpm: run.strokes ? cc / 5 / minutes(ms) : 0, raw: run.strokes ? run.strokes / 5 / minutes(ms) : 0, acc: Math.round(acc * 1000) / 10};
}
function weakKeys(keys, minTries = 3, limit = 5) {
  return Object.entries(keys).filter(([k, s]) => k.length === 1 && s.hits + s.misses >= minTries && s.misses > 0)
    .map(([k, s]) => ({k, n: s.hits + s.misses, rate: s.misses / (s.hits + s.misses)}))
    .sort((a, b) => b.rate - a.rate || b.n - a.n).slice(0, limit);
}
function mergeKeys(total, run) {
  Object.entries(run).forEach(([k, s]) => { const t = total[k] || (total[k] = {hits: 0, misses: 0}); t.hits += s.hits; t.misses += s.misses; });
  return total;
}
