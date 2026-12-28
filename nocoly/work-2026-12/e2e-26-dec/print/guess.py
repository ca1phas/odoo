"""Invented values for fields that fill.py does not name itself."""
import re
P_L = ['Income', '    Sales of goods', '    Services', 'Cost of sales', '    Purchases', 'Gross Profit', 'Expenses', '    Rent', '    Salaries', 'Net Profit']
NAMES = {'Lines.Name': P_L, 'Compared Lines.Name': P_L,
         'Return Lines.Name': ['11a) Taxable goods at 5%', '11b) Taxable goods at 10%', '11c) Taxable services at 6%', '11d) Other taxable services at 8%', '12) Total tax payable'],
         'Ledger Lines.Name': ['110000 Accounts Receivable', '110000 Accounts Receivable', '210400 Bank Suspense Account', '400000 Sales of goods, Peninsular Malaysia', '400000 Sales of goods, Peninsular Malaysia'],
         'Balances.Name': ['110000 Accounts Receivable', '210400 Bank Suspense Account', '240100 SST payable', '400000 Sales of goods', '500000 Purchases']}
GOODS = ['[DSK-160] Oak executive desk, 160 x 80 cm', '[CHR-ERG] Ergonomic office chair, mesh back', 'Hexagon screw M6 x 25', 'Steel frame, matt black', 'Cable channel']
RULES = [('minutes|duration', lambda i: str(15 * (i + 2))), ('hours|quantity$', lambda i: f'{i + 1}.50'), ('computed on|start|scheduled|order date', lambda i: '26/12/2026 02:30:00 PM'),
         ('date|deadline|^from$|^to$|next', lambda i: f'{24 + i % 7}/12/2026'), ('currency', lambda i: 'RM'), ('to consume|demand|qty|items', lambda i: f'{4 * (i + 1)}.00'), ('uom|unit$', lambda i: 'Units'),
         ('lot', lambda i: f'LOT-2026-04{12 + i}'), ('package', lambda i: f'PACK000{311 + i}'), ('location', lambda i: f'WH/Stock/Shelf {i + 1}'), ('partner|customer$|contact', lambda i: 'Kilang Maju Jaya Sdn. Bhd.'),
         ('user|responsible|employee|manager|cashier', lambda i: 'Muthu Kumar'), ('work order', lambda i: ('Cutting', 'Assembly')[i % 2]), ('work center', lambda i: 'Assembly line 2'), ('picking|transfer|number|reference|source|order$', lambda i: f'WH/OUT/0{4419 + i}'),
         ('stat', lambda i: 'In Progress'), ('category', lambda i: 'Travel & Accommodation'), ('taxes$', lambda i: '8% S'), ('product|item', lambda i: GOODS[i % 5]), ('description|task|name', lambda i: 'Site visit and set-up of the new store'),
         ('paid by', lambda i: 'Employee (to reimburse)'), ('payment method', lambda i: ('Cash', 'Card')[i % 2]), ('discount', lambda i: '10.00' if i == 1 else ''), ('note|mark|message|rounding|request|header|footer', lambda i: '')]
def guess(kind, k, i=0):
    q = k.split('.')[-1]
    if k in NAMES: return NAMES[k][i % len(NAMES[k])]
    if kind: return f'95500044{12 + i}' if 'arcode' in k else 'WH/MO/00311'
    for x, v in RULES:
        if re.search(x, q, re.I): return v(i)
    return f'{1234.5 * (i + 1) * (1 + len(q) % 7):,.2f}' if re.search('debit|credit|balance|total|amount|price|tax|change|comparison|sales|payable|given|13|15|older|[0-9]', q, re.I) else q
