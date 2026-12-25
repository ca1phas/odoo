// Normalize


/**
 * Bounded, single-app, single-SML scalar adapter. Pure JavaScript: no I/O/imports.
 * Embed this entire file in CODE and call adaptInventoryLine with assembled scalar
 * inputs; do not assume get_multiple returns a JSON array. CommonJS export below
 * is guarded for runtimes without module/require.
 *
 * Required inputs (numbers may be strict numeric strings):
 *   line_rowid (or rowid), source_rowid, dest_rowid, product_rowid,
 *   from_factor, to_factor, quantity. demand defaults to quantity only if absent.
 * Also accepts main's existing scalar names: line/source/dest/product/factor/base,
 * lot/package/result_package/owner/lot_product. Conflicting aliases reject.
 * Factors are Odoo 19 computed Absolute Quantity (factor), not relative_factor:
 *   base = quantity * from_factor / to_factor.
 * Resolve the product base Unit through Variant.product_tmpl_id -> Products'
 * actual Unit relation; the Variant's text Unit lookup/name is not a row ID.
 *
 * Optional scalar inputs: tracking ('none' by default, 'lot', or 'serial'),
 *   lot_relation, package_relation, result_package_relation, owner_relation.
 * For a supplied lot, also supply lot_product_rowid to prove product matching.
 * Optional empty/null/'[]' relations are absent. A nonempty relation must be a
 * whole GUID or single JSON sid/rowid/rowId object (or one-element array).
 * Titles, _id/wsid/link/name guesses, multiple selections and conflicting IDs fail.
 * Structural IDs alone do not prove row existence, access, or location domains.
 *
 * Exactly seven output keys on EVERY result. Invalid results contain zero amounts
 * and empty keys. valid=1 means scalar validation passed, not posted/reserved stock.
 * Quantity zero stages with both amounts zero; negative quantity/demand fails.
 * Same location with different source/result packages is valid (packing/unpacking).
 * Optional post_stock (boolean or 0/1 scalar; posting is an alias) explicitly selects
 * the posting check. Otherwise operation post/receipt/delivery/internal/return/scrap/
 * count/pack/unpack selects it; stage/reserve/unreserve or absence means staging.
 * A positive posting rejects ONLY identical full source/destination dimensions.
 * Explicit post_stock overrides operation for a staged draft of that operation.
 * A zero line remains valid staging; main must require a positive document total.
 * reserve_quantity = min(converted quantity, converted demand): a per-line REQUEST
 * CEILING, not an availability-tested allocation. Main must cap it to authoritative
 * available stock, validate all siblings/serials and verify the document commit.
 * The adapter does not perform UoM-step rounding; use validated precise quantities.
 *
 * Preserve main's existing native LINE_CODE keys, avoiding a baseline-key migration:
 * [product, location, lot|'', package|'', owner|''] and line_key='SML:'+line GUID.
 * Optional empty strings mean absent dimensions, never invented record IDs.
 * Destination package
 * comes only from result_package_relation; omitted means unpackaged, as in Odoo.
 * line_key uses the actual SML row ID, never a title or content-generated row ID.
 * Keys/commit markers do not provide persistence, locking, atomicity or rollback.
 * Exported nativeLineCode is a self-contained input/output CODE script for main to
 * install after its receipt baseline test. Wire post_stock=1 for final posting
 * validation before committing; default CODE mode only stages a single line.
 */

