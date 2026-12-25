// A document's lines, from both ends. HAP hands a code step at most a hundred records of one search (more and the run
// fails), so a document's lines come from two searches: the first hundred in their order, as before (input.x), and the
// last hundred in the opposite order (input.x_2). This puts them together, each line once by its record id, in their
// order, back into input.x: the code below then reads up to two hundred lines as if one search had found them. With up to
// a hundred lines nothing is touched. (hundred.py puts this in front of a step's own code; offline cases: both_check.js.)
// BOTH.key is the input that holds the record ids, BOTH.lists every input that has a column of the lines, BOTH.count the
// input that says how many lines there are. It is looked at only when both searches came back full with no line in common,
// the one case in which lines can be missing (a count read while lines are being saved may be behind): when there are more,
// the run stops here rather than go on with some of them; with BOTH.tell it goes on and BOTH.problem says so, for a step
// that has a way of its own to report it.
var BOTH = {"key": "line", "lists": ["l_kind", "l_label", "l_product", "l_class", "l_product_class", "l_qty", "l_unit", "l_price", "l_discount", "l_subtotal", "l_total", "l_tax_ids", "l_round", "line"], "count": "line_count", "tell": true};
(function () {
  function cells(v) {
    if (v === undefined || v === null) return [];
    if (Object.prototype.toString.call(v) === '[object Array]') return v;
    var s = String(v).trim();
    if (!s) return [];
    if (s.charAt(0) === '[') {
      try { var j = JSON.parse(s); if (Object.prototype.toString.call(j) === '[object Array]') return j; } catch (e) {}
    }
    return [s];
  }
  var FULL = 100, first = cells(input[BOTH.key]), last = cells(input[BOTH.key + '_2']), seen = {}, rest = [], i;
  for (i = 0; i < first.length; i++) if (String(first[i] || '')) seen[String(first[i])] = 1;
  for (i = last.length - 1; i >= 0; i--) {
    if (String(last[i] || '') && !seen[String(last[i])]) { seen[String(last[i])] = 1; rest.push(i); }
  }
  if (rest.length) {
    BOTH.lists.forEach(function (name) {
      var a = cells(input[name]), b = cells(input[name + '_2']), all = [], k;
      for (k = 0; k < first.length; k++) all.push(k < a.length ? a[k] : '');
      for (k = 0; k < rest.length; k++) all.push(rest[k] < b.length ? b[rest[k]] : '');
      input[name] = JSON.stringify(all);
    });
  }
  var read = first.length + rest.length, count = BOTH.count ? parseInt(String(input[BOTH.count] || ''), 10) : NaN;
  if (first.length >= FULL && rest.length >= FULL && count > read) {
    BOTH.problem = 'Only ' + read + ' of its ' + count + ' lines could be read. A document can have up to 200 lines.';
    if (!BOTH.tell) throw new Error(BOTH.problem);
  }
})();
// == the step's own script ==
// MyInvois: check one invoice and build its e-invoice — LHDN's UBL 2.1 JSON, document version 1.0, unsigned — and,
// for consolidated e-invoices, the three steps of Consolidate Invoices.
// The code step of Send To MyInvois and of Journals: Consolidate Invoices. The contract (inputs, outputs, rules,
// checks) is nocoly/plan/myinvois-stage4.md §1 and, for the modes, nocoly/plan/myinvois-stage6.md §3; the content is
// Odoo 20.0's (l10n_my_edi account_edi_xml_ubl_my.py and myinvois_document.py, upstream/20.0 d3a1fcb9bc2), element by
// element in nocoly/plan/myinvois-json.md §3. Tested offline against Odoo's own files by myinvois_doc_test.py.
// ES5 only: the workflow's JavaScript runs on an old Node. Every input is a string: a get-multiple column is a JSON
// array of strings (an all-empty column may arrive as ''), a dropdown is its label. Every output is a string, or a list
// of objects of strings (split's two lists).
//
// input.mode:
//   ''             one invoice: checks it and builds its e-invoice (stage 4). A credit note of an invoice in an active
//                  consolidated e-invoice of several invoices goes to the General Public (`g_` inputs), as Odoo's
//                  _is_consolidated_invoice_refund
//   'merge'        one invoice into the run's running total (`work`)
//   'split'        the running total cut into consolidated e-invoices, named
//   'consolidated' one consolidated e-invoice built from its lines
//   'order'        one till order into a shop's running total (batch 3F: Odoo 20 l10n_my_edi_pos); 'split' then cuts
//                  it as it cuts invoices, and 'consolidated' builds each e-invoice unchanged
// Stage 7 (nocoly/plan/myinvois-stage7.md): vendor bills and vendor credit notes go out as self-billed documents (11,
// 12, 14), alone or consolidated on a purchase journal. On a self-billed document the supplier is the vendor (or the
// General Public) and the buyer is the company; its ID is the bill's reference (`bill_ref`) when it has one.
// Batch 3F: a till order's credit note is a refund (04); one refunding a sale in a Valid or Rejected consolidated
// e-invoice goes to the General Public and names that e-invoice (`refund_doc_*`), as l10n_my_edi_pos does.
// One invoice (mode ''): `currency` is its currency's code (empty or MYR: ringgit), `rate` its Currency Rate, ringgit for one
// unit. Every amount is in the document's currency, and TaxExchangeRate gives the rate (MY:432-446). Odoo works the rate out
// of the totals and rounds it to 2 places, which makes a rupiah's 0.00; here it is the document's own, up to 8 places.
// 'merge': an invoice in another currency is left out and needs its own e-invoice (Odoo makes one consolidated e-invoice
// per currency).
// A line marked `l_round` is what rounding a cash payment added or took off (Odoo's lines of display type 'rounding'): no line
// of the e-invoice but its PayableRoundingAmount; consolidated e-invoices leave it out, as Odoo's.
var crypto = require('crypto');

// Vendor bills and vendor credit notes go out as self-billed documents (11, 12, 14): on since stage 7.
var SELF_BILLED = true;

// ── What the app's users read ──
// Odoo's messages, verbatim (myinvois-send.md §3.3), then our own. %(x)s is filled in; a repeated text shows once,
// as in Odoo, which returns them as a set.
var MSG = {
  draft: 'You cannot send this document to MyInvois because the related invoice(s) %s are in draft or canceled state.',
  required: 'The field %(field)s is required on %(record)s.',
  msic: 'The industrial classification must be defined on company: %(company_name)s',
  phone_missing: "The following partner's phone number is missing: %(partner_name)s",
  phone_format: "The following partner's phone number should follow the E.164 format: %(partner_name)s",
  id_missing: "The following partner's identification type or number is missing: %(partner_name)s",
  no_state: "The following partner's state is missing: %(partner_name)s",
  no_city: "The following partner's city is missing: %(partner_name)s",
  no_country: "The following partner's country is missing: %(partner_name)s",
  no_street: "The following partner's street is missing: %(partner_name)s",
  too_many_sst: "The following partner's should have at most two SST numbers, separated by a semicolon : %(partner_name)s",
  class_code: 'You must set a classification code either on the line itself or on the product of line: %(line_name)s',
  tax: "You must set a tax on the line : %(line_name)s.\nIf taxes are not applicable, please set a 0% tax with a tax type 'Not Applicable'.",
  exemption: "You must set a Tax Exemption Reason on the invoice : %(invoice_name)s as some taxes have the type 'Tax exemption' without a reason set.",
  exemption_on_tax: 'You must set a Tax Exemption Reason on each tax exempt taxes in order to use them in a Consolidated Invoice.',
  only_general_public: "Classification code '004' can only be used for consolidated e-invoice issued to general public (TIN of 'EI00000000010', BRN/NRIC of 'NA')",
  general_public_004: "TIN 'EI00000000010' (General Public / Consolidated e-Invoice) with BRN/NRIC of 'NA' requires classification code '004' on every invoice line.",
  id_too_long: 'The "Bill Reference" for %(invoice_name)s exceeds the maximum limit of 50 characters.',
  no_invoices: 'Invalid Operation. No invoices to consolidate.',
  // ours
  not_handled: 'Only invoices, credit notes, vendor bills and vendor credit notes can be sent to MyInvois.',
  tin_missing: "The following partner's TIN is missing: %(partner_name)s",   // Odoo sends an empty TIN
  totals: "The lines' amounts do not add up to the invoice's totals. Open the invoice and save it again.",
  consolidated: 'Consolidated %(n)s into %(names)s. Each goes to LHDN with Submit To MyInvois.',
  left_out: 'Left out, each needs its own e-invoice (over RM10,000): %(numbers)s',
  left_out_foreign: 'Left out, each needs its own e-invoice (in another currency): %(numbers)s',
  stopped: 'Consolidation stopped after %(n)s: %(reason)s. Nothing was made; the invoices are free to consolidate again.',
  limit: 'it reached the limit of %(max)s invoices in one run',
  failed: 'a step failed before the run could finish',
  broken: 'the running total could not be read (%(error)s)',
  no_lines: 'This consolidated e-invoice has no lines.',
  // the till's (batch 3F): Odoo's, then ours
  no_orders: 'Invalid Operation. No order to consolidate.',
  stopped_orders: 'Consolidation stopped after %(n)s: %(reason)s. Nothing was made; the orders are free to consolidate again.',
  limit_orders: 'it reached the limit of %(max)s orders in one run',
  left_out_orders: 'Left out, each needs its own e-invoice (a sale over RM10,000, or a refund of one): %(numbers)s',
  held: 'Held back, each is to be invoiced, as the refund of an order already sent to MyInvois: %(numbers)s',
  untaxed: "Not taken, a line's tax could not be read: %(numbers)s"
};
// Who a nameless party is in the 'required' message (Odoo would print an empty name).
var NAMELESS = {supplier: 'the supplier', buyer: 'the customer', invoice: 'the invoice'};

