# Where this work stands (Point of Sale, selling screen) - 25 Dec 2026, 18:12
**Finished: `register/` is ready for the deck.** Till version 47 (POS-B8, B9, B10, B11). Tests and records: CHANGES.md, first part. Props: register/README.md.
- Checksum as the deck's sync.sh takes it (index.js, till/*.js, hap.js, till.css): `3943bbe714a4c7f9`.
- Session POS/2026/00118 is closed, no difference. No parked order is left on either test till. My browser (tag plug) is closed.
- `dist/bundle.js` is the old plug-in with the same register and the create windows of POS-B2 and B23. It is not meant to be published any more.
- For the live till (not mine to change): line 743 of the script, `cart, refundOf]` -> `cart, refundOf, presetId]`. Without it a scan after leaving Return Mode still counts as goods back.
- Source: `src/`. Again: `python3 _t/mkreg.py && node register/css.mjs`; trial builds: `_t/mkold.sh`, `_t/harness`. Browser: `_t/run.sh < snippet`.
