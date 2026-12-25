import http from 'node:http'; import fs from 'node:fs';
http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'application/javascript', 'access-control-allow-origin': '*', 'cache-control': 'no-store' }); fs.createReadStream(process.argv[2]).pipe(r); }).listen(Number(process.argv[3]));
setTimeout(() => process.exit(), Number(process.argv[4] || 170) * 1000);
