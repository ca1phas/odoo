// Odoo use_create_lots / use_existing_lots, simplified. The typed Lot/Serial Number Name decides:
// already linked to a lot with that name -> nothing; an existing lot (same name and product) -> link it;
// otherwise create one where Create New Lots is on, and on receipts unless only existing lots may be used. Values arrive as text ("1.0", labels or keys).
function s(v){return v==null?'':String(v).trim();}
function on(v){var t=s(v).toLowerCase();if(t==='true')return true;var n=Number(t);return t!==''&&isFinite(n)&&n!==0;}
var op=s(input.op_type).toLowerCase();
var receipt=op.indexOf('receipt')>=0||op===s(input.k_receipt).toLowerCase();
var action='none';
if(s(input.current_name)!==''&&s(input.current_name)===s(input.lot_name))action='none';
else if(s(input.found))action='link';
// 25 Dec 2026: where only existing lots may be used (Create New off, Use Existing on) a receipt makes no lot either; Validate then asks for one.
else if(on(input.create_lots)||(receipt&&!on(input.use_existing)))action='create';
output={action:action};
