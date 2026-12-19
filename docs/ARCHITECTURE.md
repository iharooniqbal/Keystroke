# Architecture

Plain HTML, CSS and JavaScript. No framework and no build step for the app itself. `python build.py` only regenerates `js/words.js` and `js/snippets.js` from the `data/` folder.

Scripts load in the order listed in `index.html` and share globals, so the app also works when opened straight from the folder.

```
keyboard.js  engine.js  metrics.js   pure logic, covered by tests
texts.js     storage.js  charts.js   text generators, saving, SVG
views.js                             HTML strings for each screen
main.js                              key presses, timer, routing (#/, #/lessons, #/stats)
```

A test run: `createRun(text)` makes a record, `press()` adds a keystroke, `backspace()` removes one, `stop()` ends a timed run and `summarize()` turns the record into wpm and accuracy.
