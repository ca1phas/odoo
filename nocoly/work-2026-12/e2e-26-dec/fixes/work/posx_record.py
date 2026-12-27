"""adds the repairs of the till to fixes/REPAIRS.md and fixes/repaired.json; what stands there is kept, both files are copied to fixes/backup first"""
import json, os, shutil
F='/tmp/claude-0/s/540252497051/scratchpad/uft/fixes'
TILL="the till's own screen (POS Terminals › *Terminal Cashier Screen*, field `6ae057d2cf693fce891b8b59`, version 49 → 50)"; DECK='the till on Operation Deck › Point of Sale (plug-in version `6b2eb3ddd6740cf1110e0b33` → `6b2fc92ed6740cf1110e0b34`)'
R=[
('E2E-POS-B1',f'{TILL} and {DECK}',"a scan's Enter pressed the button touched last once more: 1 tea tapped and 1 mug scanned gave 2 teas","the Enter that ends a scan presses nothing, on any screen of the till (on the payment screen a scan would press +10 or the payment method again)","E2E-POS-05 run 4: 11 of 11, step 7 with it; the same three cases and a scan on the payment screen on the deck's till",
 "A scan adds only what was scanned; it no longer presses the button touched last.","E2E-POS-05 again: all 11 steps right, step 7 with it. The same on the till of the Operation Deck."),
('E2E-POS-B5','both tills, function `pressPad`','after a refused Price the digits went to the quantity: 2 sets became 230','digits belong to the key pressed last, also when it was refused: they are refused with the same words until Qty is pressed. Holds for the price of a set, for a refund line and for % Disc and Price without the right','E2E-POS-07 run 2: 7 of 7, step 3 with it; a cashier without the right and a refund line: only with the live code run by itself (12 cases), because this user is a manager',
 'Digits after a refused Price or % Disc change nothing any more; before, they changed the quantity.','E2E-POS-07 again: all 7 steps right, step 3 with it. Without the right to discount: tried with the code alone, not on the screen.'),
('E2E-POS-B6','both tills, functions `turned` and `chooseLot`','+/- emptied the lot of the line','the lot stays when +/- is pressed or a preset with Return Mode is chosen. A lot that is not on hand is asked for again when the line turns back to a sale; serial numbers are always asked for again, as before','E2E-POS-11 run 2: 11 of 11, step 6 with it',
 'The key +/- keeps the chosen lot. Serial numbers are still asked for again.','E2E-POS-11 again: all 11 steps right, step 6 with it.'),
('E2E-POS-B4','both tills, loading (new helper `inOrder`)','equal Sequences stood newest first','by Sequence, and with the same Sequence in the order they were made: the choices of a gift set, sizes and other values, the presets in the top bar','E2E-POS-07 run 2, step 1 (cup, drink, extra); E2E-POS-15 run 7, step 2 (S, M, L, the same on both tills)',
 'The choices of a gift set, sizes and presets stand in their own order: by Sequence, then the one made first.','E2E-POS-07 step 1 and E2E-POS-15 step 2 again: right on both tills.'),
('E2E-POS-B3','both tills, `goPay` and Validate','a preset with Customer Address took a customer without one','Payment asks for the address: on the till the window *Edit customer* opens with the reason, so that it can be typed at once; the deck, which has no such window, asks for another customer. Validate stays closed when the customer is changed on the payment screen','E2E-POS-06 run 2: 13 of 13, step 9 with it; own contact *TEST 26DEC POSX no address yet*: refused, street typed, sold (POS/2026/12/00616)',
 'A preset that asks for the address no longer takes a customer without one; the address can be typed at once.','E2E-POS-06 again: all 13 steps right, step 9 with it. An own customer: refused, address typed, sold.'),
('E2E-POS-B8','Sessions: the terminal follows its session `6b282ac3fde3866cd8a4f5cf`, version `6b2b2baabecccd95cffa0111` → `6b2fc09cffa867db91b52846`','only one terminal of the shop got the session and the status','new step *All terminals of its POS configuration*; the three steps that write status and session write all of them','E2E-POS-15 run 7, step 10: the second terminal says Open with the session; after a closing both say Closed without a session',
 'Every terminal of a shop now shows the session and whether the shop is open.','E2E-POS-15 step 10 again: both terminals Open with the session, both Closed after a closing.'),
('E2E-POS-B7','the till on Operation Deck › Point of Sale (plug-in as above)','an older receipt without company, tax number, tax rate and the words of the shop; names of two lines cut on the tiles',"the receipt of the till under POS Terminals, read back from the saved order: company with address and tax number, each tax with its base, header and footer, the code for an e-invoice when the company's page is on. Tiles as high as on the other till",'E2E-POS-15 run 7: 12 of 12, step 3 with it (run 6 on the version before: steps 2 and 3 fail)',
 'The till on the Operation Deck prints the same receipt as the other till: company, tax number, each tax, header and footer.','E2E-POS-15 again: all 12 steps right, step 3 with it.'),
]
HEAD='''
## Lane posx, 26 December 2026, from 21:00 (the till)

Scripts: `fixes/work/posx_*`. To go back: the till: `python3 fixes/work/posx_put.py /home/user/odoo/nocoly/screens/pos-terminals.terminal-cashier-screen.jsx fixes/backup/till.6ae057d2cf693fce891b8b59.custom_js.2026-12-26-205958.jsx "back"` (it stops when the live code is another one) · the deck: `python3 nocoly/deck/tools/show.py 6b2eb3ddd6740cf1110e0b33` · the workflow: `undo('6b282ac3fde3866cd8a4f5cf','6b2b2baabecccd95cffa0111')`. Sources in the repository: `nocoly/screens/pos-terminals.terminal-cashier-screen.jsx`, `nocoly/deck/src/modules/register/`.

'''
AT={'E2E-POS-B8':'2026-12-26 21:26','E2E-POS-B7':'2026-12-26 22:05'}
if __name__=='__main__':
    for f in ('repaired.json','REPAIRS.md'): shutil.copy(f'{F}/{f}',f'{F}/backup/{f}.posx-before')
    d=json.load(open(f'{F}/repaired.json',encoding='utf-8')); had=dict(d)
    for i,_,_,_,_,rep,ret in R: d[i]={'repaired':AT.get(i,'2026-12-26 21:07'),'repair':rep,'retest':ret}
    assert all(d[k]==v for k,v in had.items() if k not in [r[0] for r in R])
    with open(f'{F}/repaired.json.new','w',encoding='utf-8') as h: json.dump(d,h,ensure_ascii=False,indent=1)
    os.replace(f'{F}/repaired.json.new',f'{F}/repaired.json'); print('repaired.json:',len(had),'->',len(d),'entries')
    t=open(f'{F}/REPAIRS.md',encoding='utf-8').read()
    if 'Lane posx' not in t:
        with open(f'{F}/REPAIRS.md','a',encoding='utf-8') as h: h.write(('' if t.endswith('\n') else '\n')+HEAD+''.join(f'- **{i}** · {o} · was: {w} · now: {nw} · test: {te}\n' for i,o,w,nw,te,_,_ in R))
    print('REPAIRS.md: lines of this lane',sum(l.startswith('- **E2E-POS-B') for l in open(f'{F}/REPAIRS.md',encoding='utf-8')))
