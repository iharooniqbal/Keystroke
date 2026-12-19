"use strict";
/* Builds the text you type: random words, lessons for chosen keys, code and drills for weak keys. */
const LESSON_KEYS = ["asdfjkl", "gh", "ei", "ro", "tu", "nm", "cw", "pyb", "vqx", "z"];
const LESSONS = LESSON_KEYS.map((_, i) => {
  const keys = LESSON_KEYS.slice(0, i + 1).join("");
  return {id: i + 1, keys, name: i === 0 ? "Home row" : "Add " + LESSON_KEYS[i].split("").join(", ").toUpperCase()};
});
function pseudoWord(letters, r) {
  const n = 3 + Math.floor(r() * 3); let w = "";
  for (let i = 0; i < n; i++) w += letters[Math.floor(r() * letters.length)];
  return w;
}
function wordsText(n, r = Math.random, punct = false) {
  let w = Array.from({length: n}, () => pick(WORDS, r));
  if (punct) {
    let cap = true;
    w = w.map((x, i) => {
      let y = cap ? x[0].toUpperCase() + x.slice(1) : x; cap = false;
      if (i < n - 1) { const p = r(); if (p < 0.08) { y += "."; cap = true; } else if (p < 0.16) y += ","; }
      return y;
    });
    w[w.length - 1] += ".";
  }
  return w.join(" ");
}
function lessonText(letters, n = 30, r = Math.random) {
  const set = new Set(letters), pool = WORDS.filter(w => w.length >= 3 && [...w].every(c => set.has(c)));
  const useWords = pool.length >= 8;
  return Array.from({length: n}, () => useWords && r() < 0.8 ? pick(pool, r) : pseudoWord([...set], r)).join(" ");
}
function drillText(keys, n = 30, r = Math.random) {
  const letters = keys.filter(k => /[a-z]/.test(k));
  if (!letters.length) return Array.from({length: n}, () => keys.length ? pick(keys, r).repeat(3) : pseudoWord("asdf", r)).join(" ");
  const pool = WORDS.filter(w => letters.some(k => w.includes(k)));
  return Array.from({length: n}, () => pool.length && r() < 0.75 ? pick(pool, r) : pseudoWord(letters.concat("aeiou".split("").slice(0, 2)), r)).join(" ");
}
function codeText(lang, r = Math.random) {
  const pool = SNIPPETS.filter(s => lang === "All" || s.lang === lang);
  return pick(pool.length ? pool : SNIPPETS, r).text;
}
const cleanCustom = t => t.replace(/\s+/g, " ").trim().slice(0, 600);
