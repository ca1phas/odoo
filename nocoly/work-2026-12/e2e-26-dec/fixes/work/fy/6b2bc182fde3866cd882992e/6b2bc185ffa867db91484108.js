// The parts of the balance: its key is [product, location, lot, package, owner]
var k = String(input.key || ''), p = [];
try { p = JSON.parse(k); } catch (e) { p = []; }
output = { pack: p[3] ? String(p[3]) : 'none' };
