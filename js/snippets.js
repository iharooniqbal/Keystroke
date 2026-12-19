"use strict";
/* Code snippets. Generated from data/snippets/ by build.py. */
const SNIPPETS = [
 {
  "lang": "Python",
  "text": "def greet(name):\n    return f\"Hello, {name}!\""
 },
 {
  "lang": "Python",
  "text": "squares = [n * n for n in range(10)]\nprint(squares)"
 },
 {
  "lang": "Python",
  "text": "with open(\"notes.txt\") as f:\n    for line in f:\n        print(line.strip())"
 },
 {
  "lang": "Python",
  "text": "@app.route(\"/\")\ndef home():\n    return \"It works\""
 },
 {
  "lang": "Python",
  "text": "total = sum(x for x in data if x > 0)"
 },
 {
  "lang": "Python",
  "text": "class Counter:\n    def __init__(self):\n        self.count = 0"
 },
 {
  "lang": "JavaScript",
  "text": "const doubled = nums.map(n => n * 2);"
 },
 {
  "lang": "JavaScript",
  "text": "async function load(url) {\n  const res = await fetch(url);\n  return res.json();\n}"
 },
 {
  "lang": "JavaScript",
  "text": "document.querySelector(\"#btn\").addEventListener(\"click\", () => {\n  console.log(\"clicked\");\n});"
 },
 {
  "lang": "JavaScript",
  "text": "const total = items.reduce((sum, x) => sum + x.price, 0);"
 },
 {
  "lang": "Shell",
  "text": "git add .\ngit commit -m \"Update\"\ngit push"
 },
 {
  "lang": "Shell",
  "text": "python -m venv venv\nsource venv/bin/activate\npip install -r requirements.txt"
 },
 {
  "lang": "Shell",
  "text": "mkdir -p src/utils\ncd src/utils\nls -la"
 }
];
