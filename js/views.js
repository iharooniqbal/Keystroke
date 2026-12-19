"use strict";
/* HTML for each screen. */
const MODES = [["time", "Time"], ["words", "Words"], ["lesson", "Lessons"], ["code", "Code"], ["custom", "Custom text"]];
const MODE_NAME = {time: "Time", words: "Words", lesson: "Lesson", code: "Code", custom: "Custom", drill: "Weak keys"};
const pill = (act, v, label, on) => `<button class="pill" data-act="${act}" data-v="${v}" aria-pressed="${on}">${label}</button>`;
const chk = (id, label, on) => `<label class="chk"><input type="checkbox" id="${id}" ${on ? "checked" : ""}> ${label}</label>`;

function optionsHTML(st) {
  let h = "";
  if (st.mode === "time") h = [15, 30, 60, 120].map(v => pill("secs", v, v + "s", st.secs === v)).join("") + chk("punct", "Punctuation", st.punct);
  else if (st.mode === "words") h = [10, 25, 50, 100].map(v => pill("words", v, v + " words", st.words === v)).join("") + chk("punct", "Punctuation", st.punct);
  else if (st.mode === "lesson") h = `<label>Lesson <select id="lesson">${LESSONS.map(l => `<option value="${l.id}" ${l.id === st.lesson ? "selected" : ""}>${l.id}. ${esc(l.name)}</option>`).join("")}</select></label><span class="muted">Keys: ${esc(LESSONS.find(l => l.id === st.lesson).keys)}</span>`;
  else if (st.mode === "code") h = `<label>Language <select id="lang">${["All", "Python", "JavaScript", "Shell"].map(l => `<option ${l === st.lang ? "selected" : ""}>${l}</option>`).join("")}</select></label>`;
  else h = `<label class="grow">Your text <textarea id="cust" rows="2" placeholder="Paste a paragraph to practise with">${esc(st.custom)}</textarea></label><button class="btn" data-act="usecustom">Use this text</button>`;
  return h + chk("kbd", "Show keyboard", st.keyboard);
}
function testView(S) {
  const st = S.settings;
  return `<div class="modes" role="group" aria-label="Mode">${MODES.map(([m, l]) => `<button class="mode" data-act="mode" data-v="${m}" aria-pressed="${st.mode === m}">${l}</button>`).join("")}</div>
  <div class="opts">${optionsHTML(st)}</div>
  <div class="live"><span><b id="lt">–</b><small id="ltl">seconds</small></span><span><b id="lw">0</b><small>wpm</small></span><span><b id="la">100%</b><small>accuracy</small></span></div>
  <div class="textbox" id="text" tabindex="0" role="textbox" aria-readonly="true" aria-label="Text to type"></div>
  <p class="hint">Just start typing. <kbd>Esc</kbd> new text · <kbd>Backspace</kbd> fix a mistake · best on a computer keyboard</p>
  <div id="kb"></div>`;
}
function resultView(res) {
  const s = res.sum, tile = (v, l) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`;
  return `<section class="result"><h1>${res.saved ? (res.isBest ? "New personal best!" : "Nice work") : "Test finished"}</h1>
  <div class="tiles big">${tile(r1(s.wpm), "words per minute")}${tile(s.acc + "%", "accuracy")}${tile(r1(s.raw), "raw speed (wpm)")}${tile(r1(s.secs) + "s", "time")}${tile(s.chars, "characters")}${tile(s.mistakes, "mistakes")}</div>
  ${res.saved ? "" : `<p class="muted">Too short to count toward your stats. Type at least 10 characters for 2 seconds.</p>`}
  ${res.lesson ? `<p class="${res.lesson.passed ? "good" : "muted"}">${res.lesson.passed ? "Lesson passed. Accuracy was 95% or better." : "Reach 95% accuracy to pass this lesson. You got " + s.acc + "%."}</p>` : ""}
  ${res.weak.length ? `<p>Keys to practise: ${res.weak.map(w => `<span class="chip">${esc(w.k)} <small>${Math.round(w.rate * 100)}% missed</small></span>`).join(" ")}</p><button class="btn" data-act="drill">Practise these keys</button>` : `<p class="muted">No weak keys found in this test.</p>`}
  <div class="row"><button class="btn pri" data-act="next" autofocus>Next test <small>(Enter)</small></button><button class="btn" data-act="retry">Same text again <small>(R)</small></button></div></section>`;
}
function lessonsView(S) {
  const cards = LESSONS.map(l => {
    const rec = S.lessons[l.id];
    return `<article class="lesson"><div><h3>${l.id}. ${esc(l.name)}</h3><p class="keys">${l.keys.split("").map(k => `<span class="key">${esc(k)}</span>`).join("")}</p>
    <p class="muted">${rec ? `Best ${r1(rec.best)} wpm · ${rec.passed ? "passed" : "not passed yet"}` : "Not tried yet"}</p></div>
    <button class="btn ${rec && rec.passed ? "" : "pri"}" data-act="startlesson" data-v="${l.id}">${rec ? "Practise again" : "Start"}</button></article>`;
  }).join("");
  return `<h1>Lessons</h1><p class="muted">Each lesson adds new keys to the ones before. Pass a lesson with 95% accuracy, then move on. Look at the screen, not your hands.</p><div class="lessons">${cards}</div>`;
}
function statsView(S) {
  const h = S.history, last = h.slice(-10), b = bests(S), top = Math.max(0, ...h.map(x => x.wpm));
  const tile = (v, l) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`;
  const weak = weakKeys(S.keys, 5, 8);
  const rows = h.slice(-10).reverse().map(x => `<tr><td>${esc(x.day)}</td><td>${MODE_NAME[x.mode] || esc(x.mode)}</td><td>${r1(x.wpm)}</td><td>${x.acc}%</td><td>${r1(x.secs)}s</td></tr>`).join("");
  return `<h1>Your progress</h1><div class="tiles">${tile(h.length, "tests taken")}${tile(h.length ? r1(top) : "–", "best wpm")}${tile(last.length ? r1(avg(last.map(x => x.wpm))) : "–", "average wpm (last 10)")}
  ${tile(last.length ? r1(avg(last.map(x => x.acc))) + "%" : "–", "average accuracy (last 10)")}${tile(Math.round(h.reduce((a, x) => a + x.secs, 0) / 60), "minutes typed")}${tile(Object.keys(b).length, "modes tried")}</div>
  <section class="card"><h2>Speed over your last 30 tests</h2>${lineChart(h.slice(-30).map(x => x.wpm), {unit: " wpm"})}</section>
  <section class="card"><h2>Your keyboard</h2>${keyboardHTML(null, S.keys)}<p class="legend"><span class="key lv0">no data</span><span class="key lv1">under 5% missed</span><span class="key lv2">5–15%</span><span class="key lv3">over 15%</span></p>
  ${weak.length ? `<p>Hardest keys: ${weak.map(w => `<span class="chip">${esc(w.k)} <small>${Math.round(w.rate * 100)}%</small></span>`).join(" ")}</p>` : `<p class="muted">Keys appear here after a few tests.</p>`}</section>
  <section class="card"><h2>Recent tests</h2>${rows ? `<div class="scroll"><table class="list"><tr><th>Date</th><th>Mode</th><th>WPM</th><th>Accuracy</th><th>Time</th></tr>${rows}</table></div>` : `<p class="muted">No tests yet.</p>`}</section>
  <section class="card"><h2>Your data</h2><p class="muted">Stored only in this browser. Download a backup before clearing browser data.</p>
  <div class="row"><button class="btn" data-act="backup">Download backup</button><label class="btn filebtn">Restore backup<input type="file" id="bk" accept=".json" hidden></label><button class="btn danger" data-act="reset">${S.confirmReset ? "Click again to erase everything" : "Erase all stats"}</button></div></section>`;
}
