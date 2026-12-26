#!/usr/bin/env python3
"""Fills templates the way HAP does it, with invented values, to judge the look.   python3 fill.py <folder with templates> <folder for the result> <full|bare|long> [id …]"""
import copy, hashlib, io, json, os, re, sys, zipfile
from lxml import etree
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from guess import guess
W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'; HERE = os.path.dirname(os.path.abspath(__file__))
rm = lambda x: f'{x:,.2f}'
GOODS = [('[DSK-160] Oak executive desk, 160 × 80 cm\nSolid oak top with cable channel and height-adjustable steel frame in matt black, delivered and assembled on the second floor, five-year warranty on the lifting columns', 8, 'Units', 1560, 0, '10% G'),
         ('[CHR-ERG] Ergonomic office chair, mesh back', 24, 'Units', 465, 10, '10% G'), ('Services on site', 0, '', 0, 0, ''), ('Assembly and set-up', 16, 'Hours', 85, 0, '8% S'), ('Delivery Klang Valley', 1, 'Units', 350, 0, '8% S'), ('[CAB-3D] Mobile pedestal, three drawers, anthracite 炭灰色', 12, 'Pack of 6', 268.5, 0, '10% G,8% S')]
def goods(n):
    out = []
    for k in range(n):
        d, q, u, p, c, t = GOODS[k % len(GOODS)]; a = q * p * (100 - c) / 100
        out.append(dict(d=d, q=rm(q) if q else '', u=u, p=rm(p) if q else '', c=rm(c) if c else '', t=t, a=rm(a) if q else '', cur='RM' if q else '', n=a, lot='LOT-2026-0%d' % (412 + k) if k % 2 == 0 else '', pack='PACK000%d' % (311 + k) if k % 3 == 0 else ''))
    return out