// ── LHDN's codes ──
var TYPES = {
  'Customer Invoice': {code: '01'}, 'Customer Credit Note': {code: '02', paid: '04'},
  'Vendor Bill': {code: '11', self: true}, 'Vendor Credit Note': {code: '12', paid: '14', self: true}
};
var TYPE_NAMES = {'01': 'Invoice', '02': 'Credit Note', '03': 'Debit Note', '04': 'Refund Note',
  '11': 'Self-billed Invoice', '12': 'Self-billed Credit Note', '13': 'Self-billed Debit Note',
  '14': 'Self-billed Refund Note'};
var TAX_TYPES = {'Sales Tax': '01', 'Service Tax': '02', 'Tourism Tax': '03', 'High-Value Goods Tax': '04',
  'Sales Tax on Low Value Goods': '05', 'Not Applicable': '06', 'Tax exemption (where applicable)': 'E'};
var ID_TYPES = {'MyKad/MyTentera/MyPR/MyKAS': 'NRIC', 'Business Registration Number': 'BRN', 'Passport': 'PASSPORT',
  'Army': 'ARMY', NRIC: 'NRIC', BRN: 'BRN', PASSPORT: 'PASSPORT', ARMY: 'ARMY'};
// sdk.myinvois.hasil.gov.my/codes/state-codes/. The app's Malaysian states are MY-01 … MY-16 in this order.
var MY_STATES = {'01': 'Johor', '02': 'Kedah', '03': 'Kelantan', '04': 'Melaka', '05': 'Negeri Sembilan',
  '06': 'Pahang', '07': 'Pulau Pinang', '08': 'Perak', '09': 'Perlis', '10': 'Selangor', '11': 'Terengganu',
  '12': 'Sabah', '13': 'Sarawak', '14': 'Wilayah Persekutuan Kuala Lumpur', '15': 'Wilayah Persekutuan Labuan',
  '16': 'Wilayah Persekutuan Putrajaya', '17': 'Not Applicable'};
// ISO 3166-1 alpha-2 → alpha-3, all 249 codes, and Kosovo's XK as Odoo's COUNTRY_CODE_MAP has it.
var ISO3 = {
  AD:'AND', AE:'ARE', AF:'AFG', AG:'ATG', AI:'AIA', AL:'ALB', AM:'ARM', AO:'AGO', AQ:'ATA', AR:'ARG', AS:'ASM',
  AT:'AUT', AU:'AUS', AW:'ABW', AX:'ALA', AZ:'AZE', BA:'BIH', BB:'BRB', BD:'BGD', BE:'BEL', BF:'BFA', BG:'BGR',
  BH:'BHR', BI:'BDI', BJ:'BEN', BL:'BLM', BM:'BMU', BN:'BRN', BO:'BOL', BQ:'BES', BR:'BRA', BS:'BHS', BT:'BTN',
  BV:'BVT', BW:'BWA', BY:'BLR', BZ:'BLZ', CA:'CAN', CC:'CCK', CD:'COD', CF:'CAF', CG:'COG', CH:'CHE', CI:'CIV',
  CK:'COK', CL:'CHL', CM:'CMR', CN:'CHN', CO:'COL', CR:'CRI', CU:'CUB', CV:'CPV', CW:'CUW', CX:'CXR', CY:'CYP',
  CZ:'CZE', DE:'DEU', DJ:'DJI', DK:'DNK', DM:'DMA', DO:'DOM', DZ:'DZA', EC:'ECU', EE:'EST', EG:'EGY', EH:'ESH',
  ER:'ERI', ES:'ESP', ET:'ETH', FI:'FIN', FJ:'FJI', FK:'FLK', FM:'FSM', FO:'FRO', FR:'FRA', GA:'GAB', GB:'GBR',
  GD:'GRD', GE:'GEO', GF:'GUF', GG:'GGY', GH:'GHA', GI:'GIB', GL:'GRL', GM:'GMB', GN:'GIN', GP:'GLP', GQ:'GNQ',
  GR:'GRC', GS:'SGS', GT:'GTM', GU:'GUM', GW:'GNB', GY:'GUY', HK:'HKG', HM:'HMD', HN:'HND', HR:'HRV', HT:'HTI',
  HU:'HUN', ID:'IDN', IE:'IRL', IL:'ISR', IM:'IMN', IN:'IND', IO:'IOT', IQ:'IRQ', IR:'IRN', IS:'ISL', IT:'ITA',
  JE:'JEY', JM:'JAM', JO:'JOR', JP:'JPN', KE:'KEN', KG:'KGZ', KH:'KHM', KI:'KIR', KM:'COM', KN:'KNA', KP:'PRK',
  KR:'KOR', KW:'KWT', KY:'CYM', KZ:'KAZ', LA:'LAO', LB:'LBN', LC:'LCA', LI:'LIE', LK:'LKA', LR:'LBR', LS:'LSO',
  LT:'LTU', LU:'LUX', LV:'LVA', LY:'LBY', MA:'MAR', MC:'MCO', MD:'MDA', ME:'MNE', MF:'MAF', MG:'MDG', MH:'MHL',
  MK:'MKD', ML:'MLI', MM:'MMR', MN:'MNG', MO:'MAC', MP:'MNP', MQ:'MTQ', MR:'MRT', MS:'MSR', MT:'MLT', MU:'MUS',
  MV:'MDV', MW:'MWI', MX:'MEX', MY:'MYS', MZ:'MOZ', NA:'NAM', NC:'NCL', NE:'NER', NF:'NFK', NG:'NGA', NI:'NIC',
  NL:'NLD', NO:'NOR', NP:'NPL', NR:'NRU', NU:'NIU', NZ:'NZL', OM:'OMN', PA:'PAN', PE:'PER', PF:'PYF', PG:'PNG',
  PH:'PHL', PK:'PAK', PL:'POL', PM:'SPM', PN:'PCN', PR:'PRI', PS:'PSE', PT:'PRT', PW:'PLW', PY:'PRY', QA:'QAT',
  RE:'REU', RO:'ROU', RS:'SRB', RU:'RUS', RW:'RWA', SA:'SAU', SB:'SLB', SC:'SYC', SD:'SDN', SE:'SWE', SG:'SGP',
  SH:'SHN', SI:'SVN', SJ:'SJM', SK:'SVK', SL:'SLE', SM:'SMR', SN:'SEN', SO:'SOM', SR:'SUR', SS:'SSD', ST:'STP',
  SV:'SLV', SX:'SXM', SY:'SYR', SZ:'SWZ', TC:'TCA', TD:'TCD', TF:'ATF', TG:'TGO', TH:'THA', TJ:'TJK', TK:'TKL',
  TL:'TLS', TM:'TKM', TN:'TUN', TO:'TON', TR:'TUR', TT:'TTO', TV:'TUV', TW:'TWN', TZ:'TZA', UA:'UKR', UG:'UGA',
  UM:'UMI', US:'USA', UY:'URY', UZ:'UZB', VA:'VAT', VC:'VCT', VE:'VEN', VG:'VGB', VI:'VIR', VN:'VNM', VU:'VUT',
  WF:'WLF', WS:'WSM', XK:'XKX', YE:'YEM', YT:'MYT', ZA:'ZAF', ZM:'ZMB', ZW:'ZWE'
};
var CURRENCY = text(input.mode) ? 'MYR' : text(input.currency).toUpperCase() || 'MYR';   // consolidated ones are in ringgit
var E164 = /^\+[1-9]\d{1,14}$/;
var GENERAL_PUBLIC_TIN = 'EI00000000010';
var ACTIVE_STATES = ['Validation In Progress', 'Valid', 'Rejected'];   // Odoo's in_progress, valid, rejected
var REFERABLE_STATES = ['Valid', 'Rejected'];                           // _get_active_myinvois_document()
var MAX_LINES = 100;                        // MAX_LINE_COUNT_PER_INVOICE (wizard:7)
var OVER = 10000;                           // LHDN: a single transaction over RM10,000 needs its own e-invoice (stage6 §6)
// Invoices and bills, then credit notes, then refunds (wizard:96-113: out_invoice and in_invoice together, then the
// credit notes that are not refunds, then the refunds).
var KIND_ORDER = ['01', '11', '02', '12', '04', '14'];
var INVOICE_CODES = ['01', '11'];           // the rest are credit and refund notes, which name their original
var SELF_CODES = ['11', '12', '13', '14'];  // self-billed: the supplier and the buyer change places (MY:124-129)
// The kind of document a consolidated e-invoice of each code is made from (myinvois.document move_type, wizard:128).
var KIND_TYPE = {'01': 'Customer Invoice', '02': 'Customer Credit Note', '04': 'Customer Credit Note',
  '11': 'Vendor Bill', '12': 'Vendor Credit Note', '14': 'Vendor Credit Note'};