function adaptInventoryLine(input) {
  const output = { valid: 0, error: '', base_quantity: 0, reserve_quantity: 0,
    source_key: '', dest_key: '', line_key: '' };
  const errors = [];
  const fail = (field, message) => { errors.push(field + ': ' + message); return ''; };
  const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const guidPattern = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[0-9a-f]{32})$/i;
  const guid = value => {
    if (typeof value !== 'string' || !guidPattern.test(value.trim())) return '';
    const hex = value.trim().replace(/-/g, '').toLowerCase();
    if (/^0+$/.test(hex)) return '';
    return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16)
      + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
  };
  const relation = (value, field, required) => {
    if (value === undefined || value === null || typeof value === 'string' && !value.trim())
      return required ? fail(field, 'an actual row GUID is required') : '';
    if (typeof value !== 'string') return fail(field, 'supply a GUID or JSON relation string');
    const text = value.trim();
    const direct = guid(text);
    if (direct) return direct;
    if (text.length > 65536) return fail(field, 'relation JSON exceeds the bounded input size');
    let record;
    try { record = JSON.parse(text); }
    catch (_) { return fail(field, 'a nonempty title is not a row ID; supply a GUID or sid/rowid JSON'); }
    if (record === null) return required ? fail(field, 'an actual row GUID is required') : '';
    if (typeof record === 'string') return guid(record) || fail(field, 'JSON text is not a row GUID');
    if (Array.isArray(record)) {
      if (record.length === 0) return required ? fail(field, 'an actual row GUID is required') : '';
      if (record.length !== 1) return fail(field, 'select exactly one related row');
      record = record[0];
    }
    if (!record || typeof record !== 'object' || Array.isArray(record))
      return fail(field, 'expected one JSON object with an explicit sid/rowid');
    const identifiers = ['sid', 'rowid', 'rowId'].filter(key => has(record, key))
      .map(key => guid(record[key]));
    if (!identifiers.length || identifiers.some(value => !value))
      return fail(field, 'sid/rowid must contain an actual row GUID');
    if (identifiers.some(value => value !== identifiers[0])) return fail(field, 'sid/rowid identifiers conflict');
    return identifiers[0];
  };
  const numeric = (value, field, positive) => {
    let parsed = value;
    if (typeof value === 'string' && /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value.trim()))
      parsed = Number(value.trim());
    if (typeof parsed !== 'number' || !Number.isFinite(parsed)) {
      fail(field, 'supply a finite number or strict numeric string'); return null;
    }
    if (positive ? parsed <= 0 : parsed < 0) {
      fail(field, positive ? 'absolute factor must be positive' : 'quantity cannot be negative'); return null;
    }
    return parsed === 0 ? 0 : parsed;
  };
  const finish = () => { output.error = errors.join('; '); return output; };
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    fail('input', 'supply an object of scalar CODE inputs'); return finish();
  }

  const read = (field, aliases, parser, flag) => {
    const names = [field].concat(aliases).filter(name => input[name] !== undefined);
    if (!names.length) return parser(undefined, field, flag);
    const values = names.map(name => parser(input[name], name, flag));
    if (values.some(value => value !== values[0])) fail(field, 'input aliases conflict');
    return values[0];
  };
  const lineId = read('line_rowid', ['rowid', 'line'], relation, true);
  const sourceId = read('source_rowid', ['source'], relation, true);
  const destId = read('dest_rowid', ['dest'], relation, true);
  const productId = read('product_rowid', ['product'], relation, true);
  const lotId = read('lot_relation', ['lot'], relation, false);
  const packageId = read('package_relation', ['package'], relation, false);
  const resultPackageId = read('result_package_relation', ['result_package'], relation, false);
  const ownerId = read('owner_relation', ['owner'], relation, false);
  const fromFactor = read('from_factor', ['factor'], numeric, true);
  const toFactor = read('to_factor', ['base'], numeric, true);
  const quantity = numeric(input.quantity, 'quantity', false);
  const demand = input.demand === undefined ? quantity : numeric(input.demand, 'demand', false);
  const tracking = input.tracking === undefined ? 'none' : input.tracking;
  if (!['none', 'lot', 'serial'].includes(tracking)) fail('tracking', 'use none, lot, or serial');
  const postingOperations = ['post', 'receipt', 'delivery', 'internal', 'return', 'scrap', 'count', 'pack', 'unpack'];
  if (input.operation !== undefined && !postingOperations.concat(['stage', 'reserve', 'unreserve']).includes(input.operation))
    fail('operation', 'use a known stock operation or stage/reserve/unreserve');
  const postingFlag = (value, field) => {
    if ([true, 1, '1', 'true'].includes(value)) return true;
    if ([false, 0, '0', 'false'].includes(value)) return false;
    fail(field, 'supply an explicit boolean or 0/1 scalar'); return null;
  };
  const isPosting = input.post_stock !== undefined || input.posting !== undefined
    ? read('post_stock', ['posting'], postingFlag) : postingOperations.includes(input.operation);
  if (tracking !== 'none' && !lotId) fail('lot_relation', 'tracked stock requires a lot/serial row GUID');
  if (lotId) {
    const lotProductId = read('lot_product_rowid', ['lot_product'], relation, true);
    if (lotProductId && lotProductId !== productId) fail('lot_product_rowid', 'lot belongs to another product');
  } else if (['lot_product_rowid', 'lot_product'].some(field => input[field] !== undefined && input[field] !== null && input[field] !== '')) {
    fail('lot_product_rowid', 'lot-product metadata was supplied without a lot');
  }
  if (errors.length) return finish();

  const converted = quantity * fromFactor / toFactor;
  const convertedDemand = demand * fromFactor / toFactor;
  if (!Number.isFinite(converted) || !Number.isFinite(convertedDemand)
    || converted > Number.MAX_SAFE_INTEGER || convertedDemand > Number.MAX_SAFE_INTEGER) {
    fail('conversion', 'converted quantity exceeds safe finite JavaScript precision'); return finish();
  }
  if (quantity > 0 && converted === 0 || demand > 0 && convertedDemand === 0) {
    fail('conversion', 'positive quantity underflows to zero'); return finish();
  }
  const base = converted === 0 ? 0 : Number(converted.toPrecision(15));
  const baseDemand = convertedDemand === 0 ? 0 : Number(convertedDemand.toPrecision(15));
  const epsilon = value => 16 * Number.EPSILON * Math.max(1, Math.abs(value));
  if (tracking === 'serial') {
    if (base !== 0 && Math.abs(converted - 1) > epsilon(converted)) fail('quantity', 'each serial line must contain exactly one base unit');
    if (Math.abs(convertedDemand - Math.round(convertedDemand)) > epsilon(convertedDemand))
      fail('demand', 'serial demand must be whole base units');
    if (errors.length) return finish();
  }
  const sourceKey = JSON.stringify([productId, sourceId, lotId, packageId, ownerId]);
  const destKey = JSON.stringify([productId, destId, lotId, resultPackageId, ownerId]);
  if (isPosting && base > 0 && sourceKey === destKey) {
    fail('dimensions', 'positive stock posting requires different full source/destination dimensions'); return finish();
  }
  output.valid = 1;
  output.base_quantity = tracking === 'serial' && base !== 0 ? 1 : base;
  output.reserve_quantity = Math.min(output.base_quantity, baseDemand);
  output.source_key = sourceKey;
  output.dest_key = destKey;
  output.line_key = 'SML:' + lineId;
  return output;
}

