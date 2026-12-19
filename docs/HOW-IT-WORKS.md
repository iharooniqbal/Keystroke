# How the numbers are calculated

| Number | Formula |
|---|---|
| WPM (speed) | `(correct characters ÷ 5) ÷ minutes`. Five characters count as one word, the standard used by typing tests |
| Raw WPM | `(all keystrokes ÷ 5) ÷ minutes`, including mistakes |
| Accuracy | `(keystrokes − mistakes) ÷ keystrokes`. A mistake still counts after you fix it with Backspace |
| Correct characters | Characters in your final text that match the target, so fixed mistakes do count as correct |
| Weak key | A key with at least 3 tries and at least one miss, ranked by miss rate |
| Keyboard colours | Grey: under 3 tries. Green: under 5% missed. Amber: 5 to 15%. Red: over 15% |

A test only counts toward your stats if you type at least 10 characters for at least 2 seconds.
Time mode ends exactly when the timer runs out, even in the middle of a word.

The code is in `js/engine.js` (recording) and `js/metrics.js` (maths).
