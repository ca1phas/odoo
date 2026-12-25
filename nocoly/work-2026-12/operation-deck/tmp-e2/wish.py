# strikes what is done from the wish list; what stays has a line why
p='/tmp/claude-0/s/904649822862/scratchpad/deck/ENGINE-WISHES.md'
open(p,'w',encoding='utf-8').write('''# Engine wishes, state of 25 December 2026 after round 2
Done and in ENGINE.md: stages by record (`columns.domain` with `'$Field'`) · decimals · `if` on list columns, line tables and row buttons · `active: '!Archived'` · `open: { to, by }` · `newWs` · stars for a drop-down · `showLabel` and `if` on lines of `cards` · calendar colours by the option's or the record's place · picture of a person on a card · a stat button without a relation (`ws`, `where`) · check.mjs (`--port`, windows left open) · fault in shared/contacts.js · privacy (HAP refuses the fields itself; the page does not name them).

**Left, with the reason**
- **`search.panel: ['Company', 'Department']`** (employees), Odoo's panel left of the cards: a new part of the screen with its own counts and its own state in the search; about a day with phone and tablet. The same filters stand in the search menu.
- **`views: ['dash', 'list', …]`** (recruitment, timeoff, employees): a hand-written page as one of the views, with the search bar and New of the engine. Every hand-written page would have to read the engine's search instead of its own. Today they are two actions, one press apart. `action.top` (a strip above a list, purchase and expenses) belongs to the same work; `dash/strip.js` does it until then.
- **`cards.counts` over a look-up that names the card** (Time Off › Department is only the text of the employee's department): two departments of the same name would be added up. Better a relation in the app, then the engine does it already.
- **Favourite star of a project** (*Favourite of* is a people field, changed by two buttons of the app): one request per card to learn which button is allowed. The buttons stand on the form, the filter *My Favorites* works.
''')