const nativeLineCode = 'output = (' + adaptInventoryLine.toString() + ')(input);';
if (typeof module !== 'undefined' && module.exports) module.exports = { adaptInventoryLine, nativeLineCode };


// Inventory-only tracking mapping; blank pre-existing SKUs remain untracked.
const trackingChoices = {"ac619023-8512-466e-8c6f-6cba5e2eebe5": "none", "d36d1a50-fe71-4740-bb56-f0cea3a35b7b": "lot", "6b007aa7-9beb-499b-a879-34994f220fdf": "serial", "No Tracking": "none", "By Lots": "lot", "By Unique Serial Number": "serial"};
function trackScalar(v) {
  if (v === undefined || v === null || v === '') return '';
  if (Array.isArray(v)) return v.length === 0 ? '' : v.length === 1 ? trackScalar(v[0]) : '__INVALID__';
  if (typeof v === 'object') return trackScalar(v.key === undefined ? v.value : v.key);
  if (typeof v !== 'string') return '__INVALID__';
  const s=v.trim(); if (!s) return '';
  if (s[0]==='[' || s[0]==='{') { try {return trackScalar(JSON.parse(s));}catch(_){return '__INVALID__';} }
  return s;
}
const rawTracking=trackScalar(input.tracking_raw);
input.tracking=rawTracking==='' ? 'none' : trackingChoices[rawTracking] || '__INVALID__';
// 15 Dec 2026 (field audit): a line with nothing to post (quantity to post 0, e.g. the planner's line for unreserved demand)
// needs no lot or serial number: Odoo ignores lines without quantity when validating. Without this a partly reserved
// lot- or serial-tracked transfer was refused with "tracked stock requires a lot/serial row GUID".
if (input.tracking !== 'none' && String(input.quantity == null ? '' : input.quantity).trim() !== '' && Number(input.quantity) === 0 && !trackScalar(input.lot)) input.tracking = 'none';
const trackingResult=adaptInventoryLine(input);
if (trackingResult.valid===1 && input.tracking!=='none' && trackScalar(input.duplicate_registry)) {
  trackingResult.valid=0;trackingResult.error='lot_relation: duplicate lot/serial name for this product';
}
if (trackingResult.valid===1 && input.tracking==='serial' && Number(input.quantity)>0) {
  if (trackScalar(input.duplicate_line)) {trackingResult.valid=0;trackingResult.error='lot_relation: serial is used more than once in this transfer';}
  else if (["b32aec67-c27f-4170-9d65-e1c8a5e8228d",'Receipt'].includes(trackScalar(input.operation_code)) && trackScalar(input.occupied_serial)) {
    trackingResult.valid=0;trackingResult.error='lot_relation: serial already has positive stock; new receipt refused';
  }
}
if (!trackingResult.valid) {trackingResult.base_quantity=0;trackingResult.reserve_quantity=0;trackingResult.source_key='';trackingResult.dest_key='';trackingResult.line_key='';}
// 16 Dec 2026 (field audit): say what to do instead of the internal check name. Odoo's own messages, in substance.
(function(){
  if (trackingResult.valid) return;
  var e=String(trackingResult.error||'');
  var map=[
    [/each serial line must contain exactly one base unit/,'A serial number covers exactly one unit: give each serial number its own line (Generate Serials / Lots on the operation can make the lines).'],
    [/serial demand must be whole base units/,'A serial-tracked product can only be moved in whole units.'],
    [/tracked stock requires a lot\/serial/,'A line of a lot- or serial-tracked product has no Lot/Serial Number: enter one on every line with a quantity.'],
    [/duplicate lot\/serial name for this product/,'Two lots with this name exist for the product: choose the lot itself in Lot/Serial Number.'],
    [/serial is used more than once in this transfer/,'The same serial number is on more than one line of this transfer.'],
    [/serial already has positive stock; new receipt refused/,'This serial number is already in stock, so a receipt cannot bring it in again.'],
    [/belongs to (a )?different product|lot_product/,'The Lot/Serial Number on a line belongs to another product.']];
  for(var i=0;i<map.length;i++){ if(map[i][0].test(e)){ trackingResult.error=map[i][1]+' ('+e.split(':')[0]+')'; return; } }
})();
// 23 Dec 2026 (nocoly/build/invtell.py units): 3 kg of a product that is kept in pieces became 3,000 pieces, as units are only turned into each other
// by their factors. Units that share no reference unit are refused. Goods that are not kept in stock are left as they were.
(function(){
  if (!trackingResult.valid || ['1','1.0','true'].indexOf(String(input.keeps_stock).toLowerCase())<0) return;
  function root(p){var m=/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/i.exec(String(p||''));return m?m[0].toLowerCase():'';}
  var mine=root(input.line_unit_path), own=root(input.base_unit_path);
  if (!mine || !own || mine===own) return;
  trackingResult.valid=0;trackingResult.base_quantity=0;trackingResult.reserve_quantity=0;trackingResult.source_key='';trackingResult.dest_key='';trackingResult.line_key='';
  trackingResult.error='This line is in '+(input.line_unit_name||'another unit')+', which cannot be turned into '+(input.base_unit_name||'the unit')+', the unit its product is kept in. Choose another unit on the operation and on its lines.';
})();
output=trackingResult;

