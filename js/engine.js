"use strict";
/* The typing run: records every keystroke against the target text. */
function createRun(text) {
  return {text, pos: 0, typed: [], mistakes: 0, strokes: 0, start: null, end: null, keys: {}};
}
function press(run, ch, now) {
  if (run.end !== null || run.pos >= run.text.length) return null;
  if (run.start === null) run.start = now;
  const expected = run.text[run.pos], ok = ch === expected, k = baseKey(expected);
  const s = run.keys[k] || (run.keys[k] = {hits: 0, misses: 0});
  run.strokes++;
  if (ok) s.hits++; else { s.misses++; run.mistakes++; }
  run.typed.push(ch); run.pos++;
  if (run.pos >= run.text.length) run.end = now;
  return {ok, done: run.end !== null};
}
function backspace(run) {
  if (run.end !== null || run.pos === 0) return false;
  run.pos--; run.typed.pop();          // the mistake stays counted: accuracy is honest
  return true;
}
const correctChars = run => run.typed.reduce((n, c, i) => n + (c === run.text[i] ? 1 : 0), 0);
function stop(run, now) { if (run.end === null) run.end = now; return run; }
