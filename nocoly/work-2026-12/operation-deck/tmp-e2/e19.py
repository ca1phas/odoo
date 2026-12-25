from rep import run
C='src/styles/odoo.css'; K='src/ui/kit.js'
run([
(C, "line-height: 1.5; text-align: center; white-space: nowrap; }", "line-height: 1.5; text-align: center; white-space: nowrap; max-width: 100%; overflow: hidden; text-overflow: ellipsis; vertical-align: middle; }"),
(C, ".dk-ribbon.small { width: 84px; height: 84px; }", ".dk-ribbon.small ~ main .dk-card-h { padding-right: 48px; } .dk-ribbon.small { width: 84px; height: 84px; }"),
(K, "  if (tone) return <span className={'dk-badge ' + tone}>{children}</span>;", "  const title = typeof children === 'string' ? children : undefined; // a long one is cut in a narrow column\n  if (tone) return <span className={'dk-badge ' + tone} title={title}>{children}</span>;"),
(K, "return <span className=\"dk-badge own\" style={{ '--c': color.slice(0, 7) }}>{children}</span>;", "return <span className=\"dk-badge own\" title={title} style={{ '--c': color.slice(0, 7) }}>{children}</span>;"),
(K, "  return <span className=\"dk-badge muted\">{children}</span>;", "  return <span className=\"dk-badge muted\" title={title}>{children}</span>;"),
])