function isCredit(code) { return !!code && INVOICE_CODES.indexOf(code) < 0; }
// Odoo's own values when the company has no General Public contact (account_edi_xml_ubl_my.py:105-117).
var GENERAL_PUBLIC = {name: 'General Public', vat: GENERAL_PUBLIC_TIN, country: 'MY', country_name: 'Malaysia',
  state: 'MY-01', state_name: 'Johor', phone: 'NA', street: 'NA', city: 'NA',
  id_type: 'Business Registration Number', id_number: 'NA', msic: '00000', msic_name: 'NOT APPLICABLE'};

// ── Reading the inputs ──
function text(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function list(v) {
  var s = text(v);
  if (!s) return [];
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); if (Array.isArray(j)) return j; } catch (e) {} }
  return s.split(',');
}
function num(v) { var n = parseFloat(text(v).replace(/[^0-9.\-]/g, '')); return isNaN(n) ? 0 : n; }
// Half-up away from zero with Odoo's epsilon (float_round), so 2.675 is 2.68 and no exponent is ever printed.
function round(x, digits) {
  var f = Math.pow(10, digits), n = x * f;
  if (!n || !isFinite(n)) return 0;
  var eps = Math.pow(2, Math.log(Math.abs(n)) / Math.LN2 - 50);
  return (n < 0 ? -1 : 1) * Math.round(Math.abs(n) + eps) / f;
}
function fill(msg, values) {
  return msg.replace(/%\((\w+)\)s|%s/g, function (all, key) { return text(key ? values[key] : values.s); });
}

function party(p, source) {
  var get = function (k) { return text(source ? source[k] : input[p + k]); };
  var name = get('name'), parent = get('parent'), tin = get('tin') || get('vat');
  return {
    name: name, parent: parent,
    display: parent && name ? parent + ', ' + name : (name || parent),   // Odoo's display_name: "Company, Person"
    legal: parent || name,                                              // the commercial partner's name
    tin: tin,
    idType: ID_TYPES[get('id_type')] || '', idNumber: get('id_number'),
    sst: get('sst'), ttx: get('ttx'),
    msic: get('msic'), msicName: get('msic_name'),
    // The General Public's phone is NA in Odoo; the app's Phone field cannot hold NA, so an empty one reads NA.
    phone: get('phone') || (tin === GENERAL_PUBLIC_TIN ? 'NA' : ''), email: get('email'), ref: get('ref'),
    street: get('street'), street2: get('street2'), city: get('city'),
    zip: get('zip'), state: get('state'), stateName: get('state_name'),
    country: get('country').toUpperCase(), countryName: get('country_name')
  };
}
function phoneOf(p) { return p.phone.replace(/[ ()\-]/g, ''); }        // as Odoo: spaces, brackets, dashes only
function isGeneralPublic(tin, p) { return tin === GENERAL_PUBLIC_TIN && p.idNumber === 'NA'; }

// ── Shared by every mode: the taxes, the lines and each line's tax ──

// The taxes, by record id.
function readTaxes() {
  var TAX = {};
  var tIds = list(input.t_id), tNames = list(input.t_name), tAmounts = list(input.t_amount);
  var tComps = list(input.t_computation), tTypes = list(input.t_type), tReasons = list(input.t_reason);
  for (var i = 0; i < tIds.length; i++) {
    var typeText = text(tTypes[i]), m = typeText.match(/^(0[1-6]|E)\b/);
    TAX[text(tIds[i])] = {id: text(tIds[i]), name: text(tNames[i]), rate: num(tAmounts[i]),
      computation: text(tComps[i]), code: TAX_TYPES[typeText] || (m ? m[1] : ''), reason: text(tReasons[i])};
  }
  return TAX;
}

var rounded = 0;                            // what the lines marked as cash rounding come to (readLines)
// The lines that are sent: Product ones (an empty Display Type is a product line) that are not a cash rounding.
function readLines(TAX) {
  var L = {};
  ['kind', 'label', 'product', 'class', 'product_class', 'qty', 'unit', 'price', 'discount', 'subtotal', 'total', 'tax_ids', 'round']
    .forEach(function (k) { L[k] = list(input['l_' + k]); });
  var rows = 0;
  for (var k in L) rows = Math.max(rows, L[k].length);
  var lines = [];
  for (var i = 0; i < rows; i++) {
    var kind = text(L.kind[i]);
    if (kind && kind !== 'Product') continue;
    if (num(L.round[i])) { rounded = round(rounded + num(L.subtotal[i]), 2); continue; }
    var label = text(L.label[i]).replace(/\r?\n/g, ' '), product = text(L.product[i]);
    // The line's own code, else its product's (ubl:555-556): a line made from an order or by a workflow has none of its own.
    var cls = text(L['class'][i]) || text(L.product_class[i]), cm = cls.match(/\((\d{3})\)/) || cls.match(/^(\d{3})\b/);
    var subtotal = round(num(L.subtotal[i]), 2);
    var taxes = [];
    list(L.tax_ids[i]).forEach(function (id) { if (TAX[text(id)]) taxes.push(TAX[text(id)]); });
    lines.push({label: label, product: product, name: label || product, classCode: cm ? cm[1] : '',
      qty: num(L.qty[i]), unit: text(L.unit[i]) || 'C62', price: num(L.price[i]), discount: num(L.discount[i]),
      subtotal: subtotal, total: text(L.total[i]) ? round(num(L.total[i]), 2) : subtotal, taxes: taxes});
  }
  return lines;
}

// A line's tax is its Total − Subtotal. With several taxes each is worked out from the subtotal and the last takes
// what is left, so the line still adds up to the cent. One share per tax, in the line's order.
function taxShares(l) {
  var lineTax = round(l.total - l.subtotal, 2), used = 0, out = [];
  l.taxes.forEach(function (t, j) {
    var share;
    if (j === l.taxes.length - 1) share = round(lineTax - used, 2);
    else if (t.computation === 'Percentage') share = round(l.subtotal * t.rate / 100, 2);
    else if (t.computation === 'Fixed') share = round(t.rate * l.qty, 2);
    else if (t.computation === 'Percentage Tax Included') share = round(l.subtotal * t.rate / (100 - t.rate), 2);
    else share = 0;
    used += share;
    out.push({tax: t, share: share});
  });
  return out;
}

// Odoo groups a line's taxes by (type, exemption reason, rate, computation) (MY:161-190). `amounts` is
// [{tax, base, amount}]; a group's base is its first tax's (account_tax.py _aggregate_base_line_tax_details: the base
// is taken when the group is first met), its amount the sum. No tax at all is the group 06 on the line's base, as on
// consolidated e-invoices and their credit notes (MY:173-185).
var NO_TAX = {code: '06', rate: 0, computation: 'Percentage', reason: ''};
function groupTaxes(amounts, reasonOf, base) {
  var groups = [], at = {};
  if (!amounts.length) return [{key: ['06', '', 0, 'Percentage'].join('|'), tax: NO_TAX, reason: '', base: base, amount: 0}];
  amounts.forEach(function (a) {
    var t = a.tax, reason = reasonOf(t), key = [t.code, reason, t.rate, t.computation].join('|');
    if (at[key] === undefined) { at[key] = groups.length; groups.push({key: key, tax: t, reason: reason, base: a.base, amount: 0}); }
    groups[at[key]].amount = round(groups[at[key]].amount + a.amount, 2);
  });
  return groups;
}

