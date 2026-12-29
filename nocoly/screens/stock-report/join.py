#!/usr/bin/env python3
"""The screen of the worksheet Stock Report is written in three parts, because one custom field holds three screens (the name of the record says which one is drawn):
    1-stock.jsx     Stock Report, the ids of all three (block SR) and the first component
    2-forecast.jsx  Forecast
    3-routes.jsx    Product Routes
    python3 nocoly/screens/stock-report/join.py          joins them to ../stock-report.report.jsx, the text that stands in EMS
    python3 nocoly/screens/stock-report/join.py check    only says whether the joined file and the parts are the same
Change the parts, join, put the joined text into Stock Report > form editor > Report > code, then run ../get.py: it must not report a change."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'stock-report.report.jsx')
read = lambda p: open(p, encoding='utf-8', newline='').read()
parts = [read(os.path.join(HERE, n)).replace('\r\n', '\n') for n in ('1-stock.jsx', '2-forecast.jsx', '3-routes.jsx')]
text = parts[0].rstrip('\n') + '\n' + parts[1].rstrip('\n') + '\n' + parts[2]
if sys.argv[1:] == ['check']: same = os.path.exists(OUT) and read(OUT) == text; print('the same' if same else 'NOT the same: join again, or take the change over into the parts'); sys.exit(not same)
open(OUT, 'w', encoding='utf-8', newline='').write(text); print(len(text), 'characters')
