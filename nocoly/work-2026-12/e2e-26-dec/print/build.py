#!/usr/bin/env python3
"""EMS print templates (Word): ONE look for all papers. The rules stand in STYLE.md; the look stands here in LOOK and in the PARTS, and nowhere else.
   python3 build.py [name or id …]      old/<id>.docx → new/<id>.docx, for every paper that has a plan in PAPERS (or the ones named)
A paper is a list of parts; a paper never sets a colour, a size or a space of its own. The marks #{…} are compared with the live template: a difference stops the build."""
import collections, json, os, re, sys, zipfile
from xml.sax.saxutils import escape
HERE = os.path.dirname(os.path.abspath(__file__))

# ───────────────────────── LOOK ─────────────────────────
BRAND, DEEP, INK, SOFT, GROUND, LINE, WHITE = '1677FF', '004DBA', '0B1F3A', '5B6B82', 'F5F9FE', 'DCE8FA', 'FFFFFF'
FONT = 'Arial'                                                   # Latin and East Asian, as in the live templates
WIDTH, SIDE, TOP, BOTTOM, FOOT = 10206, 850, 700, 1080, 480      # A4, in twips (1/20 pt); 850 = 15 mm
PAD, IN = 130, 60                                                # text to the edge of a ground · between two columns
GAP_TITLE, GAP, GAP_TABLE, GAP_SMALL = 380, 240, 200, 130                      # white between the parts
STYLES = {            # size pt, bold, colour, line height, before pt, after pt
    'Text':       (9.5, 0, INK,   1.25, 0, 3),                   # also what HAP puts in for a rich text field
    'Company':    (15,  1, INK,   1.1,  0, 2),
    'Company line': (8.5, 0, SOFT, 1.25, 0, 0),
    'Paper title': (22, 1, INK,   1.05, 0, 0),
    'Heading':    (10.5, 1, DEEP, 1.1,  0, 4),
    'Label':      (8,   0, SOFT,  1.2,  0, 1),
    'Fact':       (9.5, 1, INK,   1.2,  0, 0),
    'Name':       (10.5, 1, INK,  1.2,  0, 1),
    'Address':    (9,   0, INK,   1.25, 0, 0),
    'Column':     (8,   1, INK,   1.2,  0, 0),
    'Cell':       (9,   0, INK,   1.25, 0, 0),
    'Cell small': (8,   0, INK,   1.2,  0, 0),                   # a wide table is the same table with this cell
    'Cell big':   (12,  1, INK,   1.0,  0, 0),                   # quantities on papers for work
    'Sum':        (9.5, 0, INK,   1.45, 0, 0),
    'Due':        (11,  1, INK,   1.6,  0, 0),
    'Total':      (14,  1, WHITE, 1.1,  0, 0),
    'Foot':       (8,   0, SOFT,  1.1,  0, 0),
}
sid = lambda name: 'Normal' if name == 'Text' else 'EMS' + name.title().replace(' ', '')

# ───────────────────────── XML ─────────────────────────
NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
TINY = '<w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr>'
FOLD = '<w:r><w:rPr><w:spacing w:val="48"/><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr><w:t xml:space="preserve"> </w:t></w:r>'      # a space between two marks that takes no height when both are empty
FIELD = lambda name: ''.join(f'<w:r>{x}</w:r>' for x in ('<w:fldChar w:fldCharType="begin"/>', f'<w:instrText xml:space="preserve"> {name} </w:instrText>', '<w:fldChar w:fldCharType="separate"/>', '<w:t>1</w:t>', '<w:fldChar w:fldCharType="end"/>'))

def p(style, *runs, jc='', left=0, right=0, keep=False, extra=''):
    """A paragraph. Its end mark is 1 pt high, so a line whose field is empty folds away instead of leaving a hole."""
    body = ''.join(x if x.startswith('<w:') else f'<w:r><w:t xml:space="preserve">{escape(x)}</w:t></w:r>' for x in runs if x)
    ind = f'<w:ind w:left="{left}" w:right="{right}"/>' if left or right else ''
    return f'<w:p><w:pPr><w:pStyle w:val="{sid(style)}"/>{"<w:keepNext/>" if keep else ""}{extra}{ind}{f"""<w:jc w:val="{jc}"/>""" if jc else ""}{TINY}</w:pPr>{body}</w:p>'