def values(name, variant):
    bare = variant == 'bare'; L = goods({'full': 6, 'bare': 1, 'long': 38}[variant]); u = sum(x['n'] for x in L); v8 = sum(x['n'] for x in L if '8%' in x['t']); v10 = sum(x['n'] for x in L if '10%' in x['t']); tax = v8 * .08 + v10 * .1; tot = u + tax
    co = {'Company name': 'NOCOLY SDN. BHD.', 'Company address': '11-02, Jalan Austin Heights 8/5, Taman Mount Austin, 81100 Johor Bahru, Johor, Malaysia', 'Company registration': 'Registration No. 202601000000 · TIN C60000000000 · SST No. J31-0000-00000000', 'Company footer': '+60 7-000 0000 · hello@example.com · www.example.com'}
    ad = lambda n, s, s2, z, c, st, ph: {'': n, 'Street': s, 'Street 2': s2, 'ZIP': z, 'City': c, 'State': st, 'Country': 'Malaysia', 'Phone': ph}
    A = ad('Kilang Maju Jaya Sdn. Bhd.', '12, Jalan Kilang Midah 3', 'Taman Perindustrian Bukit Raja', '40000', 'Shah Alam', 'Selangor (MY)', '+60 3-0000 0000'); B = ad('Kilang Maju Jaya Sdn. Bhd., Accounts Department 陈美玲', 'Level 8, Menara Seri Damai', '3, Jalan Ampang', '50450', 'Kuala Lumpur', 'Kuala Lumpur (MY)', '+60 3-0000 0001'); C = ad('Kilang Maju Jaya Sdn. Bhd., Central Store', 'Lot 8, Jalan Gudang 15/2', '', '40150', 'Shah Alam', 'Selangor (MY)', '+60 12-000 0002')
    if bare: A = ad('Kedai Aman', '', '', '', '', '', ''); B = dict(A); C = {k: '' for k in A}
    V = {}
    for rel, a in (('Customer', A), ('Vendor', A), ('Customer / Vendor', A), ('Customer/Vendor', A), ('Contact', A), ('Invoice Address', B), ('Delivery Address', C), ('Dropship Address', {k: '' for k in A} if bare else C)):
        for k, x in a.items(): V[rel + ('.' + k if k else '')] = x
    o = lambda full, empty='': empty if bare else full
    V.update({'Number': {'Payment Receipt': 'PBNK1/2026/00011', 'Statement of Account': ''}.get(name, 'S01028'), 'Quotation/Order Date': '26/12/2026 02:09:17 PM', 'Printed expiration label': 'Expiration', 'Printed expiration': '25/01/2027', 'Salesperson': 'Nur Aisyah binti Rahman', 'Customer Reference': o('PO-2026-1187'), 'Printed heading': 'Quotation', 'Printed date name': 'Quotation Date', 'Printed currency': 'RM', 'Untaxed Amount': rm(u), 'Taxes': rm(tax), 'Total': rm(tot),
              'Printed tax lines': f'SST 8% on RM {rm(v8)}\nSST 10% on RM {rm(v10)}' if v8 else f'SST 10% on RM {rm(v10)}', 'Printed tax amounts': f'RM {rm(v8 * .08)}\nRM {rm(v10 * .1)}' if v8 else f'RM {rm(v10 * .1)}', 'Printed terms heading': o('Terms & Conditions'), 'Printed payment terms': 'Payment terms: 30 Days', 'Printed trade term': o('Incoterm: DAP Shah Alam'), 'Printed shipping description': o('Shipping Description: two deliveries, the chairs first'),
              'Terms and conditions': o('Prices are in Ringgit Malaysia and hold until the expiration date.\nGoods stay our property until they are paid in full. Please check the delivery on arrival and tell us about any damage within seven days.'),
              'Printed title': {'Invoice': o('Invoice INV/2026/00061', 'Draft Invoice'), 'Payment Receipt': 'Payment Receipt', 'Purchase Order': 'Purchase Order'}.get(name, ''), 'Printed date label': {'Purchase Order': 'Order Date'}.get(name, 'Invoice Date'), 'Invoice Date': '26/12/2026', 'Printed due date label': 'Due Date', 'Printed due date': '25/01/2027', 'Printed source label': o('Source'), 'Source Document': o('S01028'), 'Printed reference label': o('Reference'), 'Printed reference': o('PO-2026-1187'), 'Printed customer SST': o('SST: B16-0000-00000000'),
              'MyInvois QR Link': 'https://example.com/e-invoice', 'Printed ringgit labels': '', 'Printed ringgit amounts': '', 'Printed payments': o('Paid on 26/12/2026\nPaid on 28/12/2026'), 'Printed payment amounts': o('RM 10,000.00\nRM 2,500.00'), 'Printed amount due label': o('Amount Due'), 'Printed amount due': o('RM ' + rm(tot - 12500)), 'Printed payment communication': o('Payment Communication: INV/2026/00061'), 'Printed instalments': o('30% on 26/12/2026: RM 9,126.00\nBalance on 25/01/2027'), 'Printed fiscal notes': '', 'Printed QR caption': o('Scan this QR Code to check the e-invoice at MyInvois'), 'Terms and Conditions': o('Goods stay our property until they are paid in full. Please check the delivery on arrival and tell us about any damage within seven days.'),
              'Date': '26/12/2026', 'Amount': rm(tot), 'Printed method label': 'Payment Method', 'Payment Method.Name': 'Bank Transfer', 'Printed memo label': o('Memo'), 'Memo': o('INV/2026/00061'), 'Printed partner label': 'Customer:', **{f'Printed heading {k}': o(x) for k, x in enumerate(('', 'Invoice Date', 'Invoice Number', 'Reference', 'Amount', 'Paid', 'Due Amount')) if k},
              'Type': 'Statement of Account', 'Total Due': 'RM 38,240.50', 'Overdue': 'RM 12,480.00', 'Message': o('Dear Sir or Madam, please find below what is open on your account today. If a payment is already on its way, please take this letter as information only.'), 'Note': o('Bank: Example Bank Berhad · Account 0000 0000 0000'), 'Not Due': '25,760.50', '1 to 30 Days': '8,480.00', '31 to 60 Days': '4,000.00', '61 to 90 Days': '0.00', 'Over 90 Days': '0.00', 'Total Due (MYR)': '38,240.50',
              'Order Reference': 'P00470', 'Printed date': '26/12/2026', 'Printed arrival label': o('Expected Arrival', 'Expected Arrival'), 'Printed arrival': '02/01/2027', 'Printed buyer label': 'Buyer', 'Buyer': 'Lim Wei Jian 林伟健', 'Printed reference label': o('Your Order Reference'), 'Vendor Reference': o('Q-2026-88'), 'Printed incoterm label': o('Incoterm'), 'Incoterm.Code': o('DAP'), 'Printed shipping heading': o('Shipping address'), 'Printed vendor tax ID': o('Tax ID: C20000000000'), 'Printed ship date': o('Requested Ship Date: 02/01/2027'),
              'name': 'WH/OUT/04419' if name == 'Delivery Slip' else 'WH/IN/00231', 'partner_id': A[''], 'date_done': o('26/12/2026 02:30:34 PM'), 'origin': o('S01028'), 'sale_id': o('S01028'), 'Sales Order.Printed trade term': '', 'state': o('Done', 'Ready'), 'scheduled_date': '26/12/2026 02:21:45 PM', 'picking_type_id': 'Shah Alam: Delivery Orders' if name == 'Delivery Slip' else 'Shah Alam: Receipts', 'location_id': 'WH/Stock' if name == 'Delivery Slip' else 'Partners/Customers', 'location_dest_id': 'WH/Stock', 'return_id': 'WH/OUT/04419', 'x_inventory_backorder': o('WH/OUT/04420'), 'carrier_id': o('Laju Express'), 'carrier_tracking_ref': o('LJX 8801 2245 MY'), 'weight': '245.00',
              'note': o('Please call the store 30 minutes before you arrive.'), 'ptime': '26/12/2026 02:30 PM', 'Operation Type.Printed return note': 'Send the parcel to:\nNOCOLY SDN. BHD., 11-02, Jalan Austin Heights 8/5, 81100 Johor Bahru',
              'Repair Reference': 'WH/RO/00042', 'Printed customer label': o('Customer'), 'Product to Repair': 'Ergonomic office chair, mesh back', 'Product Quantity': '1.00', 'Unit': 'Units', 'Status': 'Confirmed', 'Scheduled Date': '27/12/2026 09:00:00 AM', 'Printed responsible label': o('Responsible'), 'Responsible': o('Muthu Kumar'), 'Printed warranty': 'Under warranty', 'Printed fault heading': o('Repair Description'), 'Repair Description': o('The gas spring no longer holds the seat; it sinks within a minute. The left armrest is loose.'), 'Printed notes heading': o('Repair Notes'), 'Internal Notes': o('Check the castors as well.')})
    if name == 'Repair Order' and bare: V['Customer'] = ''
    R = {'Lines for the customer': [{'Printed label': x['d'], 'Printed Quantity': x['q'], 'Unit': x['u'], 'Printed price currency': x['cur'], 'Printed Unit Price': x['p'], 'Printed Discount': x['c'], 'Taxes': x['t'], 'Printed section taxes': '', 'Printed currency': x['cur'], 'Printed Amount': x['a']} for x in L]}
    R['Order Lines'] = R['Lines for the customer']; R['Invoices'] = [] if bare else [{'Invoice Date': '26/12/2026', 'Number': 'INV/2026/00061', 'Customer Reference': 'PO-2026-1187', 'Printed currency': 'RM', 'Total': '30,042.12', 'Amount Paid': '30,042.12', 'Amount Due': '0.00'}, {'Invoice Date': '12/12/2026', 'Number': 'INV/2026/00048', 'Customer Reference': '', 'Printed currency': 'RM', 'Total': '4,240.00', 'Amount Paid': '1,000.00', 'Amount Due': '3,240.00'}]
    R['Lines'] = [{'Date': '%02d/11/2026' % (2 + 5 * k % 27), 'Number': f'INV/2026/000{41 + k}', 'Reference': 'PO-2026-11%d' % (60 + k) if k % 2 else '', 'Due Date': '%02d/12/2026' % (2 + 5 * k % 27), 'Days Overdue': str(24 - 5 * k) if k < 4 else '', 'Printed amount': 'RM ' + rm(12480 - 1040 * (k % 9)), 'Printed amount due': 'RM ' + rm(8480 - 740 * (k % 9))} for k in range({'full': 5, 'bare': 1, 'long': 40}[variant])]
    S = [x for x in L if x['q']]; R['move_line_ids'] = [{'sequencenumber': str(k + 1), 'product_id': x['d'].split('\n')[0], 'lot_id': x['lot'], 'result_package_id': x['pack'], 'x_ordered_print': x['q'].split('.')[0], 'quantity': x['q'].split('.')[0], 'product_uom_id': x['u']} for k, x in enumerate(S)]
    R['Parts'] = [{'Type': 'Add', 'Product': '[GAS-120] Gas spring class 4, 120 mm stroke', 'Demand': '1.00', 'Unit': 'Units'}, {'Type': 'Remove', 'Product': '[GAS-100] Gas spring class 3', 'Demand': '1.00', 'Unit': 'Units'}, {'Type': 'Add', 'Product': 'Hexagon screw M6 × 25', 'Demand': '4.00', 'Unit': 'Units'}][:1 if bare else 3]
    V.update({'Comparison Periods': 'Comparison 1: 01/11/2026 – 30/11/2026\nComparison 2: 01/10/2026 – 31/10/2026', 'Printed used heading': 'Consumed', 'Printed quantity label': 'Quantity to Produce', 'Printed quantity': '12.00', 'Reference': 'WH/MO/00311', 'State': 'In Progress', 'Work Order': 'Cutting', 'Project': 'New store Shah Alam', 'complete_name': 'WH/Stock/Shelf 4', 'Session.POS Configuration': 'Shop Shah Alam'}); V.update({k: o(x) for k, x in {'Printed operations heading': 'Operations', 'Printed operations heading 1': 'Operation', 'Printed operations heading 2': 'Work Center', 'Printed operations heading 3': 'Duration (minutes)', 'Printed operations heading 4': 'Actual Duration (minutes)', 'Printed deadline label': 'Deadline', 'Source': 'S01028', 'Session.Receipt Header': 'Thank you for shopping with us', 'Session.Receipt Footer': 'Goods may be exchanged within 7 days with this receipt.', 'Printed e-invoice request': 'Scan to ask for an e-invoice until 31/12/2026', 'Customer.Tax ID': 'C20000000000'}.items()}); V['Order Reference'] = 'Shop 1/00412' if name == 'Receipt' else V['Order Reference']
    V.update({'Name': {'Aged Balance': 'Aged Receivable · 31/12/2026', 'General Ledger': 'General Ledger · 01/12/2026 – 31/12/2026', 'Trial Balance': 'Trial Balance · 01/12/2026 – 31/12/2026', 'Partner Ledger': 'Partner Ledger · 01/12/2026 – 31/12/2026', 'SST-02 Return': 'SST-02 · 01/11/2026 – 31/12/2026'}.get(name, 'Profit and Loss · 01/12/2026 – 31/12/2026'), 'Computed On': '26/12/2026 02:30:00 PM', 'user_id': 'Muthu Kumar', 'x_instructions_print': '', 'picking_warning_text': o('Heavy goods: use the pallet truck.'), **{f'Total {k}': x for k, x in (('At Date', '104,120.00'), ('1-30', '38,240.50'), ('31-60', '12,480.00'), ('61-90', '1,204,000.00'), ('91-120', '0.00'), ('Older', '-250.00'), ('Open', '1,358,590.50'))}}); co.update({'Company.Company Name': co['Company name'], 'Company.Printed address': co['Company address'], 'Company.Printed registration': co['Company registration']}); V['Message'] = V['Message'] if name != 'Aged Balance' else 'Posted entries up to 26/12/2026, amounts in RM'
    R['Aged Balances'] = [{'Name': n, 'At Date': '26,030.00', '1-30': '9,560.12', '31-60': '3,120.00', '61-90': '301,000.00', '91-120': '0.00', 'Older': '-62.50', 'Total': '339,647.62'} for n in ('Kilang Maju Jaya Sdn. Bhd.', 'Kedai Aman', '陈美玲 Trading', 'Syarikat Perabot Selatan (Johor) Sdn. Bhd.')]
    R['x_lines_qty'] = [{'product_id': x['d'].split('\n')[0], 'x_barcode_print': '955000%d' % (4412 + k), 'quantity': x['q'], 'product_uom_id': x['u'], 'location_id': 'WH/Stock/Shelf %d' % (k + 1), 'package_id': x['pack'], 'location_dest_id': 'WH/Output', 'result_package_id': '', 'lot_id': x['lot']} for k, x in enumerate(S)]
    return {**V, **co}, R
