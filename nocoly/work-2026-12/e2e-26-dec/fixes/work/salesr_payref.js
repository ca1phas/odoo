// What a customer writes on his payment (Payment Reference), in the form the journal asks for. Odoo 19: account_move.py _get_invoice_computed_reference (27 Dec 2026).
// In: number (the document's Number), type (Communication Type: 'Based on Customer' or on the invoice), standard (Communication Standard), prefix (the journal's Sequence Prefix), customer (the customer's Reference)
// In, more: old (the Number before this confirmation), now (the Payment Reference as it stands: one that somebody typed stays)
// Out: ref, empty when the reference stays. Full reference: the Number, or CUST/ and the customer's Reference. Numbers only: the digits of that. European (ISO 11649): RF, two check digits, then at most 21 letters and
// digits in groups of four: the Number without its slashes, or the journal's prefix and the digits of the customer's Reference. A customer without a Reference: the Number stands in. ES5 only.
function text(v) {
  if (v === undefined || v === null) return '';
  if (Object.prototype.toString.call(v) === '[object Array]') return text(v[0]);
  if (typeof v === 'object') return text(v.value);
  var s = String(v).trim();
  if (s.charAt(0) === '[' || s.charAt(0) === '{') { try { return text(JSON.parse(s)); } catch (e) {} }
  return s;
}
var KEYS = {'46c0154b-ad58-4c28-9ff0-896972093807': 'Based on Customer', 'b7cc8520-1f95-455b-a0b7-1be84a127c27': 'European', '8ca4b321-5330-4f8f-be61-a4012450214b': 'Numbers only'};
function choice(v) { var s = text(v); return KEYS[s] || s; }
function digits(s) { return s.replace(/\D/g, ''); }
function european(s) {
  s = s.replace(/[^0-9A-Za-z]/g, '').toUpperCase().slice(-21);
  var t = s + 'RF', rest = 0, i, k, n;
  for (i = 0; i < t.length; i++) { n = String(parseInt(t.charAt(i), 36)); for (k = 0; k < n.length; k++) rest = (rest * 10 + Number(n.charAt(k))) % 97; }
  var check = ((98 - 100 * rest) % 97 + 97) % 97;
  return 'RF' + (check < 10 ? '0' : '') + check + ' ' + s.match(/.{1,4}/g).join(' ');
}
var customer = text(input.customer), prefix = text(input.prefix), standard = choice(input.standard), byCustomer = /^Based on Customer/.test(choice(input.type)) && customer !== '';
function reference(number) {
  var ref = byCustomer ? 'CUST/' + customer : number;
  if (/^European/.test(standard) && number) {
    var own = digits(customer), code = /^[0-9A-Za-z]+$/.test(prefix) ? prefix : '';
    return european(byCustomer && own ? code + own : number);
  }
  return /^Numbers/.test(standard) ? digits(ref) || digits(number) || number : ref;
}
var number = text(input.number), old = text(input.old), was = text(input.now);
var mine = old !== '' && old !== 'Draft' && old !== number && (was === old || was === reference(old));      // what the app had filled in for the number the document no longer has
output = {ref: was === '' || mine ? reference(number) : ''};
