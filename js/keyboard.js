"use strict";
/* On-screen keyboard: maps typed characters to physical keys and draws a heat map of mistakes. */
const ROWS = [["1","2","3","4","5","6","7","8","9","0","-","="], ["q","w","e","r","t","y","u","i","o","p","[","]"],
  ["a","s","d","f","g","h","j","k","l",";","'"], ["z","x","c","v","b","n","m",",",".","/"]];
const SHIFT = {"!": "1", "@": "2", "#": "3", "$": "4", "%": "5", "^": "6", "&": "7", "*": "8", "(": "9", ")": "0", "_": "-", "+": "=", "{": "[", "}": "]", ":": ";", '"': "'", "<": ",", ">": ".", "?": "/"};
function baseKey(ch) {
  if (ch === undefined || ch === null) return null;
  if (ch === "\n") return "enter";
  if (ch === " ") return "space";
  return SHIFT[ch] || ch.toLowerCase();
}
function heatLevel(stat) {
  if (!stat || stat.hits + stat.misses < 3) return 0;          // not enough data
  const rate = stat.misses / (stat.hits + stat.misses);
  return rate < 0.05 ? 1 : rate < 0.15 ? 2 : 3;
}
function keyboardHTML(next, keys = {}) {
  const key = k => `<span class="key lv${heatLevel(keys[k])}${k === next ? " next" : ""}" data-k="${esc(k)}">${esc(k)}</span>`;
  const rows = ROWS.map((r, i) => `<div class="krow off${i}">${r.map(key).join("")}</div>`).join("");
  return `<div class="kb" aria-hidden="true">${rows}<div class="krow"><span class="key wide lv${heatLevel(keys.space)}${next === "space" ? " next" : ""}" data-k="space">space</span>
    <span class="key wide lv${heatLevel(keys.enter)}${next === "enter" ? " next" : ""}" data-k="enter">enter</span></div></div>`;
}
