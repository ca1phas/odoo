// Optional Lot

// A blank optional relation must not be sent as an empty Record ID filter.
// For no Lot, query with the current line's real GUID (different worksheet),
// producing normal no-data. This lookup-only value is never stored as a Lot.
var selected=String(input.lot||'').trim(), lookup=String(input.line);
if (selected && selected!=='[]' && selected!=='null') {
 try {
  var parsed=JSON.parse(selected);
  if (Array.isArray(parsed)) parsed=parsed.length===1?parsed[0]:null;
  if (parsed && typeof parsed==='object') selected=parsed.sid||parsed.rowid||parsed.rowId||'';
  else if (typeof parsed==='string') selected=parsed;
 } catch (_) {}
 if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(selected)) lookup=selected;
}
output={lookup:lookup};

// INPUTS [{"name": "lot", "value": "$6ac5aa4facc2cad9b0341473-6ac327555e337edf2bf1bfaa$", "type": null, "nodeId": ""}, {"name": "line", "value": "$6ac5aa4facc2cad9b0341473-rowid$", "type": null, "nodeId": ""}]