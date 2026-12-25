from rep import run
run([
# ---- status bar: what does not fit goes under "...", the stage of the record always stays
('src/ui/Form.js', "import React, { useEffect, useMemo, useRef, useState } from 'react';", "import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';"),
('src/ui/Form.js', "  const { notify } = useDeck(); const c = conf && field(schema, conf.field); const k = kind(c); const [busy, set] = useState('');", "  const { notify } = useDeck(); const c = conf && field(schema, conf.field); const k = kind(c); const [busy, set] = useState(''); const box = useRef(null); const [room, setRoom] = useState(99); const w = useWidth();"),
('src/ui/Form.js', "fill(col.domain, schema, row)], { on: !!c });\n  if (!c) return null;", "fill(col.domain, schema, row)], { on: !!c });\n  useLayoutEffect(() => { setRoom(99); }, [w, row.rowid, st.data]);\n  useLayoutEffect(() => { const el = box.current; const n = el ? el.querySelectorAll('.dk-step:not(.more)').length : 0; if (n > 1 && el.scrollWidth > el.clientWidth + 1) setRoom(n - 1); }); // one less each time until it fits\n  if (!c) return null;"),
('src/ui/Form.js', "  const main = steps.filter((s) => !s.fold || s.key === now); const rest = steps.filter((s) => s.fold && s.key !== now); const live =", "  const main = steps.filter((s) => !s.fold || s.key === now); while (main.length > room) main.splice(main[main.length - 1].key === now ? 0 : main.length - 1, 1); const rest = steps.filter((s) => !main.includes(s)); const live ="),
('src/ui/Form.js', "    <div className=\"dk-steps\">\n      {main.map(", "    <div className=\"dk-steps\" ref={box}>\n      {main.map("),
('src/styles/odoo.css', ".dk-steps { display: flex; margin-left: auto; }", ".dk-steps { display: flex; margin-left: auto; max-width: 100%; overflow: hidden; }"),
# ---- calendar: a new record from a day ends on that day, an hour later when it has a time
('src/ui/Calendar.js', "import { field } from '../hap/schema.js';", "import { field, mayWrite } from '../hap/schema.js';"),
('src/ui/Calendar.js', "const add = (d, h = 9) => onNew && onNew({ [start.id]: timed ? `${d} ${pad(h)}:00:00` : d });", "const at0 = (c, d, h) => (kind(c) === 'datetime' ? `${d} ${pad(Math.min(h, 23))}:00:00` : d); const add = (d, h = 9) => onNew && onNew({ [start.id]: at0(start, d, h), ...(mayWrite(stop) ? { [stop.id]: at0(stop, d, h + 1) } : {}) });"),
('src/ui/Calendar.js', "const COLORS = ['#4ea7f2',", "export const COLORS = ['#4ea7f2',"),
# ---- Time Off: a type has one colour in the year, in the month and in the calendars
('src/modules/dash/timeOffDashboard.js', "import Calendar from '../../ui/Calendar.js';\nimport { COLORS } from '../../ui/Report.js';\n", "import Calendar, { COLORS } from '../../ui/Calendar.js';\n"),
])
