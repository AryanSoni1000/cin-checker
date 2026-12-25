# CIN and LLPIN checker
Paste a list, get each number validated and decoded. Static page, no build step, no data sent anywhere.

Run: open `index.html`. Test: `node test.js`.

## Format
CIN (21): listing L/U · NIC industry code (5 digits) · state/ROC (2) · year (4) · company type (3) · registration no. (6).
LLPIN: 3 letters, hyphen, 4 digits. It does not encode state or year.

## Judgement calls
- "Valid" means valid format, not that the entity exists.
- Old and new state codes are both accepted (OR/OD, TG/TS, UR/UT), plus the 2026 ROC codes DC, MR, ME, UW, WR.
- Unusual but possible combinations are warnings, not errors.
- Sources disagree on FLC, so the page says so.

## Sources
- https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html
- https://www.bajajfinserv.in/what-is-cin
- https://www.indiafilings.com/learn/cin-number-meaning
