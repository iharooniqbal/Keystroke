"use strict";
/* Starts tests, reads the keyboard, runs the timer, saves results and switches screens. */
let S = load();
const ui = {run: null, result: null, timer: null, noSave: false, drill: false};
const app = $("#app");
const route = () => location.hash.replace(/^#\/?/, "") || "test";
const persist = () => { if (!save(S) && !persist.warned) { persist.warned = true; toast("Your browser blocks saving. Download a backup before you leave."); } };

function makeText() {
  const st = S.settings; ui.noSave = false;
  if (st.mode === "time") return wordsText(160, Math.random, st.punct);
  if (st.mode === "words") return wordsText(st.words, Math.random, st.punct);
  if (st.mode === "lesson") return lessonText(LESSONS.find(l => l.id === st.lesson).keys, 30);
  if (st.mode === "code") return codeText(st.lang);
  const c = cleanCustom(st.custom);
  if (c.length >= 10) return c;
  ui.noSave = true; return "Paste your own text in the box above, then press Use this text.";
}
function start(text) {
  clearInterval(ui.timer); ui.timer = null; ui.result = null;
  ui.run = createRun(text); ui.text = text;
}
function paintText() {
  const r = ui.run, box = $("#text"); if (!box) return;
  box.innerHTML = [...r.text].map((c, i) => {
    const cls = i < r.pos ? (r.typed[i] === c ? "ok" : "bad") : i === r.pos ? "cur" : "";
    return `<span class="${cls}">${c === "\n" ? "↵" : c === " " ? "&nbsp;" : esc(c)}</span>${c === "\n" ? "<br>" : ""}`;
  }).join("");
  const cur = box.querySelector(".cur");
  if (cur) box.scrollTop = Math.max(0, cur.offsetTop - box.clientHeight / 3);
  const kb = $("#kb"); if (kb) kb.innerHTML = S.settings.keyboard ? keyboardHTML(baseKey(r.text[r.pos]), S.keys) : "";
}
function paintLive() {
  const r = ui.run; if (!r || !$("#lt")) return;
  const now = performance.now(), el = r.start === null ? 0 : now - r.start, st = S.settings;
  const wpm = r.start === null ? 0 : correctChars(r) / 5 / minutes(el);
  $("#lw").textContent = Math.round(wpm);
  $("#la").textContent = (r.strokes ? Math.round((r.strokes - r.mistakes) / r.strokes * 100) : 100) + "%";
  if (st.mode === "time" && !ui.drill) { $("#lt").textContent = Math.max(0, Math.ceil(st.secs - el / 1000)); $("#ltl").textContent = "seconds"; }
  else { $("#lt").textContent = Math.round(r.pos / r.text.length * 100) + "%"; $("#ltl").textContent = "done"; }
}
function tick() {
  const r = ui.run, st = S.settings;
  if (r && r.start !== null && r.end === null && st.mode === "time" && !ui.drill && performance.now() - r.start >= st.secs * 1000) finish(r.start + st.secs * 1000);
  else paintLive();
}
function finish(endTime) {
  const r = ui.run; clearInterval(ui.timer); ui.timer = null;
  stop(r, endTime ?? performance.now());
  const sum = summarize(r), st = S.settings, mode = ui.drill ? "drill" : st.mode;
  const saved = !ui.noSave && sum.chars >= 10 && sum.ms >= 2000;
  const prevBest = bests(S)[mode] || 0, res = {sum, saved, isBest: saved && sum.wpm > prevBest && S.history.some(h => h.mode === mode), weak: weakKeys(r.keys, 2, 5), lesson: null};
  if (saved) {
    addResult(S, {ts: Date.now(), day: dayKey(dayNum()), mode, wpm: r1(sum.wpm), raw: r1(sum.raw), acc: sum.acc, secs: r1(sum.secs), chars: sum.chars});
    mergeKeys(S.keys, r.keys);
    if (mode === "lesson") {
      const rec = S.lessons[st.lesson] || (S.lessons[st.lesson] = {best: 0, passed: false});
      rec.best = Math.max(rec.best, r1(sum.wpm)); if (sum.acc >= 95) rec.passed = true; res.lesson = rec;
    }
    persist();
  }
  ui.result = res; render();
}
function onKey(ch) {
  const r = ui.run; if (!r || ui.result) return;
  const now = performance.now(), first = r.start === null, out = press(r, ch, now);
  if (!out) return;
  if (first) ui.timer = setInterval(tick, 100);
  paintText(); paintLive();
  if (out.done) finish(now);
}
function render() {
  const rt = route();
  document.querySelectorAll(".nav a").forEach(a => a.setAttribute("aria-current", String(a.dataset.r === rt)));
  if (rt === "lessons") app.innerHTML = lessonsView(S);
  else if (rt === "stats") app.innerHTML = statsView(S);
  else if (ui.result) app.innerHTML = resultView(ui.result);
  else {
    if (!ui.run) start(makeText());
    app.innerHTML = testView(S); paintText(); paintLive();
  }
  const f = app.querySelector("[autofocus]"); if (f) f.focus({preventScroll: true});
}
const fresh = () => { ui.drill = false; start(makeText()); render(); };
addEventListener("hashchange", () => { S.confirmReset = false; render(); });

app.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act, v = b.dataset.v, st = S.settings;
  if (a === "mode") { st.mode = v; persist(); fresh(); }
  else if (a === "secs") { st.secs = +v; persist(); fresh(); }
  else if (a === "words") { st.words = +v; persist(); fresh(); }
  else if (a === "usecustom") { st.custom = $("#cust").value; persist(); fresh(); }
  else if (a === "next") fresh();
  else if (a === "retry") { start(ui.text); render(); }
  else if (a === "drill") { const keys = weakKeys(ui.run.keys, 2, 5).map(w => w.k); ui.drill = true; ui.noSave = false; start(drillText(keys, 30)); render(); }
  else if (a === "startlesson") { st.mode = "lesson"; st.lesson = +v; persist(); location.hash = "#/"; fresh(); }
  else if (a === "backup") { download("keystroke-backup-" + dayKey(dayNum()) + ".json", exportJSON(S), "application/json"); toast("Backup downloaded"); }
  else if (a === "reset") { if (S.confirmReset) { S = blank(); persist(); ui.run = null; ui.result = null; } else S.confirmReset = true; render(); }
});
app.addEventListener("change", e => {
  const t = e.target, st = S.settings;
  if (t.id === "lesson") { st.lesson = +t.value; persist(); fresh(); }
  else if (t.id === "lang") { st.lang = t.value; persist(); fresh(); }
  else if (t.id === "punct") { st.punct = t.checked; persist(); fresh(); }
  else if (t.id === "kbd") { st.keyboard = t.checked; persist(); paintText(); }
  else if (t.id === "bk" && t.files[0]) {
    const fr = new FileReader();
    fr.onload = () => { try { S = importJSON(fr.result); persist(); ui.run = null; render(); toast("Backup restored"); } catch (err) { toast(err.message || "Could not read that file."); } };
    fr.readAsText(t.files[0]);
  }
});
document.addEventListener("keydown", e => {
  if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || route() !== "test") return;
  if (ui.result) {
    if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); fresh(); }
    else if (e.key.toLowerCase() === "r") { start(ui.text); render(); }
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "Escape") { e.preventDefault(); fresh(); }
  else if (e.key === "Backspace") { e.preventDefault(); if (backspace(ui.run)) { paintText(); paintLive(); } }
  else if (e.key === "Enter") { e.preventDefault(); onKey("\n"); }
  else if (e.key === "Tab") e.preventDefault();
  else if (e.key.length === 1) { e.preventDefault(); onKey(e.key); }
});
try { const t = localStorage.getItem("keystroke:theme"); if (t) document.documentElement.dataset.theme = t; } catch (e) { /* ignore */ }
$("#tg").addEventListener("click", () => {
  const el = document.documentElement, dark = el.dataset.theme === "dark" || (!el.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches), n = dark ? "light" : "dark";
  el.dataset.theme = n; try { localStorage.setItem("keystroke:theme", n); } catch (e) { /* ignore */ }
});
render();
