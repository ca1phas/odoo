cd /tmp/claude-0/s/904649822862/scratchpad/uat
for i in 31 32 33 34 35 36 37 38; do ./wv2 170 <<JS
const m=await W.make('Recheck B: Receipts',{Contact:W.P+'Supplier','Source Document':D+'q'+$i},[{Product:D+'Keg',Demand:5},{Product:D+'Lid',Demand:3},{Product:D+'Jar',Demand:2}]); if(m.fail||m.bad.length) log('MAKE',JSON.stringify(m).slice(0,300)); else log($i,m.ref,await W.go(m.id,'Mark as To Do','Ready'));
JS
done
