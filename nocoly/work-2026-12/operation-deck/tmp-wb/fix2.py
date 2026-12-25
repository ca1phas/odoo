B='/tmp/claude-0/s/904649822862/scratchpad/deck/wb/src/modules/'
def sub(p, pairs):
    s=open(B+p,encoding='utf-8').read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(B+p,'w',encoding='utf-8').write(s); print(p,len(pairs),'replaced')
sub('manufacturing.js',[("columns: ['By-product', 'Quantity', 'Unit', 'Cost Share (%)', 'Produced in Operation']","columns: ['By-product', 'Quantity', 'Unit', { f: 'Cost Share (%)', widget: 'num' }, 'Produced in Operation']")])
sub('fleet.js',[
 ("const car = [[","const odometer = { f: 'Odometer Value', widget: 'num' }; // by its name the engine takes it for money\nconst car = [["),
 ("measures: ['Odometer Value', 'Distance (km)'], list: { columns: ['Date', 'Vehicle', 'Driver', 'Odometer Value', {","measures: ['Distance (km)'], list: { columns: ['Date', 'Vehicle', 'Driver', odometer, {"),
 ("groups: [['Vehicle', 'Odometer Value', 'Distance (km)'], ['Date', 'Driver']]","groups: [['Vehicle', odometer, 'Distance (km)'], ['Date', 'Driver']]"),
 ("{ f: 'Odometer Value', optional: 'hide' }","{ ...odometer, optional: 'hide' }"),
 ("['Vehicle', 'Driver', 'Odometer Value', { f: 'Company'","['Vehicle', 'Driver', odometer, { f: 'Company'"),
 ("graph: { type: 'bar', groupBy: ['Vehicle'], measure: 'Odometer Value' }","graph: { type: 'bar', groupBy: ['Vehicle'], measure: 'Distance (km)', order: 'desc' }"),
 ("ws: 'Manufacturers', views: ['kanban', 'list']","ws: 'Manufacturers', views: ['list', 'kanban']"),
])
