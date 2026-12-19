"use strict";
/* Saves history, per-key statistics, lesson progress and settings in the browser. */
const KEY = "keystroke:v1";
let memory = null;
const blank = () => ({history: [], keys: {}, lessons: {}, settings: {mode: "time", secs: 30, words: 25, punct: false, lesson: 1, lang: "Python", custom: "", keyboard: true}});
function load() {
  try { const t = localStorage.getItem(KEY); if (t) { const s = JSON.parse(t); return {...blank(), ...s, settings: {...blank().settings, ...(s.settings || {})}}; } } catch (e) { /* ignore */ }
  return memory || blank();
}
function save(s) { memory = s; try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
function addResult(S, entry) { S.history.push(entry); if (S.history.length > 200) S.history = S.history.slice(-200); }
const exportJSON = s => JSON.stringify(s, null, 2);
function importJSON(text) {
  const s = JSON.parse(text);
  if (!s || !Array.isArray(s.history) || typeof s.keys !== "object") throw new Error("This file is not a Keystroke backup.");
  return {...blank(), ...s, settings: {...blank().settings, ...(s.settings || {})}};
}
function bests(S) {
  const best = {};
  S.history.forEach(h => { if (!best[h.mode] || h.wpm > best[h.mode]) best[h.mode] = h.wpm; });
  return best;
}
