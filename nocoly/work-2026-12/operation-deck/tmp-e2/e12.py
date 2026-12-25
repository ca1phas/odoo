from rep import run
run([
('src/ui/Screen.js', "    if (action.open && action.open.to) { const name = text(schema.titleField, r[schema.titleField.id]); deck.openAction(", "    const there = action.open && action.open.to; // a card leads there, a line of the list to the record itself, as in Odoo\n    if (there && view === 'kanban') { const name = text(schema.titleField, r[schema.titleField.id]); deck.openAction("),
('src/ui/Screen.js', "    for (const f of [].concat(action.open || [])) {", "    for (const f of there ? [] : [].concat(action.open || [])) {"),
])
