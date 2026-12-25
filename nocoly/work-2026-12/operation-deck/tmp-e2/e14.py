from rep import run
run([
('src/ui/Kanban.js', "    <div className={cx('dk-kanban', loading && 'busy')} ref={box}>\n      {cols.map((c) => {", "    <div className={cx('dk-kanban', loading && 'busy')} ref={box}><div className=\"dk-cols\">\n      {cols.map((c) => {"),
('src/ui/Kanban.js', "          </section>);\n      })}\n    </div>);\n}\nexport { Badge };", "          </section>);\n      })}\n    </div></div>);\n}\nexport { Badge };"),
('src/ui/Kanban.js', "if (ev.clientX > b.right - 60) area.scrollLeft += 14; else if (ev.clientX < b.left + 60) area.scrollLeft -= 14; }", "if (ev.clientX > b.right - 60) area.scrollLeft += 14; else if (ev.clientX < b.left + 60) area.scrollLeft -= 14; if (ev.clientY > b.bottom - 50) area.scrollTop += 14; else if (ev.clientY < b.top + 50) area.scrollTop -= 14; }"),
('src/styles/odoo.css', ".dk-kanban { flex: 1; display: flex; align-items: stretch; min-height: 0; overflow: auto; }", "/* every column is as tall as the longest one: the headers stay in sight and a card can be dropped anywhere */\n.dk-kanban { flex: 1; min-height: 0; overflow: auto; } .dk-kanban.bones, .dk-cols { display: flex; align-items: stretch; } .dk-cols { min-height: 100%; }"),
])
