function RuleMessage({ formData, env }) {
  // What this rule does, in words and as a small picture (Odoo: Rule Message).
  // Worked out on the form from what is chosen there. Nothing is stored and no workflow runs.
  const TYPES = '6ac3228791143e1169ecc0aa', TYPE_TO = '6ac327605e337edf2bf1bfec';
  const ACTION = { 'b40a3e74-3ec3-493d-ada7-d14caf443261': 'pull', '0e1afead-688e-4777-a95e-abe96f14ed87': 'push', '8a66c901-1b9c-4fb4-ab1a-e6efb02ef2c3': 'both', '027521cf-fa1e-528d-a2fe-0127bf6d22ed': 'buy', '2b94cb1a-d137-5706-b22e-f7d165c21d12': 'make' };
  const SUPPLY = { '25a40a3f-ca0d-49ab-a8d4-486c69b0ce22': 'other', 'fdc69d2a-45ad-494a-8ecc-5df243400587': 'short' };
  const NO_STEP = 'c256f9ea-82b0-4f87-a197-0115e1d76c1b';
  const val = (k) => { const v = ((env[k] && formData[env[k]]) || {}).value; return typeof v === 'string' ? v : v ? JSON.stringify(v) : ''; };
  const one = (k) => { try { const v = JSON.parse(val(k) || '[]')[0]; return v || ''; } catch (e) { return ''; } };
  const name = (k, other) => { const v = one(k); return (v && v.name) || other; };
  const act = ACTION[one('action')] || '', supply = SUPPLY[one('method')] || '', silent = one('auto') === NO_STEP;
  const src = name('src', 'the source location'), dst = name('dst', 'the destination location'), type = name('type', 'of the operation type');
  const typeId = one('type').sid || '', dstId = one('dst').sid || '';
  const [first, setFirst] = useState('');

  // The destination of the operation type, when it is not the one of the rule: the products go there first.
  useEffect(() => {
    let on = true;
    setFirst('');
    if (!typeId || (act !== 'pull' && act !== 'both')) return undefined;
    window.parent.mdyAPI('Worksheet', 'GetRowDetail', { worksheetId: TYPES, rowId: typeId, getType: 1 }).then((r) => {
      let d = {}, to = {};
      try { d = JSON.parse(r.rowData || '{}'); to = JSON.parse(d[TYPE_TO] || '[]')[0] || {}; } catch (e) { to = {}; }
      if (on && to.sid && to.sid !== dstId) setFirst(to.name || '');
    }).catch(() => {});
    return () => { on = false; };
  }, [typeId, dstId, act]);

  if (!act) return <div className="text-sm text-gray-400">Choose an action to see what the rule does.</div>;
  const B = ({ children }) => <b className="font-semibold text-gray-800">{children}</b>;
  const Box = ({ children, soft }) => <span className={'inline-block px-2 py-0.5 rounded text-xs ' + (soft ? 'bg-blue-50 text-blue-700' : 'bg-gray-100 text-gray-700')}>{children}</span>;
  const arrow = <span className="text-gray-400 text-xs">→</span>;
  const from = act === 'buy' ? 'Vendor' : act === 'make' ? 'Components' : src;
  const by = act === 'buy' ? 'Request for quotation' : act === 'make' ? 'Manufacturing order' : silent && act === 'push' ? 'No transfer of its own' : type;
  const lines = [];
  if (act === 'pull' || act === 'both') {
    lines.push(<span>When products are needed in <B>{dst}</B>, a transfer <B>{type}</B> is created from <B>{src}</B> to fulfill the need.</span>);
    if (first) lines.push(<span>It brings the products to <B>{first}</B> first, the destination of that operation type.</span>);
    if (supply === 'other') lines.push(<span>A need is created in <B>{src}</B>, and another rule is triggered to fulfill it.</span>);
    if (supply === 'short') lines.push(<span>If the products are not available in <B>{src}</B>, another rule is triggered to bring the missing quantity there.</span>);
  }
  if (act === 'push' || act === 'both') lines.push(silent
    ? <span>When products arrive in <B>{src}</B>, they go on to <B>{dst}</B> at once, without a transfer of their own.</span>
    : <span>When products arrive in <B>{src}</B>, a transfer <B>{type}</B> is created to send them to <B>{dst}</B>.</span>);
  if (act === 'buy') lines.push(<span>When products are needed in <B>{dst}</B>, a request for quotation is created to fulfill the need. The rules of the receipt route then bring them there.</span>);
  if (act === 'make') lines.push(<span>When products are needed in <B>{dst}</B>, a manufacturing order is created to fulfill the need.</span>);
  return (
    <div className="text-sm leading-5 text-gray-600">
      <div className="flex flex-wrap items-center gap-1 mb-1"><Box>{from}</Box>{arrow}<Box soft>{by}</Box>{arrow}{first ? <Box>{first}</Box> : null}{first ? arrow : null}<Box>{dst}</Box></div>
      {lines.map((l, i) => <div key={i}>{l}</div>)}
    </div>
  );
}