// The document's groups: every line's groups added up by key, in the order first met.
function addGroups(docGroups, docAt, groups) {
  groups.forEach(function (g) {
    if (docAt[g.key] === undefined) { docAt[g.key] = docGroups.length; docGroups.push({key: g.key, tax: g.tax, reason: g.reason, base: 0, amount: 0}); }
    var d = docGroups[docAt[g.key]];
    d.base = round(d.base + g.base, 2);
    d.amount = round(d.amount + g.amount, 2);
  });
}

// The parties' checks, in the order Odoo tests them (account_edi_xml_ubl_my.py:570-606), collected into `refuse`.
function checkParties(supplier, buyer, refuse) {
  if (!supplier.msic) refuse(fill(MSG.msic, {company_name: supplier.display}));
  [supplier, buyer].forEach(function (p) {
    if (p.phone !== 'NA') {              // NA is allowed (the General Public); Odoo's "missing" never fired (§7.2)
      if (!p.phone) refuse(fill(MSG.phone_missing, {partner_name: p.display}));
      else if (!E164.test(phoneOf(p))) refuse(fill(MSG.phone_format, {partner_name: p.display}));
    }
    if (!p.idType || !p.idNumber) refuse(fill(MSG.id_missing, {partner_name: p.legal}));
    if (!p.tin) refuse(fill(MSG.tin_missing, {partner_name: p.legal}));   // a generic TIN counts as one
    if (!p.state && !p.stateName) refuse(fill(MSG.no_state, {partner_name: p.display}));
    if (!p.city) refuse(fill(MSG.no_city, {partner_name: p.display}));
    if (!p.country) refuse(fill(MSG.no_country, {partner_name: p.display}));
    if (!p.street) refuse(fill(MSG.no_street, {partner_name: p.display}));
    if (p.sst && p.sst.split(';').length > 2) refuse(fill(MSG.too_many_sst, {partner_name: p.legal}));
  });
}

// ── Building a document (myinvois-json.md §2: every element an array, content in "_", attributes beside it, amounts
// as numbers; an element with nothing in it is left out, as Odoo's dict_to_xml does) ──
function clean(s) { return String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ''); }
function leaf(value, attrs) {
  var o = {};
  if (value !== '' && value !== null && value !== undefined) o._ = typeof value === 'string' ? clean(value) : value;
  for (var a in attrs || {}) if (attrs[a] !== '') o[a] = attrs[a];
  return Object.keys(o).length ? [o] : null;
}
function node(fields) {
  var o = {};
  for (var f in fields) if (fields[f] !== null && fields[f] !== undefined) o[f] = fields[f];
  return Object.keys(o).length ? [o] : null;
}
function many(items) {                    // repeated siblings: one array of the items that hold something
  var keep = items.filter(function (x) { return x !== null; }).map(function (x) { return x[0]; });
  return keep.length ? keep : null;
}
function money(x) { return leaf(round(x, 2), {currencyID: CURRENCY}); }
function stateCode(p) {
  if (!p.state && !p.stateName) return '';
  if (p.country !== 'MY' || isGeneralPublic(p.tin, p)) return '17';     // LHDN allows 17 only for these two
  var c = p.state.indexOf('MY-') >= 0 ? p.state.split('-')[1] : p.state;
  if (MY_STATES[c] && c !== '17') return c;
  var want = p.stateName.toLowerCase();                                  // a state coded otherwise: by its name
  for (var s in MY_STATES) {
    if (s !== '17' && (MY_STATES[s].toLowerCase() === want
        || MY_STATES[s].replace('Wilayah Persekutuan ', '').toLowerCase() === want)) return s;
  }
  return c;
}
function identification(p, role, tinOf) {
  var ids = [node({ID: leaf(tinOf(p), {schemeID: 'TIN'})})];
  if (p.idType && p.idNumber) {
    ids.push(node({ID: leaf(p.idNumber, {schemeID: p.idType})}));
    if (p.sst) ids.push(node({ID: leaf(p.sst, {schemeID: 'SST'})}));
    if (p.ttx && role === 'supplier') ids.push(node({ID: leaf(p.ttx, {schemeID: 'TTX'})}));
  }
  return many(ids);
}
// The delivery party is the buyer without its name and contact, as Odoo writes it (MY:420-423).
function partyNode(p, role, tinOf) {
  return node({
    IndustryClassificationCode: role === 'supplier' ? leaf(p.msic, {name: p.msicName}) : null,
    PartyIdentification: identification(p, role, tinOf),
    PartyName: role === 'delivery' ? null : node({Name: leaf(p.display)}),
    PostalAddress: node({
      CityName: leaf(p.city), PostalZone: leaf(p.zip), CountrySubentity: leaf(p.stateName),
      CountrySubentityCode: leaf(stateCode(p)),
      AddressLine: many([node({Line: leaf(p.street)}), node({Line: leaf(p.street2)})]),
      Country: node({IdentificationCode: leaf(ISO3[p.country] || '', {listID: 'ISO3166-1', listAgencyID: '6'}),
        Name: leaf(p.countryName)})
    }),
    PartyLegalEntity: node({RegistrationName: leaf(p.legal)}),
    // No Contact/ID: Odoo writes its database id there (a divergence, plan §1.3).
    Contact: role === 'delivery' ? null
      : node({Name: leaf(p.name), Telephone: leaf(phoneOf(p)), ElectronicMail: leaf(p.email)})
  });
}
function taxCategory(g) {
  var percent = g.tax.computation === 'Percentage';
  return {
    ID: leaf(g.tax.code), Name: leaf(g.reason), Percent: percent ? leaf(g.tax.rate) : null,
    TaxExemptionReason: leaf(g.reason),
    TaxScheme: node({ID: leaf('OTH', {schemeID: 'UN/ECE 5153', schemeAgencyID: '6'})})
  };
}
function taxTotalNode(groups) {
  var sum = 0;
  groups.forEach(function (g) { sum = round(sum + g.amount, 2); });
  return node({
    TaxAmount: money(sum),
    TaxSubtotal: many(groups.map(function (g) {
      return node({TaxableAmount: money(g.base), TaxAmount: money(g.amount),
        Percent: g.tax.computation === 'Percentage' ? leaf(g.tax.rate) : null, TaxCategory: node(taxCategory(g))});
    }))
  });
}
function envelope(body) {
  return {
    _D: 'urn:oasis:names:specification:ubl:schema:xsd:Invoice-2',
    _A: 'urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2',
    _B: 'urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2',
    Invoice: node(body)
  };
}
// Serialised once; the hash (and later the base64) are over these exact UTF-8 bytes (myinvois-json.md §6).
function finish(out, doc, code, number, issueDate, issueTime, lineCount) {
  var json = JSON.stringify(doc);
  out.ok = 'true';
  out.document = json;
  out.hash = crypto.createHash('sha256').update(Buffer.from(json, 'utf8')).digest('hex');
  out.type_code = code;
  out.type_name = TYPE_NAMES[code];
  out.code_number = number;
  out.issued = issueDate + 'T' + issueTime;
  out.built = builtText(out.issued);
  out.lines = String(lineCount);
}
// the same moment for people: Malaysia's time, DD/MM/YYYY HH:MM (the file itself keeps UTC, as LHDN asks; KNW-B03, 24 Dec 2026)
function builtText(moment) {
  var t = new Date(new Date(moment).getTime() + 8 * 3600 * 1000).toISOString();
  return t.slice(8, 10) + '/' + t.slice(5, 7) + '/' + t.slice(0, 4) + ' ' + t.slice(11, 16);
}
function emptyOut() {
  return {ok: '', errors: '', document: '', hash: '', type_code: '', type_name: '', code_number: '', issued: '',
    lines: '', built: ''};
}