// INPUTS [{"name": "source", "value": "$6ac5aa58c95312eaa167be64-rowid$", "type": null, "nodeId": ""}, {"name": "dest", "value": "$6ac5aa59c95312eaa167bea7-rowid$", "type": null, "nodeId": ""}, {"name": "product", "value": "$6ac5aa53a7d67805999c34cf-rowid$", "type": null, "nodeId": ""}, {"name": "line", "value": "$6ac5aa4facc2cad9b0341473-rowid$", "type": null, "nodeId": ""}, {"name": "quantity", "value": "$6b102ec37550ca82e6b8962f-qty$", "type": null, "nodeId": ""}, {"name": "demand", "value": "$6ac5b726acc2cad9b0363ade-demand_line$", "type": null, "nodeId": ""}, {"name": "factor", "value": "$6ac5aa57c95312eaa167be25-6aa8d19a4a22ad87b728cb79$", "type": null, "nodeId": ""}, {"name": "base", "value": "$6ac5aa56c95312eaa167bdea-6aa8d19a4a22ad87b728cb79$", "type": null, "nodeId": ""}, {"name": "lot", "value": "$6ac5b9d7c95312eaa171d22e-rowid$", "type": null, "nodeId": ""}, {"name": "package", "value": "$6ac5b9d9c95312eaa171d2f0-rowid$", "type": null, "nodeId": ""}, {"name": "result_package", "value": "$6ac5b9dac95312eaa171d355-rowid$", "type": null, "nodeId": ""}, {"name": "owner", "value": "$6ac5b9dbc95312eaa171d3b2-rowid$", "type": null, "nodeId": ""}, {"name": "lot_product", "value": "$6ac5b9d8c95312eaa171d293-rowid$", "type": null, "nodeId": ""}, {"name": "post_stock", "value": "1", "type": null, "nodeId": ""}, {"name": "tracking_raw", "value": "$6ac5aa55c95312eaa167bdb3-6ac668b35e337edf2bf21647$", "type": null, "nodeId": ""}, {"name": "duplicate_line", "value": "$6ac6690f5fa8a0f2968527f0-rowid$", "type": null, "nodeId": ""}, {"name": "duplicate_registry", "value": "$6ac6699e5fa8a0f296854f09-rowid$", "type": null, "nodeId": ""}, {"name": "occupied_serial", "value": "$6ac669ad5fa8a0f29685529e-rowid$", "type": null, "nodeId": ""}, {"name": "operation_code", "value": "$6ac669b8c95312eaa17a2d95-6ac322a55e337edf2bf1bdec$", "type": null, "nodeId": ""}, {"name": "line_unit_path", "value": "$6ac5aa57c95312eaa167be25-6aa8d59cf363582dd37a5777$", "type": null, "nodeId": ""}, {"name": "base_unit_path", "value": "$6ac5aa56c95312eaa167bdea-6aa8d59cf363582dd37a5777$", "type": null, "nodeId": ""}, {"name": "line_unit_name", "value": "$6ac5aa57c95312eaa167be25-6aa8d14d4a73a3142152d3f7$", "type": null, "nodeId": ""}, {"name": "base_unit_name", "value": "$6ac5aa56c95312eaa167bdea-6aa8d14d4a73a3142152d3f7$", "type": null, "nodeId": ""}, {"name": "keeps_stock", "value": "$6ac5aa55c95312eaa167bdb3-6b10c3246833155b66a33fa3$", "type": null, "nodeId": ""}]