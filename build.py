"""Generates js/words.js and js/snippets.js from the files in data/.  Run:  python build.py"""
import json, pathlib
root = pathlib.Path(__file__).parent
words = sorted({w for w in (root / "data" / "words.txt").read_text(encoding="utf-8").split() if w.isalpha()})
(root / "js" / "words.js").write_text('"use strict";\n/* Word list. Generated from data/words.txt by build.py. */\nconst WORDS = ' + json.dumps(words) + ';\n', encoding="utf-8")
snips = []
for f, lang in [("python.txt", "Python"), ("javascript.txt", "JavaScript"), ("shell.txt", "Shell")]:
    for block in (root / "data" / "snippets" / f).read_text(encoding="utf-8").strip().split("\n\n"):
        snips.append({"lang": lang, "text": block.rstrip("\n")})
(root / "js" / "snippets.js").write_text('"use strict";\n/* Code snippets. Generated from data/snippets/ by build.py. */\nconst SNIPPETS = ' + json.dumps(snips, indent=1) + ';\n', encoding="utf-8")
print(f"{len(words)} words, {len(snips)} snippets")