// ── '' · one invoice ──
function single() {
  var number = text(input.number), typeLabel = text(input.type), type = TYPES[typeLabel];
  var out = emptyOut();
  var errors = [];
  var refuse = function (msg) { if (errors.indexOf(msg) < 0) errors.push(msg); };

  if (text(input.status) !== 'Posted') refuse(fill(MSG.draft, {s: number}));
  else if (!type || (type.self && !SELF_BILLED)) refuse(MSG.not_handled);

  if (!errors.length) {
    // ── The document type and who is who (myinvois-send.md §3.8). A credit note is a refund note only when money went
    // back: Paid, with a payment or a bank transaction among its matches (account_edi_xml_ubl_my.py:783-800). One set
    // off against its invoice reads Paid too, and stays a credit note. On a self-billed document the company is the buyer. ──
    var code = refunded(type) ? type.paid : type.code;
    // A till order's credit note is a refund, never a credit note (l10n_my_edi_pos account_edi_xml_ubl_my.py
    // _l10n_my_edi_get_refund_details). `pos_orders` names the till orders an invoice bills.
    if (type.paid && !type.self && text(input.pos_orders)) code = type.paid;
    // A debit note, an invoice or bill made with Debit Note, goes as 03 (self-billed 13) and names the document it debits
    // (account_edi_xml_ubl_my.py:736-738, of the app Debit Notes). `deb_*` are that document's, read through the debit note.
    if (!type.paid && text(input.deb_number)) {
      code = type.self ? '13' : '03';
      ['number', 'uuid', 'state', 'doc_name', 'doc_number'].forEach(function (k) { input['orig_' + k] = input['deb_' + k]; });
    }
    var selfBilled = !!type.self;
    // One that refunds a sale in a Valid or Rejected consolidated e-invoice of the till goes to the General Public and
    // names that e-invoice (l10n_my_edi_pos myinvois_document_pos.py _is_consolidated_invoice_refund, pos_order.py
    // _get_active_consolidated_invoice). `refund_doc_*` are that e-invoice's, read through the credit note.
    var tillRefund = isCredit(code) && !selfBilled && REFERABLE_STATES.indexOf(text(input.refund_doc_state)) >= 0;
    // A credit note of an invoice (or a vendor credit note of a bill) in an active consolidated e-invoice of several
    // goes to the General Public, with 004 on every line and 06 for a line without tax (myinvois_document.py:860-869
    // _is_consolidated_invoice_refund; MY:90-117, 173-185, 550-555). Its BillingReference is that e-invoice's.
    var consolidatedRefund = tillRefund || (isCredit(code) && num(input.orig_doc_invoices) > 1
      && ACTIVE_STATES.indexOf(text(input.orig_state)) >= 0);
    var company = party('s_'), partner = consolidatedRefund ? party('g_') : party('b_');
    var supplier = selfBilled ? partner : company, buyer = selfBilled ? company : partner;
    // A generic TIN takes the form LHDN wants for the role (Odoo MY:273-276).
    var tinOf = function (p) {
      if (p === buyer && !selfBilled && p.tin === 'EI00000000030') return 'EI00000000020';
      if (p === supplier && selfBilled && p.tin === 'EI00000000020') return 'EI00000000030';
      return p.tin;
    };
    var exemptionReason = text(input.exemption_reason);
    // The e-invoice's ID: a self-billed one carries the supplier's own number, the bill's reference, when it has one
    // (MY:406-408, document_ref); otherwise, and on every other document, the invoice's number.
    var billRef = text(input.bill_ref);
    var docId = selfBilled && billRef ? billRef : number;
    var TAX = readTaxes();
    var lines = readLines(TAX);
    if (consolidatedRefund) lines.forEach(function (l) { l.classCode = '004'; });

    // ── The checks, in the order Odoo tests them (account_edi_xml_ubl_my.py:570-647), all collected ──
    if (!supplier.name) refuse(fill(MSG.required, {field: "'Name'", record: supplier.display || NAMELESS.supplier}));
    if (!buyer.legal) refuse(fill(MSG.required, {field: "'Name'", record: buyer.display || NAMELESS.buyer}));
    if (!number) refuse(fill(MSG.required, {field: "'Number'", record: NAMELESS.invoice}));
    checkParties(supplier, buyer, refuse);
    var reasonOf = function (t) { return t.code === 'E' ? (exemptionReason || t.reason) : ''; };
    lines.forEach(function (l) {
      if (!l.classCode) refuse(fill(MSG.class_code, {line_name: l.name}));
      if (!l.taxes.length && !consolidatedRefund) refuse(fill(MSG.tax, {line_name: l.name}));
      l.taxes.forEach(function (t) {
        // Odoo fills this one with the line's name; its text names the invoice, so the invoice it is (§7.4).
        if (t.code === 'E' && !reasonOf(t)) refuse(fill(MSG.exemption, {invoice_name: number}));
      });
    });
    // The General Public is the invoice's partner in either role (Odoo validates the supplier when self-billed).
    var generalPublic = isGeneralPublic(tinOf(partner), partner) && !!partner.idType;
    if (lines.some(function (l) { return l.classCode === '004'; }) && !generalPublic) refuse(MSG.only_general_public);
    if (generalPublic && lines.some(function (l) { return l.classCode !== '004'; })) refuse(MSG.general_public_004);
    // The ID actually sent; Odoo names the document, whose name is the invoice's number (MY:642-645).
    if (docId.length > 50) refuse(fill(MSG.id_too_long, {invoice_name: number}));
    if (CURRENCY !== 'MYR' && !(num(input.rate) > 0)) refuse(fill(MSG.required, {field: "'Currency Rate'", record: number || NAMELESS.invoice}));

    // ── Taxes per line, grouped as Odoo groups them: (type, exemption reason, rate, computation) ──
    // On one line a group's base is the line's once, however many of its taxes share the group.
    var docGroups = [], docAt = {};
    lines.forEach(function (l) {
      var shares = taxShares(l);
      l.groups = groupTaxes(shares.map(function (s) { return {tax: s.tax, base: l.subtotal, amount: s.share}; }),
        reasonOf, l.subtotal);
      if (!shares.length && !consolidatedRefund) l.groups = [];
      l.taxAmount = 0;
      l.groups.forEach(function (g) { l.taxAmount = round(l.taxAmount + g.amount, 2); });
      addGroups(docGroups, docAt, l.groups);
    });
    var untaxed = 0, taxTotal = 0;
    lines.forEach(function (l) { untaxed = round(untaxed + l.subtotal, 2); taxTotal = round(taxTotal + l.taxAmount, 2); });
    var withTax = round(untaxed + taxTotal, 2);
    if (Math.abs(untaxed + rounded - num(input.untaxed)) > 0.005 || Math.abs(taxTotal - num(input.tax)) > 0.005
        || Math.abs(withTax + rounded - num(input.total)) > 0.005) refuse(MSG.totals);
  }

  if (errors.length) {
    out.errors = errors.map(function (e) { return '- ' + e; }).join('\n');
    return out;
  }
  var credit = isCredit(code);
  var origValid = REFERABLE_STATES.indexOf(text(input.orig_state)) >= 0;   // otherwise NA, as Odoo does
  // The original e-invoice by the ID it was sent with (its e-Invoice No.: Odoo reads it back out of the file, so a
  // bill's reference changed after sending does not change it, test_17); without one, its name — the original's own
  // number, or the consolidated e-invoice it went in — then the original's number (MY:352-361).
  var origId = text(input.orig_doc_number) || text(input.orig_doc_name) || text(input.orig_number);
  var origUuid = text(input.orig_uuid);
  if (tillRefund) {                       // the till's consolidated e-invoice, by the ID it was sent with
    origValid = true;
    origId = text(input.refund_doc_number) || text(input.refund_doc_name);
    origUuid = text(input.refund_doc_uuid);
  }
  var customs = text(input.customs_ref), incoterm = text(input.incoterm);
  var terms = consolidatedRefund ? '' : text(input.payment_terms);     // MY:107-108: none on these
  var now = new Date().toISOString();
  var issueDate = now.slice(0, 10), issueTime = now.slice(11, 19) + 'Z';

  var invoiceLines = lines.map(function (l, i) {
    // Discount (U20:939-980): the gross is the subtotal before it; a 100 % discount has no subtotal to undo.
    var factor = 1 - l.discount / 100;
    var gross = factor ? round(l.subtotal / factor, 2) : round(l.price * l.qty, 2);
    var unitPrice = l.qty && factor ? round(gross / l.qty, 2) : round(l.price, 2);
    var off = round(gross - l.subtotal, 2);
    return node({
      ID: leaf(String(i + 1)),
      InvoicedQuantity: leaf(round(l.qty, 5), {unitCode: l.unit}),
      LineExtensionAmount: money(l.subtotal),
      AllowanceCharge: off ? node({ChargeIndicator: leaf(!(off > 0)), AllowanceChargeReasonCode: leaf('95'),
        Amount: money(Math.abs(off))}) : null,
      TaxTotal: taxTotalNode(l.groups),
      Item: node({
        Description: leaf(l.label || l.product),      // LHDN's mandatory field, written always (plan §1.3)
        Name: leaf(l.product || l.label),
        CommodityClassification: l.classCode ? node({ItemClassificationCode: leaf(l.classCode, {listID: 'CLASS'})}) : null,
        ClassifiedTaxCategory: many(l.groups.map(function (g) { return node(taxCategory(g)); }))
      }),
      Price: node({PriceAmount: money(unitPrice)}),
      ItemPriceExtension: node({Amount: money(l.subtotal)})
    })[0];
  });

  var doc = envelope({
    ID: leaf(docId),
    IssueDate: leaf(issueDate),
    IssueTime: leaf(issueTime),
    InvoiceTypeCode: leaf(code, {listVersionID: '1.0'}),
    DocumentCurrencyCode: leaf(CURRENCY),
    BuyerReference: leaf(buyer.ref),
    BillingReference: credit ? node({InvoiceDocumentReference: node({
      ID: leaf(origValid && origId || 'NA'),
      UUID: leaf(origValid && origUuid || 'NA')})}) : null,
    AdditionalDocumentReference: many([
      selfBilled && customs ? node({ID: leaf(customs), DocumentType: leaf('CustomsImportForm')}) : null,
      incoterm ? node({ID: leaf(incoterm)}) : null,
      !selfBilled && customs ? node({ID: leaf(customs), DocumentType: leaf('K2')}) : null
    ]),
    AccountingSupplierParty: node({Party: partyNode(supplier, 'supplier', tinOf)}),
    AccountingCustomerParty: node({Party: partyNode(buyer, 'buyer', tinOf)}),
    Delivery: node({DeliveryParty: partyNode(buyer, 'delivery', tinOf)}),
    PaymentTerms: terms ? node({Note: leaf(terms)}) : null,
    // No PrepaidPayment (no payment predates its invoice here): plan §1.3.
    TaxExchangeRate: CURRENCY === 'MYR' ? null : node({SourceCurrencyCode: leaf(CURRENCY), TargetCurrencyCode: leaf('MYR'),
      CalculationRate: leaf(round(num(input.rate), 8))}),
    TaxTotal: taxTotalNode(docGroups),
    LegalMonetaryTotal: node({
      LineExtensionAmount: money(untaxed), TaxExclusiveAmount: money(untaxed),
      TaxInclusiveAmount: money(withTax), PrepaidAmount: money(0),
      PayableRoundingAmount: rounded ? money(rounded) : null, PayableAmount: money(withTax + rounded)
    }),
    InvoiceLine: invoiceLines.length ? invoiceLines : null
  });
  finish(out, doc, code, docId, issueDate, issueTime, lines.length);
  return out;
}

