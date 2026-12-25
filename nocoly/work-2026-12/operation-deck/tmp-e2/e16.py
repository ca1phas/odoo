from rep import run
run([
('src/ui/Report.js', "{legend.slice(0, 18).map((s, i) => <span key={i}><i style={{ background: s.color }} />{s.label}</span>)}</div>}", "{legend.slice(0, 18).map((s, i) => <span key={i} title={s.label}><i style={{ background: s.color }} />{s.label.length > 26 ? s.label.slice(0, 25) + '…' : s.label}</span>)}{legend.length > 18 && <span className=\"muted\">+{legend.length - 18}</span>}</div>}"),
])