def space(h): return f'<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="{h}" w:lineRule="exact"/>{TINY}</w:pPr></w:p>'
def edge(**e):
    return ''.join(f'<w:{k} w:val="single" w:sz="{e[k][0]}" w:space="0" w:color="{e[k][1]}"/>' for k in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV') if k in e)
def cell(w, body, ground='', border='', pad=None, v='top', span=1):
    m = f'<w:tcMar><w:top w:w="{pad[0]}" w:type="dxa"/><w:bottom w:w="{pad[1]}" w:type="dxa"/></w:tcMar>' if pad else ''
    return (f'<w:tc><w:tcPr><w:tcW w:w="{w}" w:type="dxa"/>{f"""<w:gridSpan w:val="{span}"/>""" if span > 1 else ""}{f"<w:tcBorders>{border}</w:tcBorders>" if border else ""}'
            f'{f"""<w:shd w:val="clear" w:color="auto" w:fill="{ground}"/>""" if ground else ""}{m}<w:vAlign w:val="{v}"/></w:tcPr>{"".join(body) if isinstance(body, (list, tuple)) else body}</w:tc>')
def row(cells, head=False, height=0, rule='atLeast'):
    return f'<w:tr><w:trPr><w:cantSplit/>{f"""<w:trHeight w:val="{height}" w:hRule="{rule}"/>""" if height else ""}{"<w:tblHeader/>" if head else ""}</w:trPr>{"".join(cells)}</w:tr>'
def grid(widths, rows, border='', pad=(0, 0), ind=0):
    return (f'<w:tbl><w:tblPr><w:tblW w:w="{sum(widths)}" w:type="dxa"/><w:tblInd w:w="{ind}" w:type="dxa"/>{f"<w:tblBorders>{border}</w:tblBorders>" if border else ""}<w:tblLayout w:type="fixed"/>'
            f'<w:tblCellMar><w:top w:w="{pad[0]}" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="{pad[1]}" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr>'
            f'<w:tblGrid>{"".join(f"""<w:gridCol w:w="{w}"/>""" for w in widths)}</w:tblGrid>{"".join(rows)}</w:tbl>')
def frame(colour, size=6): return edge(**{k: (size, colour) for k in ('top', 'left', 'bottom', 'right')})
def share(n, width=WIDTH): return [width // n] * (n - 1) + [width - width // n * (n - 1)]
def several(x): return list(x) if isinstance(x, (list, tuple)) else [x]

# ───────────────────────── PARTS ─────────────────────────
def head(source, name='Company name', address='Company address', registration='Company registration', logo='Company logo'):
    """Blue band, company at the left, logo at the right."""
    a = [7306, 2900]; m = lambda f: f'#{{{source}.{f}[S]}}'
    return (grid(a, [row([cell(WIDTH, space(100), BRAND, span=2)], height=100, rule='exact'),
                     row([cell(a[0], [p('Company', m(name)), p('Company line', m(address)), p('Company line', m(registration))], pad=(190, 0)),
                          cell(a[1], p('Company line', f'#{{{source}.{logo}[S]$[45*18_auto]$}}', jc='right'), pad=(170, 0))])]) + space(GAP_TITLE))
def title(text, barcode=''):
    """Kind of paper and its number; a paper for work carries the barcode at the right."""
    if not barcode: return p('Paper title', text, keep=True) + space(GAP_SMALL)
    a = [6206, 4000]; return grid(a, [row([cell(a[0], p('Paper title', text)), cell(a[1], p('Text', barcode, jc='right'))])]) + space(GAP_SMALL)
def facts(*rows):
    """Light box of equal columns, label above value. A fact: (label, value) or (label, value, further line)."""
    n = max(len(r) for r in rows); a = share(n); one = lambda f: [p('Label', f[0], left=PAD, right=IN), *(p('Fact', *several(x), left=PAD, right=IN) for x in f[1:])] if f else [p('Label')]
    last = len(rows) - 1; body = [row([cell(a[k], one(r[k] if k < len(r) else None), GROUND, pad=(120 if i == 0 else 50, 120 if i == last else 50)) for k in range(n)]) for i, r in enumerate(rows)]
    return grid(a, body, frame(LINE) + edge(insideV=(4, GROUND))) + space(GAP)      # insideV closes the white hairline between two cells on one ground
def parties(*blocks):
    """The receiver first, then the other addresses, always on the same three columns. A block: [label, name, line, …]; a line may be (mark, mark); a second ('label', value) in a block starts with '§'."""
    a = share(3); style = lambda k, x: ('Label', x[1:]) if isinstance(x, str) and x.startswith('§') else ('Name' if k == 1 else 'Address', x)
    def body(b):
        out = [p('Label', b[0], right=200)]
        for k, x in enumerate(b[1:], 1):
            s, x = style(k, x); s = 'Name' if k > 1 and isinstance(b[k - 1], str) and b[k - 1].startswith('§') else s; x = several(x); out.append(p(s, *[y for z in x for y in (z, FOLD)][:-1], right=200))
        return out
    return grid(a, [row([cell(a[k], body(blocks[k]) if k < len(blocks) and blocks[k] else p('Label')) for k in range(3)])]) + space(GAP)
def address(rel, name=None, phone=True, more=()):
    f = lambda x: f'#{{{rel}.{x}[S]}}'
    return [name or f'#{{{rel}[S]}}', f('Street'), f('Street 2'), (f('ZIP'), f('City')), f('State'), f('Country'), *([f('Phone')] if phone else []), *more]
def lines(columns, small=False, total=None, heading=''):
    """The table of a paper. A column: (header, mark or [marks], width or 0 = the rest, 'l' | 'r' | 'c', style). total: the sum row of a report, one text per column."""
    rest = WIDTH - sum(c[2] for c in columns); a = [c[2] or rest for c in columns]; n = len(a) - 1; jc = {'l': '', 'r': 'right', 'c': 'center'}
    ind = lambda k: {'left': PAD if k == 0 or columns[k][0] == 'Taxes' else IN, 'right': PAD if k == n else IN}; st = lambda c: c[4] if len(c) > 4 else 'Cell small' if small else 'Cell'
    v = (45, 45) if small else (80, 80)
    rows = [row([cell(a[k], p('Column', c[0], jc=jc[c[3]], keep=True, **ind(k)), GROUND, edge(bottom=(8, BRAND)), v='bottom') for k, c in enumerate(columns)], head=True),
            row([cell(a[k], [p(st(c), x, jc=jc[c[3]], **ind(k)) for x in several(c[1])], '', edge(bottom=(4, LINE))) for k, c in enumerate(columns)])]
    if total: rows.append(row([cell(a[k], p('Column', x, jc=jc[columns[k][3]], **ind(k)), GROUND, edge(top=(8, BRAND), bottom=(4, LINE))) for k, x in enumerate(total)]))
    return (p('Heading', heading, keep=True) if heading else '') + grid(a, rows, pad=v) + space(GAP_TABLE)
SUMS = [2640, 2500]                                              # label, amount: the block ends where the amounts of the table end
def closing(sums, notes=(), scan=None):
    """The sums at the right, the total white on blue; what is to be known about payment and delivery stands at the left of them. A sum: ('sum' | 'total' | 'due', label, amount). scan: (code, caption)."""
    w = sum(SUMS); left = WIDTH - w; rows = []
    for k, (kind, a, b) in enumerate(sums):
        st, g, v = {'sum': ('Sum', '', (0, 0)), 'due': ('Due', '', (30, 0)), 'total': ('Total', BRAND, (120, 120))}[kind]; v = (90, 0) if kind == 'sum' and k and sums[k - 1][0] == 'total' else (0, 60) if kind == 'sum' and k + 1 < len(sums) and sums[k + 1][0] == 'total' else v
        rows.append(row([cell(SUMS[0], p(st, a, left=PAD, right=IN), g, frame(g, 4) if g else '', pad=v, v='center' if g else 'top'), cell(SUMS[1], p(st, b, left=IN, right=PAD, jc='right'), g, frame(g, 4) if g else '', pad=v, v='center' if g else 'top')]))
    return grid([left, w], [row([cell(left, [p('Text', x, right=300) for x in notes] + ([space(80), grid([1830, left - 1830], [row([cell(1830, p('Text', scan[0])), cell(left - 1830, p('Label', scan[1], right=300), v='center')])]), space(20)] if scan else [p('Text')])), cell(w, grid(SUMS, rows) + space(20))])]) + space(GAP)
def heading(text): return p('Heading', text, keep=True)
def text(*marks): return ''.join(p('Text', *several(m)) for m in marks)
def box(label, content='', height=900, ground=''):
    """A framed box: a note, an instruction, or room to write by hand."""
    return grid([WIDTH], [row([cell(WIDTH, [*([p('Label', label, left=PAD, right=PAD)] if label else []), *(p('Text', x, left=PAD, right=PAD) for x in several(content))], ground)], height=height)], frame(LINE), (90, 90)) + space(GAP_SMALL)
def sign(date=('Date', ''), signature=('Signature', ''), name=('Name', '')):
    """Every paper for work ends with the same three fields: name, date, signature."""
    a = [3402, 2902, 3902]; e = frame(LINE)
    return grid(a, [row([cell(a[k], [p('Label', f[0], left=PAD, right=IN), p('Fact', f[1], left=PAD, right=IN)], '', e) for k, f in enumerate((name, date, signature))], height=1450)], '', (90, 60)) + space(GAP_SMALL)
def foot(mark):
    return p('Foot', mark, '<w:r><w:tab/></w:r>', 'Page ', FIELD('PAGE'), ' of ', FIELD('NUMPAGES'), extra=f'<w:pBdr><w:top w:val="single" w:sz="4" w:space="6" w:color="{LINE}"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="{WIDTH}"/></w:tabs>')

# ───────────────────────── PAPERS ─────────────────────────
def money(cur, amount): return f'#{{{cur}}}\u00a0#{{{amount}}}'      # the currency never parts from its amount
QTY, UNIT, PRICE, DISC, TAX, AMOUNT = 920, 930, 1350, 720, 870, 1580      # RM 1,234,567.00 stands on one line
def priced(rel, cur, price_cur=None, tax=''):
    m = lambda f: f'#{{{rel}.{f}}}'
    return lines([('Description', m('Printed label'), 0, 'l'), ('Quantity', m('Printed Quantity'), QTY, 'r'), ('Unit', m('Unit'), UNIT, 'l'), ('Unit Price', money(f'{rel}.{price_cur or cur}', f'{rel}.Printed Unit Price'), PRICE, 'r'),
                  ('Disc.%', m('Printed Discount'), DISC, 'r'), ('Taxes', m('Taxes') + tax, TAX, 'l'), ('Amount', money(f'{rel}.{cur}', f'{rel}.Printed Amount'), AMOUNT, 'r')])
def order(name, date, expiry=True):
    F = [(date, '#{Quotation/Order Date}')] + ([('#{Printed expiration label}', '#{Printed expiration}')] if expiry else []) + [('Salesperson', '#{Salesperson}'), ('Your Reference', '#{Customer Reference}')]
    return [head('Warehouse'), title(f'{name} #{{Number}}'), facts(F),
            parties(['Customer', *address('Customer', phone=False)], ['Invoicing Address', *address('Invoice Address')], ['Delivery Address', *address('Delivery Address')]),
            priced('Lines for the customer', 'Printed currency', 'Printed price currency', '#{Lines for the customer.Printed section taxes}'),
            closing([('sum', 'Untaxed Amount', money('Printed currency', 'Untaxed Amount')), ('sum', '#{Printed tax lines}', '#{Printed tax amounts}'), ('total', 'Total', money('Printed currency', 'Total'))],
                    ['#{Printed payment terms}', '#{Printed trade term}', '#{Printed shipping description}']),
            heading('#{Printed terms heading}'), text('#{Terms and conditions}')], '#{Warehouse.Company footer[S]}'
def invoice():
    C = 'Customer / Vendor'
    return [head('Journal'), title('#{Printed title}'),
            facts([('#{Printed date label}', '#{Invoice Date}'), ('#{Printed due date label}', '#{Printed due date}'), ('#{Printed source label}', '#{Source Document}'), ('#{Printed reference label}', '#{Printed reference}')]),
            parties(['Customer', *address(C, phone=False, more=['#{Printed customer SST}'])], ['Invoicing Address', *address(C)], ['Delivery Address', *address('Delivery Address')]),
            priced('Lines for the customer', 'Printed currency', 'Printed price currency', '#{Lines for the customer.Printed section taxes}'),
            closing([('sum', 'Untaxed Amount', money('Printed currency', 'Untaxed Amount')), ('sum', '#{Printed tax lines}', '#{Printed tax amounts}'), ('total', 'Total', money('Printed currency', 'Total')),
                     ('sum', '#{Printed payments}', '#{Printed payment amounts}'), ('due', '#{Printed amount due label}', '#{Printed amount due}'), ('sum', '#{Printed ringgit labels}', '#{Printed ringgit amounts}')],
                    ['#{Printed payment terms}', '#{Printed payment communication}', '#{Printed instalments}', '#{Printed trade term}', '#{Printed fiscal notes}'], ('#{[qrcode]MyInvois QR Link$[30*30]$}', '#{Printed QR caption}')),
            text('#{Terms and Conditions}')], '#{Journal.Company footer[S]}'
def receipt():
    I = lambda f: f'#{{Invoices.{f}}}'; H = lambda k: f'#{{Printed heading {k}}}'
    return [head('Journal'), title('#{Printed title} #{Number}'), facts([('Payment Date', '#{Date}'), ('#{Printed method label}', '#{Payment Method.Name[S]}'), ('#{Printed memo label}', '#{Memo}')]),
            parties(['#{Printed partner label}', *address('Customer/Vendor', phone=False)]),
            lines([(H(1), I('Invoice Date'), 1500, 'l'), (H(2), I('Number'), 2200, 'l'), (H(3), I('Customer Reference'), 0, 'l'), (H(4), money('Invoices.Printed currency', 'Invoices.Total'), AMOUNT, 'r'),
                   (H(5), money('Invoices.Printed currency', 'Invoices.Amount Paid'), AMOUNT, 'r'), (H(6), money('Invoices.Printed currency', 'Invoices.Amount Due'), AMOUNT, 'r')]),
            closing([('total', 'Payment Amount', money('Printed currency', 'Amount'))])], '#{Journal.Company footer[S]}'
def statement():
    L = lambda f: f'#{{Lines.{f}}}'; A = ['Not Due', '1 to 30 Days', '31 to 60 Days', '61 to 90 Days', 'Over 90 Days', 'Total Due (MYR)']
    return [head('Journal'), title('#{Type}'), facts([('Date', '#{Date}'), ('Overdue', '#{Overdue}')]), parties(['Customer', *address('Customer', phone=False)]), text('#{Message}'), space(GAP_SMALL),
            lines([('Date', L('Date'), 1150, 'l'), ('Number', L('Number'), 1800, 'l'), ('Reference', L('Reference'), 0, 'l'), ('Due Date', L('Due Date'), 1150, 'l'), ('Days Overdue', L('Days Overdue'), 1250, 'r'), ('Amount', L('Printed amount'), AMOUNT, 'r'), ('Amount Due', L('Printed amount due'), AMOUNT, 'r')]),
            closing([('total', 'Total Due', '#{Total Due}')]), lines([(a, f'#{{{a}}}', 1701, 'r') if k else (a, f'#{{{a}}}', 0, 'r') for k, a in enumerate(A)], heading='What is open, by how long it is past its due date (MYR)'), text('#{Note}')], '#{Journal.Company footer[S]}'
def purchase():
    return [head('Deliver To'), title('#{Printed title} #{Order Reference}'),
            facts([('#{Printed date label}', '#{Printed date}'), ('#{Printed arrival label}', '#{Printed arrival}'), ('#{Printed buyer label}', '#{Buyer}'), ('#{Printed reference label}', '#{Vendor Reference}'), ('#{Printed incoterm label}', '#{Incoterm.Code[S]}')]),
            parties(['Vendor', *address('Vendor', more=['#{Printed vendor tax ID}'])], ['#{Printed shipping heading}', *address('Dropship Address')]), priced('Order Lines', 'Printed currency'),
            closing([('sum', 'Untaxed Amount', money('Printed currency', 'Untaxed Amount')), ('sum', 'Taxes', money('Printed currency', 'Taxes')), ('total', 'Total', money('Printed currency', 'Total'))], ['#{Printed payment terms}']),
            text('#{Terms and Conditions}')], '#{Deliver To.Company footer[S]}'
def rfq():
    L = lambda f: f'#{{Order Lines.{f}}}'
    return [head('Deliver To'), title('Request for Quotation #{Order Reference}'), facts([('#{Printed arrival label}', '#{Printed arrival}'), ('#{Printed incoterm label}', '#{Incoterm.Code[S]}')]),
            parties(['Vendor', *address('Vendor', more=['#{Printed vendor tax ID}'])], ['#{Printed shipping heading}', *address('Dropship Address', more=['#{Printed ship date}'])]),
            lines([('Description', L('Printed label'), 0, 'l'), ('Quantity', L('Printed Quantity'), 1500, 'r'), ('Unit', L('Unit'), 1500, 'l')]), text('#{Terms and Conditions}')], '#{Deliver To.Company footer[S]}'
PRINTED = 'Printed #{ptime$[dd/MM/yyyy hh:mm tt]$}'
def slip(kind):
    M = lambda f: f'#{{move_line_ids.{f}}}'; out = kind == 'Delivery Slip'
    nr = ('#', M('sequencenumber'), 500, 'l'); prod = ('Product', M('product_id'), 0, 'l'); lot = ('Lot/Serial Number', M('lot_id'), 1750, 'l'); unit = ('Unit', M('product_uom_id'), 970, 'l')
    if out:
        F = facts([('Shipping date', '#{date_done}'), ('Order (source document)', '#{origin}'), ('Sales order', '#{sale_id[S]}', '#{Sales Order.Printed trade term[S]}'), ('Status', '#{state}')],
                  [('Scheduled date', '#{scheduled_date}'), ('Operation type', '#{picking_type_id[S]}'), ('From', '#{location_id[S]}'), ('Remaining quantities in', '#{x_inventory_backorder[S]}')])
        T = lines([nr, prod, lot, ('Package', M('result_package_id'), 1350, 'l'), ('Ordered', M('x_ordered_print'), 950, 'r'), ('Delivered', M('quantity'), 1150, 'r', 'Cell big'), unit], heading='Products')
        return [head('Operation Type'), title(f'{kind} #{{name}}', '#{[barcode]name$[60*14]$}'), F, parties(['Customer / delivery address', *address('Contact', '#{partner_id[S]}')], ['Carrier', '#{carrier_id[S]}', '§Tracking reference', '#{carrier_tracking_ref}'], ['Weight', '#{weight}']),
                T, box('Notes', '#{note}'), sign(('Validated on', '#{date_done}'), ('Signature', '#{signature$[48*20]$}')), p('Foot', PRINTED)], '#{Operation Type.Company footer[S]}'
    F = facts([('Date', '#{date_done}'), ('Source document', '#{origin}'), ('Return of', '#{return_id[S]}'), ('Status', '#{state}')], [('Operation type', '#{picking_type_id[S]}'), ('From', '#{location_id[S]}'), ('To', '#{location_dest_id[S]}')])
    return [head('Operation Type'), title(f'{kind} #{{name}}', '#{[barcode]name$[60*14]$}'), F, parties(['Contact', *address('Contact', '#{partner_id[S]}')]), lines([nr, prod, lot, ('Quantity', M('quantity'), 1150, 'r', 'Cell big'), unit], heading='Products'),
            box('', ['Please put this slip inside the return parcel, so that it can be matched to #{name}.', '#{Operation Type.Printed return note[S]}'], 0, GROUND), box('Return reason / notes', '#{note}'), sign(('Validated on', '#{date_done}'), ('Signature', '#{signature$[48*20]$}')), p('Foot', PRINTED)], '#{Operation Type.Company footer[S]}'
def repair():
    P = lambda f: f'#{{Parts.{f}}}'
    return [head('Operation Type'), title('Repair Order #{Repair Reference}', '#{[barcode]Repair Reference$[62*14]$}'), facts([('Scheduled Date', '#{Scheduled Date}'), ('#{Printed responsible label}', '#{Responsible}'), ('Status', '#{Status}'), ('Warranty', '#{Printed warranty}')]),
            parties(['#{Printed customer label}', '#{Customer[S]}'], ['Product', '#{Product to Repair[S]}'], ['Quantity', ('#{Product Quantity}', '#{Unit[S]}')]), heading('#{Printed fault heading}'), text('#{Repair Description}'), space(GAP_SMALL),
            lines([('', P('Type'), 1500, 'l'), ('Description', P('Product'), 0, 'l'), ('Quantity', P('Demand'), 1300, 'r', 'Cell big'), ('Unit', P('Unit'), 1300, 'l')], heading='Parts'), heading('#{Printed notes heading}'), text('#{Internal Notes}'), space(GAP_SMALL),
            box('Work done', '', 1700), sign()], '#{Operation Type.Company footer[S]}'
PAPERS = {
    '6ab2badf7903a53029f5b5be': lambda: order('Quotation', 'Quotation Date'),
    '6ab2bb577903a53029f5b5c0': lambda: order('Sales Order', 'Order Date', expiry=False),
    '6ab258cd7903a53029f5ade7': lambda: order('#{Printed heading}', '#{Printed date name}'),
    '6b2bc03cc936918a141d6535': lambda: order('Pro Forma Invoice', 'Issued Date'),
    '6ab5c1d87903a53029f5c60c': invoice, '6b2abf14c47d1d4bfbd49ef8': receipt, '6b2ac5f7c936918a141d61ae': statement,
    '6b2a887fc936918a141d60e2': purchase, '6b2a886ec47d1d4bfbd49ee2': rfq,
    '6afbd93f54755e65f9adbb97': lambda: slip('Delivery Slip'), '6afbd98854755e65f9adbb99': lambda: slip('Return Slip'), '6b2ac7aac936918a141d61b1': repair,
}

# ───────────────────────── FILE ─────────────────────────
def styles():
    fonts = f'<w:rFonts w:ascii="{FONT}" w:hAnsi="{FONT}" w:eastAsia="{FONT}" w:cs="{FONT}"/>'; out = []
    for name, (size, bold, colour, line, before, after) in STYLES.items():
        s, main = round(size * 2), name == 'Text'
        out.append(f'<w:style w:type="paragraph" {"w:default=" + chr(34) + "1" + chr(34) if main else "w:customStyle=" + chr(34) + "1" + chr(34)} w:styleId="{sid(name)}"><w:name w:val="{"Normal" if main else "EMS " + name}"/>{"" if main else f"""<w:basedOn w:val="{sid("Text")}"/>"""}<w:qFormat/>'
                   f'<w:pPr><w:spacing w:before="{before * 20}" w:after="{after * 20}" w:line="{round(line * 240)}" w:lineRule="auto"/></w:pPr><w:rPr>{"<w:b/><w:bCs/>" if bold else ""}<w:color w:val="{colour}"/><w:sz w:val="{s}"/><w:szCs w:val="{s}"/></w:rPr></w:style>')
    return (f'{XML}<w:styles {NS}><w:docDefaults><w:rPrDefault><w:rPr>{fonts}<w:color w:val="{INK}"/><w:sz w:val="19"/><w:szCs w:val="19"/><w:lang w:val="en-GB" w:eastAsia="zh-CN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'
            f'{"".join(out)}<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>')
MARK = re.compile(r'#\{[^}]*\}|#\[\w+\]\{[^}]*\}|\{\{[^}]*\}\}|\$\[[^\]]*\]\$')
def marks(path):
    z = zipfile.ZipFile(path); c = collections.Counter()
    for n in z.namelist():
        if re.match(r'word/(document|header\d*|footer\d*)\.xml$', n):
            for q in re.findall(r'<w:p[ >].*?</w:p>', z.read(n).decode(), flags=re.S): c.update(MARK.findall(''.join(re.findall(r'<w:t(?: [^>]*)?>(.*?)</w:t>', q, flags=re.S))))
    return c
def build(i, name, folder='new'):
    parts, footer = PAPERS[i](); W = 'application/vnd.openxmlformats-officedocument.wordprocessingml.'; REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/'
    files = {'[Content_Types].xml': f'{XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>'
                 + ''.join(f'<Override PartName="/word/{a}.xml" ContentType="{W}{b}+xml"/>' for a, b in (('document', 'document.main'), ('styles', 'styles'), ('settings', 'settings'), ('footer1', 'footer'))) + '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>',
             '_rels/.rels': f'{XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="{REL}officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>',
             'word/_rels/document.xml.rels': f'{XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + ''.join(f'<Relationship Id="rId{k}" Type="{REL}{t}" Target="{f}.xml"/>' for k, t, f in ((1, 'styles', 'styles'), (2, 'settings', 'settings'), (3, 'footer', 'footer1'))) + '</Relationships>',
             'word/document.xml': f'{XML}<w:document {NS}><w:body>{"".join(parts)}<w:sectPr><w:footerReference w:type="default" r:id="rId3"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="{TOP}" w:right="{SIDE}" w:bottom="{BOTTOM}" w:left="{SIDE}" w:header="425" w:footer="{FOOT}" w:gutter="0"/></w:sectPr></w:body></w:document>',
             'word/footer1.xml': f'{XML}<w:ftr {NS}>{foot(footer)}</w:ftr>', 'word/styles.xml': styles(),
             'word/settings.xml': f'{XML}<w:settings {NS}><w:defaultTabStop w:val="720"/><w:characterSpacingControl w:val="doNotCompress"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>',
             'docProps/core.xml': f'{XML}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>{escape(name)}</dc:title></cp:coreProperties>'}
    out = f'{HERE}/{folder}/{i}.docx'
    with zipfile.ZipFile(out + '.part', 'w', zipfile.ZIP_DEFLATED) as z:
        for n, x in files.items(): z.writestr(zipfile.ZipInfo(n, (2026, 12, 26, 0, 0, 0)), x, zipfile.ZIP_DEFLATED)
    a, b = marks(f'{HERE}/old/{i}.docx'), marks(out + '.part')
    if a != b: os.remove(out + '.part'); sys.exit(f'{name}: marks differ. Missing {list((a - b).elements())}, new {list((b - a).elements())}')
    os.replace(out + '.part', out); return sum(b.values())
if __name__ == '__main__':
    N = {x[2]: x[1] for x in json.load(open(f'{HERE}/index.json'))}; todo = [i for i in PAPERS if not sys.argv[1:] or i in sys.argv[1:] or N[i] in sys.argv[1:]]
    os.makedirs(f'{HERE}/new', exist_ok=True); print(', '.join(f'{N[i]} {build(i, N[i])}' for i in todo), f'| {len(todo)} made (marks in each)')
