// Field IDs and small helpers shared by Orders and Payments.
export const OF = {
  name: '6ad9d4a68b55cec05721fdf0', session: '6ad9d4a68b55cec05721fdf1', partner: '6ad9d4a68b55cec05721fdf3', date: '6ad9d4a68b55cec05721fdf5',
  user: '6ad9d4a68b55cec05721fdf6', state: '6ad9d4a68b55cec05721fdf7', company: '6ad9d4a68b55cec05721fdf8', note: '6ad9d4a68b55cec05721fdfa',
  preset: '6adaee72fe0c0b51fb8e5483', internal: '6ad9d4a68b55cec05721fdfb', untaxed: '6ad9d4f8021d1ae0606cd7b9', tax: '6ad9d4f8021d1ae0606cd7ba',
  total: '6ad9d4f8021d1ae0606cd7bb', picking: '6adafff5cf693fce891ada7b', invStatus: '6adafff5cf693fce891ada7d', paid: '6ad9d4f8021d1ae0606cd7bc',
  change: '6ad9d4fdfe0c0b51fb8e348c', due: '6ad9d4fdfe0c0b51fb8e348d', invErr: '6adafff5cf693fce891ada7e', changeGiven: '6ae9d8a3cf693fce891ca7d3',
  refundable: '6ae9da43fe0c0b51fb900ac8', lines: '6ad9d4bfcf181d9d8633a2b6', payments: '6ad9d4d8cf693fce891ab867',
  refunds: '6ae993d1cf181d9d86356ac5', refundOf: '6ae993d1cf181d9d86356ac4',
};
export const LF = {
  name: '6ad9d4bfcf181d9d8633a2b4', order: '6ad9d4bfcf181d9d8633a2b5', product: '6ad9d4bfcf181d9d8633a2b7', price: '6ad9d4bfcf181d9d8633a2b9',
  qty: '6ad9d4bfcf181d9d8633a2ba', disc: '6ad9d4bfcf181d9d8633a2bb', tax: '6ad9d4bfcf181d9d8633a2bc', note: '6ad9d4bfcf181d9d8633a2be',
  sub: '6ad9d4cdfe0c0b51fb8e346c', taxAmt: '6ad9d4cdfe0c0b51fb8e346d', total: '6ad9d4cdfe0c0b51fb8e346e', comboParent: '6adaf90dcf181d9d8633c436',
  isComboParent: '6adaf90dcf181d9d8633c43a', packLots: '6adaffb2cf693fce891ada5e', refundedLine: '6ae993d4cf693fce891c9aa8', refundable: '6ae9da3bcf693fce891ca817',
};
export const PF = {
  name: '6ad9d4d8cf693fce891ab865', order: '6ad9d4d8cf693fce891ab866', method: '6ad9d4d8cf693fce891ab868', amount: '6ad9d4d8cf693fce891ab86a',
  date: '6ad9d4d8cf693fce891ab86b', user: '6ad9d4d8cf693fce891ab86c', ref: '6ad9d4d8cf693fce891ab86d', session: '6adae743cf181d9d8633c2c3',
  type: '6adae7a9021d1ae0606cf4d9',
};
export const OK = {
  new: 'b73e3f4d-9bc6-4012-8061-3d36df953cff', paid: '33b849b3-2374-43a8-a253-f34446a64f47',
  posted: '06ac3f60-8ac2-496d-98e7-d994a578666b', cancelled: '36e1fd7e-e1fa-4ef8-903f-4a5c76a98daa',
};
export const STATE = {
  [OK.new]: { label: 'New', cls: 'bg-sky-100 text-sky-800' },
  [OK.paid]: { label: 'Paid', cls: 'bg-emerald-100 text-emerald-800' },
  [OK.posted]: { label: 'Posted', cls: 'bg-slate-200 text-slate-700' },
  [OK.cancelled]: { label: 'Cancelled', cls: 'bg-rose-100 text-rose-700' },
};
export const INV = {
  '011baf52-ab74-4b2b-abf3-98723aaf5938': { label: 'Not applicable', cls: 'text-slate-400' },
  'a08120dd-8040-41c7-bffd-1dc8853bbc5a': { label: 'To deliver', cls: 'text-amber-700' },
  '2968c6cd-db0e-4f5f-ae25-4a8de4c09f02': { label: 'Delivered', cls: 'text-emerald-700' },
  'e22955de-de7a-4e8e-8ace-031927576948': { label: 'Failed', cls: 'text-rose-600' },
};
export const REFUND_BTN = '6ae993eccf181d9d86356ad7';
export const PM = { type: '6ad9aa9fcf181d9d8633979d', name: '6ad9aa9fcf181d9d8633979c', active: '6ad9aa9fcf181d9d8633979f' };
export const CASH_KEY = 'af7ae9dd-0516-42fd-9c5b-c8d566c4987e';
export const CFG_METHODS = '6ad9aab2fe0c0b51fb8e260c';
export const SES_CONFIG = '6ad9aacb8b55cec05721f233';

export const num = (v) => { const n = parseFloat(v); return isNaN(n) ? 0 : n; };
export const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export const money = (n) => 'RM ' + (Number(n) || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pad = (n) => String(n).padStart(2, '0');
export const day = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const dateFilter = (controlId, from, to) => ({ controlId, dataType: 16, spliceType: 1, filterType: 31, dateRange: 18, minValue: from, maxValue: to });
export const RANGES = [
  { key: 'today', label: 'Today', from: () => day(new Date()), to: () => day(new Date()) },
  { key: '7d', label: '7 days', from: () => day(new Date(Date.now() - 6 * 864e5)), to: () => day(new Date()) },
  { key: '30d', label: '30 days', from: () => day(new Date(Date.now() - 29 * 864e5)), to: () => day(new Date()) },
  { key: 'all', label: 'All time' },
];
