cd /tmp/claude-0/s/904649822862/scratchpad/uat
sleep 100
for i in $(seq 17 26); do ./wv2 170 <<JS
const i=$i; const lines=i%4==0?[{Product:D+'Keg',Demand:5},{Product:D+'Lid',Demand:3}]:[{Product:D+(i%2?'Keg':'Jar'),Demand:5}]; const m=await W.make('Recheck B: Receipts',{Contact:W.P+'Supplier','Source Document':D+'q'+i},lines); if(m.fail||m.bad.length) log('MAKE',JSON.stringify(m).slice(0,300)); else log(i,m.ref,await W.go(m.id,'Mark as To Do','Ready'));
JS
done
