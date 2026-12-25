const fs=require('fs');const src=fs.readFileSync(process.argv[2],'utf8');const f=i=>new Function('input','var output;'+src+';return output')(i).number;
const T=['2026-12-25 13:00:00','2026-12-25 10:00:00','2026-12-25 13:00:03'];
console.log('old holder, smaller id ->',f({self:'e',ids:['2','e'],number:'P/00010',last:'P/00016',when:[T[1],T[0]]}),'want 17');
console.log('same moment, smaller id ->',f({self:'e',ids:['2','e'],number:'P/00017',last:'P/00017',when:[T[2],T[0]]}),'want 19');
console.log('no times ->',f({self:'e',ids:['2','e'],number:'P/00010',last:'P/00016'}),'as before 18');
