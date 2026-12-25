# Operation Deck: state of the work, 25 December 2026, 14:40
**Done:** foundation and pilot (CRM, Sales). Read ENGINE.md first.
- Plug-in `Operation Deck` 6b2dfcac234ba14d93baa0b3, in development, nothing pushed. View `CRM` 6b2dfcac4c38d63d3e83cdae on worksheet Operation Deck 6b2dfc3abb0a1fd6d9c6c27b. Setting `module` declared (first choice `auto` = by the view's name) and left on `auto`.
- Code S/deck/plugin, production bundle dist/bundle.js (built after the last edit). Pictures S/deck/shots.
- Last checks: every action, view and first form: CRM 37 screens (bundle before the last colour and refresh edits), Sales 56 (final bundle), shared 35 (development build, before the cache, form and stat-button changes): no fault.
- Test records, all mine: leads `TEST UAT DECK office chairs` (won) and `TEST UAT DECK desks`; its quotation S00917; order S00911 (confirmed: delivery WH/OUT/03706, one draft invoice); one activity, done. No failed or stopped workflow run on Leads, Orders, Activities since 14:00 (read at 14:33).
- Dev server and browser gc are stopped. To go on: `npx mdye-cli start` in S/deck/plugin, then S/deck/tmp/run.sh (helpers in S/deck/tmp/h.js; set localStorage customViewDebugUrl_<viewId> once, as in the Development page).
**Left:** the other 13 modules; dashboards by hand where cards are not enough (src/modules/dash); a test with a restricted role; push and release (main session).