// ── The running total (Consolidation work) ──
// {v: 1, n: invoices taken, left: [numbers left out], groups: [{kind, prefix, docs: [{ids: [record ids],
//   orig: {name, uuid} | null, incoterms: [codes], lines: [{first, last, lastNo, gross, subtotal, discounted,
//   taxes: [{id, base, amount}]}]}]}]} — one group per kind and number prefix, in the order first met.
function readWork(v) {
  var s = text(v);
  if (!s) return {v: 1, n: 0, left: [], groups: []};
  var w = JSON.parse(s);
  if (!w || w.v !== 1 || !Array.isArray(w.groups)) throw new Error('not a running total');
  return w;
}
function kindOf(typeLabel) {
  var type = TYPES[typeLabel];
  if (!type || (type.self && !SELF_BILLED)) return '';
  return refunded(type) ? type.paid : type.code;
}
// Last Payment Date is set by the matching when a payment or a bank transaction took part, and only then (match_plan.js).
function refunded(type) {
  return !!type.paid && text(input.payment_status) === 'Paid' && !!text(input.last_payment);
}

// ── 'merge' · one invoice into the running total (stage6 §3.1; Odoo myinvois_document.py:873-915, wizard:89-131) ──
function merge() {
  var out = {work: '', added: '', message: '', n: ''};
  var w = readWork(input.work);
  var number = text(input.number), id = text(input.inv_id);
  var kind = kindOf(text(input.type));
  if (!kind || !number || !id) {
    out.message = 'not taken: only posted invoices, credit notes, vendor bills and vendor credit notes with a number '
      + 'are consolidated';
  } else if (text(input.currency) && text(input.currency).toUpperCase() !== 'MYR') {
    if (!w.foreign) w.foreign = [];
    if (w.foreign.indexOf(number) < 0) w.foreign.push(number);
    out.message = 'left out: in another currency';
  } else if (text(input.leave_out) && Math.abs(num(input.total)) > OVER) {
    if (w.left.indexOf(number) < 0) w.left.push(number);
    out.message = 'left out: over RM10,000';
  } else {
    var m = number.match(/^(.*?)(\d+)$/), prefix = m ? m[1] : number, no = m ? parseInt(m[2], 10) : 0;
    var group = null;
    w.groups.forEach(function (g) { if (g.kind === kind && g.prefix === prefix) group = g; });
    if (!group) { group = {kind: kind, prefix: prefix, docs: []}; w.groups.push(group); }
    var doc = group.docs[group.docs.length - 1];
    var line = doc ? doc.lines[doc.lines.length - 1] : null;
    // A new line wherever the number before is not one of the invoices taken (myinvois_document.py:895-910); the
    // invoices come in by number, so that is "the open line does not end at the number before".
    if (!line || line.lastNo !== no - 1) {
      if (!doc || doc.lines.length >= MAX_LINES) { doc = {ids: [], orig: null, incoterms: [], lines: []}; group.docs.push(doc); }
      line = {first: number, last: number, lastNo: no, gross: 0, subtotal: 0, discounted: false, taxes: []};
      doc.lines.push(line);
    } else {
      line.last = number;
      line.lastNo = no;
    }
    // Each product line exactly as one invoice's e-invoice works it out (taxShares), added up per tax.
    var at = {};
    line.taxes.forEach(function (t, i) { at[t.id] = i; });
    readLines(readTaxes()).forEach(function (l) {
      line.gross = round(line.gross + l.price * l.qty, 6);          // Σ price × quantity (myinvois_document.py:770-777)
      line.subtotal = round(line.subtotal + l.subtotal, 2);
      if (l.discount) line.discounted = true;
      taxShares(l).forEach(function (s) {
        if (at[s.tax.id] === undefined) { at[s.tax.id] = line.taxes.length; line.taxes.push({id: s.tax.id, base: 0, amount: 0}); }
        var t = line.taxes[at[s.tax.id]];
        t.base = round(t.base + l.subtotal, 2);
        t.amount = round(t.amount + s.share, 2);
      });
    });
    if (doc.ids.indexOf(id) < 0) doc.ids.push(id);
    // A credit or refund note refers to the first original e-invoice that is Valid or Rejected (doc:674-685), by the
    // ID that e-invoice was sent with (its e-Invoice No.), else its name (MY:352-361).
    var origName = text(input.orig_doc_number) || text(input.orig_doc_name);
    if (isCredit(kind) && !doc.orig && REFERABLE_STATES.indexOf(text(input.orig_state)) >= 0 && origName)
      doc.orig = {name: origName, uuid: text(input.orig_uuid)};
    var incoterm = text(input.incoterm);
    if (incoterm && doc.incoterms.indexOf(incoterm) < 0) doc.incoterms.push(incoterm);
    w.n += 1;
    out.added = 'true';
  }
  out.work = JSON.stringify(w);
  out.n = String(w.n);
  return out;
}

