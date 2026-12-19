// Run with: node tests/run.js   (no packages needed)
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const ctx = {document: {querySelector: () => null}, console, Math, Date, JSON, performance: {now: () => 0}};
vm.createContext(ctx);
for (const f of ["util", "rng", "words", "snippets", "keyboard", "engine", "metrics", "texts", "storage", "charts"])
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", f + ".js"), "utf8"), ctx, {filename: f});
const run = c => vm.runInContext(c, ctx);
const J = c => JSON.parse(run(`JSON.stringify(${c})`));
let n = 0; const t = (name, fn) => { fn(); n++; console.log("ok  " + name); };
const typeAll = (text, wrongAt = []) => `(()=>{const r=createRun(${JSON.stringify(text)});let t=0;for(let i=0;i<r.text.length;i++){press(r,${JSON.stringify(wrongAt)}.includes(i)?"~":r.text[i],t+=100)}return r})()`;

t("seeded random numbers repeat", () => assert.deepStrictEqual(J("(()=>{const a=mulberry32(7),b=mulberry32(7);return [a(),a(),b()]})()").slice(0, 1), J("(()=>{const b=mulberry32(7);return [b()]})()")));
t("shuffle keeps every item", () => assert.deepStrictEqual(J("shuffle([1,2,3,4,5],mulberry32(3)).sort()"), [1, 2, 3, 4, 5]));
t("correct key counts a hit and advances", () => { const r = J("(()=>{const r=createRun('ab');press(r,'a',10);return r})()"); assert.deepStrictEqual([r.pos, r.strokes, r.mistakes, r.keys.a.hits], [1, 1, 0, 1]); });
t("wrong key counts a miss against the expected key", () => { const r = J("(()=>{const r=createRun('ab');press(r,'x',10);return r})()"); assert.deepStrictEqual([r.mistakes, r.keys.a.misses, r.pos], [1, 1, 1]); });
t("backspace fixes the text but keeps the mistake", () => { const r = J("(()=>{const r=createRun('ab');press(r,'x',1);backspace(r);press(r,'a',2);return r})()"); assert.deepStrictEqual([r.pos, r.mistakes, r.strokes, r.typed], [1, 1, 2, ["a"]]); });
t("backspace at the start does nothing", () => assert.strictEqual(run("backspace(createRun('ab'))"), false));
t("run ends when the text is finished", () => { const r = J(typeAll("hello")); assert.strictEqual(r.end, 500); assert.strictEqual(r.pos, 5); });
t("typing after the end is ignored", () => assert.strictEqual(run(`(()=>{const r=${typeAll("hi")};return press(r,"x",999)})()`), null));
t("correctChars counts only the final text", () => assert.strictEqual(run(`correctChars(${typeAll("hello", [1, 3])})`), 3));
t("wpm: 50 correct characters in one minute is 10 wpm", () => {
  const w = run("(()=>{const r=createRun('x'.repeat(50));for(let i=0;i<50;i++)press(r,'x',i===0?0:60000*i/49);return summarize(r).wpm})()");
  assert.ok(Math.abs(w - 10) < 0.01);
});
t("accuracy: 10 strokes with 2 mistakes is 80%", () => assert.strictEqual(run(`summarize(${typeAll("abcdefghij", [2, 5])}).acc`), 80));
t("an empty run has 0 wpm and 100% accuracy", () => { const s = J("summarize(createRun('abc'))"); assert.deepStrictEqual([s.wpm, s.acc], [0, 100]); });
t("weak keys: sorted by miss rate and need enough tries", () => {
  const w = J("weakKeys({a:{hits:2,misses:8},b:{hits:9,misses:1},c:{hits:1,misses:1},space:{hits:1,misses:9},d:{hits:5,misses:0}})");
  assert.deepStrictEqual(w.map(x => x.k), ["a", "b"]);
});
t("mergeKeys adds counts", () => assert.deepStrictEqual(J("mergeKeys({a:{hits:1,misses:1}},{a:{hits:2,misses:0},b:{hits:1,misses:0}})"), {a: {hits: 3, misses: 1}, b: {hits: 1, misses: 0}}));
t("baseKey maps shifted symbols and special keys", () => assert.deepStrictEqual(J("['A','!','\\n',' ','?','z'].map(baseKey)"), ["a", "1", "enter", "space", "/", "z"]));
t("heatLevel needs 3 tries then grades the miss rate", () => assert.deepStrictEqual(J("[{hits:1,misses:1},{hits:50,misses:1},{hits:9,misses:1},{hits:2,misses:8}].map(heatLevel)"), [0, 1, 2, 3]));
t("lessons add keys cumulatively", () => assert.ok(run("LESSONS.length===10&&LESSONS[0].keys==='asdfjkl'&&LESSONS[9].keys.length>LESSONS[1].keys.length")));
t("lesson text only uses the allowed letters", () => assert.ok(run("[...lessonText('asdfjkl',40,mulberry32(5))].every(c=>c===' '||'asdfjkl'.includes(c))")));
t("lesson text has the requested number of words", () => assert.strictEqual(run("lessonText('asdfjkl',30,mulberry32(1)).split(' ').length"), 30));
t("punctuation: capital first letter and a final full stop", () => assert.ok(run("(()=>{const x=wordsText(20,mulberry32(2),true);return /^[A-Z]/.test(x)&&x.endsWith('.')})()")));
t("plain word text has no punctuation", () => assert.ok(run("/^[a-z ]+$/.test(wordsText(30,mulberry32(2),false))")));
t("drill text focuses on the weak letters", () => assert.ok(run("(()=>{const w=drillText(['q'],20,mulberry32(4)).split(' ');return w.filter(x=>x.includes('q')).length>=1})()")));
t("drill text works when the weak keys are not letters", () => assert.ok(run("drillText(['1'],5,mulberry32(1)).split(' ').every(w=>w==='111')")));
t("code text respects the language", () => assert.ok(run("(()=>{const t=codeText('Shell',mulberry32(1));return SNIPPETS.some(s=>s.lang==='Shell'&&s.text===t)})()")));
t("data files loaded", () => assert.ok(run("WORDS.length>300&&SNIPPETS.length>=10&&SNIPPETS.every(s=>s.lang&&s.text.length>5)")));
t("custom text is cleaned and shortened", () => assert.strictEqual(run("cleanCustom('  a   b\\n\\n c ')"), "a b c"));
t("history keeps only the latest 200 results", () => assert.strictEqual(run("(()=>{const S=blank();for(let i=0;i<250;i++)addResult(S,{mode:'time',wpm:i});return S.history.length+':'+S.history[0].wpm})()"), "200:50"));
t("bests keeps the top wpm for each mode", () => assert.deepStrictEqual(J("bests({history:[{mode:'time',wpm:40},{mode:'time',wpm:55},{mode:'code',wpm:30}]})"), {time: 55, code: 30}));
t("importJSON rejects other files and fills defaults", () => { assert.throws(() => run("importJSON('{}')"), /not a Keystroke backup/); assert.strictEqual(J("importJSON('{\"history\":[],\"keys\":{}}').settings.secs"), 30); });
t("line chart handles few points and draws many", () => { assert.ok(run("lineChart([10])").includes("at least 2")); assert.ok(run("lineChart([10,20,30])").includes("<svg")); });
t("keyboard marks the next key", () => assert.ok(run("keyboardHTML('f',{}).includes('key lv0 next\" data-k=\"f\"')")));
console.log(`\n${n} tests passed`);
