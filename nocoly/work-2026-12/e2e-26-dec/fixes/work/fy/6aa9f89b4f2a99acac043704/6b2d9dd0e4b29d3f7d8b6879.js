// The moment a button was pressed, in thousandths of a second (as text: a date reaches a code step empty), and on which records:
// one by its id, several by how many they are and a sum of their ids that is the same in whatever order they were ticked.
// Only a press on the same records is a second click. In: ids (the records the button was pressed on). Out: at, on.
var ids=(JSON.stringify(input.ids||'').match(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/g)||[]).sort(),
    sum=function(t){for(var h=7,i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))%4294967291;return h.toString(36);};
output={at:String(Date.now()),on:ids.length>1?ids.length+' records '+sum(ids.join()):ids[0]||''};