// ── 'order' · one till order into the shop's running total (batch 3F; Odoo 20 l10n_my_edi_pos
// myinvois_document_pos.py _split_pos_orders_in_lines, l10n_my_edi myinvois_document.py _get_rounded_base_lines) ──
// The run takes a shop's orders by Order Reference. An order joins the open line when it is of the same kind (made of
// refund lines only, or not), its reference has the same prefix and its number is one more: an order left out between
// them leaves a gap. Odoo also wants the same device; the app keeps none. A line adds up its orders' lines as they
// stand (a refund's below zero): Σ price × quantity, the subtotals, each tax's base and amount. The work also records
// `unit: 'order'`, `held` (refunds of orders already sent, to be invoiced) and `untaxed` (an order with a line whose tax
// could not be read), and on each document the first and last day of its orders (`from`, `to`).
// A till line's taxes are the third entry of its stamp (["income account id", "account name", "tax id,tax id", rate, 1 when
// they were in its price], noted by the till's posting, which every Posted order has been through).
function readOrderLines(TAX) {
  var qty = list(input.l_qty), price = list(input.l_price), disc = list(input.l_discount), sub = list(input.l_subtotal);
  var tot = list(input.l_total), stamps = list(input.l_stamp);
  var rows = Math.max(qty.length, price.length, disc.length, sub.length, tot.length, stamps.length), lines = [];
  for (var i = 0; i < rows; i++) {
    var ids = '', s = text(stamps[i]), taxes = [];
    if (s) { try { var a = JSON.parse(s); ids = a && a.length > 2 ? text(a[2]) : ''; } catch (e) { ids = ''; } }
    ids.split(',').forEach(function (id) { if (TAX[text(id)]) taxes.push(TAX[text(id)]); });
    var subtotal = round(num(sub[i]), 2);
    lines.push({qty: num(qty[i]), price: num(price[i]), discount: num(disc[i]), subtotal: subtotal,
      total: text(tot[i]) ? round(num(tot[i]), 2) : subtotal, taxes: taxes});
  }
  return lines;
}
function order() {
  var out = {work: '', added: '', message: '', n: ''};
  var w = readWork(input.work);
  w.unit = 'order';
  if (!w.held) w.held = [];
  if (!w.untaxed) w.untaxed = [];
  var number = text(input.number), id = text(input.ord_id), refundOf = text(input.refund_of);
  var lines = readOrderLines(readTaxes());
  // Odoo: bool(order.lines) and all(line.refunded_orderline_id for line in order.lines). `unrefunded` is the record ids
  // of the order's lines that refund nothing.
  var refundOnly = lines.length > 0 && !list(input.unrefunded).filter(function (x) { return text(x); }).length;
  // A refund of an order already sent to MyInvois must be invoiced (pos_order.py _process_order): sent is its own
  // invoice In Progress, Valid or Rejected, or its consolidated e-invoice Valid or Rejected.
  var refundState = text(input.refund_state);
  var sent = !!refundOf && (text(input.refund_invoiced) === 'Fully Invoiced'
    ? ACTIVE_STATES.indexOf(refundState) >= 0 : REFERABLE_STATES.indexOf(refundState) >= 0);
  var big = function (v) { return Math.abs(num(v)) > OVER; };
  var noTax = lines.some(function (l) { return !l.taxes.length && Math.abs(l.total - l.subtotal) > 0.005; });
  if (!number || !id) {
    out.message = 'not taken: an order without a reference';
  } else if (sent) {
    if (w.held.indexOf(number) < 0) w.held.push(number);
    out.message = 'held back: the refund of an order already sent to MyInvois';
  } else if (text(input.leave_out) && (big(input.total) || (refundOf && big(input.refund_total)))) {
    if (w.left.indexOf(number) < 0) w.left.push(number);
    out.message = 'left out: over RM10,000';
  } else if (noTax) {
    if (w.untaxed.indexOf(number) < 0) w.untaxed.push(number);
    out.message = "not taken: a line's tax could not be read";
  } else {
    var m = number.match(/^(.*?)(\d+)$/), prefix = m ? m[1] : number, no = m ? parseInt(m[2], 10) : 0;
    var group = w.groups[0];
    if (!group) { group = {kind: '01', prefix: '', docs: []}; w.groups.push(group); }   // Odoo: out_invoice, always
    var doc = group.docs[group.docs.length - 1];
    var line = doc ? doc.lines[doc.lines.length - 1] : null;
    if (!line || line.refund !== refundOnly || line.prefix !== prefix || line.lastNo !== no - 1) {
      if (!doc || doc.lines.length >= MAX_LINES) {
        doc = {ids: [], orig: null, incoterms: [], lines: [], from: '', to: ''};
        group.docs.push(doc);
      }
      line = {first: number, last: number, lastNo: no, prefix: prefix, refund: refundOnly, gross: 0, subtotal: 0,
        discounted: false, taxes: []};
      doc.lines.push(line);
    } else {
      line.last = number;
      line.lastNo = no;
    }
    var at = {};
    line.taxes.forEach(function (t, i) { at[t.id] = i; });
    lines.forEach(function (l) {
      line.gross = round(line.gross + l.price * l.qty, 6);          // Σ price_unit × quantity (_get_rounded_base_lines)
      line.subtotal = round(line.subtotal + l.subtotal, 2);
      if (l.discount) line.discounted = true;
      taxShares(l).forEach(function (s) {
        if (at[s.tax.id] === undefined) { at[s.tax.id] = line.taxes.length; line.taxes.push({id: s.tax.id, base: 0, amount: 0}); }
        var t = line.taxes[at[s.tax.id]];
        t.base = round(t.base + l.subtotal, 2);
        t.amount = round(t.amount + s.share, 2);
      });
    });
    if (doc.ids.indexOf(id) < 0) doc.ids.push(id);
    var day = text(input.date).slice(0, 10);                          // the Date Range: first to latest order day
    if (/^\d{4}-\d\d-\d\d$/.test(day)) {
      if (!doc.from || day < doc.from) doc.from = day;
      if (!doc.to || day > doc.to) doc.to = day;
    }
    w.n += 1;
    out.added = 'true';
  }
  out.work = JSON.stringify(w);
  out.n = String(w.n);
  return out;
}

// ── 'split' · the running total cut into consolidated e-invoices, named (stage6 §3.1; Odoo myinvois_document.py:
// 265-274 _get_starting_sequence) ──
function plural(n) { return n === 1 ? '1 invoice' : n + ' invoices'; }
function isoDay(d) { return d.toISOString().slice(0, 10); }
function split() {
  var out = {outcome: '', message: '', docs_inv: [], docs_credit: [], has_inv: '', has_credit: '', names: '',
    invoices: '', left: '', next_from: '', next_to: '', today: ''};
  var now = new Date(Date.now() + 8 * 3600 * 1000);                     // Malaysia's day
  out.today = isoDay(now);
  // `unit` 'order': a shop's till orders (batch 3F), in the till's words; each item also carries its Date Range.
  var orders = text(input.unit) === 'order';
  var count = function (n) { return orders ? (n === 1 ? '1 order' : n + ' orders') : plural(n); };
  var w;
  try {
    w = readWork(input.work);
  } catch (e) {
    out.outcome = 'stopped';
    out.message = fill(orders ? MSG.stopped_orders : MSG.stopped, {n: count(0), reason: fill(MSG.broken, {error: e.message})});
    return out;
  }
  out.invoices = String(w.n);
  out.left = w.left.join(', ');
  var leftLine = w.left.length ? '\n' + fill(orders ? MSG.left_out_orders : MSG.left_out, {numbers: out.left}) : '';
  if ((w.foreign || []).length) leftLine += '\n' + fill(MSG.left_out_foreign, {numbers: w.foreign.join(', ')});
  if (orders && (w.held || []).length) leftLine += '\n' + fill(MSG.held, {numbers: w.held.join(', ')});
  if (orders && (w.untaxed || []).length) leftLine += '\n' + fill(MSG.untaxed, {numbers: w.untaxed.join(', ')});
  if (text(input.done) !== '1') {
    var max = num(input.max) || 10000;
    var reason = num(input.passes) >= max ? fill(orders ? MSG.limit_orders : MSG.limit, {max: String(max)}) : MSG.failed;
    out.outcome = 'stopped';
    out.message = fill(orders ? MSG.stopped_orders : MSG.stopped, {n: count(w.n), reason: reason});
    return out;
  }
  if (!w.n) {
    out.outcome = 'none';
    out.message = (orders ? MSG.no_orders : MSG.no_invoices) + leftLine;
    return out;
  }
  // Names: C<journal code>/<year>/<5 digits>; credit and refund notes CR… when the journal has its own credit note
  // sequence, else the same C sequence. Each continues from the highest number its prefix already has.
  var code = text(input.journal_code), year = text(input.year) || String(now.getUTCFullYear());
  var credit = !!text(input.credit_sequence);
  // The documents' Type option keys by label ({"Vendor Bill": key, …}): a create step writes a dropdown from an item
  // only by its key.
  var typeKeys = {};
  try { typeKeys = JSON.parse(text(input.type_keys) || '{}') || {}; } catch (e) { typeKeys = {}; }
  var last = {};
  list(input.names).forEach(function (name) {
    var m = text(name).match(/^(.*\/)(\d+)$/);
    if (m) last[m[1]] = Math.max(last[m[1]] || 0, parseInt(m[2], 10));
  });
  var nameFor = function (kind) {
    var p = (isCredit(kind) && credit ? 'CR' : 'C') + code + '/' + year + '/';
    last[p] = (last[p] || 0) + 1;
    return p + ('0000' + last[p]).slice(-5);
  };
  var names = [];
  KIND_ORDER.forEach(function (kind) {
    var groups = w.groups.filter(function (g) { return g.kind === kind; })
      .sort(function (a, b) { return a.prefix < b.prefix ? -1 : a.prefix > b.prefix ? 1 : 0; });
    groups.forEach(function (g) {
      g.docs.forEach(function (d) {
        var name = nameFor(kind);
        names.push(name);
        var item = {
          name: name, etype: kind + ' ' + TYPE_NAMES[kind], ids: d.ids.join(','), count: String(d.ids.length),
          dtype: text(typeKeys[KIND_TYPE[kind]]),
          lines: JSON.stringify({kind: kind, orig: isCredit(kind) ? d.orig : null,
            incoterm: d.incoterms.length === 1 ? d.incoterms[0] : '',
            lines: d.lines.map(function (l) {
              return {name: l.first === l.last ? l.first : l.first + '-' + l.last, gross: l.gross,
                subtotal: l.subtotal, discounted: l.discounted, taxes: l.taxes};
            })})
        };
        // Odoo's Date Range: "<first order's day> to <latest order's day>" (_compute_pos_order_date_range)
        if (orders) item.range = d.from && d.to ? d.from + ' to ' + d.to : '';
        (isCredit(kind) ? out.docs_credit : out.docs_inv).push(item);
      });
    });
  });
  out.has_inv = out.docs_inv.length ? 'true' : '';
  out.has_credit = out.docs_credit.length ? 'true' : '';
  out.names = names.join(', ');
  out.outcome = 'made';
  out.message = fill(MSG.consolidated, {n: count(w.n), names: out.names}) + leftLine;
  // The journal's dates move on: From the day after To, To the end of that month (stage6 §2.3 step 8).
  var to = text(input.to).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (to) {
    var next = new Date(Date.UTC(+to[1], +to[2] - 1, +to[3] + 1));
    out.next_from = isoDay(next);
    out.next_to = isoDay(new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)));
  }
  return out;
}