def picture(kind, text, w, h):
    s = 12; im = Image.new('RGB', (int(w * s), int(h * s)), 'white'); d = ImageDraw.Draw(im); bits = ''.join(f'{b:08b}' for b in hashlib.sha512(text.encode()).digest() * 8)
    if kind == 'barcode':
        x = 6 * s
        for b in range(0, 400, 2):
            t = (1 + int(bits[b])) * 3; d.rectangle([x, s, x + t, h * s - 4 * s], fill='black'); x += t + (1 + int(bits[b + 1])) * 3
            if x > (w - 7) * s: break
        d.text((w * s / 2, h * s - 2 * s), text, fill='black', anchor='mm', font=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf', int(2.6 * s)))
    elif kind == 'qrcode':
        n = 29; c = w * s / n
        for i in range(n * n):
            if bits[i % len(bits)] == '1': d.rectangle([i % n * c, i // n * c, (i % n + 1) * c, (i // n + 1) * c], fill='black')
        for a, b in ((0, 0), (n - 7, 0), (0, n - 7)):
            for q, f in ((0, 'black'), (1, 'white'), (2, 'black')): d.rectangle([(a + q) * c, (b + q) * c, (a + 7 - q) * c, (b + 7 - q) * c], fill=f)
    elif kind == 'signature': d.line([(k * s * .4 + 3 * s, h * s / 2 + (int(bits[k * 3:k * 3 + 3], 2) - 3.5) * s * 1.1) for k in range(80)], fill='#1b2a6b', width=5, joint='curve')
    else: d.rounded_rectangle([0, 0, w * s - 1, h * s - 1], 30, fill='#0B1F3A'); d.text((w * s / 2, h * s / 2), 'your logo' if h < 40 else 'picture of the receipt', fill='white', anchor='mm', font=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', 6 * s))
    b = io.BytesIO(); im.save(b, 'PNG'); return b.getvalue()
DRAW = '<w:drawing xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="{x}" cy="{y}"/><wp:docPr id="{n}" name="p{n}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="{n}" name="p{n}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdp{n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{x}" cy="{y}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing>'
RICH = {'Terms and conditions', 'Terms and Conditions', 'Repair Description', 'Internal Notes'}; M = re.compile(r'#\{(?:\[(\w+)\])?([^}$\[]*)(?:\[S\])?(?:\$\[([^\]]*)\]\$)?(?:\[S\])?\}')
def subtable(tx):
    for m in M.finditer(tx):
        if '[S]' not in m.group(0) and '.' in m.group(2): return m.group(2).split('.')[0]
def fill(src, dst, name, variant):
    V, R = values(name, variant); zin = zipfile.ZipFile(src); out = {n: zin.read(n) for n in zin.namelist() if not n.endswith('/')}; pics = {}; missing = set()
    look = lambda k: next((V[q] for q in (k, k.split('.')[-1] if re.search(r'Company|footer', k) else k) if q in V), None)
    def one(t, over):
        def sub(m):
            kind, k, size = m.groups(); v = over.get(k, look(k))
            if v is None: missing.add(k); v = guess(kind, k, over.get('#', 0)) if variant != 'bare' or kind == 'barcode' or '#' in over else ''
            if kind or (size and '*' in size) or k.lower().endswith('logo') or k == 'Attachments':
                if variant == 'bare' and kind != 'barcode' or (k == 'signature' and variant != 'full'): return ''
                a, b = size.split('_')[0].split('*'); n = len(pics) + 1; a, b = float(a), float(b) if b != 'auto' else 18.; a, b = (170., 90.) if a > 180 else (a, b); pics[n] = picture(kind or ('signature' if k == 'signature' else 'logo'), v or k, a, b); return f'{n},{a},{b}'
            return v
        return M.sub(sub, t)
    for n in list(out):
        if not re.match(r'word/(document|header\d*|footer\d*)\.xml$', n): continue
        root = etree.fromstring(out[n])
        for tr in [t for t in root.iter(W + 'tr') if not list(t.iter(W + 'tbl'))]:
            tx = ''.join(x.text or '' for x in tr.iter(W + 't')); rel = next((r for r in R if re.search(r'#\{(?:\[\w+\])?' + re.escape(r) + r'\.', tx)), None) or subtable(tx)
            if rel and rel not in R: R[rel] = [{} for _ in range({'full': 5, 'bare': 1, 'long': 60}[variant])]
            if rel:
                for no, rec in enumerate(R[rel]):
                    c = copy.deepcopy(tr); tr.addprevious(c)
                    for t in c.iter(W + 't'): t.text = one(t.text or '', {'#': no, **{f'{rel}.{k}': v for k, v in rec.items()}})
                if not R[rel]:
                    for t in tr.iter(W + 't'): t.text = ''
                else: tr.getparent().remove(tr)
        for t in list(root.iter(W + 't')):
            raw = t.text or ''; m = M.fullmatch(raw.strip()); t.text = one(raw, {}); r = t.getparent(); q = r.getparent()
            if m and m.group(2) in RICH and t.text:
                for x in t.text.split('\n'): q.addprevious(etree.fromstring(f'<w:p xmlns:w="{W[1:-1]}"><w:r><w:t>{x}</w:t></w:r></w:p>'))
                q.getparent().remove(q); continue
            bits = re.split(r'([^]*|\n)', t.text)
            if len(bits) > 1:
                at = r.index(t); r.remove(t)
                for b in bits:
                    if b == '\n': e = etree.Element(W + 'br')
                    elif b.startswith(''): i, a, h = b.strip('').split(','); e = etree.fromstring(DRAW.format(n=i, x=int(float(a) * 36000), y=int(float(h) * 36000)))
                    elif b: e = etree.Element(W + 't'); e.text = b; e.set('{http://www.w3.org/XML/1998/namespace}space', 'preserve')
                    else: continue
                    r.insert(at, e); at += 1
        out[n] = etree.tostring(root, xml_declaration=True, encoding='UTF-8', standalone=True)
    if pics:
        k = 'word/_rels/document.xml.rels'; out[k] = out[k].replace(b'</Relationships>', ''.join(f'<Relationship Id="rIdp{i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/p{i}.png"/>' for i in pics).encode() + b'</Relationships>'); out.update({f'word/media/p{i}.png': b for i, b in pics.items()})
        if b'Extension="png"' not in out['[Content_Types].xml']: out['[Content_Types].xml'] = out['[Content_Types].xml'].replace(b'<Default ', b'<Default Extension="png" ContentType="image/png"/><Default ', 1)
    with zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED) as z: [z.writestr(n, b) for n, b in out.items()]
    return missing
if __name__ == '__main__':
    src, dst, variant = sys.argv[1:4]; N = {x[2]: x[1] for x in json.load(open(f'{HERE}/index.json'))}; os.makedirs(dst, exist_ok=True); miss = {}
    for i in sys.argv[4:] or [f[:-5] for f in os.listdir(src) if f.endswith('.docx')]:
        q = fill(f'{src}/{i}.docx', f'{dst}/{i}.docx', N[i], variant)
        if q: miss[N[i]] = sorted(q)
    print(variant, 'filled; no value for:', miss or 'none')
