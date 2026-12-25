cd /tmp/claude-0/s/904649822862/scratchpad/uat
for i in $(seq 21 30); do ./ww2 95 <<JS
const m = await W.make('Recheck B: Receipts', {'Contact': W.P+'Supplier','Source Document':'TEST UAT WMS2 r$i'}, [{'Product':'TEST UAT WMS2 Crate','Demand':5}]);
if(m.fail||m.bad.length) log('MAKE',JSON.stringify(m)); else { await W.go(m.id,'Mark as To Do','Ready'); log('$i',m.ref, await W.go(m.id,'Validate','Done')); }
JS
done