// ── 'consolidated' · one consolidated e-invoice from its lines (stage6 §3.2; Odoo MY:75-120, 454, 509-552, 616-640,
// myinvois_document.py:721-830) ──
function consolidated() {
  var out = emptyOut();
  var errors = [];
  var refuse = function (msg) { if (errors.indexOf(msg) < 0) errors.push(msg); };
  var name = text(input.name);
  var data;
  try { data = JSON.parse(text(input.lines) || 'null'); } catch (e) { data = null; }
  var code = data && KIND_ORDER.indexOf(data.kind) >= 0 ? data.kind : '';
  if (!code) {
    var m = text(input.etype).match(/^(0[124]|1[124])\b/);
    code = m ? m[1] : '01';
  }
  var company = party('s_');
  // The General Public (MY:91-117): the company's contact with TIN EI00000000010, else Odoo's own values. On a
  // self-billed one (bills on a purchase journal) it is the supplier and the company the buyer (MY:124-129).
  var generalPublic = text(input.g_name) ? party('g_') : party('', GENERAL_PUBLIC);
  var selfBilled = SELF_CODES.indexOf(code) >= 0;
  var supplier = selfBilled ? generalPublic : company, buyer = selfBilled ? company : generalPublic;
  var tinOf = function (p) { return p.tin; };
  var TAX = readTaxes();
  var reasonOf = function (t) { return t.code === 'E' ? t.reason : ''; };   // no reason can be set on the document
  var lines = (data && Array.isArray(data.lines) ? data.lines : []).map(function (l) {
    var amounts = [];
    (l.taxes || []).forEach(function (t) {
      if (TAX[t.id]) amounts.push({tax: TAX[t.id], base: num(t.base), amount: num(t.amount)});
    });
    var subtotal = round(num(l.subtotal), 2);
    return {name: text(l.name), gross: num(l.gross), subtotal: subtotal, discounted: !!l.discounted,
      groups: groupTaxes(amounts, reasonOf, subtotal)};
  });

  // ── The checks (MY:570-647): the parties as for any document, then the lines ──
  if (!supplier.name) refuse(fill(MSG.required, {field: "'Name'", record: supplier.display || NAMELESS.supplier}));
  if (!buyer.legal) refuse(fill(MSG.required, {field: "'Name'", record: buyer.display || NAMELESS.buyer}));
  if (!name) refuse(fill(MSG.required, {field: "'Number'", record: NAMELESS.invoice}));
  checkParties(supplier, buyer, refuse);
  if (!lines.length) refuse(MSG.no_lines);
  lines.forEach(function (l) {
    l.groups.forEach(function (g) { if (g.tax.code === 'E' && !g.reason) refuse(MSG.exemption_on_tax); });
  });
  // every line is 004; Odoo checks the supplier on a self-billed document, the buyer otherwise (MY:622-641)
  if (!isGeneralPublic(generalPublic.tin, generalPublic) || !generalPublic.idType) refuse(MSG.only_general_public);
  if (name.length > 50) refuse(fill(MSG.id_too_long, {invoice_name: name}));
  if (errors.length) {
    out.errors = errors.map(function (e) { return '- ' + e; }).join('\n');
    return out;
  }

  var docGroups = [], docAt = {}, untaxed = 0, taxTotal = 0;
  lines.forEach(function (l) {
    l.taxAmount = 0;
    l.groups.forEach(function (g) { l.taxAmount = round(l.taxAmount + g.amount, 2); });
    addGroups(docGroups, docAt, l.groups);
    untaxed = round(untaxed + l.subtotal, 2);
    taxTotal = round(taxTotal + l.taxAmount, 2);
  });
  var withTax = round(untaxed + taxTotal, 2);
  var credit = isCredit(code);
  var orig = credit && data && data.orig ? data.orig : null;
  var incoterm = data ? text(data.incoterm) : '';
  var now = new Date().toISOString();
  var issueDate = now.slice(0, 10), issueTime = now.slice(11, 19) + 'Z';

  var invoiceLines = lines.map(function (l, i) {
    // One line per run: quantity 1; the discount is what the run's lines took off when any of them had one, and the
    // price is the subtotal plus that discount (MY:505-520 over U20:939-980; myinvois_document.py:779-797).
    var discount = l.discounted ? round(l.gross - l.subtotal, 2) : 0;
    return node({
      ID: leaf(String(i + 1)),
      InvoicedQuantity: leaf(1, {unitCode: 'C62'}),
      LineExtensionAmount: money(l.subtotal),
      AllowanceCharge: discount ? node({ChargeIndicator: leaf(!(discount > 0)), AllowanceChargeReasonCode: leaf('95'),
        Amount: money(Math.abs(discount))}) : null,
      TaxTotal: taxTotalNode(l.groups),
      Item: node({
        Description: leaf(l.name),
        Name: leaf(l.name),
        CommodityClassification: node({ItemClassificationCode: leaf('004', {listID: 'CLASS'})}),
        ClassifiedTaxCategory: many(l.groups.map(function (g) { return node(taxCategory(g)); }))
      }),
      Price: node({PriceAmount: money(l.subtotal + discount)}),
      ItemPriceExtension: node({Amount: money(l.subtotal)})
    })[0];
  });

  var doc = envelope({
    ID: leaf(name),
    IssueDate: leaf(issueDate),
    IssueTime: leaf(issueTime),
    InvoiceTypeCode: leaf(code, {listVersionID: '1.0'}),
    DocumentCurrencyCode: leaf(CURRENCY),
    BuyerReference: leaf(buyer.ref),
    BillingReference: credit ? node({InvoiceDocumentReference: node({
      ID: leaf(orig && text(orig.name) || 'NA'), UUID: leaf(orig && text(orig.uuid) || 'NA')})}) : null,
    AdditionalDocumentReference: many([incoterm ? node({ID: leaf(incoterm)}) : null]),
    AccountingSupplierParty: node({Party: partyNode(supplier, 'supplier', tinOf)}),
    AccountingCustomerParty: node({Party: partyNode(buyer, 'buyer', tinOf)}),
    // No Delivery, PaymentTerms or PrepaidPayment on a consolidated e-invoice (MY:75-77, 454).
    TaxTotal: taxTotalNode(docGroups),
    LegalMonetaryTotal: node({
      LineExtensionAmount: money(untaxed), TaxExclusiveAmount: money(untaxed),
      TaxInclusiveAmount: money(withTax), PrepaidAmount: money(0), PayableAmount: money(withTax)
    }),
    InvoiceLine: invoiceLines
  });
  finish(out, doc, code, name, issueDate, issueTime, lines.length);
  return out;
}

var MODE = text(input.mode);
output = MODE === 'merge' ? merge() : MODE === 'order' ? order() : MODE === 'split' ? split()
  : MODE === 'consolidated' ? consolidated() : single();
// == when not all its lines could be read ==
if (BOTH.problem) { for (var k in output) output[k] = ''; output.errors = BOTH.problem; }
