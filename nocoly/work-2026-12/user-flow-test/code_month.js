// The Closing Month of an opportunity and its Expected Closing kept together. input.closes: year and month of Expected Closing ("2027-3"), worked out by
// a step before (a date does not reach a code step), empty without a date; input.month: the option of Closing Month, whose key ends in year and month. ES5 only.
var BASE = '00000000-0000-4000-8000-000000', FIRST = 202601, LAST = 203612;
function p2(n) { return (n < 10 ? '0' : '') + n; }
var h = String(input.month === undefined || input.month === null ? '' : input.month).match(/0{8}-0{4}-4000-8000-0{6}(\d{6})/), held = h ? +h[1] : 0;
var NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], n = String(input.month || '').match(/([A-Z][a-z]+) (\d{4})/);
if (!held && n && NAMES.indexOf(n[1]) >= 0) held = +n[2] * 100 + NAMES.indexOf(n[1]) + 1;   // given by its name
var m = String(input.closes === undefined || input.closes === null ? '' : input.closes).match(/(\d{4})-(\d{1,2})/), closes = m ? +m[1] * 100 + +m[2] : 0;
if (closes < 190002) closes = 0;
var inList = closes >= FIRST && closes <= LAST, out = { key: '', clear: '', date: '' };
