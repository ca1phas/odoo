function BarcodeScreen({ value, onChange, disabled, formData, env, currentControl }) {
  // EMS Inventory barcode screen, modelled on Odoo's Barcode app (built 16 Dec 2026).
  // It lives in the "Scan Screen" custom field of the Barcode sheet (one record per warehouse) and reads and
  // writes records through the parent page's mdyAPI as the signed-in user, so each scan is saved at once.
  // Validate, Put in Pack, Mark as To Do, Check Availability and the backorder choice press the Transfer's own
  // buttons. The operation type's "Barcode App" settings decide what must be scanned.
  // Keep this component as the first declaration: the runtime renames the first declared name to FreeField.
  const WS = {
    transfer: '6ac303825e337edf2bf1b7b4', line: '6ac323960e590eb436fe2dd9', move: '6ac3228d6f62fbbb4fe6e613',
    optype: '6ac3228791143e1169ecc0aa', location: '6ac322810e590eb436fe2d65', variant: '6aa90c161204328eb1af1b82',
    product: '6aa8ea0c4a22ad87b728cf0b', lot: '6ac3227691143e1169ecc09f', pack: '6ac323976f62fbbb4fe6e656',
    ptype: '6ac3239291143e1169ecc0f8', quant: '6ac323b20e590eb436fe2e1c', batch: '6ac3239e6f62fbbb4fe6e662',
    uom: '6aa8d14d4a73a3142152d3f6', pkgbar: '6b29e14f60452c88e554dc77',
  };
  const F = {
    stWarehouse: '6b2268ac050e3b2a11d22489',
    tName: '6ac313b75e337edf2bf1ba04', tPartner: '6ac313b75e337edf2bf1ba05', tSched: '6ac313b75e337edf2bf1ba07',
    tOrigin: '6ac313b75e337edf2bf1ba09', tState: '6ac313b75e337edf2bf1ba0a',
    tType: '6ac3275b896787ba36304b44', tSrc: '6ac3275b896787ba36304b3e', tDest: '6ac3275b896787ba36304b3c',
    tBatch: '6ac3275b896787ba36304b3a', tError: '6ac5a7e30e590eb436fe6264', tBoPending: '6ac5bb675e337edf2bf1f6d4',
    tBackorder: '6ac5bb675e337edf2bf1f6d6', tPackMsg: '6ac6260e5e337edf2bf20e14', tPackPkg: '6ac6260e5e337edf2bf20e16',
    tPkgType: '6b2234abe65be97d2484adf9', tPriority: '6ac324270e590eb436fe2e78', tUser: '6ac313b75e337edf2bf1ba19',
    bName: '6ac3241a896787ba36304a0c', bState: '6ac3241a896787ba36304a0f', bType: '6ac327605e337edf2bf1bfe0',
    bMsg: '6ac5bf46896787ba36308664', bPend: '6b2d5315ee32e0febcf4c725', bUser: '6ac3241a896787ba36304a0e',
    lRef: '6ac3239c0e590eb436fe2de3', lQty: '6ac3239c0e590eb436fe2de4', lPicked: '6ac3239c0e590eb436fe2de8',
    lLotName: '6ac3239c0e590eb436fe2de9', lDate: '6ac3239c0e590eb436fe2dea', lState: '6ac3239c0e590eb436fe2dec',
    lTo: '6ac327555e337edf2bf1bfa6', lFrom: '6ac327555e337edf2bf1bfa8', lLot: '6ac327555e337edf2bf1bfaa',
    lMove: '6ac327555e337edf2bf1bfac', lOwner: '6ac327555e337edf2bf1bfae', lSrcPkg: '6ac327555e337edf2bf1bfb2',
    lPicking: '6ac327555e337edf2bf1bfb4', lProduct: '6ac327555e337edf2bf1bfb8', lUnit: '6ac327555e337edf2bf1bfba',
    lResPkg: '6ac327555e337edf2bf1bfbc', lScanned: '6b0f28fa5a6894d504035cca', lDestOk: '6b2268af050e3b2a11d2248f',
    lSrcQuant: '6ac5a7fa91143e1169ecfa8a',
    mProduct: '6ac327555e337edf2bf1bf62', mDemand: '6ac322a60e590eb436fe2d92', mQty: '6ac322a60e590eb436fe2d93',
    mState: '6ac322a60e590eb436fe2d95', mPicking: '6ac327555e337edf2bf1bf5c', mSrc: '6ac327555e337edf2bf1bf4c',
    mDest: '6ac327555e337edf2bf1bf48', mUnit: '6ac327555e337edf2bf1bf66', mDesc: '6ac322a60e590eb436fe2d91',
    mDate: '6ac322a60e590eb436fe2d96', mPickType: '6ac327555e337edf2bf1bf5e', mWarehouse: '6ac327555e337edf2bf1bf74',
    oName: '6ac322a55e337edf2bf1bdea', oCode: '6ac322a55e337edf2bf1bdec', oBarcode: '6ac322a55e337edf2bf1bdee',
    oActive: '6ac322a55e337edf2bf1bdf5', oWarehouse: '6ac327605e337edf2bf1bff2', oSrc: '6ac327605e337edf2bf1bfee',
    oDest: '6ac327605e337edf2bf1bfec', oProdScan: '6ac53f040e590eb436fe6039', oExtra: '6ac53f040e590eb436fe603a',
    oGroup: '6ac53f040e590eb436fe603b', oFull: '6ac53f040e590eb436fe603c', oAllPacked: '6ac53f040e590eb436fe603d',
    oSrcScan: '6ac53f040e590eb436fe603e', oLotScan: '6ac53f040e590eb436fe603f', oPack: '6ac53f040e590eb436fe6040',
    oDestScan: '6ac547cc91143e1169ecf6e0', oDestAll: '6ac547cc91143e1169ecf6e1', oSns: '6ac53f040e590eb436fe6038',
    oEntire: '6ac326446f62fbbb4fe6e6fe', oSetType: '6ac326446f62fbbb4fe6e6ff', oCreateLots: '6ac326446f62fbbb4fe6e700',
    oUseLots: '6ac326446f62fbbb4fe6e701',
    locName: '6ac322a50e590eb436fe2d6f', locUsage: '6ac322a50e590eb436fe2d70', locBarcode: '6ac322a50e590eb436fe2d71',
    locPath: '6ac322a50e590eb436fe2d77', locParent: '6ac3275591143e1169ecc215',
    vCode: '6aa90c161204328eb1af1b83', vBarcode: '6aa90c161204328eb1af1b84', vTmpl: '6aa90c7d4a22ad87b728e9f0',
    vDisplay: '6aa90cd04720c515252bf923', vUnit: '6aa90c9f4a22ad87b728e9fa', pTrack: '6ac668b35e337edf2bf21647',
    pUnit: '6aa8ea304720c515252be609',
    lotName: '6ac322ae6f62fbbb4fe6e61f', lotProduct: '6ac327550e590eb436fe2f76', lotActive: '6ac322ae6f62fbbb4fe6e623', lotExp: '6ac322ae6f62fbbb4fe6e625',
    pkName: '6ac3240d896787ba363049a6', pkLocation: '6ac3275a0e590eb436fe2f98', pkType: '6ac3275a0e590eb436fe2fa2',
    ptName: '6ac32407896787ba36304975', ptBarcode: '6ac32407896787ba36304979', ptActive: '6ac32407896787ba36304981',
    qProduct: '6ac3276091143e1169ecc22d', qLocation: '6ac3276091143e1169ecc225', qLot: '6ac3276091143e1169ecc227',
    qPackage: '6ac3276091143e1169ecc22b', qQty: '6ac323b70e590eb436fe2e28', qReserved: '6ac323b70e590eb436fe2e29',
    qFree: '6b3190033c113f177065285b', qCounted: '6ac323b70e590eb436fe2e2c', qDue: '6ac323b70e590eb436fe2e2d',
    qUser: '6ac323b70e590eb436fe2e2e', qOwner: '6ac3276091143e1169ecc229', qPath: '6afbc9647b4a28f4aa6763f7',
    qMsg: '6ac5b6475e337edf2bf1f50e', qHide: '6b3354cdbb0a1fd6d9cb16e9', pStorable: '6b10c3246833155b66a33fa3',
    uContains: '6aa8d1664720c515252be05c', uRef: '6aa8d1664720c515252be05d',
    pbCode: '6b29e1503c113f17705ec551', pbUnit: '6b29e1504c38d63d3e7e70d9', pbProduct: '6b29e1504c38d63d3e7e70db',
  };
  const K = {
    tDraft: '01878e19-ec41-4511-b49b-bf31d9017a00', tWaitOther: '80fb3e6b-7f0a-49cb-b451-43160eead301',
    tWaiting: 'be5f6b70-28aa-46da-bd47-0d7aa857c302', tReady: '974fa785-5cd4-47d3-b43a-95b809fafeb0',
    tDone: '6b909437-554e-4490-8b79-f6f936c9ce72', tCancel: 'fce4e631-ad56-4c51-9382-5c75a550a303',
    lDone: '74349f32-44c3-4958-918a-76e94e66c1de', lCancel: '050a2ba8-ad7f-4337-9914-d89e9d25c587',
    lAvailable: '5e2c5f9b-1d00-4f0a-bf5f-becffbcf03f3',
    mReady: 'ff0efd4d-21aa-4916-b3db-1149ca11dbff', mDone: '970f8058-d510-473a-aaa6-790ff3cfdedd',
    mCancel: 'b8679c1c-9a44-4f34-8751-f6906ad30d9f',
    receipt: 'b32aec67-c27f-4170-9d65-e1c8a5e8228d', delivery: 'bc2448bc-7785-4d84-ae5c-d28162575574',
    internal: '280b7729-6699-44ce-b0c7-c6bd6a3935fc', dropship: 'a57839de-ea56-4844-a5cb-d456df85a067',
    srcMandatory: '75df4866-aa65-5421-9893-c0d448fcb34d', lotMandatory: '0d888b8a-c7de-5ecf-b28a-f84b23ff1f5c',
    packEach: '50195593-b3d4-5f2a-ab14-b80a61704634', packNo: '35ed5cc8-501e-5100-85a4-ad34e695ef90',
    destEach: '94c0d4b4-c33a-5fa0-a56d-7487fb87594b', destNo: '0b8e4acb-40c2-5e66-aea0-5399a995c722',
    locInternal: '0dd190ef-13b5-416f-8ef0-cb9345fcdb6c', locTransit: 'c9ff054a-02b0-428f-8409-0c7c7cbc0cb5',
    trackLot: 'd36d1a50-fe71-4740-bb56-f0cea3a35b7b', trackSerial: '6b007aa7-9beb-499b-a879-34994f220fdf',
    bDraft: '1b80d1d3-c509-4308-847b-dad1cef6dfef', bProgress: '0c4ddbaf-4c3a-478a-99f1-4f57842eb376',
    bDone: 'a7d92b8a-36e7-4ee8-96a2-9d48ad7f38db', bCancel: 'e1e6b304-7497-4c37-8147-5c5ca93cdb18',
  };
  const BTN = {
    validate: '6ac5a9a7896787ba36308321', pack: '6ac627430e590eb436fe7b14', backorder: '6ac5bd7a0e590eb436fe673f',
    noBackorder: '6ac5bd9d6f62fbbb4fe71e19', todo: '6ac628e091143e1169ed160f', check: '6ac5afa80e590eb436fe6394',
    batchValidate: '6ac5be396f62fbbb4fe71e36', batchBackorder: '6b2d54d860452c88e559fa84', batchNoBackorder: '6b2d54dbee32e0febcf4c7a7', applyCounts: '6ac5b6cd5e337edf2bf1f593',
    packTyped: '6b2efc8bbb0a1fd6d9c7202e',       // Put In Pack of the operation types with Set Package Type
  };
  const TRANSFER_VIEW = '6ac303825e337edf2bf1b7b8';
  // Move Lines' first view only shows done lines, so line reads go through this hidden, unfiltered view
  const LINE_VIEW = '6b226bf3a62994a5e39ba032';
  const COUNT_VIEW = '6ac3cdac0e590eb436fe4105';       // Stock > Physical Inventory
  const STOCK_VIEW = '6ac323b20e590eb436fe2e20';       // Stock > Stock: also the lines with nothing on hand
  const OPEN = [K.tDraft, K.tWaitOther, K.tWaiting, K.tReady];
  const undo = useRef([]);
  const hold = useRef('');
  const SS0 = { src: null, pendDest: [], pendPack: [], awaitLot: null, last: null, ptype: null };

  const fd = formData || {};
  const fval = (id) => (fd[id] && fd[id].value) || '';
  const recordId = fval('rowid');
  const station = rel(fval(F.stWarehouse))[0] || null;
  // dates as everywhere in EMS: DD/MM/YYYY hh:mm:ss AM/PM
  const sayMoment = (v) => { const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/); if (!m) return String(v || ''); const h = Number(m[4]); return m[3] + '/' + m[2] + '/' + m[1] + (m[4] ? ' ' + String(h % 12 || 12).padStart(2, '0') + ':' + m[5] + ':' + (m[6] || '00') + (h < 12 ? ' AM' : ' PM') : ''); };
  const dayWord = (v) => { const d = Date.parse(String(v || '').slice(0, 10)), n = new Date(), x = Math.round((d - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / 86400000);
    return isNaN(x) ? '' : x === 0 ? 'Today' : x === 1 ? 'Tomorrow' : x === -1 ? 'Yesterday' : x > 1 ? 'In ' + x + ' days' : -x + ' days ago'; };
  const shortOp = (n) => (station && String(n || '').includes(': ') ? String(n).slice(String(n).indexOf(': ') + 2) : n || '');
  // The field itself is never written, so it does not matter that a role may only open the station (then the platform calls it
  // disabled): what a person may change is decided by the rights on the transfers, lines and stock themselves.
  const readOnly = false;
  const mobile = !!(env && env.isMobile);

  const [route, setRoute] = useState({ name: 'home' });
  const [boot, setBoot] = useState({ loading: true, error: '' });
  const [master, setMaster] = useState(null);
  const [counts, setCounts] = useState({});
  const [list, setList] = useState({ loading: false, rows: [], op: null, error: '' });
  const [batches, setBatches] = useState({ loading: false, rows: [], error: '' });
  const [tr, setTrState] = useState(null);
  const [ss, setSsState] = useState(SS0);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState('');
  const [modal, setModal] = useState(null);
  const [info, setInfo] = useState(null);
  const [infoOpen, setInfoOpen] = useState('');
  const listBox = useRef(null);
  const [code, setCode] = useState('');
  const [showDone, setShowDone] = useState(false);
  const [cv, setCvState] = useState(null);
  const [cntHome, setCntHome] = useState({ open: 0, due: 0 });
  const [showEmpty, setShowEmpty] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const inputRef = useRef(null);
  const trRef = useRef(null);
  const cutRef = useRef({});
  const ssRef = useRef(SS0);
  const masterRef = useRef(null);
  const queue = useRef(Promise.resolve());
  const prodCache = useRef({});
  const created = useRef({});
  const audio = useRef(null);
  const videoRef = useRef(null);
  const cam = useRef({ stream: null, timer: null, busy: false });
  const cvRef = useRef(null);
  const cntPend = useRef({}), cntFly = useRef({});

  const routeRef = useRef({ name: 'home' });
  const modalRef = useRef(null);
  const submitRef = useRef(null);
  routeRef.current = route;
  modalRef.current = modal;
  const setTr = (v) => { trRef.current = v; setTrState(v); };
  const setSs = (v) => { ssRef.current = v; setSsState(v); };

  // ---------- API ----------
  const PAGE = window.parent;
  async function api(action, params) {
    if (!PAGE || typeof PAGE.mdyAPI !== 'function') throw new Error('Open this record inside Nocoly to use the scan screen.');
    return PAGE.mdyAPI('Worksheet', action, params);
  }
  async function rows(worksheetId, filterControls, opts) {
    const o = opts || {};
    let out = [], page = 1;
    while (page < 10) {
      const r = await api('GetFilterRows', { worksheetId, viewId: o.view || '', pageSize: o.size || 500, pageIndex: page, searchType: 1, status: 1,
        keyWords: '', filterControls: filterControls || [], sortControls: o.sort || [] });
      if (!r || r.resultCode !== 1) throw new Error('Could not read worksheet ' + worksheetId + ' (code ' + (r && r.resultCode) + ')');
      out = out.concat(r.data || []);
      if (o.size || !r.data || r.data.length < 500) break;
      page++;
    }
    return out;
  }
  async function count(worksheetId, filterControls, viewId) {
    const r = await api('GetFilterRows', { worksheetId, viewId: viewId || '', pageSize: 1, pageIndex: 1, searchType: 1, status: 1, keyWords: '', filterControls });
    return r && r.resultCode === 1 ? (r.count || 0) : 0;
  }
  async function detail(worksheetId, rowId) {
    const r = await api('GetRowDetail', { worksheetId, rowId, getType: 1 });
    let d = {};
    try { d = JSON.parse(r.rowData || '{}'); } catch (e) { d = {}; }
    if (!d.rowid) d.rowid = rowId;
    if (r && r.resultCode === 4) d.gone = true;                                                       // the record has been deleted
    return d;
  }
  async function details(worksheetId, list) {
    const ids = list.map((r) => (typeof r === 'string' ? r : r.rowid));
    const out = [];
    for (let i = 0; i < ids.length; i += 8) {
      out.push(...(await Promise.all(ids.slice(i, i + 8).map((id) => detail(worksheetId, id)))));
    }
    return out;
  }
  async function update(worksheetId, rowId, controls) {
    const r = await api('UpdateWorksheetRow', { worksheetId, rowId, newOldControl: controls.filter(Boolean) });
    if (!r || r.resultCode !== 1) throw new Error('Saving failed (code ' + (r && r.resultCode) + ')');
    return r.data;
  }
  async function add(worksheetId, controls) {
    const r = await api('AddWorksheetRow', { worksheetId, rowStatus: 1, receiveControls: controls.filter(Boolean),
      pushUniqueId: (PAGE.md && PAGE.md.global.Config.pushUniqueId) || '' });
    if (!r || r.resultCode !== 1 || !r.data || !r.data.rowid) throw new Error('Creating a record failed (code ' + (r && r.resultCode) + ')');
    return r.data;
  }
  // quiet: the screen tells the result itself, so the card of the workflow, which comes later, is not shown on this page
  async function press(btnId, rowId, ws, quiet) {
    const cfg = PAGE.md && PAGE.md.global && PAGE.md.global.Config, page = cfg && cfg.pushUniqueId;
    let r;
    try {                                                          // the page puts its own id into every request: for a quiet press another one stands there until the request is made
      if (quiet) cfg.pushUniqueId = 'quiet';
      r = await PAGE.mdyAPI('Process', 'startProcess', { appId: ws || WS.transfer, triggerId: btnId, sources: [].concat(rowId),
        pushUniqueId: (cfg && cfg.pushUniqueId) || '' }, { ajaxOptions: { url: cfg.WorkFlowUrl + '/process/startProcess', type: 'POST' } });
    } finally { if (quiet) cfg.pushUniqueId = page; }
    if (!r) throw new Error('The button did not run: the record does not meet its condition.');
    return r;
  }
  // a button that asks something first runs when its answer is saved with the button's id, as its own window does
  async function pressWith(btnId, rowId, controls, ws) {
    const cfg = PAGE.md && PAGE.md.global && PAGE.md.global.Config;
    const r = await api('UpdateWorksheetRow', { appId: appIdOf(), worksheetId: ws || WS.transfer, rowId, newOldControl: controls, btnId, hasFilters: true,
      btnWorksheetId: ws || WS.transfer, btnRowId: rowId, pushUniqueId: (cfg && cfg.pushUniqueId) || '' });
    if (!r || r.resultCode !== 1) throw new Error('The button did not run (code ' + (r && r.resultCode) + ').');
    return r.data;
  }
  // the app's id in the address: /app/<id>/… in the browser, /mobile/recordList/<id>/… on a phone
  function appIdOf() { return ((PAGE.location.pathname || '').match(/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/) || [''])[0]; }
  const relEq = (controlId, id) => ({ controlId, dataType: 29, spliceType: 1, filterType: 24, values: [id] });
  const optIn = (controlId, keyList) => ({ controlId, dataType: 11, spliceType: 1, filterType: 2, values: keyList });
  const textEq = (controlId, v) => ({ controlId, dataType: 2, spliceType: 1, filterType: 2, values: [v] });

  // ---------- feedback ----------
  function beep(ok) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audio.current) audio.current = new AC();
      const ctx = audio.current;
      const tones = ok ? [[1046, 0.07]] : [[220, 0.12], [180, 0.16]];
      let t = ctx.currentTime;
      tones.forEach(([f, d]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = f; o.type = ok ? 'sine' : 'square'; g.gain.value = ok ? 0.08 : 0.05;
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + d); t += d + 0.03;
      });
    } catch (e) {}
    try { if (!ok && navigator.vibrate) navigator.vibrate(180); } catch (e) {}
  }
  const ok = (text) => { setMsg({ kind: 'ok', text }); beep(true); };
  const note = (text) => setMsg({ kind: 'info', text });
  const holdBusy = (x) => { hold.current = x; setBusy(x); };
  const fail = (text) => { setMsg({ kind: 'err', text }); beep(false); };
  const refocus = () => { if (!mobile) setTimeout(() => { if (inputRef.current && !modalRef.current) inputRef.current.focus(); }, 30); };

  // ---------- master data ----------
  function parseOp(d, fromDetail) {
    // lists return hidden checkboxes as '0' (Active is hidden), so trust Active only from a full read
    const pick = (v, map, dflt) => map[key0(v)] || dflt;
    const full = d[F.oFull] === undefined || d[F.oFull] === null || d[F.oFull] === '' ? true : on(d[F.oFull]);
    return {
      id: d.rowid, name: d[F.oName] || '', code: key0(d[F.oCode]), barcode: (d[F.oBarcode] || '').trim(),
      active: !fromDetail || d[F.oActive] !== '0', whId: relId(d[F.oWarehouse]), whName: relName(d[F.oWarehouse]),
      srcId: relId(d[F.oSrc]), destId: relId(d[F.oDest]),
      o: {
        prodScan: on(d[F.oProdScan]), extra: on(d[F.oExtra]), group: on(d[F.oGroup]), full, allPacked: on(d[F.oAllPacked]),
        srcScan: pick(d[F.oSrcScan], { [K.srcMandatory]: 'mandatory' }, 'optional'),
        lotScan: pick(d[F.oLotScan], { [K.lotMandatory]: 'mandatory' }, 'optional'),
        pack: pick(d[F.oPack], { [K.packEach]: 'each', [K.packNo]: 'no' }, 'group'),
        dest: pick(d[F.oDestScan], { [K.destEach]: 'each', [K.destNo]: 'no' }, 'group'),
        destAll: on(d[F.oDestAll]), sns: on(d[F.oSns]), entire: on(d[F.oEntire]), setType: on(d[F.oSetType]),
        createLots: on(d[F.oCreateLots]), useLots: on(d[F.oUseLots]),
      },
    };
  }
  function parseLoc(d) {
    return { id: d.rowid, name: d[F.locName] || '', path: d[F.locPath] || d[F.locName] || '', usage: key0(d[F.locUsage]),
      barcode: (d[F.locBarcode] || '').trim(), parentId: relId(d[F.locParent]) };
  }
  function parseVariant(d) {
    const disp = d[F.vDisplay] || '';
    const m = disp.match(/^\[([^\]]+)\]\s*(.*)$/);
    return { id: d.rowid, display: disp, code: (d[F.vCode] || (m ? m[1] : '')).trim(), name: m ? m[2] : disp,
      barcode: (d[F.vBarcode] || '').trim(), tmplId: relId(d[F.vTmpl]), unit: relName(d[F.vUnit]) };
  }
  async function loadMaster() {
    const [opList, locs, vars, ptList, boxes] = await Promise.all([rows(WS.optype), rows(WS.location), rows(WS.variant), rows(WS.ptype), loadBoxes()]);
    // the operation type and package type lists do not return every field (barcode), so read those few rows in full
    const [ops, pts] = await Promise.all([details(WS.optype, opList), details(WS.ptype, ptList)]);
    const m = { ops: {}, locs: {}, vars: {}, pts: {}, ...boxes };
    ops.forEach((d) => { const o = parseOp(d, true); m.ops[o.id] = o; });
    locs.map(parseLoc).forEach((l) => { m.locs[l.id] = l; });
    vars.map(parseVariant).forEach((v) => { m.vars[v.id] = v; });
    pts.forEach((p) => { m.pts[p.rowid] = { id: p.rowid, name: p[F.ptName] || '', barcode: (p[F.ptBarcode] || '').trim(), active: p[F.ptActive] !== '0' }; });
    masterRef.current = m;
    setMaster(m);
    return m;
  }
  async function loadBoxes() {
    // packaging barcodes and units are extra: a role that cannot read them still scans everything else
    const [uoms, pbs] = await Promise.all([rows(WS.uom).catch(() => []), rows(WS.pkgbar).catch(() => [])]);
    const b = { uoms: {}, pbs: {} };
    uoms.forEach((u) => { b.uoms[u.rowid] = { contains: num(u[F.uContains]) || 1, refId: relId(u[F.uRef]) }; });
    pbs.forEach((p) => { const c = String(p[F.pbCode] || '').trim(); if (c) b.pbs[c] = { variantId: relId(p[F.pbProduct]), uomId: relId(p[F.pbUnit]) }; });
    return b;
  }
  async function loadCounts(m) {
    const mine = Object.values(m.ops).filter((o) => o.active && (!station || o.whId === station.sid));
    const pairs = await Promise.all(mine.map(async (o) => {
      const [ready, other] = await Promise.all([
        count(WS.transfer, [relEq(F.tType, o.id), optIn(F.tState, [K.tReady])]),
        count(WS.transfer, [relEq(F.tType, o.id), optIn(F.tState, [K.tDraft, K.tWaitOther, K.tWaiting])]),
      ]);
      return [o.id, { ready, other }];
    }));
    setCounts(Object.fromEntries(pairs));
    const wh = inWarehouse();
    const [open, due] = await Promise.all([count(WS.quant, wh.concat([{ ...COUNTED, spliceType: 1 }]), COUNT_VIEW), count(WS.quant, wh.concat([anyOf([FOR_ME, DUE()])]), COUNT_VIEW)]);
    setCntHome({ open, due });
  }
  async function product(variantId) {
    if (prodCache.current[variantId]) return prodCache.current[variantId];
    const m = masterRef.current;
    let v = m.vars[variantId];
    if (!v) { v = parseVariant(await detail(WS.variant, variantId)); m.vars[variantId] = v; }
    let tracking = 'none', unit = v.unit, unitId = '', storable;
    if (v.tmplId) {
      try {
        const t = await detail(WS.product, v.tmplId);
        const k = key0(t[F.pTrack]);
        tracking = k === K.trackLot ? 'lot' : k === K.trackSerial ? 'serial' : 'none';
        unit = unit || relName(t[F.pUnit]);
        unitId = relId(t[F.pUnit]);
        if (t[F.pStorable] !== undefined && t[F.pStorable] !== null && t[F.pStorable] !== '') storable = on(t[F.pStorable]);
      } catch (e) {}
    }
    const p = { ...v, tracking, unit, unitId, storable };
    prodCache.current[variantId] = p;
    return p;
  }

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const m = await loadMaster();
        if (!alive) return;
        setBoot({ loading: false, error: '' });
        loadCounts(m).catch(() => {});
        let resume = null;
        try { resume = localStorage.getItem('ems-barcode-open-' + (recordId || 'x')); } catch (e) {}
        if (resume) (resume.indexOf('batch:') === 0 ? openBatch(resume.slice(6), true) : openTransfer(resume, true)).catch(() => {});
      } catch (e) {
        if (alive) setBoot({ loading: false, error: words(e) });
      }
    })();
    return () => { alive = false; };
  }, [recordId]);

  // keyboard-wedge scanners type fast and end with Enter; catch them even when the input is not focused
  useEffect(() => {
    let buf = '', last = 0;
    const onKey = (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const now = Date.now();
      if (now - last > 80) buf = '';
      last = now;
      if (e.key === 'Enter') { if (buf.length >= 3) { const c = buf; buf = ''; if (submitRef.current) submitRef.current(c); } return; }
      if (e.key && e.key.length === 1) buf += e.key;
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // phone / webcam camera: BarcodeDetector where the browser has one (Android Chrome), the own Code 128 / EAN-13 reader elsewhere
  function stopCam() {
    const c = cam.current;
    if (c.timer) clearTimeout(c.timer);
    if (c.stream) c.stream.getTracks().forEach((tr) => tr.stop());
    cam.current = { stream: null, timer: null, busy: false };
  }
  useEffect(() => {
    if (!modal || modal.kind !== 'camera' || !modal.live) return undefined;
    let alive = true;
    (async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('This browser gives no camera here: take a photo instead.');
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false });
        if (!alive) { stream.getTracks().forEach((tr) => tr.stop()); return; }
        cam.current.stream = stream;
        const v = videoRef.current;
        if (!v) return;
        v.srcObject = stream; v.setAttribute('playsinline', ''); v.muted = true;
        await v.play();
        let det = null;
        try { if (window.BarcodeDetector) det = new window.BarcodeDetector(); } catch (e) { det = null; }
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        let seen = '', seenAt = 0, gone = 0;
        const tick = async () => {
          if (!alive) return;
          if (!cam.current.busy && v.readyState >= 2 && v.videoWidth) {
            cam.current.busy = true;
            try {
              let text = '';
              if (det) { const r = await det.detect(v); if (r && r.length) text = r[0].rawValue; }
              else {
                const sc = Math.min(1, 960 / Math.max(v.videoWidth, v.videoHeight));
                canvas.width = Math.round(v.videoWidth * sc); canvas.height = Math.round(v.videoHeight * sc);
                ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
                text = bcDecodeGray(bcGray(ctx, canvas.width, canvas.height), canvas.width, canvas.height, true) || '';
              }
              // the same barcode counts again only after four looks without it and 1.2 s: one look can miss it, and on a slow phone it takes long
              if (text && alive) {
                if (text !== seen || (gone > 3 && Date.now() - seenAt > 1200)) submitRef.current(text);
                seen = text; seenAt = Date.now(); gone = 0;
              } else gone += 1;
            } catch (e) {}
            cam.current.busy = false;
          }
          cam.current.timer = setTimeout(tick, det ? 150 : 280);
        };
        tick();
      } catch (e) {
        const no = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
        if (alive) setModal({ kind: 'camera', live: false, error: no ? 'The camera is not allowed here. Allow it for this site (the icon beside the web address, or the settings of the phone), then press Start camera. Or take a photo.' : 'Camera not available: ' + words(e) + '. Take a photo instead.' });
      }
    })();
    return () => { alive = false; stopCam(); };
  }, [modal && modal.kind, modal && modal.live]);
  async function photoScan(file) {
    if (!file) return;
    setModal(null);
    setBusy('Reading the photo…');
    try {
      const text = await bcReadImage(file);
      if (text) submit(text); else fail('No barcode found in the photo. Hold the barcode flat and fill the frame.');
    } catch (e) { fail('Could not read the photo: ' + words(e)); }
    finally { holdBusy(''); refocus(); }
  }

  // ---------- navigation ----------
  function remember(id) { try { if (id) localStorage.setItem('ems-barcode-open-' + (recordId || 'x'), id); else localStorage.removeItem('ems-barcode-open-' + (recordId || 'x')); } catch (e) {} }
  // what the lines were for before Validate cut them to what was scanned: kept until the transfer is booked, also when the screen is closed at the question
  const cutKey = (id) => 'ems-barcode-cut-' + id;
  function keepCut(id, cut) { try { if (cut) localStorage.setItem(cutKey(id), JSON.stringify(cut)); else localStorage.removeItem(cutKey(id)); } catch (e) {} cutRef.current = { id, cut: cut || null }; }
  function cutOf(id) {
    if (cutRef.current.id === id && cutRef.current.cut) return cutRef.current.cut;
    try { return JSON.parse(localStorage.getItem(cutKey(id)) || 'null'); } catch (e) { return null; }
  }
  // the question was closed, or Validate refused: the lines are for as many as before again. Gives true when something was written
  async function uncut(t) {
    const cut = t && cutOf(t.id);
    if (!cut) return false;
    let wrote = false;
    if (!isDone(t)) {
      for (const l of t.lines) {
        const c = cut[l.id];
        if (c && openLine(l) && l.qty === c.cut && c.was > l.qty) { await saveLine(l, { qty: c.was }); wrote = true; }     // a line changed since stays as it is
      }
    }
    keepCut(t.id, null);
    return wrote;
  }
  function goHome(said) {
    setRoute({ name: 'home' }); setTr(null); setSs(SS0); setInfo(null); remember(null); setCv(null); if (said !== true) setMsg(null);
    flushCounts().catch((e) => fail(words(e)));
    if (masterRef.current) loadCounts(masterRef.current).catch(() => {});
    refocus();
  }
  async function openList(op, said) {
    setRoute({ name: 'list', opId: op.id }); setTr(null); setSs(SS0); setInfo(null); remember(null); if (!said) setMsg(null);
    setList({ loading: true, rows: [], op, error: '' });
    try {
      const rs = await rows(WS.transfer, [relEq(F.tType, op.id), optIn(F.tState, OPEN)],
        { size: 200, sort: [{ controlId: F.tSched, isAsc: true }] });
      setList({ loading: false, rows: rs.map((r) => ({ id: r.rowid, name: r[F.tName] || '', partner: relName(r[F.tPartner]),
        sched: r[F.tSched] || '', label: dayWord(r[F.tSched]), origin: r[F.tOrigin] || '', state: key0(r[F.tState]) })), op, error: '' });
    } catch (e) { setList({ loading: false, rows: [], op, error: words(e) }); }
    refocus();
  }

  async function openBatches(said) {
    setRoute({ name: 'batches' }); setTr(null); setSs(SS0); setInfo(null); remember(null); if (!said) setMsg(null);
    setBatches({ loading: true, rows: [], error: '' });
    try {
      const m = masterRef.current;
      const rs = await rows(WS.batch, [optIn(F.bState, [K.bDraft, K.bProgress])], { size: 200 });
      const mine = rs.map((r) => ({ id: r.rowid, name: r[F.bName] || '', state: key0(r[F.bState]), typeId: relId(r[F.bType]), type: relName(r[F.bType]) }))
        .filter((b) => !station || !b.typeId || ((m.ops[b.typeId] || {}).whId === station.sid));
      setBatches({ loading: false, rows: mine, error: '' });
    } catch (e) { setBatches({ loading: false, rows: [], error: words(e) }); }
    refocus();
  }
  function usageLoc(usage) { return Object.values(masterRef.current.locs).find((l) => l.usage === usage) || null; }
  async function newTransfer(op, opt) {
    // Odoo's main menu: scanning an operation type barcode (or New) opens a new transfer of that type
    if (readOnly) return;
    const o2 = opt || {};
    setBusy('Creating a transfer…');
    try {
      const src = o2.src || op.srcId || (op.code === K.receipt ? (usageLoc('35a503d2-af30-4db2-b0f5-c0e31d895567') || {}).id : '');
      let dest = op.destId || (op.code === K.delivery ? (usageLoc('139be971-1b40-41e1-8905-f9e333ec7303') || {}).id : '');
      // a location scanned as the source that is the type's own destination: move the goods back to the type's source instead of to itself
      if (o2.src && dest === o2.src && op.srcId && op.srcId !== o2.src) dest = op.srcId;
      const r = await add(WS.transfer, [
        ctl(F.tType, 29, JSON.stringify([{ sid: op.id }])),
        src ? ctl(F.tSrc, 29, JSON.stringify([{ sid: src }])) : null,
        dest ? ctl(F.tDest, 29, JSON.stringify([{ sid: dest }])) : null,
        ctl(F.tSched, 16, stamp(new Date())),
        ctl(F.tState, 11, JSON.stringify([K.tDraft])),
      ]);
      created.current[r.rowid] = true;
      await sleep(1500);
      await openTransfer(r.rowid, true);
      note(o2.from ? 'New internal transfer from ' + o2.from + ': scan the products, then their destination.' : 'New ' + shortOp(op.name) + ' transfer: scan the products.');
    } catch (e) { fail('Could not create the transfer: ' + words(e)); }
    finally { holdBusy(''); }
  }

  // ---------- transfer ----------
  function parseMove(r) {
    return { id: r.rowid, productId: relId(r[F.mProduct]), demand: num(r[F.mDemand]), state: key0(r[F.mState]),
      unitId: relId(r[F.mUnit]), unit: relName(r[F.mUnit]), pickingId: relId(r[F.mPicking]) };
  }
  function parseLine(d) {
    const p = rel(d[F.lProduct])[0] || {};
    const lot = rel(d[F.lLot])[0] || null;
    return {
      id: d.rowid, ref: d[F.lRef] || '', productId: p.sid || '', productLabel: p.name || '',
      qty: num(d[F.lQty]), scanned: num(d[F.lScanned]), picked: on(d[F.lPicked]), destOk: on(d[F.lDestOk]),
      lotId: lot ? lot.sid : '', lotName: lot ? (lot.name || '') : (d[F.lLotName] || ''), lotNew: !lot && !!d[F.lLotName],
      fromId: relId(d[F.lFrom]), toId: relId(d[F.lTo]), srcPkgId: relId(d[F.lSrcPkg]), srcPkgName: relName(d[F.lSrcPkg]),
      resPkgId: relId(d[F.lResPkg]), resPkgName: relName(d[F.lResPkg]), moveId: relId(d[F.lMove]),
      unitId: relId(d[F.lUnit]), unit: relName(d[F.lUnit]), ownerId: relId(d[F.lOwner]), owner: relName(d[F.lOwner]), state: key0(d[F.lState]),
      pickingId: relId(d[F.lPicking]), pickingName: relName(d[F.lPicking]),
    };
  }
  async function readTransfer(id) {
    const m = masterRef.current;
    const t = await detail(WS.transfer, id);
    if (t.gone) throw new Error('it has been deleted.');
    const typeId = relId(t[F.tType]);
    let op = m.ops[typeId];
    const [opFull, lineRows, moveRows] = await Promise.all([
      typeId ? detail(WS.optype, typeId) : Promise.resolve(null),
      rows(WS.line, [relEq(F.lPicking, id)], { view: LINE_VIEW }),
      rows(WS.move, [relEq(F.mPicking, id)]),
    ]);
    if (opFull) { op = parseOp(opFull, true); m.ops[typeId] = op; }
    const lines = (await details(WS.line, lineRows)).map(parseLine).filter((l) => l.state !== K.lCancel);
    const moves = moveRows.map(parseMove).filter((mv) => mv.state !== K.mCancel);
    const pids = Array.from(new Set(lines.map((l) => l.productId).concat(moves.map((mv) => mv.productId)).filter(Boolean)));
    await Promise.all(pids.map((pid) => product(pid).catch(() => null)));
    const srcId = relId(t[F.tSrc]), destId = relId(t[F.tDest]);
    return {
      id, name: t[F.tName] || '', state: key0(t[F.tState]), partner: relName(t[F.tPartner]), origin: t[F.tOrigin] || '',
      sched: t[F.tSched] || '', op: op || null, srcId, destId,
      srcName: (m.locs[srcId] || {}).path || relName(t[F.tSrc]), destName: (m.locs[destId] || {}).path || relName(t[F.tDest]),
      error: errText(t[F.tError]), boPending: num(t[F.tBoPending]) > 0, packMsg: t[F.tPackMsg] || '',
      packPkg: relId(t[F.tPackPkg]), pkgType: relId(t[F.tPkgType]), batch: relName(t[F.tBatch]), utime: t.utime || '',
      lines, moves,
    };
  }
  async function openTransfer(id, silent) {
    setBusy('Opening…');
    try {
      let t = await readTransfer(id);
      if (silent && (t.state === K.tDone || t.state === K.tCancel)) { remember(null); return; }  // reopening the screen: a finished transfer is not resumed
      setTr(t); setSs(resumeState(t)); setInfo(null); remember(id);
      setRoute({ name: 'transfer', id, opId: t.op ? t.op.id : '' });
      if (await uncut(t)) t = trRef.current;                                                          // left at the question
      if (!silent) note(t.state === K.tDone ? t.name + ' is done.' : instruction(t, resumeState(t)));
    } catch (e) { if (!silent) fail('Could not open the transfer: ' + words(e)); remember(null); }
    finally { holdBusy(''); refocus(); }
  }
  function resumeState(t) {
    // pending destination / pack steps survive a reload: rebuild them from what is saved on the lines
    const o = t.op ? t.op.o : {};
    const open = t.lines.filter((l) => l.state !== K.lDone && l.state !== K.lCancel && l.scanned > 0);
    return { ...SS0,
      pendDest: o.dest && o.dest !== 'no' ? open.filter((l) => !l.destOk).map((l) => l.id) : [],
      pendPack: o.pack && o.pack !== 'no' ? open.filter((l) => !l.resPkgId).map((l) => l.id) : [] };
  }
  async function readBatch(id) {
    // a batch (or wave) on one screen: every line of its open transfers; Validate presses the batch's Validate
    const m = masterRef.current;
    const b = await detail(WS.batch, id);
    if (b.gone) throw new Error('it has been deleted.');
    const trs = await rows(WS.transfer, [relEq(F.tBatch, id)], { size: 200 });
    const openTrs = trs.filter((r) => [K.tDone, K.tCancel].indexOf(key0(r[F.tState])) < 0);
    const use = openTrs.length ? openTrs : trs;
    const typeId = relId(b[F.bType]) || relId((use[0] || {})[F.tType]);
    const opFull = typeId ? await detail(WS.optype, typeId) : null;
    const op = opFull ? parseOp(opFull, true) : null;
    if (op) m.ops[typeId] = op;
    const lineSets = await Promise.all(use.map((r) => rows(WS.line, [relEq(F.lPicking, r.rowid)], { view: LINE_VIEW })));
    const moveSets = await Promise.all(use.map((r) => rows(WS.move, [relEq(F.mPicking, r.rowid)])));
    const lines = (await details(WS.line, [].concat(...lineSets))).map(parseLine).filter((l) => l.state !== K.lCancel);
    const moves = [].concat(...moveSets).map(parseMove).filter((mv) => mv.state !== K.mCancel);
    const pids = Array.from(new Set(lines.map((l) => l.productId).concat(moves.map((mv) => mv.productId)).filter(Boolean)));
    await Promise.all(pids.map((pid) => product(pid).catch(() => null)));
    const first = use[0] ? await detail(WS.transfer, use[0].rowid) : {};
    const srcId = relId(first[F.tSrc]), destId = relId(first[F.tDest]);
    const bs = key0(b[F.bState]);
    return {
      kind: 'batch', id, name: b[F.bName] || '', state: bs === K.bDone ? K.tDone : bs === K.bCancel ? K.tCancel : K.tReady,
      partner: use.length + ' transfer' + (use.length === 1 ? '' : 's'), origin: '', sched: '', label: '', op, srcId, destId,
      srcName: (m.locs[srcId] || {}).path || relName(first[F.tSrc]), destName: (m.locs[destId] || {}).path || relName(first[F.tDest]),
      error: '', note: b[F.bMsg] || '', boPending: bs !== K.bDone && on(b[F.bPend]), packMsg: '', packPkg: '', pkgType: '', batch: '', utime: b.utime || '',
      lines, moves, transfers: use.map((r) => ({ id: r.rowid, name: r[F.tName] || '', state: key0(r[F.tState]) })),
    };
  }
  async function openBatch(id, silent) {
    setBusy('Opening…');
    try {
      const t = await readBatch(id);
      setTr(t); setSs(resumeState(t)); setInfo(null); remember('batch:' + id);
      setRoute({ name: 'transfer', id, batch: true, opId: t.op ? t.op.id : '' });
      if (!silent) note(isDone(t) ? t.name + ' is done.' : instruction(t, resumeState(t)));
    } catch (e) { if (!silent) fail('Could not open the batch: ' + words(e)); remember(null); }
    finally { holdBusy(''); refocus(); }
  }
  async function reload() {
    const cur = trRef.current;
    if (!cur) return;
    const t = cur.kind === 'batch' ? await readBatch(cur.id) : await readTransfer(cur.id);
    setTr(t);
    return t;
  }

  // ---------- helpers on the open transfer ----------
  const L = (id) => (masterRef.current && masterRef.current.locs[id]) || null;
  const locPath = (id) => (L(id) || {}).path || '';
  function under(locId, rootId) {
    if (!locId || !rootId) return false;
    if (locId === rootId) return true;
    const a = locPath(locId), b = locPath(rootId);
    if (a && b) return a === b || a.indexOf(b + '/') === 0;
    let cur = L(locId), guard = 0;
    while (cur && cur.parentId && guard++ < 20) { if (cur.parentId === rootId) return true; cur = L(cur.parentId); }
    return false;
  }
  const srcInternal = (t) => { const s = L(t.srcId); return !!s && (s.usage === K.locInternal || s.usage === K.locTransit); };
  const needSrc = (t) => t.op && t.op.o.srcScan === 'mandatory' && srcInternal(t);
  const openLine = (l) => l.state !== K.lDone && l.state !== K.lCancel;
  const isDone = (t) => t.state === K.tDone || t.state === K.tCancel;
  const pinfo = (pid) => prodCache.current[pid] || (masterRef.current && masterRef.current.vars[pid]) || { name: '', display: '', tracking: 'none' };
  const pname = (pid, fallback) => { const p = pinfo(pid); return p.display || p.name || fallback || 'Product'; };

  // a detailed line for nothing, made before goods were reserved: another line of the same operation has the goods, so it is neither shown nor counted on
  const hollow = (t, l) => openLine(l) && !(l.qty > 0) && !(l.scanned > 0) && !!l.moveId && t.lines.some((x) => x !== l && x.moveId === l.moveId && (x.qty > 0 || x.scanned > 0));
  // what is asked for and not on any line: { move id: { productId, asked, left, unit } }, in the operation's own unit
  function missing(t) {
    const out = {};
    if (!t || isDone(t)) return out;
    for (const mv of t.moves) {
      if (mv.extra || !(mv.demand > 0) || mv.state === K.mDone) continue;
      const here = t.lines.filter((l) => l.moveId === mv.id).reduce((a, l) => a + Math.max(l.qty, l.scanned) * unitRatio(l.unitId, mv.unitId), 0);
      const left = r6(mv.demand - here);
      if (left > 0) out[mv.id] = { productId: mv.productId, asked: mv.demand, left, unit: mv.unit };
    }
    return out;
  }
  function missingText(t) {
    const all = Object.values(missing(t));
    if (!all.length) return '';
    const what = all.length === 1 ? fmt(all[0].left) + ' of the ' + fmt(all[0].asked) + ' ' + pname(all[0].productId) : 'some of ' + all.length + ' products';
    return what + (all.length === 1 && all[0].left === 1 ? ' is' : ' are') + ' not reserved';
  }
  // a counted line that still lacks its lot or serial number
  const bareLine = (t, pid) => ((!t.op || t.op.o.useLots || t.op.o.createLots) && t.lines.find((l) => openLine(l) && l.scanned > 0 && !l.lotId && !l.lotName && (!pid || l.productId === pid) && /^(lot|serial)$/.test(pinfo(l.productId).tracking || ''))) || null;
  const allScanned = (t) => !t.lines.some((l) => openLine(l) && l.scanned < l.qty);

  function instruction(t, s) {
    if (!t) return '';
    if (isDone(t)) return t.state === K.tDone ? 'This transfer is done.' : 'This transfer is cancelled.';
    if (t.state === K.tDraft) return 'Scan a product to start this transfer.';
    if (!t.lines.length) return t.state === K.tReady ? 'Nothing to scan.' : 'Nothing reserved yet: press Check Availability.';
    if (s.awaitLot) { const l = t.lines.find((x) => x.id === s.awaitLot.id); return 'Scan the lot/serial number' + (l ? ' of ' + pname(l.productId) : '') + (s.awaitLot.counted ? ' (or scan the next product).' : '.'); }
    if (t.op && t.op.o.pack === 'each' && s.pendPack.length) return 'Scan a package or press Put in Pack.';
    if (t.op && t.op.o.dest === 'each' && s.pendDest.length) return 'Scan the destination location.';
    if (needSrc(t) && !s.src) return 'Scan the source location.';
    const left = t.lines.filter((l) => openLine(l) && l.scanned < l.qty).length;
    const touched = t.lines.some((l) => openLine(l) && (l.qty > 0 || l.scanned > 0));
    if (!touched) return 'Nothing to do on these lines yet: scan a product to count it.';
    if (!left && bareLine(t)) return 'Scan the lot/serial number of ' + pname(bareLine(t).productId) + '.';
    const rest = missingText(t);
    if (!left) return rest ? 'What is reserved is scanned, but ' + rest + '.' : 'Everything is scanned: press Validate.';
    if (moreOf(t, s.again)) return pinfo(s.again).tracking === 'serial' ? 'Scan the next serial number of ' + pname(s.again) + ', or another product.' : 'Scan a product, or the next lot number of ' + pname(s.again) + '.';
    return 'Scan a product' + (t.op && t.op.o.entire ? ' or a package' : '') + '.';
  }

  // the refusal of an earlier press says nothing about the lines as they are now
  async function forgetRefusal() {
    const t = trRef.current;
    if (!t || t.kind === 'batch' || !t.error || isDone(t)) return;
    setTr({ ...t, error: '', boPending: false });
    await update(WS.transfer, t.id, [ctl(F.tBoPending, 6, '0'), ctl(F.tError, 2, '')]);
  }
  async function saveLine(line, ch) {
    const c = [];
    if ('scanned' in ch) c.push(ctl(F.lScanned, 6, String(ch.scanned)));
    if ('qty' in ch) c.push(ctl(F.lQty, 6, String(ch.qty)));
    if ('picked' in ch) c.push(ctl(F.lPicked, 36, ch.picked ? '1' : '0'));
    if ('destOk' in ch) c.push(ctl(F.lDestOk, 36, ch.destOk ? '1' : '0'));
    if ('lotId' in ch) c.push(ctl(F.lLot, 29, ch.lotId ? JSON.stringify([{ sid: ch.lotId }]) : '[]'));
    if ('lotText' in ch) c.push(ctl(F.lLotName, 2, ch.lotText || ''));
    if ('toId' in ch) c.push(ctl(F.lTo, 29, JSON.stringify([{ sid: ch.toId }])));
    if ('resPkgId' in ch) c.push(ctl(F.lResPkg, 29, ch.resPkgId ? JSON.stringify([{ sid: ch.resPkgId }]) : '[]'));
    // optimistic: show it at once, save in the background of this scan
    patchLine(line.id, ch);
    await update(WS.line, line.id, c);
    if ('scanned' in ch) await forgetRefusal();
  }
  function patchLine(id, ch) {
    const t = trRef.current;
    if (!t) return;
    const c2 = { ...ch };
    delete c2.lotText;
    const lines = t.lines.map((l) => (l.id === id ? { ...l, ...c2 } : l));
    setTr({ ...t, lines });
  }
  async function newLineFrom(line, ch) {
    // a copy of `line` (same move, product, locations) for the part that gets another lot/serial
    const c = [
      ctl(F.lPicking, 29, JSON.stringify([{ sid: line.pickingId || trRef.current.id }])),
      line.moveId ? ctl(F.lMove, 29, JSON.stringify([{ sid: line.moveId }])) : null,
      ctl(F.lProduct, 29, JSON.stringify([{ sid: line.productId }])),
      line.unitId ? ctl(F.lUnit, 29, JSON.stringify([{ sid: line.unitId }])) : null,
      line.fromId ? ctl(F.lFrom, 29, JSON.stringify([{ sid: line.fromId }])) : null,
      ctl(F.lTo, 29, JSON.stringify([{ sid: ch.toId || line.toId }])),
      line.ownerId ? ctl(F.lOwner, 29, JSON.stringify([{ sid: line.ownerId }])) : null,
      ctl(F.lQty, 6, String(ch.qty)),
      ctl(F.lScanned, 6, String(ch.scanned || 0)),
      ctl(F.lPicked, 36, ch.scanned ? '1' : '0'),
      line.state ? ctl(F.lState, 11, JSON.stringify([line.state])) : null,
      ch.lotId ? ctl(F.lLot, 29, JSON.stringify([{ sid: ch.lotId }])) : null,
      ch.lotName && !ch.lotId ? ctl(F.lLotName, 2, ch.lotName) : null,
      line.srcPkgId && ch.keepLot ? ctl(F.lSrcPkg, 29, JSON.stringify([{ sid: line.srcPkgId }])) : null,
      ctl(F.lDate, 16, stamp(new Date())),
    ];
    const r = await add(WS.line, c);
    const nl = { ...line, id: r.rowid, ref: '', qty: ch.qty, scanned: ch.scanned || 0, picked: !!ch.scanned, destOk: false,
      lotId: ch.lotId || '', lotName: ch.lotName || '', lotNew: !!ch.lotName && !ch.lotId, resPkgId: '', resPkgName: '' };
    const t = trRef.current;
    setTr({ ...t, lines: t.lines.concat([nl]) });
    return nl;
  }

  const shown = route.name === 'count' ? cv && cv.last : route.name === 'transfer' ? ss.last : '';
  useEffect(() => {
    const box = listBox.current, el = box && shown ? box.querySelector('[data-line="' + shown + '"]') : null;
    if (!el) return;
    const a = box.getBoundingClientRect(), b = el.getBoundingClientRect();
    if (b.top < a.top + 4 || b.bottom > a.bottom - 4) box.scrollTop += b.top - a.top - Math.max(8, (a.height - b.height) / 3);
  }, [shown, msg]);
  useEffect(() => { setInfoOpen(''); if (info && listBox.current) listBox.current.scrollTop = 0; }, [info]);

  useEffect(() => { if (!modal && msg && /^Not counted: /.test(msg.text)) setMsg(null); }, [modal]);

  // ---------- scanning ----------
  submitRef.current = submit;
  function submit(raw) {
    const c = String(raw || '').trim();
    if (!c) return;
    setCode('');
    if (hold.current) return fail('Not counted: ' + c + '. Please wait a moment, then scan it again.');
    if (modalRef.current && modalRef.current.kind !== 'camera') return fail('Not counted: ' + c + (/^(backorder|newlot|rest)$/.test(modalRef.current.kind) ? '. Answer the question first.' : '. Close the window first.'));
    queue.current = queue.current.then(() => handleScan(c)).catch((e) => fail(words(e)));
  }
  async function handleScan(c) {
    const m = masterRef.current;
    if (!m) return;
    if (routeRef.current.name === 'count') return scanCount(c);
    const t = trRef.current;
    if (routeRef.current.name !== 'transfer' || !t) return scanHome(c);
    if (isDone(t)) return scanHome(c);
    if (t.state === K.tDraft) {
      const v1 = findVariant(c);
      const g1 = v1 ? null : await fromGs1(c);
      const b1 = v1 || (g1 && g1.v) ? null : findPackaging(c) || (await latePackaging(c));
      const p1 = v1 || (g1 && g1.v) || (b1 && (await product(b1.variantId)));
      if (!p1) {
        if (await learn(c)) return handleScan(c);
        // a lot or serial number says which product it is; the number of another transfer opens that transfer
        const [found, others] = await Promise.all([findLots(c), rows(WS.transfer, [textEq(F.tName, c)], { size: 2 })]);
        const lots = found.lots.filter((x) => relId(x[F.lotProduct]));
        if (lots.length > 1) return fail('Lot/serial ' + c + ' is used by ' + lots.length + ' products. Scan the product first.');
        if (lots.length) return startDraft(t, await product(relId(lots[0][F.lotProduct])), { lotId: lots[0].rowid, lotName: lots[0][F.lotName] });
        if (others.length && others[0].rowid !== t.id) { note('Opening ' + c + '…'); return openTransfer(others[0].rowid); }
        return fail('Scan a product to start this transfer.');
      }
      return startDraft(t, p1, b1 ? { uomId: b1.uomId } : (g1 && g1.want) || {});
    }
    const s = ssRef.current;
    // 1. a lot/serial is awaited for the selected line
    if (s.awaitLot) {
      const v0 = findVariant(c);
      const g0 = v0 ? null : await fromGs1(c);
      if (g0 && g0.v) { setSs({ ...ssRef.current, awaitLot: null }); return scanProduct(g0.v, g0.want); }
      if (!v0 && !findLoc(c) && !findPackaging(c)) return scanLotFor(s.awaitLot, c);
    }
    // 2. product (plain barcode, internal reference, or a GS1 label with lot and quantity)
    const v = findVariant(c);
    if (v) return scanProduct(v, {});
    const gs = await fromGs1(c);
    if (gs && gs.v) return scanProduct(gs.v, gs.want);
    if (gs && gs.unknown) return fail('GS1 label read, but no product has barcode ' + gs.unknown + '.');
    // 3. location
    const loc = findLoc(c);
    if (loc) return scanLocation(loc);
    // 4. package type
    const pt = Object.values(m.pts).find((p) => p.barcode && p.barcode === c);
    if (pt) return scanPackageType(pt);
    // 5. packaging barcode: counts the packaging's quantity
    const pb = findPackaging(c);
    if (pb) return scanProduct(await product(pb.variantId), { uomId: pb.uomId });
    // 6. lot / serial of a product in this transfer, package, or another transfer
    const [found, packs, transfers, late, fresh] = await Promise.all([
      findLots(c),
      rows(WS.pack, [textEq(F.pkName, c)], { size: 2 }),
      rows(WS.transfer, [textEq(F.tName, c)], { size: 2 }),
      latePackaging(c),
      learn(c),
    ]);
    if (late) return scanProduct(await product(late.variantId), { uomId: late.uomId });
    if (fresh) return handleScan(c);
    const lots = found.lots;
    const pids = new Set(t.lines.map((l) => l.productId).concat(t.moves.map((mv) => mv.productId)));
    const lot = lots.find((x) => pids.has(relId(x[F.lotProduct])));
    const bare = allScanned(t) ? bareLine(t, lot ? relId(lot[F.lotProduct]) : '') : null;
    if (lot && bare) return scanLotFor({ id: bare.id, counted: true }, c);
    if (lot) return scanProduct(await product(relId(lot[F.lotProduct])), { lotId: lot.rowid, lotName: lot[F.lotName] });
    if (packs.length) return scanPackage(packs[0]);
    if (transfers.length) { note('Opening ' + c + '…'); return openTransfer(transfers[0].rowid); }
    const op = Object.values(m.ops).find((o) => o.barcode && o.barcode === c);
    if (op) return openList(op);
    // taken from our stock: the lot says the product, which is added or refused as if the product was scanned
    if (lots.length === 1 && srcInternal(t)) return scanProduct(await product(relId(lots[0][F.lotProduct])), { lotId: lots[0].rowid, lotName: lots[0][F.lotName] });
    if (lots.length) return fail('Lot/serial ' + c + ' belongs to ' + relName(lots[0][F.lotProduct]) + ', which is not in this transfer.');
    if (bare) return scanLotFor({ id: bare.id, counted: true }, c);
    if (moreOf(t, s.again)) return scanProduct(await product(s.again), { lotName: c });
    return fail('Unknown barcode: ' + c);
  }
  function moreOf(t, pid) { return !!pid && t.lines.some((l) => l.productId === pid && openLine(l) && (l.scanned < l.qty || moveLeft(t, l) > 0)); }
  // what the operation of a line still asks for beyond what is scanned
  function moveLeft(t, l) {
    const mv = t.moves.find((x) => x.id === l.moveId);
    return mv ? r6(mv.demand - t.lines.filter((x) => x.moveId === l.moveId).reduce((a, x) => a + x.scanned, 0)) : 0;
  }
  async function startDraft(t, v, want) {
    // a draft (e.g. made by scanning an operation type): add the product, Mark as To Do, then count the scan
    const p = await product(v.id);
    setBusy('Starting the transfer…');
    try {
      if (!t.moves.some((mv) => mv.productId === v.id)) {
        await add(WS.move, [
          ctl(F.mPicking, 29, JSON.stringify([{ sid: t.id }])),
          ctl(F.mProduct, 29, JSON.stringify([{ sid: v.id }])),
          ctl(F.mDemand, 6, String(p.tracking === 'serial' ? 1 : r6(((want && want.qty) || 1) * unitRatio(want && want.uomId, p.unitId)))),
          p.unitId ? ctl(F.mUnit, 29, JSON.stringify([{ sid: p.unitId }])) : null,
          t.srcId ? ctl(F.mSrc, 29, JSON.stringify([{ sid: t.srcId }])) : null,
          t.destId ? ctl(F.mDest, 29, JSON.stringify([{ sid: t.destId }])) : null,
          t.op ? ctl(F.mPickType, 29, JSON.stringify([{ sid: t.op.id }])) : null,
          ctl(F.mDate, 16, stamp(new Date())),
        ]);
        await sleep(1200);
      }
      // Mark as To Do passes through Waiting while it reserves: wait for Ready, or for the record to stop changing (really waiting for stock)
      let lastU = '', same = 0;
      const res = await runButton(BTN.todo, 'Marking as To Do…', (d, before) => {
        if (errText(d[F.tError]) && d.utime !== before.utime) return 'error';
        const st = key0(d[F.tState]);
        if (st === K.tDraft) return '';
        if (st === K.tReady || st === K.tDone) return 'done';
        if (d.utime === lastU) same += 1; else { lastU = d.utime; same = 0; }
        return same >= 8 ? 'done' : '';
      });
      if (res.r === 'error') { await reload(); return fail(res.d[F.tError]); }
      if (res.r !== 'done') { await reload(); return fail('Mark as To Do is still running; scan again in a moment.'); }
      await sleep(1500);
      const nt = await reload();
      setSs(resumeState(nt));
      if (!nt.lines.length) return note(nt.name + ' is waiting for stock: press Check Availability.');
    } finally { holdBusy(''); }
    return scanProduct(v, want || {});
  }
  function findPackaging(c) {
    const pbs = masterRef.current.pbs;
    return pbs[c] || pbs[c.replace(/^0+/, '')] || null;
  }
  // a box barcode made after this screen was opened: then the boxes and units are read again
  async function latePackaging(c) {
    const hit = await rows(WS.pkgbar, [textEq(F.pbCode, c)], { size: 1 }).catch(() => []);
    if (!hit.length) return null;
    Object.assign(masterRef.current, await loadBoxes());
    return findPackaging(c);
  }
  // how many of the unit `toId` one `fromId` holds (Pack of 6 -> Units = 6); 1 when the units are not known
  function unitRatio(fromId, toId) {
    const us = masterRef.current.uoms;
    const abs = (id) => { let q = 1, u = us[id], n = 0; while (u && n++ < 10) { q *= u.contains; u = u.refId ? us[u.refId] : null; } return q; };
    if (!fromId || !us[fromId] || fromId === toId) return 1;
    return Math.round((abs(fromId) / (toId && us[toId] ? abs(toId) : 1)) * 1e6) / 1e6;
  }
  // Lots by name. A lot label without an EAN barcode reads "10" + lot or "21" + serial number (GS1, as Odoo prints it).
  async function findLots(c) {
    const a = await rows(WS.lot, [textEq(F.lotName, c)], { size: 20 });
    const bare = a.length ? null : /^(?:\((?:10|21)\)|10|21)(.{1,40})$/.exec(c);
    if (!bare) return { name: c, lots: a };
    const b = await rows(WS.lot, [textEq(F.lotName, bare[1])], { size: 20 });
    return b.length ? { name: bare[1], lots: b } : { name: c, lots: [] };
  }
  function findVariant(c) {
    const vs = Object.values(masterRef.current.vars);
    // a GTIN-14 or an EAN-13 read off a UPC label carries leading zeros the stored barcode may not have
    const alts = [c];
    if (/^\d{14}$/.test(c) && c[0] === '0') alts.push(c.slice(1));
    if (/^\d{13,14}$/.test(c)) { const t = c.replace(/^0+/, ''); if (t.length >= 12 && alts.indexOf(t) < 0) alts.push(t); }
    for (const a of alts) { const v = vs.find((x) => x.barcode && x.barcode === a); if (v) return v; }
    return vs.find((v) => v.code && v.code.toLowerCase() === c.toLowerCase()) || null;
  }
  async function learn(c) {
    const m = masterRef.current, alts = [c], z = /^\d{13,14}$/.test(c) ? c.replace(/^0+/, '') : '', none = () => [];
    if (z.length >= 12 && z !== c) alts.push(z);
    const is = (f, vals) => ({ controlId: f, dataType: 2, spliceType: 1, filterType: 2, values: vals });
    const [vs, ls, pb] = await Promise.all([rows(WS.variant, [anyOf([is(F.vBarcode, alts), is(F.vCode, [c])])], { size: 5 }).catch(none),
      rows(WS.location, [is(F.locBarcode, [c])], { size: 5 }).catch(none), rows(WS.pkgbar, [is(F.pbCode, alts)], { size: 5 }).catch(none)]);
    let fresh = false;
    vs.map(parseVariant).forEach((v) => { const o = m.vars[v.id]; if (!o || o.barcode !== v.barcode || o.code !== v.code) { m.vars[v.id] = v; delete prodCache.current[v.id]; fresh = true; } });
    ls.map(parseLoc).forEach((l) => { const o = m.locs[l.id]; if (!o || o.barcode !== l.barcode) { m.locs[l.id] = l; fresh = true; } });
    pb.forEach((x) => { const k = String(x[F.pbCode] || '').trim(); if (k && !m.pbs[k]) { m.pbs[k] = { variantId: relId(x[F.pbProduct]), uomId: relId(x[F.pbUnit]) }; fresh = true; } });
    return fresh;
  }
  async function fromGs1(c) {
    // GS1-128 / DataMatrix (Odoo's GS1 nomenclature): product from (01)/(02), lot (10) or serial (21), quantity (30)/(37)
    const g = gs1Parse(c);
    if (!g) return null;
    const gtin = g['01'] || g['02'];
    let v = findVariant(gtin);
    const pb = v ? null : findPackaging(gtin);
    if (pb) v = await product(pb.variantId);
    if (!v) return (await learn(gtin)) ? fromGs1(c) : { unknown: gtin };
    const want = { qty: Math.max(1, Math.floor(num(g['30'] || g['37'] || '1'))) };
    if (pb) want.uomId = pb.uomId;
    const lotText = g['10'] || g['21'] || '';
    if (lotText) {
      want.lotName = lotText;
      const lots = await rows(WS.lot, [textEq(F.lotName, lotText)], { size: 20 });
      const lot = lots.find((x) => relId(x[F.lotProduct]) === v.id);
      if (lot) want.lotId = lot.rowid;
    }
    return { v, want };
  }
  function findLoc(c) {
    const ls = Object.values(masterRef.current.locs);
    return ls.find((l) => l.barcode && l.barcode === c) || ls.find((l) => l.path && l.path.toLowerCase() === c.toLowerCase()) || null;
  }

  function pickLine(t, pid, want, s) {
    const cands = t.lines.filter((l) => l.productId === pid && openLine(l) && !hollow(t, l) && (!s.src || under(l.fromId, s.src)));
    const byLot = (l) => (want.lotId || want.lotName ? sameLot(l, want) : true);
    const room = (l) => l.scanned < l.qty || (!srcInternal(t) && !l.scanned && moveLeft(t, l) > 0);
    return cands.find((l) => byLot(l) && room(l)) ||
      (want.lotId || want.lotName ? cands.find((l) => !l.lotId && !l.lotName && room(l)) : null) ||
      cands.find((l) => byLot(l)) || null;
  }

  // a typed lot name becomes a Lot record (lot_id) soon after it is saved, so match by id or by name
  function sameLot(l, want) { return (!!want.lotId && l.lotId === want.lotId) || (!!want.lotName && !!l.lotName && l.lotName === want.lotName); }
  async function scanProduct(v, want) {
    const t = trRef.current, s = ssRef.current, o = t.op ? t.op.o : {};
    const p = await product(v.id);
    const label = p.display || p.name;
    if (needSrc(t) && !s.src) return fail('Scan the source location first (operation type: Source Location = Mandatory Scan).');
    if (o.pack === 'each' && s.pendPack.length) return fail('Put the previous product in a pack first: scan a package or press Put in Pack.');
    if (o.dest === 'each' && s.pendDest.length) return fail('Scan the destination location of the previous product first.');
    if (want.uomId && !masterRef.current.uoms[want.uomId]) return fail('This barcode is a box of ' + label + ', but it cannot be read how many it holds. Scan one piece and type the quantity.');
    const tracked = p.tracking !== 'none';
    const hasLot = !!(want.lotId || want.lotName);
    const incoming = !srcInternal(t);
    // serial numbers, and lots under "Mandatory Scan": the product scan selects the line, the lot/serial scan counts the unit
    if (tracked && !hasLot && (o.lotScan === 'mandatory' || p.tracking === 'serial')) {
      const l = pickLine(t, v.id, {}, s);
      if (!l) return noLineFor(t, v, p, want);
      setSs({ ...s, awaitLot: { id: l.id, counted: false, box: { qty: want.qty, uomId: want.uomId } }, last: l.id });
      return note('Scan the ' + (p.tracking === 'serial' ? 'serial' : 'lot') + ' number of ' + label + '.');
    }
    if (hasLot && p.tracking === 'serial' && t.lines.some((l) => l.productId === v.id && l.scanned > 0 && sameLot(l, want))) {
      return fail('Serial number ' + want.lotName + ' is already scanned.');
    }
    let line = pickLine(t, v.id, want, s);
    if (!line && incoming) {
      // the operation asks for more than its lines hold: a new line beside them
      const sib = t.lines.find((l) => l.productId === v.id && openLine(l) && moveLeft(t, l) > 0);
      if (sib) {
        // the part of its line that is not scanned yet goes to the new line
        const rest = Math.max(0, r6(sib.qty - sib.scanned));
        if (rest) await saveLine(sib, { qty: sib.scanned });
        line = await newLineFrom({ ...sib, lotId: '', lotName: '' }, { qty: rest, scanned: 0 });
      }
    }
    if (!line) {
      if (hasLot && !incoming && t.lines.some((l) => l.productId === v.id && openLine(l))) {
        // Odoo lets the picker take another lot than the reserved one when that lot is free here
        line = await swapLot(t, v, p, want, s);
        if (!line) return;
      } else return noLineFor(t, v, p, want);
    }
    if (hasLot && !sameLot(line, want)) {
      line = await putLot(line, want, p, o);
      if (!line) return;
    }
    if (line.resPkgId && line.scanned >= line.qty && o.pack !== 'no') {
      // the line is closed in a package: the extra unit starts a new line
      line = await newLineFrom(line, { qty: 0, scanned: 0, lotId: line.lotId, lotName: line.lotName, keepLot: true });
    }
    if (p.tracking === 'serial' && line.qty > 1) {
      // one serial number per line, as in Odoo
      const rest = line.qty - Math.max(1, line.scanned + 1);
      await saveLine(line, { qty: Math.max(1, line.scanned + 1) });
      if (rest > 0) await newLineFrom(trRef.current.lines.find((l) => l.id === line.id), { qty: rest, scanned: 0 });
      line = trRef.current.lines.find((l) => l.id === line.id);
    }
    const n = r6(line.scanned + (p.tracking === 'serial' ? 1 : (want.qty || 1) * unitRatio(want.uomId, line.unitId || p.unitId)));
    const ch = { scanned: n, picked: true };
    if (n > line.qty) ch.qty = n;
    await saveLine(line, ch);
    afterUnit(line, p, hasLot);
    const mv = trRef.current.moves.find((x) => x.id === line.moveId);
    const doneOfMove = trRef.current.lines.filter((l) => l.moveId === line.moveId).reduce((a, l) => a + l.scanned, 0);
    const over = (mv ? doneOfMove > mv.demand && mv.demand > 0 : n > line.qty) ? ' (more than planned)' : '';
    ok(label + (line.lotName ? ' · ' + line.lotName : '') + ': ' + fmt(n) + ' / ' + fmt(Math.max(line.qty, n)) + ' ' + (line.unit || '') + over);
  }
  async function swapLot(t, v, p, want, s) {
    const label = p.display || p.name;
    const cand = t.lines.find((l) => l.productId === v.id && openLine(l) && l.scanned === 0 && (!s.src || under(l.fromId, s.src)));
    if (!cand) { fail('Lot/serial ' + want.lotName + ' is not reserved here, and every line of ' + label + ' is already being picked.'); return null; }
    if (!want.lotId) { fail('Lot/serial ' + want.lotName + ' does not exist for ' + label + '.'); return null; }
    const root = s.src || t.srcId;
    const qs = await details(WS.quant, await rows(WS.quant, [relEq(F.qProduct, v.id), relEq(F.qLot, want.lotId)], { size: 50 }));
    const here = qs.filter((q) => under(relId(q[F.qLocation]), root) && num(q[F.qFree]) >= cand.qty)
      .sort((a, b) => (relId(b[F.qLocation]) === cand.fromId) - (relId(a[F.qLocation]) === cand.fromId));
    if (!here.length) {
      const free = qs.filter((q) => under(relId(q[F.qLocation]), root)).reduce((a, q) => a + num(q[F.qFree]), 0);
      fail('Lot/serial ' + want.lotName + ' has ' + fmt(free) + ' free in ' + locPath(root) + '; this line needs ' + fmt(cand.qty) + '.');
      return null;
    }
    const q = here[0];
    const pkg = rel(q[F.qPackage])[0] || null;
    const old = cand.lotName;
    await update(WS.line, cand.id, [
      ctl(F.lLot, 29, JSON.stringify([{ sid: want.lotId }])),
      ctl(F.lLotName, 2, ''),
      ctl(F.lSrcQuant, 29, JSON.stringify([{ sid: q.rowid }])),
      ctl(F.lFrom, 29, JSON.stringify([{ sid: relId(q[F.qLocation]) }])),
      ctl(F.lSrcPkg, 29, pkg ? JSON.stringify([{ sid: pkg.sid }]) : '[]'),
      ctl(F.lResPkg, 29, '[]'),
    ]);
    patchLine(cand.id, { lotId: want.lotId, lotName: want.lotName, fromId: relId(q[F.qLocation]), srcPkgId: pkg ? pkg.sid : '',
      srcPkgName: pkg ? pkg.name : '', resPkgId: '', resPkgName: '' });
    note('Lot ' + (old || '—') + ' swapped for ' + want.lotName + ' (it is free here).');
    return trRef.current.lines.find((l) => l.id === cand.id);
  }
  // a new number gets its own record at once: a second scan of it is recognised, and Validate need not wait for it
  async function newLot(pid, name) {
    const r = await add(WS.lot, [ctl(F.lotName, 2, name), ctl(F.lotProduct, 29, JSON.stringify([{ sid: pid }])), ctl(F.lotActive, 36, '1')]);
    return r.rowid;
  }
  async function putLot(line, want, p, o) {
    // give `line` the scanned lot/serial; returns the line that gets the unit, or null after a refusal
    const t = trRef.current, incoming = !srcInternal(t);
    if (incoming) {
      if (want.lotId && !o.useLots && o.createLots && !t.lines.some((l) => l.productId === line.productId && sameLot(l, want))) { fail('Lot/serial ' + want.lotName + ' already exists, and this operation type only creates new ones (Use Existing Lots/Serial Numbers is off).'); return null; }
      if (!want.lotId && !o.createLots) { fail('Lot/serial ' + want.lotName + ' does not exist, and this operation type does not create new ones (Create New Lots/Serial Numbers is off).'); return null; }
      if (!want.lotId) want = { ...want, lotId: await newLot(line.productId, want.lotName) };
    }
    const lotCh = want.lotId ? { lotId: want.lotId, lotName: want.lotName, lotText: '' } : { lotId: '', lotName: want.lotName, lotText: want.lotName };
    if (!line.lotId && !line.lotName) {
      await saveLine(line, lotCh);
      return trRef.current.lines.find((l) => l.id === line.id);
    }
    if (!incoming) { fail('Lot/serial ' + want.lotName + ' is not reserved on this transfer.'); return null; }
    // the line already has another lot: what is not counted yet moves to a new line with this lot
    const rest = line.qty - line.scanned;
    if (rest > 0) {
      await saveLine(line, { qty: line.scanned });
      return newLineFrom(trRef.current.lines.find((l) => l.id === line.id), { qty: rest, scanned: 0, lotId: want.lotId, lotName: want.lotName });
    }
    return newLineFrom(line, { qty: 0, scanned: 0, lotId: want.lotId, lotName: want.lotName });
  }
  function reservedLots(t, pid) { return t.lines.filter((l) => l.productId === pid && l.lotName).map((l) => l.lotName).join(', ') || 'none'; }
  function afterUnit(line, p, hasLot) {
    const t = trRef.current, s = ssRef.current, o = t.op ? t.op.o : {};
    const add1 = (arr) => (arr.indexOf(line.id) >= 0 ? arr : arr.concat([line.id]));
    // the next unknown barcode is the next number of this product, as in Odoo
    const next = { ...s, last: line.id, awaitLot: null, again: p.tracking !== 'none' && !srcInternal(t) && o.createLots ? line.productId : '' };
    if (o.dest !== 'no') next.pendDest = add1(s.pendDest);
    if (o.pack !== 'no') next.pendPack = add1(s.pendPack);
    const cur = t.lines.find((l) => l.id === line.id) || line;
    if (p.tracking !== 'none' && !hasLot && !cur.lotId && !cur.lotName) next.awaitLot = { id: line.id, counted: true };
    setSs(next);
  }
  async function noLineFor(t, v, p, want) {
    const o = t.op ? t.op.o : {};
    const any = t.lines.some((l) => l.productId === v.id && openLine(l));
    if (any && ssRef.current.src) return fail((p.display || p.name) + ' is not planned from ' + locPath(ssRef.current.src) + '. Scan another source location.');
    if (t.kind === 'batch') return fail((p.display || p.name) + ' is not in this batch.');
    if (!o.extra && !created.current[t.id]) return fail((p.display || p.name) + (t.lines.some((l) => l.productId === v.id) ? ': everything planned is scanned already, and this operation type does not allow more.' : ' is not in this transfer, and its operation type does not allow extra products.'));
    return addExtra(t, v, p, want);
  }
  async function addExtra(t, v, p, want) {
    // Allow Extra Products: a new operation (stock move) plus its detailed line, as Odoo adds an unplanned line
    setBusy('Adding ' + (p.display || p.name) + '…');
    try {
      const src = ssRef.current.src || t.srcId;
      if (want.lotName && !want.lotId && !srcInternal(t) && t.op && t.op.o.createLots) want = { ...want, lotId: await newLot(v.id, want.lotName) };
      const q = p.tracking === 'serial' ? 1 : r6((want.qty || 1) * unitRatio(want.uomId, p.unitId));
      const mv = await add(WS.move, [
        ctl(F.mPicking, 29, JSON.stringify([{ sid: t.id }])),
        ctl(F.mProduct, 29, JSON.stringify([{ sid: v.id }])),
        ctl(F.mDemand, 6, String(q)),
        p.unitId ? ctl(F.mUnit, 29, JSON.stringify([{ sid: p.unitId }])) : null,
        t.srcId ? ctl(F.mSrc, 29, JSON.stringify([{ sid: t.srcId }])) : null,
        t.destId ? ctl(F.mDest, 29, JSON.stringify([{ sid: t.destId }])) : null,
        t.op ? ctl(F.mPickType, 29, JSON.stringify([{ sid: t.op.id }])) : null,
        ctl(F.mState, 11, JSON.stringify([K.mReady])),
        ctl(F.mDate, 16, stamp(new Date())),
      ]);
      const line = { id: '', moveId: mv.rowid, productId: v.id, unitId: p.unitId, fromId: src, toId: t.destId, ownerId: '', state: K.lAvailable, unit: p.unit };
      trRef.current = { ...trRef.current, moves: trRef.current.moves.concat([{ id: mv.rowid, productId: v.id, demand: q, state: K.mReady, extra: true }]) };
      const nl = await newLineFrom(line, { qty: q, scanned: q, lotId: want.lotId, lotName: want.lotName });
      afterUnit(nl, p, !!(want.lotId || want.lotName));
      await forgetRefusal();
      ok((p.display || p.name) + ' added (extra product): ' + fmt(q));
    } finally { holdBusy(''); }
  }
  async function scanLotFor(aw, c) {
    const t = trRef.current;
    const line = aw && t.lines.find((l) => l.id === aw.id);
    setSs({ ...ssRef.current, awaitLot: null });
    if (!line) return fail('Scan the product again.');
    const p = await product(line.productId);
    const o = t.op ? t.op.o : {};
    const [found, fresh] = await Promise.all([findLots(c), learn(c)]);
    const lot = found.lots.find((x) => relId(x[F.lotProduct]) === line.productId);
    if (fresh && !lot) return handleScan(c);
    if (lot) c = found.name;
    if (!lot && srcInternal(t)) return fail('Lot/serial ' + c + ' is not known for ' + (p.display || p.name) + '.');
    const want = lot ? { lotId: lot.rowid, lotName: c } : { lotName: c };
    if (!aw.counted) return scanProduct(p, { ...aw.box, ...want });
    // the unit was already counted by the product scan: the counted units get this lot
    if (sameLot(line, want)) return ok((p.display || p.name) + ' · ' + c);
    if (line.lotId || line.lotName) return fail('This line already has lot ' + line.lotName + '. Scan the product again, then the lot.');
    const nl = await putLot(line, want, p, o);
    if (nl) { setSs({ ...ssRef.current, last: nl.id }); ok((p.display || p.name) + ' · lot ' + c); }
  }
  async function scanLocation(loc) {
    const t = trRef.current, s = ssRef.current, o = t.op ? t.op.o : {};
    const inSrc = srcInternal(t) && under(loc.id, t.srcId);
    const inDest = under(loc.id, t.destId);
    const pending = s.pendDest.filter((id) => t.lines.some((l) => l.id === id));
    if (inDest && o.dest !== 'no' && (pending.length || !inSrc)) {
      const targets = o.dest === 'each' ? pending.slice(-1) : pending.length ? pending : (s.last ? [s.last] : []);
      if (!targets.length) return fail('Scan a product before its destination.');
      for (const id of targets) {
        const l = trRef.current.lines.find((x) => x.id === id);
        if (l) await saveLine(l, { toId: loc.id, destOk: true });
      }
      setSs({ ...ssRef.current, pendDest: ssRef.current.pendDest.filter((id) => targets.indexOf(id) < 0) });
      return ok('Destination ' + loc.path + ' for ' + targets.length + ' line' + (targets.length > 1 ? 's' : '') + '.');
    }
    if (inSrc) {
      setSs({ ...s, src: loc.id });
      const n = t.lines.filter((l) => openLine(l) && under(l.fromId, loc.id)).length;
      return n ? ok('Source location ' + loc.path + ': ' + n + ' line' + (n > 1 ? 's' : '') + ' to pick here.') : fail('Nothing to pick in ' + loc.path + '.');
    }
    if (inDest && o.dest === 'no') return fail('This operation type does not scan destinations (Destination Location = No).');
    return fail('Location ' + loc.path + ' is not part of this transfer (' + t.srcName + ' → ' + t.destName + ').');
  }
  // does one transfer take everything that is in the package? Only then the package itself moves, as in Odoo
  async function allOfPackage(pkgId, lines) {
    if (new Set(lines.map((l) => l.pickingId || '')).size > 1) return false;
    const left = {}, key = (p, lot) => p + '|' + (lot || '');
    (await stockRows([relEq(F.qPackage, pkgId)])).forEach((q) => { const k = key(q.productId, q.lot); left[k] = r6((left[k] || 0) + q.qty); });
    lines.forEach((l) => { const k = key(l.productId, l.lotName); left[k] = r6((left[k] || 0) - Math.max(l.qty, l.scanned) * unitRatio(l.unitId, pinfo(l.productId).unitId)); });
    return Object.values(left).every((n) => n <= 0);
  }
  async function scanPackage(pk) {
    const t = trRef.current, s = ssRef.current, o = t.op ? t.op.o : {};
    const name = pk[F.pkName] || '';
    const inside = t.lines.filter((l) => l.srcPkgId === pk.rowid && openLine(l));
    if (inside.length) {
      const whole = o.entire && await allOfPackage(pk.rowid, inside);
      for (const l of inside) {
        const ch = { scanned: Math.max(l.qty, l.scanned), picked: true };
        if (whole && !l.resPkgId) { ch.resPkgId = pk.rowid; ch.resPkgName = name; }
        await saveLine(l, ch);
      }
      const ids = inside.map((l) => l.id);
      setSs({ ...s, last: ids[ids.length - 1], pendDest: o.dest !== 'no' ? Array.from(new Set(s.pendDest.concat(ids))) : s.pendDest,
        pendPack: whole ? s.pendPack : (o.pack !== 'no' ? Array.from(new Set(s.pendPack.concat(ids))) : s.pendPack) });
      return ok('Package ' + name + ': ' + inside.length + ' line' + (inside.length > 1 ? 's' : '') + (whole ? ' moved as a whole package.' : ' picked.') +
        (o.entire && !whole ? ' The package stays here: there is more in it than this transfer takes.' : ''));
    }
    if (o.pack === 'no') return fail('This operation type does not put products in packs (Put in Pack = No).');
    const pend = s.pendPack.map((id) => trRef.current.lines.find((l) => l.id === id)).filter((l) => l && !l.resPkgId);
    if (!pend.length) return fail('Scan the products to put in ' + name + ' first.');
    for (const l of pend) await saveLine(l, { resPkgId: pk.rowid, resPkgName: name });
    setSs({ ...ssRef.current, pendPack: [] });
    return ok(pend.length + ' line' + (pend.length > 1 ? 's' : '') + ' put in ' + name + '.');
  }
  async function scanPackageType(pt) {
    const t = trRef.current;
    if (!t.op || !t.op.o.setType) return fail('Package type ' + pt.name + ': this operation type does not set package types (Set Package Type is off).');
    setSs({ ...ssRef.current, ptype: pt.id });
    await update(WS.transfer, t.id, [ctl(F.tPkgType, 29, JSON.stringify([{ sid: pt.id }]))]);
    setTr({ ...trRef.current, pkgType: pt.id });
    return ok('Package type ' + pt.name + ': the next Put in Pack uses it.');
  }

  // ---------- home scans ----------
  async function scanHome(c) {
    const m = masterRef.current;
    const v = findVariant(c);
    if (v) return showProduct(v);
    const loc = findLoc(c);
    if (loc) {
      // Odoo's main menu: a location barcode starts an internal transfer from that location
      const root = (loc.path || '').split('/')[0];
      const op = loc.usage === K.locInternal ? Object.values(m.ops).find((o) => o.active && o.code === K.internal &&
        ((L(o.srcId) || {}).path || '').split('/')[0] === root) : null;
      if (op) return newTransfer(op, { src: loc.id, from: loc.path });
      return showLocation(loc);
    }
    const gs = await fromGs1(c);
    if (gs && gs.v) return showProduct(gs.v);
    const op = Object.values(m.ops).find((o) => o.barcode && o.barcode === c);
    if (op) return newTransfer(op);
    const pb = findPackaging(c);
    if (pb) return showProduct(await product(pb.variantId));
    const [transfers, found, packs, bats, fresh] = await Promise.all([
      rows(WS.transfer, [textEq(F.tName, c)], { size: 2 }),
      findLots(c),
      rows(WS.pack, [textEq(F.pkName, c)], { size: 2 }),
      rows(WS.batch, [textEq(F.bName, c)], { size: 2 }),
      learn(c),
    ]);
    if (fresh) return scanHome(c);
    if (transfers.length) return openTransfer(transfers[0].rowid);
    if (bats.length) return openBatch(bats[0].rowid);
    if (packs.length) return showPackage(packs[0]);
    if (found.lots.length) return showLot(found.lots[0]);
    const late = await latePackaging(c);
    if (late) return showProduct(await product(late.variantId));
    return fail('No transfer, operation type, product, location, lot or package with barcode ' + c + '.');
  }
  async function stockRows(filters) {
    const rs = await rows(WS.quant, filters, { size: 1000 });
    // the places of this station's warehouse stand first
    const roots = new Set(Object.values((masterRef.current || {}).ops || {}).filter((o) => station && o.whId === station.sid).flatMap((o) => [o.srcId, o.destId])
      .filter((id) => (L(id) || {}).usage === K.locInternal).map((id) => locPath(id).split('/')[0]));
    return rs.map((q) => ({ product: relName(q[F.qProduct]), productId: relId(q[F.qProduct]), loc: locPath(relId(q[F.qLocation])) || relName(q[F.qLocation]),
      locId: relId(q[F.qLocation]), lot: relName(q[F.qLot]), pack: relName(q[F.qPackage]), owner: relName(q[F.qOwner]), qty: num(q[F.qQty]), reserved: num(q[F.qReserved]) }))
      .filter((q) => q.qty !== 0 && (L(q.locId) || {}).usage === K.locInternal)
      .map((q) => ({ ...q, own: !roots.size || roots.has((q.loc || '').split('/')[0]) }))
      .sort((a, b) => b.own - a.own || (a.loc || '').localeCompare(b.loc || '') || (a.product || '').localeCompare(b.product || '') || (a.lot || '').localeCompare(b.lot || ''));
  }
  // the answer in one line, so that it can be read in the camera window too
  function inShort(rs) {
    const sum = (own) => r6(rs.filter((r) => r.own === own).reduce((n, r) => n + r.qty, 0));
    return ': ' + fmt(sum(true)) + ' here' + (sum(false) ? ', ' + fmt(sum(false)) + ' in other warehouses' : '');
  }
  async function showProduct(v) {
    setBusy('Looking up…');
    try { const rs = await stockRows([relEq(F.qProduct, v.id)]); setInfo({ kind: 'Product', title: v.display || v.name, sub: v.barcode, rows: rs }); ok('Product ' + (v.display || v.name) + inShort(rs)); }
    finally { holdBusy(''); }
  }
  async function showLocation(loc) {
    setBusy('Looking up…');
    try { setInfo({ kind: 'Location', title: loc.path, sub: loc.barcode, rows: await stockRows([relEq(F.qLocation, loc.id)]) }); ok('Location ' + loc.path); }
    finally { holdBusy(''); }
  }
  async function showLot(lot) {
    setBusy('Looking up…');
    try { const rs = await stockRows([relEq(F.qLot, lot.rowid)]); setInfo({ kind: 'Lot/Serial', title: lot[F.lotName], sub: relName(lot[F.lotProduct]), rows: rs }); ok('Lot ' + lot[F.lotName] + inShort(rs)); }
    finally { holdBusy(''); }
  }
  async function showPackage(pk) {
    setBusy('Looking up…');
    try {
      const rs = await stockRows([relEq(F.qPackage, pk.rowid)]), names = [...new Set(rs.map((r) => r.product))];
      setInfo({ kind: 'Package', title: pk[F.pkName], sub: relName(pk[F.pkType]), rows: rs });
      ok('Package ' + pk[F.pkName] + ': ' + (!rs.length ? 'no stock in our warehouses' : (names.length > 1 ? names.length + ' products' : fmt(r6(rs.reduce((n, r) => n + r.qty, 0))) + ' × ' + names[0]) + ' at ' + rs[0].loc));
    }
    finally { holdBusy(''); }
  }

  // ---------- counting (Odoo: Barcode > Count Inventory) ----------
  // A scan adds one to the counted quantity of that product in the open location; the number is written to Stock > Counted
  // a moment after the last scan (the workflow behind that field records it), Apply presses the button Apply All of Stock.
  const setCv = (v) => { cvRef.current = v; setCvState(v); };
  function whCode() {
    if (!station) return '';
    const mine = Object.values(masterRef.current.ops).filter((x) => x.whId === station.sid);
    for (const x of mine) {
      for (const id of [x.srcId, x.destId]) { const l = L(id); if (l && l.usage === K.locInternal && l.path) return l.path.split('/')[0]; }
    }
    return '';
  }
  function today() { const d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  const anyOf = (list) => ({ controlId: '', dataType: 1, filterType: 0, spliceType: 1, isGroup: true, groupFilters: list.map((x) => ({ ...x, spliceType: 2 })) });
  const COUNTED = { controlId: F.qCounted, dataType: 6, filterType: 8, value: '', values: [] };
  const HAS_STOCK = { controlId: F.qQty, dataType: 31, filterType: 6, value: '0', values: ['0'] };
  const FOR_ME = { controlId: F.qUser, dataType: 26, filterType: 2, values: ['user-self'] };
  const DUE = () => ({ controlId: F.qDue, dataType: 15, filterType: 16, value: today(), values: [] });
  const inWarehouse = () => { const c = whCode(); return c ? [{ controlId: F.qPath, dataType: 2, spliceType: 1, filterType: 3, values: [c + '/'] }] : []; };
  function parseQuant(d) {
    const lot = rel(d[F.qLot])[0] || {}, pk = rel(d[F.qPackage])[0] || {}, ow = rel(d[F.qOwner])[0] || {}, c = d[F.qCounted];
    const due = String(d[F.qDue] || '').slice(0, 10);
    return { id: d.rowid, productId: relId(d[F.qProduct]), productLabel: relName(d[F.qProduct]), locId: relId(d[F.qLocation]), locName: relName(d[F.qLocation]),
      lotId: lot.sid || '', lotName: lot.name || '', pkgId: pk.sid || '', pkgName: pk.name || '', ownerId: ow.sid || '', owner: ow.name || '',
      qty: num(d[F.qQty]), counted: c === undefined || c === null || c === '' ? null : num(c), asked: /accountId/.test(String(d[F.qUser] || '')) || (!!due && due <= today()), hide: on(d[F.qHide]), msg: '' };
  }
  async function readCount(locId) {
    const want = anyOf(locId ? [HAS_STOCK, COUNTED, FOR_ME] : [HAS_STOCK, COUNTED, FOR_ME, DUE()]);
    const rs = await rows(WS.quant, (locId ? [relEq(F.qLocation, locId)] : inWarehouse()).concat([want]), { view: COUNT_VIEW });
    const old = {};
    ((cvRef.current || {}).lines || []).forEach((l) => { old[l.id] = l; });
    return rs.map(parseQuant).filter((l) => l.productId).map((l) => {
      const p = cntPend.current[l.id], o = old[l.id];          // a number that is not saved yet stays as it was typed
      return { ...l, counted: p ? p.n : l.counted, msg: (o && o.msg && o.counted === l.counted && o.msg) || '' };
    });
  }
  async function openCount(locId, text) {
    setRoute({ name: 'count' }); setTr(null); setSs(SS0); setInfo(null); remember(null); setMsg(null);
    setCv({ locId: locId || '', lines: [], loading: true, last: '', awaitLot: null });
    try {
      await flushCounts();
      const lines = await readCount(locId);
      if ((cvRef.current || {}).locId !== (locId || '')) return;
      setCv({ ...cvRef.current, lines, loading: false });
      if (text) ok(text + ': ' + (lines.length ? lines.length + ' line' + (lines.length > 1 ? 's' : '') + ' here. Scan the products.' : 'no stock known here. Scan what you find.'));
    } catch (e) { setCv({ ...cvRef.current, loading: false }); fail('Could not read the stock: ' + words(e)); }
    refocus();
  }
  function patchCount(id, ch) { const s = cvRef.current; if (s) setCv({ ...s, last: id, lines: s.lines.map((l) => (l.id === id ? { ...l, ...ch } : l)) }); }
  function setCount(line, n) {
    const p = cntPend.current[line.id];
    if (p) clearTimeout(p.timer);
    patchCount(line.id, { counted: n, msg: '' });
    cntPend.current[line.id] = { n, timer: setTimeout(() => { saveCount(line.id).catch((e) => fail(words(e))); }, 900) };
  }
  async function saveCount(id) {
    const p = cntPend.current[id];
    if (!p) return;
    clearTimeout(p.timer);
    delete cntPend.current[id];
    const fly = update(WS.quant, id, [ctl(F.qCounted, 6, p.n === null ? '' : String(p.n))]);
    cntFly.current[id] = fly;
    try { await fly; }
    catch (e) { if (!cntPend.current[id]) cntPend.current[id] = { n: p.n, timer: null }; throw new Error('Not saved yet (' + words(e) + '). Press Apply or scan again.'); }
    finally { if (cntFly.current[id] === fly) delete cntFly.current[id]; }
  }
  async function flushCounts() { await Promise.all([...Object.values(cntFly.current).map((x) => x.catch(() => {})), ...Object.keys(cntPend.current).map(saveCount)]); }
  useEffect(() => () => { flushCounts().catch(() => {}); }, []);
  // on a phone: as high as the room under the title, so that the scan box and the buttons at the bottom are both in sight
  useEffect(() => {
    const W = window.parent;
    const fit = () => {
      try {
        const f = window.frameElement;
        if (!f || W.innerWidth > 640) return;
        let box = f, sc = f.parentElement;
        while (box && !/height:\s*\d+px/.test(box.getAttribute('style') || '')) box = box.parentElement;
        while (sc && !/(auto|scroll)/.test(W.getComputedStyle(sc).overflowY)) sc = sc.parentElement;
        if (!box || !sc) return;
        const room = Math.round(sc.clientHeight - (box.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop)) - 6;
        if (room > 320) box.style.height = Math.min(760, room) + 'px';
      } catch (e) { /* the platform's own height stays */ }
    };
    fit();
    const a = [300, 1200, 3000].map((ms) => setTimeout(fit, ms)), later = () => setTimeout(fit, 400);
    try { W.addEventListener('orientationchange', later); } catch (e) { /* not there */ }
    return () => { a.forEach(clearTimeout); try { W.removeEventListener('orientationchange', later); } catch (e) { /* not there */ } };
  }, []);

  async function scanCount(c) {
    const m = masterRef.current, s = cvRef.current;
    if (!s) return scanHome(c);
    const v = findVariant(c);
    if (v) return countProduct(v, {});
    const gs = await fromGs1(c);
    if (gs && gs.v) return countProduct(gs.v, gs.want);
    if (gs && gs.unknown) return fail('GS1 label read, but no product has barcode ' + gs.unknown + '.');
    const loc = findLoc(c);
    if (loc) {
      if (loc.usage !== K.locInternal && loc.usage !== K.locTransit) return fail(loc.path + ' holds no stock of its own: scan a shelf or a stock location.');
      return openCount(loc.id, loc.path);
    }
    const pb = findPackaging(c);
    if (pb) return countProduct(await product(pb.variantId), { uomId: pb.uomId });
    const [found, packs, fresh] = await Promise.all([findLots(c), rows(WS.pack, [textEq(F.pkName, c)], { size: 2 }), learn(c)]);
    if (fresh) return scanCount(c);
    if (s.awaitLot) {
      const p = await product(s.awaitLot.productId);
      const lot = found.lots.find((x) => relId(x[F.lotProduct]) === p.id);
      if (lot) return countProduct(p, { ...s.awaitLot.want, lotId: lot.rowid, lotName: found.name });
      setModal({ kind: 'newlot', productId: p.id, name: found.name, want: s.awaitLot.want });
      return note(found.name + ' is new for ' + (p.display || p.name) + '.');
    }
    if (found.lots.length) {
      const lot = found.lots.find((x) => s.lines.some((l) => l.lotId === x.rowid)) || found.lots[0];
      return countProduct(await product(relId(lot[F.lotProduct])), { lotId: lot.rowid, lotName: found.name });
    }
    if (packs.length) return countPackage(packs[0]);
    if (Object.values(m.ops).some((x) => x.barcode === c)) return fail('This is an operation type. Go back to the start to open it.');
    if (s.again) {
      // the next number of the product that was just counted
      const p = await product(s.again);
      setModal({ kind: 'newlot', productId: p.id, name: c, want: {} });
      return note(c + ' is new for ' + (p.display || p.name) + '.');
    }
    return fail('Unknown barcode: ' + c);
  }
  async function countProduct(v, want) {
    const p = await product(v.id), label = p.display || p.name, s = cvRef.current;
    if (!s.locId) return fail('Scan the location you are counting first, or tap it below.');
    if (p.storable === false) return fail(label + ' is not tracked in stock, so there is nothing to count.');
    const hasLot = !!want.lotId;
    if (p.tracking !== 'none' && !hasLot) {
      if (want.lotName) { setModal({ kind: 'newlot', productId: p.id, name: want.lotName, want }); return note(want.lotName + ' is new for ' + label + '.'); }
      setCv({ ...s, awaitLot: { productId: p.id, want } });
      return note('Scan the ' + (p.tracking === 'serial' ? 'serial' : 'lot') + ' number of ' + label + '.');
    }
    const step = p.tracking === 'serial' ? 1 : r6((want.qty || 1) * unitRatio(want.uomId, p.unitId));
    const mine = (l) => l.productId === p.id && l.locId === s.locId && (l.lotId || '') === (want.lotId || '');
    const here = s.lines.filter(mine);
    let line = here.find((l) => l.id === s.last) || here.find((l) => !l.pkgId && !l.ownerId) || (here.length === 1 ? here[0] : null);
    if (!line && here.length) return fail(label + ' lies here ' + (here.some((l) => (l.ownerId || '') !== (here[0].ownerId || '')) ? 'for more than one owner' : 'in several packages') + ': tap the line you are counting, then scan again.');
    if (!line) line = await countLineFor(p, want, s.locId);
    const had = line.counted === null ? 0 : line.counted;
    if (p.tracking === 'serial' && had >= 1) return fail('Serial number ' + want.lotName + ' is already counted.');
    const n = r6(had + step);
    setCv({ ...cvRef.current, awaitLot: null, again: p.tracking !== 'none' ? p.id : '' });
    setCount(line, n);
    ok(label + (want.lotName ? ' · ' + want.lotName : '') + ': ' + fmt(n) + ' counted');
  }
  async function countLineFor(p, want, locId) {
    // stock that is 0 here is not in the list: look for its line before a new one is made
    const rs = await rows(WS.quant, [relEq(F.qProduct, p.id), relEq(F.qLocation, locId)], { view: STOCK_VIEW, size: 100 });
    let l = rs.map(parseQuant).find((x) => (x.lotId || '') === (want.lotId || '') && !x.pkgId && !x.ownerId);
    if (!l) {
      const one = (id) => JSON.stringify([{ sid: id }]);
      const r = await add(WS.quant, [ctl(F.qProduct, 29, one(p.id)), ctl(F.qLocation, 29, one(locId)), want.lotId ? ctl(F.qLot, 29, one(want.lotId)) : null]);
      l = { id: r.rowid, productId: p.id, productLabel: p.display || p.name, locId, locName: locPath(locId), lotId: want.lotId || '', lotName: want.lotName || '',
        pkgId: '', pkgName: '', ownerId: '', owner: '', qty: 0, counted: null, asked: false, msg: '' };
    }
    const s = cvRef.current;
    if (!s.lines.some((x) => x.id === l.id)) setCv({ ...s, lines: [l].concat(s.lines) });
    return l;
  }
  function countPackage(pk) {
    const s = cvRef.current, name = pk[F.pkName] || '';
    const inside = s.lines.filter((l) => l.pkgId === pk.rowid && (!s.locId || l.locId === s.locId));
    if (!inside.length) return fail('Package ' + name + ' is not known here' + (relName(pk[F.pkLocation]) ? ' (it should be in ' + relName(pk[F.pkLocation]) + ')' : '') + '. Count its products one by one.');
    if (inside.some((l) => l.hide)) return fail('Package ' + name + ': the expected quantities are hidden for this count. Count its products one by one.');
    inside.forEach((l) => setCount(l, l.qty));
    ok('Package ' + name + ': ' + inside.length + ' line' + (inside.length > 1 ? 's' : '') + ' counted as expected. Open a line to change it.');
  }
  async function addLotAndCount(mo) {
    setModal(null);
    try {
      const p = await product(mo.productId);
      await countProduct(p, { ...(mo.want || {}), lotId: await newLot(p.id, mo.name), lotName: mo.name });
    } catch (e) { fail('Could not add the number: ' + words(e)); }
    refocus();
  }
  const countLines = () => { const s = cvRef.current; return s ? s.lines.filter((l) => !s.locId || l.locId === s.locId) : []; };
  function restIsZero() {
    setModal(null);
    const rest = countLines().filter((l) => l.counted === null && l.qty !== 0);
    rest.forEach((l) => setCount(l, 0));
    ok(rest.length + ' line' + (rest.length > 1 ? 's' : '') + ' set to 0.');
    refocus();
  }
  async function applyCounts() {
    if (busy) return;
    const s0 = cvRef.current, ids = countLines().filter((l) => l.counted !== null).map((l) => l.id);
    if (!ids.length) return fail('Nothing is counted yet.');
    const typed = {}; countLines().forEach((l) => { if (l.counted !== null) typed[l.id] = l.counted; });
    holdBusy('Applying…');
    try {
      await flushCounts();
      for (let i = 0; i < ids.length; i += 100) await press(BTN.applyCounts, ids.slice(i, i + 100), WS.quant);
      const end = Date.now() + (60 + ids.length * 5) * 1000, told = {};
      let left = ids, quiet = 0, lines = [], again = false;
      while (left.length && Date.now() < end) {
        await sleep(1200);
        lines = await readCount(s0.locId);
        const next = left.filter((id) => { const q = lines.find((x) => x.id === id); return q && q.counted !== null; });
        quiet = next.length === left.length ? quiet + 1 : 0;
        left = next;
        setBusy('Applying ' + (ids.length - left.length) + ' / ' + ids.length + '…');
        if (quiet >= 3 && left.length) {                       // a refused count says why in its own record
          (await details(WS.quant, left)).forEach((d) => { const why = errText(d[F.qMsg]); if (why) told[d.rowid] = why; });
          left = left.filter((id) => !told[id]);
          quiet = 0;
          if (left.length && !again) { again = true; await press(BTN.applyCounts, left.slice(0, 100), WS.quant); }      // not seen the first time: once more
        }
      }
      const late = () => lines.some((l) => typed[l.id] !== undefined && !told[l.id] && l.counted === null && Math.abs(l.qty - typed[l.id]) > 1e-6);
      for (let k = 0; k < 8 && late(); k += 1) { await sleep(600); lines = await readCount(s0.locId); }
      const bad = Object.keys(told).length, n = ids.length - bad - left.length;
      if ((cvRef.current || {}).locId === s0.locId) setCv({ ...cvRef.current, last: '', lines: lines.map((l) => (told[l.id] ? { ...l, msg: told[l.id] } : l)) });
      if (bad) fail(n + ' of ' + ids.length + ' counts applied. ' + (bad === 1 ? 'One was refused: the reason is on its line.' : bad + ' were refused: the reason is on each line.'));
      else if (left.length) note(n + ' of ' + ids.length + ' counts applied, the others are still being applied.');
      else ok(n + ' count' + (n > 1 ? 's' : '') + ' applied. The stock is corrected.');
    } catch (e) { fail('Could not apply the counts: ' + words(e)); }
    finally { holdBusy(''); refocus(); }
  }

  // ---------- buttons ----------
  async function pollTransfer(before, done, maxSec, rowId) {
    const end = Date.now() + (maxSec || 150) * 1000;
    while (Date.now() < end) {
      await sleep(1300);
      const d = await detail(WS.transfer, rowId || trRef.current.id);
      const r = done(d, before);
      if (r) return { d, r };
    }
    return { d: null, r: 'timeout' };
  }
  async function runButton(btn, label, done, rowId, answer) {
    const id = rowId || trRef.current.id;
    const before = await detail(WS.transfer, id);
    before.at = Date.now(); before.fresh = !errText(before[F.tError]); before.unasked = num(before[F.tBoPending]) <= 0;
    await (answer ? pressWith(btn, id, answer) : press(btn, id, WS.transfer, [BTN.validate, BTN.backorder, BTN.noBackorder].includes(btn)));
    setBusy(label);
    return pollTransfer(before, done, 150, id);
  }
  async function validateBatch(t, btnId) {
    const before = await detail(WS.batch, t.id), at = Date.now(), old = before[F.bMsg] || '';
    let fresh = !on(before[F.bPend]);
    await press(btnId || BTN.batchValidate, t.id, WS.batch, true);
    while (Date.now() < at + 300000) {
      await sleep(1000);
      const d = await detail(WS.batch, t.id), msg = d[F.bMsg] || '', late = d.utime !== before.utime && Date.now() - at > 8000;
      if (key0(d[F.bState]) === K.bDone) {
        keepCut(t.id, null); remember(null); setTr(null); setSs(SS0); openBatches();
        return ok(t.name + ' is validated.' + (/Taken out/.test(msg) ? ' ' + msg.slice(msg.indexOf('Taken out')) : ''));
      }
      if (/^Validating/.test(msg)) { fresh = true; continue; }
      if (on(d[F.bPend])) {
        if (!fresh && !late) continue;
        await reload(); setModal({ kind: 'backorder' });
        return note('Some products are not processed: create a backorder?');
      }
      fresh = true;
      if (d.utime !== before.utime && !/^(OK|Batch confirmed|All transfers of this batch)/.test(msg) && (msg !== old || late)) { await reload(); await uncut(trRef.current); return fail(msg); }
    }
    await reload();
    fail('The batch is still validating. Check it in a moment.');
  }
  async function doValidate() {
    const t = trRef.current;
    if (!t || busy) return;
    const o = t.op ? t.op.o : {};
    const open = t.lines.filter(openLine);
    const scanned = open.filter((l) => l.scanned > 0);
    if (ssRef.current.awaitLot && !ssRef.current.awaitLot.counted) return fail('Scan the lot/serial number first.');
    if (!scanned.length && !o.full) return fail('Nothing is scanned yet, and this operation type does not allow validating without scanning (Allow Full Picking Validation is off).');
    if (scanned.length && o.destAll && scanned.some((l) => !l.destOk)) return fail('Scan a destination location for every product first (Require Destination for All Products).');
    if (scanned.length && o.allPacked && scanned.some((l) => !l.resPkgId)) return fail('Put every product in a pack first (Require All Products to Be Packed).');
    const missingLot = scanned.filter((l) => pinfo(l.productId).tracking !== 'none' && !l.lotId && !l.lotName);
    if (missingLot.length) return fail('Scan the lot/serial number of ' + pname(missingLot[0].productId) + ' first.');
    holdBusy('Validating…');
    try {
      undo.current = [];
      if (scanned.length) {
        // what was scanned is what is done; the rest goes to the backorder question, as in Odoo
        const cut = {};
        for (const l of open) if (l.scanned > 0 && l.qty > l.scanned) cut[l.id] = { was: l.qty, cut: l.scanned };
        keepCut(t.id, Object.keys(cut).length ? cut : null);
        for (const l of open) {
          const ch = {};
          // a line without a scan keeps its quantity: not picked, so it is left out (and is still there after "Back")
          if (l.scanned > 0 && l.qty !== l.scanned) { ch.qty = l.scanned; if (l.qty > l.scanned) undo.current.push({ id: l.id, qty: l.qty }); }
          if (!!l.picked !== l.scanned > 0) ch.picked = l.scanned > 0;
          if (Object.keys(ch).length) await saveLine(l, ch);
        }
        for (const mv of trRef.current.moves.filter((x) => x.extra)) {
          const done = trRef.current.lines.filter((l) => l.moveId === mv.id).reduce((a, l) => a + l.scanned, 0);
          if (done !== mv.demand) await update(WS.move, mv.id, [ctl(F.mDemand, 6, String(done))]);
        }
      }
      if (t.kind === 'batch') return await validateBatch(t);
      // a question asked before and closed with Back, or an earlier refusal, is not the answer to this press
      const was = await detail(WS.transfer, t.id);
      if (num(was[F.tBoPending]) > 0 || errText(was[F.tError])) await update(WS.transfer, t.id, [ctl(F.tBoPending, 6, '0'), ctl(F.tError, 2, '')]);
      const res = await runButton(BTN.validate, 'Validating…', finished);
      await afterValidate(res);
    } catch (e) { await notRun(e); }
    finally { holdBusy(''); refocus(); }
  }
  function finished(d, before) {
    if (key0(d[F.tState]) === K.tDone) return 'done';
    const e = errText(d[F.tError]), asked = num(d[F.tBoPending]) > 0, late = d.utime !== before.utime && Date.now() - before.at > 12000;
    if (!e) before.fresh = true;
    if (!asked) before.unasked = true;
    if (asked) return before.unasked || late ? 'backorder' : '';
    return e && d.utime !== before.utime && (before.fresh || late || e !== errText(before[F.tError])) ? 'error' : '';
  }
  // the press failed: when the transfer is done all the same, that is what is said
  async function notRun(e) {
    const t = trRef.current;
    let d = null;
    try { if (t && t.kind !== 'batch') d = await detail(WS.transfer, t.id); } catch (x) {}
    if (d && key0(d[F.tState]) === K.tDone) return afterValidate({ r: 'done', d });
    fail(words(e));
  }
  async function afterValidate(res) {
    const t = trRef.current;
    if (res.r === 'done') {
      const bo = relName(res.d[F.tBackorder]);
      keepCut(t.id, null);
      const op = t.op;
      remember(null); setTr(null); setSs(SS0);
      if (op) openList(op); else goHome();
      ok(t.name + ' is validated' + (bo ? '; backorder ' + bo + ' created.' : '.'));
      return;
    }
    if (res.r === 'backorder') {
      setBusy('');
      setModal({ kind: 'backorder' });
      note('Some products are not processed: create a backorder?');
      return;
    }
    if (res.r === 'error') { await reload(); await uncut(trRef.current); return fail(res.d[F.tError]); }
    await reload();
    fail('Validate is still running. Check the transfer in a moment.');
  }
  async function backToScan() {
    // not now: the lines get back what they asked for, so the rest can be scanned
    setModal(null); holdBusy('One moment…');
    try {
      const t = await reload();
      for (const u of undo.current) {
        const l = t && t.lines.find((x) => x.id === u.id);
        if (l && openLine(l) && l.qty < u.qty) await saveLine(l, { qty: u.qty });
      }
      undo.current = [];
      await uncut(trRef.current);
      note('Nothing has been moved yet.');
    } catch (e) { fail(words(e)); }
    finally { holdBusy(''); refocus(); }
  }
  async function chooseBackorder(create) {
    setModal(null);
    holdBusy(create ? 'Creating the backorder…' : 'Validating without a backorder…');
    try {
      if (trRef.current.kind === 'batch') return await validateBatch(trRef.current, create ? BTN.batchBackorder : BTN.batchNoBackorder);
      const res = await runButton(create ? BTN.backorder : BTN.noBackorder, create ? 'Creating the backorder…' : 'Validating…', finished);
      await afterValidate(res);
    } catch (e) { await notRun(e); }
    finally { holdBusy(''); refocus(); }
  }
  async function doPack(pick) {
    const t = trRef.current;
    if (!t || busy) return;
    const o = t.op ? t.op.o : {};
    const todo = t.lines.filter((l) => openLine(l) && l.scanned > 0 && !l.resPkgId);
    if (!todo.length) return fail('Nothing to pack: scan the products first.');
    // Set Package Type: the type was scanned, or it is asked now, as on the Transfer
    const typeId = pick !== undefined ? pick : ssRef.current.ptype || t.pkgType || '';
    if (o.setType && pick === undefined && !typeId && Object.values(masterRef.current.pts).some((p) => p.active)) return setModal({ kind: 'ptype' });
    holdBusy('Putting in pack…');
    try {
      for (const l of t.lines.filter(openLine)) {
        const want = l.scanned > 0 && !l.resPkgId;
        const ch = {};
        if (want && l.scanned < l.qty) {
          // as Odoo: what is scanned goes in the package, the rest stays on a new line
          const rest = l.qty - l.scanned;
          ch.qty = l.scanned;
          await newLineFrom(l, { qty: rest, scanned: 0, lotId: srcInternal(t) ? l.lotId : '', lotName: srcInternal(t) ? l.lotName : '', keepLot: srcInternal(t) });
        } else if (want && l.scanned > l.qty) ch.qty = l.scanned;
        if (!!l.picked !== want && !l.resPkgId) ch.picked = want;
        if (Object.keys(ch).length) await saveLine(l, ch);
      }
      const ids = t.kind === 'batch' ? Array.from(new Set(todo.map((l) => l.pickingId))) : [t.id];
      const packed = [], errors = [];
      for (const tid of ids) {
        const res = await runButton(o.setType ? BTN.packTyped : BTN.pack, 'Putting in pack…', (d, before) => {
          // its last step empties the package type again: wait for it, or it would empty the next choice
          if (relId(d[F.tPackPkg]) && relId(d[F.tPackPkg]) !== relId(before[F.tPackPkg])) return relId(d[F.tPkgType]) ? '' : 'done';
          if (d.utime !== before.utime && (d[F.tPackMsg] || '') && !/^ok\b|success|packed/i.test(d[F.tPackMsg] || '') && !/started/i.test(d[F.tPackMsg] || '')) return 'error';
          return '';
        }, tid, o.setType ? [ctl(F.tPkgType, 29, typeId ? JSON.stringify([{ sid: typeId }]) : '[]')] : null);
        if (res.r === 'done') packed.push(relName(res.d[F.tPackPkg]));
        else if (res.r === 'error') errors.push(res.d[F.tPackMsg]);
        else errors.push('Put in Pack is still running.');
      }
      await reload();
      if (packed.length) setSs({ ...ssRef.current, pendPack: [], ptype: null });
      if (errors.length) fail(errors.join(' '));
      else ok('Packed into ' + packed.join(', ') + '.');
    } catch (e) { fail(words(e)); }
    finally { holdBusy(''); refocus(); }
  }
  async function doSimple(btn, label, wantState) {
    const t = trRef.current;
    if (!t || busy) return;
    holdBusy(label);
    try {
      const res = await runButton(btn, label, (d, before) => (wantState.indexOf(key0(d[F.tState])) >= 0 && d.utime !== before.utime ? 'done'
        : (errText(d[F.tError]) && d.utime !== before.utime ? 'error' : '')));
      await reload();
      if (res.r === 'done') ok(label.replace('…', '') + ': done.');
      else if (res.r === 'error') fail(res.d[F.tError]);
      else note('Still running…');
    } catch (e) { fail(words(e)); }
    finally { holdBusy(''); refocus(); }
  }
  function manualBlock(t, l, up) {
    // why a manual change is not allowed (Odoo's scan rules), or '' when it is
    const o = t.op ? t.op.o : {};
    const p = pinfo(l.productId);
    if (!up) return '';
    if (o.prodScan && l.scanned <= 0) return 'Scan the product first (Require Product Scan).';
    if (o.pack === 'each' && ssRef.current.pendPack.some((id) => id !== l.id)) return 'Put the previous product in a pack first.';
    if (o.dest === 'each' && ssRef.current.pendDest.some((id) => id !== l.id)) return 'Scan the destination location of the previous product first.';
    if (l.resPkgId && o.pack !== 'no') return 'This line is already packed: scan the product to start a new line.';
    if (needSrc(t) && !ssRef.current.src) return 'Scan the source location first (Source Location = Mandatory Scan).';
    if (p.tracking !== 'none' && o.lotScan === 'mandatory') return 'Scan the lot/serial number to count it (Lot/Serial Number = Mandatory Scan).';
    if (p.tracking === 'serial' && (l.lotId || l.lotName) && l.scanned >= 1) return 'One unit per serial number: scan the next serial.';
    return '';
  }
  async function setLineQty(line, n) {
    const t = trRef.current;
    const why = manualBlock(t, line, n > line.scanned);
    if (why) return fail(why);
    if (n >= 1e7) return fail('That looks like a barcode, not a quantity: nothing was changed.');
    const v = Math.max(0, n);
    const ch = { scanned: v, picked: v > 0 };
    if (v > line.qty) ch.qty = v;
    else if (v < line.scanned) {
      // a scan above the plan raises the line with it: taken back, the line is for as many as planned again
      const mv = t.moves.find((x) => x.id === line.moveId);
      const over = mv ? r6(t.lines.filter((x) => x.moveId === line.moveId).reduce((a, x) => a + x.qty, 0) - mv.demand) : 0;
      if (over > 0) ch.qty = Math.max(v, r6(line.qty - over));
    }
    await saveLine(line, ch);
    if (v > 0) afterUnit(line, pinfo(line.productId), !!(line.lotId || line.lotName));
    ok(pname(line.productId) + ': ' + fmt(v) + ' / ' + fmt('qty' in ch ? ch.qty : line.qty));
  }
  function openForm() {
    const t = trRef.current;
    if (!t) return;
    try { PAGE.open('/app/' + appIdOf() + '/' + WS.transfer + '/' + TRANSFER_VIEW + '/row/' + t.id, '_blank'); } catch (e) {}
  }

  // ---------- render ----------
  const tile = 'rounded-xl border border-slate-200 bg-white shadow-sm';
  const btn = 'inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition disabled:opacity-40';
  const kindIcon = (k) => (k === K.receipt ? 'PackagePlus' : k === K.delivery ? 'Truck' : 'ArrowLeftRight');
  const stateChip = (k) => {
    const map = { [K.tDraft]: ['Draft', 'bg-slate-100 text-slate-600'], [K.tWaitOther]: ['Waiting', 'bg-amber-50 text-amber-700'],
      [K.tWaiting]: ['Waiting', 'bg-amber-50 text-amber-700'], [K.tReady]: ['Ready', 'bg-emerald-50 text-emerald-700'],
      [K.tDone]: ['Done', 'bg-slate-200 text-slate-700'], [K.tCancel]: ['Cancelled', 'bg-rose-50 text-rose-700'] };
    const [lbl, cls] = map[k] || ['—', 'bg-slate-100 text-slate-500'];
    return <span className={'text-[11px] px-2 py-0.5 rounded-full font-medium ' + cls}>{lbl}</span>;
  };
  const msgCls = { ok: 'bg-emerald-600 text-white', info: 'bg-sky-50 text-sky-900 border-b border-sky-100', err: 'bg-rose-600 text-white' };

  if (!recordId) return <div className="p-6 text-sm text-slate-500">Save this station first, then open it to scan.</div>;
  if (boot.loading) return <div className="h-full flex items-center justify-center text-slate-500 text-sm">Loading the scan screen…</div>;
  if (boot.error) return <div className="p-6 text-sm text-rose-700">{boot.error}</div>;

  const t = tr;
  const o = t && t.op ? t.op.o : {};
  const hint = t ? instruction(t, ss) : route.name === 'count' ? countHint() : '';
  const short = missing(t);

  function header() {
    let title = 'Barcode', sub = station ? station.name : 'All warehouses', back = null;
    if (route.name === 'list' && list.op) { title = shortOp(list.op.name); sub = 'Transfers to process'; back = goHome; }
    if (route.name === 'batches') { title = 'Batch Transfers'; sub = station ? station.name : ''; back = goHome; }
    if (route.name === 'count') { title = 'Count Inventory'; sub = cv && cv.locId ? locPath(cv.locId) : station ? station.name : 'All warehouses'; back = cv && cv.locId ? () => openCount('') : goHome; }
    if (route.name === 'transfer' && t) {
      title = t.name; sub = (t.kind === 'batch' ? 'Batch · ' : '') + (t.op ? shortOp(t.op.name) : '') + (t.partner ? ' · ' + t.partner : '');
      back = () => (t.kind === 'batch' ? openBatches() : t.op ? openList(t.op) : goHome());
    }
    return (
      <div className="flex items-center gap-2 px-3 py-2.5 bg-teal-800 text-white">
        {back ? <button className="p-1.5 rounded-lg hover:bg-white/10" onClick={(e) => { e.stopPropagation(); back(); }} title="Back">
          <LucideIcon name="ArrowLeft" size="18" /></button> : <LucideIcon name="ScanLine" size="20" />}
        <div className="min-w-0 flex-1">
          <div className="font-semibold text-[15px] truncate">{title}</div>
          <div className="text-[11px] text-teal-100 truncate">{sub}</div>
        </div>
        {route.name === 'transfer' && t && stateChip(t.state)}
        {busy ? <span className="text-[11px] text-teal-100 animate-pulse">{busy}</span> : null}
        {route.name === 'transfer' && t && t.kind !== 'batch' && <button className="p-1.5 rounded-lg hover:bg-white/10" title="Open the transfer form" onClick={(e) => { e.stopPropagation(); openForm(); }}>
          <LucideIcon name="ExternalLink" size="16" /></button>}
      </div>);
  }
  function scanBar() {
    return (
      <form className="flex items-center gap-2 px-3 py-2 bg-white border-b border-slate-200" onSubmit={(e) => { e.preventDefault(); submit(code); }}>
        <LucideIcon name="ScanLine" size="18" />
        <input ref={inputRef} value={code} onChange={(e) => setCode(e.target.value)} disabled={readOnly}
          autoFocus={!mobile} placeholder="Scan a barcode, or type it and press Enter"
          className="flex-1 min-w-0 text-[15px] px-2 py-1.5 rounded-md border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-600" />
        <button type="submit" className={btn + ' bg-teal-700 text-white hover:bg-teal-800'} disabled={readOnly || !code.trim()}>Enter</button>
        <button type="button" title="Scan with the camera" className={btn + ' border border-slate-300 bg-white hover:bg-slate-50 px-2.5'} disabled={readOnly}
          onClick={(e) => { e.stopPropagation(); setModal({ kind: 'camera', live: mobile }); }}><LucideIcon name="Camera" size="18" /></button>
      </form>);
  }
  function message() {
    const m = msg || (hint ? { kind: 'info', text: hint } : null);
    if (!m) return null;
    return <div className={'px-3 py-2 text-[13px] ' + msgCls[m.kind]}>{m.text}{msg && hint && msg.kind !== 'info' ? <span className="opacity-80"> — {hint}</span> : null}</div>;
  }

  // what a scan answers: one line with the total for each place (at a location: for each product); packages, lots, owners and what is reserved open with a tap
  function infoLines() {
    const sum = (rs, f) => r6(rs.reduce((n, r) => n + (r[f] || 0), 0));
    const group = (rs, name) => {
      const m = new Map();
      rs.forEach((r) => { const k = name(r); m.set(k, (m.get(k) || []).concat([r])); });
      return [...m].map(([k, v]) => ({ name: k, qty: sum(v, 'qty'), res: sum(v, 'reserved'), rows: v }));
    };
    const owned = (r) => (r.owner ? 'owned by ' + r.owner : '');
    if (info.kind === 'Package') return info.rows.map((r) => ({ name: [r.product, r.lot, r.loc, owned(r)].filter(Boolean).join(' · '), qty: r.qty, parts: [] }));
    const at = info.kind === 'Location';
    const how = (r) => [info.kind === 'Lot/Serial' ? '' : r.lot, r.pack ? 'in ' + r.pack : '', owned(r)].filter(Boolean).join(' · ') || 'loose';
    const here = info.rows.filter((r) => at || r.own), away = info.rows.filter((r) => !at && !r.own);
    const lines = group(here, (r) => (at ? r.product : r.loc)).map((g) => {
      const parts = group(g.rows, how);
      return { name: g.name, qty: g.qty, parts: parts.length > 1 || parts[0].name !== 'loose' || g.res ? parts : [] };
    });
    if (away.length) lines.push({ name: 'Other warehouses', qty: sum(away, 'qty'), parts: group(away, (r) => r.loc).map((g) => ({ ...g, res: 0 })) });
    return lines;
  }
  function infoCard() {
    if (!info) return null;
    const lines = infoLines();
    return (
          <div className={tile + ' p-3'}>
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <div className="text-[11px] uppercase tracking-wide text-slate-500">{info.kind}</div>
                <div className="font-semibold">{info.title}</div>
                {info.sub ? <div className="text-[12px] text-slate-500">{info.sub}</div> : null}
              </div>
              <button className="text-slate-400 hover:text-slate-700" onClick={(e) => { e.stopPropagation(); setInfo(null); refocus(); }}><LucideIcon name="X" size="16" /></button>
            </div>
            <div className="mt-2 divide-y divide-slate-100">
              {lines.slice(0, 100).map((l, i) => {
                const more = l.parts.length > 0, open = more && infoOpen === l.name;
                return (
                  <div key={i}>
                    <button className={'w-full py-2 flex items-center gap-2 text-left text-[14px] ' + (more ? '' : 'cursor-default')}
                      onClick={(e) => { e.stopPropagation(); if (more) setInfoOpen(open ? '' : l.name); refocus(); }}>
                      <div className="min-w-0 flex-1 break-words">{l.name}</div>
                      <div className="font-semibold">{fmt(l.qty)}</div>
                      <div className="w-4 text-slate-400">{more ? <LucideIcon name={open ? 'ChevronDown' : 'ChevronRight'} size="16" /> : null}</div>
                    </button>
                    {open && <div className="pb-2 pl-3 pr-6">
                      {l.parts.slice(0, 100).map((p, k) => (
                        <div key={k} className="py-1 flex items-center gap-2 text-[12px] text-slate-600">
                          <div className="min-w-0 flex-1 break-words">{p.name}{p.res ? <span className="text-amber-700">{' (' + fmt(p.res) + ' reserved)'}</span> : null}</div>
                          <div>{fmt(p.qty)}</div>
                        </div>))}
                    </div>}
                  </div>);
              })}
              {lines.length > 100 && <div className="py-2 text-[13px] text-slate-500">And {lines.length - 100} more lines.</div>}
              {!lines.length && <div className="py-2 text-[13px] text-slate-500">No stock in our warehouses.</div>}
            </div>
          </div>);
  }

  function home() {
    const ops = master ? Object.values(master.ops).filter((x) => x.active && (!station || x.whId === station.sid)) : [];
    ops.sort((a, b) => [K.receipt, K.internal, K.delivery, K.dropship].indexOf(a.code) - [K.receipt, K.internal, K.delivery, K.dropship].indexOf(b.code) || a.name.localeCompare(b.name));
    return (
      <div className="p-3 flex flex-col gap-3">
        {infoCard()}
        <div className="text-[12px] uppercase tracking-wide text-slate-500 font-semibold">Operations</div>
        <div className={'grid gap-2.5 ' + (mobile ? 'grid-cols-1' : 'grid-cols-2 xl:grid-cols-3')}>
          {ops.map((op) => {
            const c = counts[op.id] || {};
            return (
              <button key={op.id} className={tile + ' text-left p-3 hover:border-teal-500 hover:shadow flex items-center gap-3'} onClick={(e) => { e.stopPropagation(); openList(op); }}>
                <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center"><LucideIcon name={kindIcon(op.code)} size="20" /></div>
                <div className="min-w-0 flex-1">
                  <div className="font-medium truncate">{shortOp(op.name)}</div>
                  <div className="text-[12px] text-slate-500">{op.barcode ? 'Barcode ' + op.barcode : 'No barcode'}</div>
                </div>
                <div className="text-right">
                  <div className="text-[18px] font-semibold text-teal-700 leading-none">{c.ready === undefined ? '…' : c.ready}</div>
                  <div className="text-[11px] text-slate-500">to process</div>
                  {c.other ? <div className="text-[11px] text-amber-700">{c.other} waiting</div> : null}
                </div>
              </button>);
          })}
          {!ops.length && <div className="text-sm text-slate-500">No active operation types for this warehouse.</div>}
          <button className={tile + ' text-left p-3 hover:border-teal-500 hover:shadow flex items-center gap-3'} onClick={(e) => { e.stopPropagation(); openBatches(); }}>
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center"><LucideIcon name="Layers" size="20" /></div>
            <div className="min-w-0 flex-1"><div className="font-medium">Batch Transfers</div><div className="text-[12px] text-slate-500">Batches and waves to process</div></div>
            <LucideIcon name="ChevronRight" size="18" />
          </button>
          <button className={tile + ' text-left p-3 hover:border-teal-500 hover:shadow flex items-center gap-3'} onClick={(e) => { e.stopPropagation(); openCount(''); }}>
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center"><LucideIcon name="ClipboardList" size="20" /></div>
            <div className="min-w-0 flex-1"><div className="font-medium">Count Inventory</div><div className="text-[12px] text-slate-500">Scan a shelf, then its products</div></div>
            <div className="text-right">
              {cntHome.due ? <div><div className="text-[18px] font-semibold text-teal-700 leading-none">{cntHome.due}</div><div className="text-[11px] text-slate-500">to count</div></div> : null}
              {cntHome.open ? <div className="text-[11px] text-amber-700">{cntHome.open} not applied</div> : null}
            </div>
          </button>
        </div>
        <div className="text-[12px] text-slate-500 leading-relaxed">
          Scan a transfer or batch reference to open it, an operation type barcode to start a new transfer of that type, or a product, lot or package to see its stock. A location starts an internal transfer from it.
        </div>
      </div>);
  }

  function listView() {
    return (
      <div className="p-3 flex flex-col gap-2">
        {infoCard()}
        {list.op && !readOnly && <div className="flex"><button className={btn + ' bg-teal-700 text-white hover:bg-teal-800'} disabled={!!busy}
          onClick={(e) => { e.stopPropagation(); newTransfer(list.op); }}><LucideIcon name="Plus" size="16" />New transfer</button></div>}
        {list.loading && <div className="text-sm text-slate-500">Loading…</div>}
        {list.error && <div className="text-sm text-rose-700">{list.error}</div>}
        {!list.loading && !list.rows.length && !list.error && <div className="text-sm text-slate-500">Nothing to process for this operation type.</div>}
        {list.rows.map((r) => (
          <button key={r.id} className={tile + ' text-left p-3 hover:border-teal-500 flex items-center gap-3'} onClick={(e) => { e.stopPropagation(); openTransfer(r.id); }}>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2"><span className="font-semibold">{r.name}</span>{stateChip(r.state)}
                {mobile && r.label ? <span className={'ml-auto text-[12px] ' + (/ago|Yesterday/.test(r.label) ? 'text-rose-600' : 'text-slate-500')}>{r.label}</span> : null}</div>
              <div className="text-[12px] text-slate-500 truncate">{[r.partner, r.origin].filter(Boolean).join(' · ') || '—'}</div>
              {mobile ? <div className="text-[12px] text-slate-500">{sayMoment(r.sched)}</div> : null}
            </div>
            {mobile ? null : <div className="text-right text-[12px] text-slate-500">
              <div>{sayMoment(r.sched)}</div>
              {r.label ? <div className={/ago|Yesterday/.test(r.label) ? 'text-rose-600' : 'text-slate-500'}>{r.label}</div> : null}
            </div>}
          </button>))}
      </div>);
  }

  function batchesView() {
    const lbl = (k) => (k === K.bDraft ? 'Draft' : k === K.bProgress ? 'In Progress' : '');
    return (
      <div className="p-3 flex flex-col gap-2">
        {infoCard()}
        {batches.loading && <div className="text-sm text-slate-500">Loading…</div>}
        {batches.error && <div className="text-sm text-rose-700">{batches.error}</div>}
        {!batches.loading && !batches.rows.length && !batches.error && <div className="text-sm text-slate-500">No batch or wave to process.</div>}
        {batches.rows.map((b) => (
          <button key={b.id} className={tile + ' text-left p-3 hover:border-teal-500 flex items-center gap-3'} onClick={(e) => { e.stopPropagation(); openBatch(b.id); }}>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2"><span className="font-semibold">{b.name}</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-medium">{lbl(b.state)}</span></div>
              <div className="text-[12px] text-slate-500 truncate">{b.type || '—'}</div>
            </div>
            <LucideIcon name="ChevronRight" size="18" />
          </button>))}
      </div>);
  }

  function lineCard(l) {
    const p = pinfo(l.productId);
    const full = l.scanned >= l.qty && l.qty > 0;
    const over = l.scanned > l.qty;
    const started = l.scanned > 0;
    const bar = over ? 'bg-orange-500' : full ? 'bg-emerald-500' : started ? 'bg-amber-400' : 'bg-slate-200';
    const bg = l.state === K.lDone ? 'bg-slate-50' : full ? 'bg-emerald-50/60' : 'bg-white';
    const sel = ss.last === l.id ? ' ring-2 ring-teal-600' : '';
    const showLot = l.lotName && (o.sns || started || !srcInternal(t));
    const multiLoc = t.lines.some((x) => x.fromId !== l.fromId) || (l.fromId && l.fromId !== t.srcId);
    const canEdit = !readOnly && openLine(l) && !isDone(t);
    const canUp = canEdit && !manualBlock(t, l, true);
    const more = openLine(l) ? short[l.moveId] : null;
    return (
      <div key={l.id} data-line={l.id} className={'relative rounded-xl border border-slate-200 overflow-hidden ' + bg + sel}>
        <div className={'absolute left-0 top-0 bottom-0 w-1.5 ' + bar} />
        <div className="pl-4 pr-3 py-2.5 flex gap-3 items-start">
          <div className="min-w-0 flex-1">
            <div className="font-medium leading-snug">{p.code ? <span className="text-slate-500 mr-1">[{p.code}]</span> : null}{p.name || l.productLabel}</div>
            <div className="mt-0.5 text-[12px] text-slate-500 flex flex-wrap gap-x-3 gap-y-0.5">
              {p.tracking !== 'none' && <span className={l.lotName ? '' : 'text-amber-700'}>{p.tracking === 'serial' ? 'Serial' : 'Lot'}: {showLot ? l.lotName : (l.lotName ? 'scan to confirm' : 'not set')}</span>}
              {(multiLoc || srcInternal(t)) && l.fromId ? <span>From {locPath(l.fromId)}</span> : null}
              {l.toId ? <span className={l.destOk ? 'text-emerald-700' : ''}>To {locPath(l.toId)}{l.destOk ? ' ✓' : ''}</span> : null}
              {t.kind === 'batch' && o.group ? <span className="text-indigo-700">{l.pickingName}</span> : null}
              {l.srcPkgName ? <span>Package {l.srcPkgName}</span> : null}
              {l.owner ? <span>Owner {l.owner}</span> : null}
              {l.resPkgName ? <span className="text-teal-700">In {l.resPkgName}</span> : null}
              {more ? <span className="text-amber-700">{fmt(more.asked)} asked for, {fmt(more.left)} not reserved</span> : null}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className={'text-[17px] font-semibold ' + (over ? 'text-orange-600' : full ? 'text-emerald-700' : 'text-slate-800')}>
              {fmt(l.scanned)}<span className="text-slate-400 font-normal"> / {fmt(l.qty)}</span></div>
            <div className="text-[11px] text-slate-500">{l.unit}</div>
          </div>
        </div>
        {canEdit && (
          <div className="pl-4 pr-3 pb-2 flex gap-1.5">
            <button className={btn + ' border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1'} disabled={!!busy || l.scanned <= 0}
              onClick={(e) => { e.stopPropagation(); queue.current = queue.current.then(() => setLineQty(l, l.scanned - 1)).catch((er) => fail(er.message)); refocus(); }}>−1</button>
            {canUp && <button className={btn + ' border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1'} disabled={!!busy}
              onClick={(e) => { e.stopPropagation(); queue.current = queue.current.then(() => setLineQty(l, l.scanned + 1)).catch((er) => fail(er.message)); refocus(); }}>+1</button>}
            {canUp && l.scanned < l.qty && pinfo(l.productId).tracking !== 'serial' && <button className={btn + ' border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1'} disabled={!!busy}
              onClick={(e) => { e.stopPropagation(); queue.current = queue.current.then(() => setLineQty(l, l.qty)).catch((er) => fail(er.message)); refocus(); }}>All {fmt(l.qty)}</button>}
            <button className={btn + ' border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1 ml-auto'} disabled={!!busy}
              onClick={(e) => { e.stopPropagation(); setModal({ kind: 'line', id: l.id, qty: String(l.scanned), lot: l.lotName || '' }); }}>
              <LucideIcon name="Pencil" size="14" /></button>
          </div>)}
      </div>);
  }

  function transferView() {
    if (!t) return null;
    const open = t.lines.filter((l) => openLine(l) && !hollow(t, l));
    const doneLines = t.lines.filter((l) => !openLine(l));
    const groups = [];
    const pkgOf = (l) => (o.entire && l.srcPkgId ? l.srcPkgId : '');
    open.slice().sort((a, b) => (pkgOf(a) || '').localeCompare(pkgOf(b) || '') || locPath(a.fromId).localeCompare(locPath(b.fromId)) ||
      pname(a.productId).localeCompare(pname(b.productId)) || (a.lotName || '').localeCompare(b.lotName || '')).forEach((l) => {
      let key, title;
      if (t.kind === 'batch' && o.group) { key = 'prod:' + l.productId; title = pname(l.productId); }
      else if (t.kind === 'batch') { key = 'pick:' + l.pickingId; title = l.pickingName; }
      else if (pkgOf(l)) { key = 'pkg:' + l.srcPkgId; title = 'Package ' + l.srcPkgName; }
      else { key = 'loc:' + (srcInternal(t) ? l.fromId : ''); title = srcInternal(t) && l.fromId ? locPath(l.fromId) : ''; }
      let g = groups.find((x) => x.key === key);
      if (!g) { g = { key, title, lines: [] }; groups.push(g); }
      g.lines.push(l);
    });
    const totalQty = open.reduce((a, l) => a + l.qty, 0) + Object.values(short).reduce((a, m) => a + m.left, 0), totalScanned = open.reduce((a, l) => a + Math.min(l.scanned, l.qty), 0);
    return (
      <div className="p-3 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-slate-600">
          <span><b>From</b> {t.srcName || '—'}</span><span><b>To</b> {t.destName || '—'}</span>
          {t.origin ? <span><b>Source</b> {t.origin}</span> : null}
          {ss.src ? <span className="text-teal-700"><b>Picking in</b> {locPath(ss.src)} <button className="underline ml-1" onClick={(e) => { e.stopPropagation(); setSs({ ...ss, src: null }); }}>clear</button></span> : null}
          {o.setType && t.pkgType ? <span><b>Package type</b> {(master.pts[t.pkgType] || {}).name || ''}</span> : null}
          {totalQty ? <span className="ml-auto font-medium">{fmt(totalScanned)} / {fmt(totalQty)} scanned</span> : null}
        </div>
        {t.error && !isDone(t) && !(t.boPending && t.moves.length && t.moves.every((mv) => moveLeft(t, { moveId: mv.id }) <= 0)) ? <div className="text-[12px] rounded-lg bg-rose-50 text-rose-800 px-3 py-2">{t.error}
          {t.boPending && !busy ? <div className="flex gap-2 mt-2">
            <button className={btn + ' border border-slate-300 bg-white text-slate-700 py-1.5'} onClick={() => chooseBackorder(true)}>Create Backorder</button>
            <button className={btn + ' border border-slate-300 bg-white text-slate-700 py-1.5'} onClick={() => chooseBackorder(false)}>No Backorder</button>
          </div> : null}</div> : null}
        {t.kind === 'batch' && t.note ? <div className="text-[12px] rounded-lg bg-indigo-50 text-indigo-900 px-3 py-2">{t.note}
          {t.boPending && !busy ? <div className="flex gap-2 mt-2">
            <button className={btn + ' border border-slate-300 bg-white text-slate-700 py-1.5'} onClick={() => chooseBackorder(true)}>Create Backorder</button>
            <button className={btn + ' border border-slate-300 bg-white text-slate-700 py-1.5'} onClick={() => chooseBackorder(false)}>No Backorder</button>
          </div> : null}</div> : null}
        {t.kind === 'batch' ? <div className="text-[12px] text-slate-500">Transfers: {t.transfers.map((x) => x.name).join(', ')}{o.group ? ' · lines grouped by product (Group Batch Lines)' : ''}</div> : null}
        {t.state === K.tDraft && <div className={tile + ' p-3 flex items-center gap-3'}><div className="flex-1 text-sm">Draft: scan a product to start, or mark it as To Do.</div>
          <button className={btn + ' bg-teal-700 text-white'} disabled={!!busy || readOnly} onClick={(e) => { e.stopPropagation(); doSimple(BTN.todo, 'Marking as To Do…', [K.tReady, K.tWaiting, K.tWaitOther]); }}>Mark as To Do</button></div>}
        {(t.state === K.tWaiting || t.state === K.tWaitOther || (t.state === K.tReady && t.kind !== 'batch' && Object.keys(short).length > 0)) && <div className={tile + ' p-3 flex items-center gap-3'}><div className="flex-1 text-sm">Not everything is reserved yet.</div>
          <button className={btn + ' border border-slate-300 bg-white'} disabled={!!busy || readOnly} onClick={(e) => { e.stopPropagation(); doSimple(BTN.check, 'Checking availability…', [K.tReady, K.tWaiting, K.tWaitOther]); }}>Check Availability</button></div>}
        {groups.map((g) => (
          <div key={g.key} className="flex flex-col gap-2">
            {g.title ? <div className="text-[12px] font-semibold text-slate-500 flex items-center gap-1.5 mt-1">
              <LucideIcon name={g.key.indexOf('pkg:') === 0 ? 'Package' : g.key.indexOf('pick:') === 0 ? 'FileText' : g.key.indexOf('prod:') === 0 ? 'Boxes' : 'MapPin'} size="14" />{g.title}
              {g.key.indexOf('prod:') === 0 ? <span className="ml-auto font-normal">{fmt(g.lines.reduce((a, x) => a + x.scanned, 0))} / {fmt(g.lines.reduce((a, x) => a + x.qty, 0))}</span> : null}</div> : null}
            {g.lines.map(lineCard)}
          </div>))}
        {!t.lines.length && t.moves.length ? (
          <div className={tile + ' p-3 text-sm text-slate-600'}>
            {t.moves.map((mv) => <div key={mv.id} className="flex justify-between py-0.5"><span>{pname(mv.productId)}</span><span>{fmt(mv.demand)} {mv.unit}</span></div>)}
          </div>) : null}
        {doneLines.length ? (
          <div>
            <button className="text-[12px] text-slate-500 underline" onClick={(e) => { e.stopPropagation(); setShowDone(!showDone); }}>{showDone ? 'Hide' : 'Show'} {doneLines.length} done line{doneLines.length > 1 ? 's' : ''}</button>
            {showDone && <div className="mt-2 flex flex-col gap-2 opacity-70">{doneLines.map(lineCard)}</div>}
          </div>) : null}
      </div>);
  }

  function countHint() {
    if (!cv || cv.loading) return '';
    if (cv.awaitLot) return 'Scan the lot / serial number of ' + pname(cv.awaitLot.productId) + '.';
    if (!cv.locId) return 'Scan the location you are going to count, or tap it below.';
    return cv.lines.some((l) => l.counted !== null) ? 'Scan more products or another location. Press Apply when you are done.' : 'Scan the products in ' + locPath(cv.locId) + '.';
  }
  function countCard(l) {
    const p = pinfo(l.productId), done = l.counted !== null, diff = done && !l.hide ? r6(l.counted - l.qty) : 0;      // hide: the count was asked for without the expected quantity
    const bar = l.msg ? 'bg-rose-500' : !done ? 'bg-slate-200' : l.hide ? 'bg-teal-500' : diff ? 'bg-orange-500' : 'bg-emerald-500';
    const small = btn + ' border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1';
    const set = (n) => (e) => { e.stopPropagation(); setCount((cvRef.current.lines.find((x) => x.id === l.id)) || l, n(cvRef.current.lines.find((x) => x.id === l.id) || l)); refocus(); };
    return (
      <div key={l.id} data-line={l.id} className={'relative rounded-xl border border-slate-200 overflow-hidden ' + (done && !diff && !l.hide ? 'bg-emerald-50/60' : 'bg-white') + (cv.last === l.id ? ' ring-2 ring-teal-600' : '')}
        onClick={(e) => { e.stopPropagation(); setCv({ ...cvRef.current, last: l.id }); refocus(); }}>
        <div className={'absolute left-0 top-0 bottom-0 w-1.5 ' + bar} />
        <div className="pl-4 pr-3 py-2.5 flex gap-3 items-start">
          <div className="min-w-0 flex-1">
            <div className="font-medium leading-snug">{p.code ? <span className="text-slate-500 mr-1">[{p.code}]</span> : null}{p.name || l.productLabel}</div>
            <div className="mt-0.5 text-[12px] text-slate-500 flex flex-wrap gap-x-3 gap-y-0.5">
              {!cv.locId ? <span>{locPath(l.locId) || l.locName}</span> : null}
              {l.lotName ? <span>{p.tracking === 'serial' ? 'Serial' : 'Lot'} {l.lotName}</span> : null}
              {l.pkgName ? <span>Package {l.pkgName}</span> : null}
              {l.owner ? <span>Owner {l.owner}</span> : null}
              {l.asked && !done ? <span className="text-amber-700">To count</span> : null}
            </div>
            {l.msg ? <div className="mt-1 text-[12px] text-rose-700">{l.msg}</div> : null}
          </div>
          <div className="text-right shrink-0">
            <div className={'text-[17px] font-semibold ' + (!done ? 'text-slate-400' : l.hide ? 'text-slate-800' : diff ? 'text-orange-600' : 'text-emerald-700')}>{done ? fmt(l.counted) : '–'}{l.hide ? null : <span className="text-slate-400 font-normal"> / {fmt(l.qty)}</span>}</div>
            <div className="text-[11px] text-slate-500">{!done ? 'not counted' : l.hide ? 'counted' : diff ? (diff > 0 ? '+' : '−') + fmt(Math.abs(diff)) + ' ' + (p.unit || '') : 'as expected'}</div>
          </div>
        </div>
        <div className="pl-4 pr-3 pb-2 flex gap-1.5">
          <button className={small} disabled={!!busy || !l.counted} onClick={set((x) => Math.max(0, r6((x.counted || 0) - 1)))}>−1</button>
          <button className={small} disabled={!!busy || (p.tracking === 'serial' && l.counted >= 1)} onClick={set((x) => r6((x.counted || 0) + 1))}>+1</button>
          {l.qty > 0 && l.counted !== l.qty && !l.hide ? <button className={small} disabled={!!busy} title="Counted as expected" onClick={set((x) => x.qty)}>All {fmt(l.qty)}</button> : null}
          <button className={small + ' ml-auto'} disabled={!!busy} title="Type the quantity" onClick={(e) => { e.stopPropagation(); setModal({ kind: 'count', id: l.id, qty: done ? String(l.counted) : '' }); }}><LucideIcon name="Pencil" size="14" /></button>
        </div>
      </div>);
  }
  function countView() {
    if (!cv) return null;
    if (cv.loading) return <div className="p-3 text-sm text-slate-500">Loading…</div>;
    const byName = (a, b) => pname(a.productId, a.productLabel).localeCompare(pname(b.productId, b.productLabel)) || a.lotName.localeCompare(b.lotName) || a.pkgName.localeCompare(b.pkgName);
    if (cv.locId) {
      const done = cv.lines.filter((l) => l.counted !== null).length;
      return (
        <div className="p-3 flex flex-col gap-2.5">
          <div className="flex items-center text-[12px] text-slate-600"><span><b>Counting in</b> {locPath(cv.locId)}</span>
            {cv.lines.length ? <span className="ml-auto font-medium">{done} / {cv.lines.length} lines counted</span> : null}</div>
          {cv.lines.slice().sort((a, b) => (b.asked ? 1 : 0) - (a.asked ? 1 : 0) || byName(a, b)).map(countCard)}
          {!cv.lines.length ? <div className="text-sm text-slate-500">No stock is known here. Scan the products you find.</div> : null}
        </div>);
    }
    const root = whCode(), at = {};
    cv.lines.forEach((l) => { const a = at[l.locId] || (at[l.locId] = { n: 0, done: 0, asked: 0 }); a.n += 1; if (l.counted !== null) a.done += 1; else if (l.asked) a.asked += 1; });
    const locs = Object.values(master.locs).filter((l) => l.usage === K.locInternal && (!root || l.path.split('/')[0] === root)).sort((a, b) => a.path.localeCompare(b.path, undefined, { numeric: true }));
    const full = locs.filter((l) => at[l.id]), empty = locs.filter((l) => !at[l.id]);
    const bad = (l) => (l.msg ? 2 : !l.hide && l.counted !== l.qty ? 1 : 0);
    const open = cv.lines.filter((l) => l.counted !== null).sort((a, b) => bad(b) - bad(a) || locPath(a.locId).localeCompare(locPath(b.locId)) || byName(a, b));
    const askedAt = full.filter((l) => at[l.id].asked), others = full.filter((l) => !at[l.id].asked), FEW = 4;
    const locTile = (l) => {
      const a = at[l.id] || { n: 0, done: 0, asked: 0 };
      return (
        <button key={l.id} className={tile + ' text-left px-3 py-2.5 hover:border-teal-500 flex items-center gap-3'} onClick={(e) => { e.stopPropagation(); openCount(l.id); }}>
          <LucideIcon name="MapPin" size="16" />
          <div className="min-w-0 flex-1"><div className="font-medium truncate">{l.path}</div>
            <div className="text-[12px] text-slate-500">{a.n ? a.n + ' line' + (a.n > 1 ? 's' : '') : 'empty'}{a.asked ? <span className="text-amber-700"> · {a.asked} to count</span> : null}{a.done ? <span className="text-teal-700"> · {a.done} counted</span> : null}</div></div>
          <LucideIcon name="ChevronRight" size="16" />
        </button>);
    };
    return (
      <div className="p-3 flex flex-col gap-3">
        {askedAt.length ? <div className="text-[12px] uppercase tracking-wide text-amber-700 font-semibold">To count</div> : null}
        {askedAt.length ? <div className={'grid gap-2 ' + (mobile ? 'grid-cols-1' : 'grid-cols-2')}>{askedAt.map(locTile)}</div> : null}
        {open.length ? <div className="text-[12px] uppercase tracking-wide text-slate-500 font-semibold">Counted, not applied yet ({open.length})</div> : null}
        {open.slice(0, showAll ? 100 : FEW).map(countCard)}
        {open.length > FEW ? <button className="self-start text-[12px] text-slate-500 underline" onClick={(e) => { e.stopPropagation(); setShowAll(!showAll); }}>{showAll ? 'Show fewer' : 'Show all ' + open.length + (open.some((l, i) => i >= FEW && (bad(l) || l.hide)) ? '' : ', the others are as expected')}</button> : null}
        {others.length ? <div className="text-[12px] uppercase tracking-wide text-slate-500 font-semibold">{askedAt.length ? 'Other locations' : 'Locations'}</div> : null}
        <div className={'grid gap-2 ' + (mobile ? 'grid-cols-1' : 'grid-cols-2')}>{others.map(locTile)}{showEmpty ? empty.map(locTile) : null}</div>
        {!full.length ? <div className="text-sm text-slate-500">No stock in this warehouse yet.</div> : null}
        {empty.length ? <button className="self-start text-[12px] text-slate-500 underline" onClick={(e) => { e.stopPropagation(); setShowEmpty(!showEmpty); }}>{showEmpty ? 'Hide' : 'Show'} {empty.length} empty location{empty.length > 1 ? 's' : ''}</button> : null}
      </div>);
  }

  // on a phone the platform shows its two arrows (record before / after) over the bottom right corner: nothing to press stands there
  const foot = 'flex items-center gap-2 py-2.5 bg-white border-t border-slate-200 ' + (mobile ? 'pl-3 pr-[92px] flex-wrap' : 'px-3');
  function footer() {
    if (route.name === 'count' && cv && !cv.loading) {
      const all = cv.lines, n = all.filter((l) => l.counted !== null).length, rest = cv.locId ? all.filter((l) => l.counted === null && l.qty !== 0).length : 0;
      if (!n) return null;
      return (
        <div className={foot}>
          {rest ? <button className={btn + ' border border-slate-300 bg-white hover:bg-slate-50'} disabled={!!busy}
            onClick={(e) => { e.stopPropagation(); setModal({ kind: 'rest', n: rest }); }}>The other {rest} {rest > 1 ? 'are' : 'is'} missing</button> : null}
          {mobile ? null : <div className="flex-1" />}
          <button className={btn + ' bg-emerald-600 text-white hover:bg-emerald-700 py-2.5 text-[15px] ' + (mobile ? 'px-4' : 'px-5')} disabled={!!busy}
            onClick={(e) => { e.stopPropagation(); applyCounts(); }}><LucideIcon name="Check" size="18" />Apply {n} count{n > 1 ? 's' : ''}</button>
        </div>);
    }
    if (route.name !== 'transfer' || !t || isDone(t) || t.state === K.tDraft) return null;
    return (
      <div className={foot}>
        {o.pack !== 'no' && <button className={btn + ' border border-slate-300 bg-white hover:bg-slate-50'} disabled={!!busy || readOnly}
          onClick={(e) => { e.stopPropagation(); doPack(); }}>{mobile ? null : <LucideIcon name="Package" size="16" />}Put in Pack</button>}
        {mobile ? null : <div className="flex-1" />}
        <button className={btn + ' bg-emerald-600 text-white hover:bg-emerald-700 py-2.5 text-[15px] ' + (mobile ? 'px-4' : 'px-5')} disabled={!!busy || readOnly || !t.lines.length}
          onClick={(e) => { e.stopPropagation(); queue.current.then(doValidate); }}>{mobile ? null : <LucideIcon name="Check" size="18" />}Validate</button>
      </div>);
  }

  function modalView() {
    if (!modal) return null;
    const wrap = (children) => (
      <div className={'absolute inset-0 bg-slate-900/40 flex justify-center p-4 z-40 ' + (mobile ? 'items-start' : 'items-center')} onClick={(e) => { e.stopPropagation(); setModal(null); refocus(); }}>
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-full overflow-auto p-4" onClick={(e) => e.stopPropagation()}>{children}</div>
      </div>);
    if (modal.kind === 'camera') {
      return wrap(<div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <div className="font-semibold text-[16px] flex-1">Scan with the camera</div>
          <button className={btn + ' border border-slate-300'} onClick={() => { setModal(null); refocus(); }}><LucideIcon name="X" size="16" />Close</button>
        </div>
        {modal.error ? <div className="text-sm text-rose-700">{modal.error}</div> : null}
        {modal.live ? <div className="relative rounded-xl overflow-hidden bg-black aspect-[4/3]">
            <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
            <div className="absolute left-[8%] right-[8%] top-1/2 h-0.5 bg-rose-500/80" />
          </div>
          : <button className={btn + ' bg-teal-700 text-white hover:bg-teal-800 self-start'} onClick={() => setModal({ kind: 'camera', live: true })}>
            <LucideIcon name="Camera" size="16" />Start camera</button>}
        {modal.live && msg ? <div className={'text-[13px] rounded-lg px-3 py-2 ' + msgCls[msg.kind]}>{msg.text}</div> : null}
        <div className="text-[12px] text-slate-500">Hold the barcode flat inside the frame. The camera stays open: go on with the next one. Or take a photo:</div>
        <label className={btn + ' border border-slate-300 bg-white hover:bg-slate-50 self-start cursor-pointer'}>
          <LucideIcon name="Image" size="16" />{mobile ? 'Take a photo' : 'Choose a photo'}
          <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => photoScan(e.target.files && e.target.files[0])} />
        </label>
      </div>);
    }
    if (modal.kind === 'newlot') {
      return wrap(<div className="flex flex-col gap-3">
        <div className="font-semibold text-[16px]">New number {modal.name}?</div>
        <div className="text-sm text-slate-600">It is not known for {pname(modal.productId)} yet. Add it and count it here?</div>
        <div className="flex gap-2 justify-end">
          <button className={btn + ' border border-slate-300'} onClick={() => { setModal(null); refocus(); }}>Cancel</button>
          <button className={btn + ' bg-teal-700 text-white'} onClick={() => addLotAndCount(modal)}>Add and count</button>
        </div></div>);
    }
    if (modal.kind === 'rest') {
      return wrap(<div className="flex flex-col gap-3">
        <div className="font-semibold text-[16px]">Count the other {modal.n} as 0?</div>
        <div className="text-sm text-slate-600">What you did not scan in {locPath(cv.locId)} gets the counted quantity 0. The stock changes when you press Apply.</div>
        <div className="flex gap-2 justify-end">
          <button className={btn + ' border border-slate-300'} onClick={() => { setModal(null); refocus(); }}>Cancel</button>
          <button className={btn + ' bg-teal-700 text-white'} onClick={restIsZero}>Set to 0</button>
        </div></div>);
    }
    if (modal.kind === 'count' && cv) {
      const l = cv.lines.find((x) => x.id === modal.id);
      if (!l) return null;
      const p = pinfo(l.productId), typed = String(modal.qty).trim();
      const keep = (n) => { setModal(null); setCount(l, n); if (n !== null) ok(pname(l.productId, l.productLabel) + ': ' + fmt(n) + ' counted'); refocus(); };
      return wrap(<form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); if (num(typed) >= 1e7) { setModal(null); refocus(); return fail('That looks like a barcode, not a quantity: nothing was changed.'); } if (typed !== '' && num(typed) >= 0) keep(num(typed)); }}>
        <div className="font-semibold">{p.display || l.productLabel}</div>
        <label className="text-sm flex items-center gap-2">Counted
          <input type="number" min="0" step="any" autoFocus className="border rounded-md px-2 py-1 w-28" value={modal.qty} onChange={(e) => setModal({ ...modal, qty: e.target.value })} />
          <span className="text-slate-500">{p.unit}{l.hide ? '' : ' · ' + fmt(l.qty) + ' on hand'}</span></label>
        <div className="flex gap-2 justify-end">
          {l.counted !== null ? <button type="button" className={btn + ' border border-slate-300 mr-auto'} onClick={() => keep(null)}>Not counted</button> : null}
          <button type="button" className={btn + ' border border-slate-300'} onClick={() => { setModal(null); refocus(); }}>Cancel</button>
          <button type="submit" className={btn + ' bg-teal-700 text-white'} disabled={typed === ''}>Save</button>
        </div></form>);
    }
    if (modal.kind === 'ptype') {
      return wrap(<div className="flex flex-col gap-3">
        <div className="font-semibold text-[16px]">Which package type?</div>
        <div className="flex flex-col gap-1.5 max-h-[50vh] overflow-auto">
          {Object.values(master.pts).filter((p) => p.active).sort((a, b) => a.name.localeCompare(b.name)).map((p) => (
            <button key={p.id} className={btn + ' border border-slate-300 bg-white hover:bg-slate-50 justify-start text-left'} onClick={() => { setModal(null); doPack(p.id); }}>{p.name}</button>))}
        </div>
        <div className="flex gap-2 justify-end">
          <button className={btn + ' border border-slate-300'} onClick={() => { setModal(null); refocus(); }}>Cancel</button>
          <button className={btn + ' bg-teal-700 text-white'} onClick={() => { setModal(null); doPack(''); }}>No package type</button>
        </div></div>);
    }
    if (modal.kind === 'backorder') {
      return wrap(<div className="flex flex-col gap-3">
        <div className="font-semibold text-[16px]">Create a backorder?</div>
        <div className="text-sm text-slate-600">Some products were not processed. A backorder keeps them for later; "No Backorder" cancels what is left.</div>
        <div className="flex gap-2 justify-end">
          <button className={btn + ' border border-slate-300'} onClick={backToScan}>Back</button>
          <button className={btn + ' border border-slate-300'} onClick={() => chooseBackorder(false)}>No Backorder</button>
          <button className={btn + ' bg-emerald-600 text-white'} onClick={() => chooseBackorder(true)}>Create Backorder</button>
        </div></div>);
    }
    if (modal.kind === 'line' && t) {
      const l = t.lines.find((x) => x.id === modal.id);
      if (!l) return null;
      const p = pinfo(l.productId);
      const lotEditable = p.tracking !== 'none' && !srcInternal(t) && !(o.lotScan === 'mandatory');
      const save = async () => {
        const n = num(modal.qty);
        setModal(null);
        try {
          if (lotEditable && modal.lot.trim() !== (l.lotName || '')) {
            const lots = modal.lot.trim() ? await rows(WS.lot, [textEq(F.lotName, modal.lot.trim())], { size: 20 }) : [];
            const lot = lots.find((x) => relId(x[F.lotProduct]) === l.productId);
            const nid = lot ? lot.rowid : modal.lot.trim() && !srcInternal(t) && o.createLots ? await newLot(l.productId, modal.lot.trim()) : '';
            await saveLine(l, nid ? { lotId: nid, lotName: modal.lot.trim(), lotText: '' } : { lotId: '', lotName: modal.lot.trim(), lotText: modal.lot.trim() });
          }
          await setLineQty(trRef.current.lines.find((x) => x.id === l.id), n);
          const aw = ssRef.current.awaitLot;
          if (trRef.current.lines.find((x) => x.id === l.id).lotName && aw && aw.id === l.id) setSs({ ...ssRef.current, awaitLot: null });
        } catch (e) { fail(words(e)); }
        refocus();
      };
      return wrap(<div className="flex flex-col gap-3">
        <div className="font-semibold">{p.display || p.name}</div>
        <label className="text-sm flex items-center gap-2">Scanned
          <input type="number" min="0" step="any" className="border rounded-md px-2 py-1 w-28" value={modal.qty} onChange={(e) => setModal({ ...modal, qty: e.target.value })} />
          <span className="text-slate-500">of {fmt(l.qty)} {l.unit}</span></label>
        {p.tracking !== 'none' && (lotEditable
          ? <label className="text-sm flex items-center gap-2">{p.tracking === 'serial' ? 'Serial' : 'Lot'}
            <input className="border rounded-md px-2 py-1 flex-1" value={modal.lot} onChange={(e) => setModal({ ...modal, lot: e.target.value })} /></label>
          : <div className="text-[12px] text-slate-500">{p.tracking === 'serial' ? 'Serial' : 'Lot'}: {l.lotName || '—'} {o.lotScan === 'mandatory' ? '(must be scanned)' : ''}</div>)}
        <div className="text-[12px] text-slate-500">To {locPath(l.toId)} — scan a location to change it.</div>
        <div className="flex gap-2 justify-end">
          <button className={btn + ' border border-slate-300'} onClick={() => { setModal(null); refocus(); }}>Cancel</button>
          <button className={btn + ' bg-teal-700 text-white'} onClick={save}>Save</button>
        </div></div>);
    }
    return null;
  }

  return (
    <div className="relative h-full w-full flex flex-col bg-slate-50 text-slate-800 text-[14px] select-none" onClick={refocus}>
      {header()}
      {scanBar()}
      {message()}
      <div ref={listBox} className="flex-1 overflow-y-auto">
        {route.name === 'home' && home()}
        {route.name === 'list' && listView()}
        {route.name === 'batches' && batchesView()}
        {route.name === 'count' && countView()}
        {route.name === 'transfer' && transferView()}
      </div>
      {footer()}
      {modalView()}
    </div>);
}

function rel(v) {
  if (!v) return [];
  if (Array.isArray(v)) return v;
  try { const a = JSON.parse(v); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}
// an error in words: the page answers a refused call with an object of its own
function words(e) {
  const t = e && typeof e === 'object' ? e.message || e.errorMessage || e.msg || '' : e;
  // the platform refuses a button in Chinese, whatever the language of the person
  if (typeof t === 'string' && /[\u4e00-\u9fff]/.test(t)) return /\u4e0d\u6ee1\u8db3/.test(t) ? 'This button cannot be used on this transfer as it stands now. Open the transfer again to see how it stands.' : 'It did not work. Open the transfer again to see how it stands.';
  return typeof t === 'string' && t && t !== '[object Object]' ? t : 'It did not work. Open the transfer again to see how it stands.';
}
function errText(v) { const s = String(v || '').trim(); return /^ok\.?$/i.test(s) ? '' : s; }
function relId(v) { return (rel(v)[0] || {}).sid || ''; }
function relName(v) { return (rel(v)[0] || {}).name || ''; }
function keys(v) {
  if (!v) return [];
  if (Array.isArray(v)) return v;
  try { const a = JSON.parse(v); return Array.isArray(a) ? a : [String(a)]; } catch (e) { return [String(v)]; }
}
function key0(v) { return keys(v)[0] || ''; }
function on(v) { const s = String(v == null ? '' : v).trim().toLowerCase(); return s === '1' || s === 'true' || (s !== '' && !isNaN(Number(s)) && Number(s) !== 0); }
function num(v) { const n = parseFloat(v); return isNaN(n) ? 0 : n; }
function fmt(n) { const x = Math.round(num(n) * 1000) / 1000; return String(x); }
function ctl(controlId, type, value) { return { controlId, type, value }; }
function pad2(n) { return String(n).padStart(2, '0'); }
function stamp(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds()); }
function r6(x) { return Math.round(x * 1e6) / 1e6; }
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

// ---------------------------------------------------------------- GS1 (Odoo's GS1 nomenclature)
// "(01)09551000100011(10)LOT-A(37)6" or the raw form with FNC1/GS (\x1d) separators, optionally after "]C1" / "]d2".
function gs1Parse(raw) {
  let s = String(raw || '').trim().replace(/^\](C1|d2|Q3|e0)/, '');
  const out = {};
  if (s[0] === '(') {
    const re = /\((\d{2,4})\)([^(]*)/g;
    let m;
    while ((m = re.exec(s))) out[m[1]] = m[2];
  } else {
    if (!/^(00|01|02)\d/.test(s) || s.length < 16) return null;
    const FIX = { '00': 18, '01': 14, '02': 14, '11': 6, '12': 6, '13': 6, '15': 6, '16': 6, '17': 6 };
    const VAR = { '10': 20, '21': 20, '22': 20, '30': 8, '37': 8, '240': 30, '241': 30, '250': 30, '400': 30 };
    let i = 0, guard = 0;
    while (i < s.length && guard++ < 30) {
      if (s[i] === '\x1d') { i++; continue; }
      const a4 = s.substr(i, 4);
      if (/^3[1-6]\d\d$/.test(a4)) { out[a4] = s.substr(i + 4, 6); i += 10; continue; }
      const a2 = s.substr(i, 2), a3 = s.substr(i, 3);
      if (FIX[a2]) { out[a2] = s.substr(i + 2, FIX[a2]); i += 2 + FIX[a2]; continue; }
      const ai = VAR[a3] ? a3 : VAR[a2] ? a2 : '';
      if (!ai) break;
      const j = s.indexOf('\x1d', i + ai.length);
      const end = j < 0 ? s.length : Math.min(j, i + ai.length + VAR[ai]);
      out[ai] = s.slice(i + ai.length, end);
      i = end;
    }
  }
  const gtin = out['01'] || out['02'];
  if (!gtin || !/^\d{14}$/.test(gtin)) return null;
  let sum = 0;
  for (let k = 0; k < 13; k++) sum += Number(gtin[k]) * (k % 2 ? 1 : 3);
  return (10 - (sum % 10)) % 10 === Number(gtin[13]) ? out : null;
}

// ---------------------------------------------------------------- camera reading without BarcodeDetector
// Code 128 and EAN-13 read the way a laser scanner does: many straight lines across the picture, each cut into bars and
// spaces at sub-pixel edges and decoded; only results whose check digit is right count (from the Compute "Scan to shelf"
// page, 11 Dec 2026). Code 128 FNC1 is kept as GS1 ("]C1" prefix, \x1d separators).
function bcTables() {
  if (bcTables.t) return bcTables.t;
  const C128 = ['212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
    '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
    '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
    '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
    '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
    '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
    '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
    '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
    '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
    '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
    '114131', '311141', '411131', '211412', '211214', '211232', '2331112'];
  const EAN_L = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112'];
  const lw = EAN_L.map((x) => Array.from(x).map(Number));
  bcTables.t = { C128W: C128.map((x) => Array.from(x).map(Number)), EAN_LW: lw, EAN_GW: lw.map((w) => w.slice().reverse()),
    EAN_FIRST: ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'] };
  return bcTables.t;
}
function bcNorm(runs, from, n, modules) {
  let s = 0;
  for (let k = 0; k < n; k++) s += runs[from + k];
  const f = modules / s, out = new Array(n);
  for (let k = 0; k < n; k++) out[k] = runs[from + k] * f;
  return { w: out, unit: s / modules };
}
function bcDist(w, p) { let d = 0; for (let k = 0; k < p.length; k++) d += Math.abs(w[k] - p[k]); return d; }
function bcBest(w, table, first, last) {
  const a = first || 0, b = last === undefined ? table.length - 1 : last;
  let bi = -1, bd = Infinity;
  for (let i = a; i <= b; i++) { const d = bcDist(w, table[i]); if (d < bd) { bd = d; bi = i; } }
  return { i: bi, d: bd };
}
function bc128Text(values) {
  let set = values[0] === 103 ? 'A' : values[0] === 104 ? 'B' : 'C';
  let out = '', shift = false, gs1 = false;
  for (let k = 1; k < values.length; k++) {
    const v = values[k];
    const cur = shift ? (set === 'A' ? 'B' : 'A') : set;
    shift = false;
    if (v === 102) { if (k === 1) gs1 = true; else if (gs1) out += '\x1d'; continue; }
    if (cur === 'C') {
      if (v < 100) out += String(v).padStart(2, '0');
      else if (v === 100) set = 'B';
      else if (v === 101) set = 'A';
      else return null;
      continue;
    }
    if ((cur === 'A' && v === 101) || (cur === 'B' && v === 100)) return null;
    if (v < 96) { out += cur === 'A' ? String.fromCharCode(v < 64 ? v + 32 : v - 64) : String.fromCharCode(v + 32); continue; }
    if (v === 98) { shift = true; continue; }
    if (v === 99) { set = 'C'; continue; }
    if (cur === 'A' && v === 100) { set = 'B'; continue; }
    if (cur === 'B' && v === 101) { set = 'A'; continue; }
  }
  return (gs1 ? ']C1' : '') + out;
}
function bcRead128(runs, quietMin) {
  const T = bcTables();
  for (let i = 1; i + 6 + 7 <= runs.length; i += 2) {
    const st = bcNorm(runs, i, 6, 11);
    if (runs[i - 1] < quietMin * st.unit) continue;
    const s = bcBest(st.w, T.C128W, 103, 105);
    if (s.d > 1.7) continue;
    const values = [s.i];
    let j = i + 6;
    while (j + 7 <= runs.length && values.length < 64) {
      const sp = bcNorm(runs, j, 7, 13);
      if (values.length >= 3 && bcDist(sp.w, T.C128W[106]) < 2.0 && (j + 8 >= runs.length || runs[j + 7] >= 5 * sp.unit)) {
        const body = values.slice(0, -1), check = values[values.length - 1];
        let sum = body[0];
        for (let k = 1; k < body.length; k++) sum += k * body[k];
        if (sum % 103 === check) { const text = bc128Text(body); if (text) return text; }
      }
      const sym = bcNorm(runs, j, 6, 11);
      const b = bcBest(sym.w, T.C128W, 0, 102);
      if (b.d > 2.2) break;
      values.push(b.i);
      j += 6;
    }
  }
  return null;
}
function bcReadEan13(runs, quietMin) {
  const T = bcTables();
  for (let i = 1; i + 59 <= runs.length; i += 2) {
    const g = bcNorm(runs, i, 3, 3);
    if (runs[i - 1] < quietMin * g.unit || Math.max.apply(null, g.w) > 1.6 || Math.min.apply(null, g.w) < 0.5) continue;
    const digits = [];
    let parity = '', okL = true;
    for (let d = 0; d < 6 && okL; d++) {
      const w = bcNorm(runs, i + 3 + d * 4, 4, 7).w;
      const l = bcBest(w, T.EAN_LW), gg = bcBest(w, T.EAN_GW);
      const pick = l.d <= gg.d ? { i: l.i, d: l.d, p: 'L' } : { i: gg.i, d: gg.d, p: 'G' };
      if (pick.d > 1.9) okL = false;
      digits.push(pick.i); parity += pick.p;
    }
    if (!okL) continue;
    const mid = bcNorm(runs, i + 27, 5, 5).w;
    if (mid.some((x) => x < 0.45 || x > 1.7)) continue;
    let okR = true;
    for (let d = 0; d < 6 && okR; d++) {
      const r = bcBest(bcNorm(runs, i + 32 + d * 4, 4, 7).w, T.EAN_LW);
      if (r.d > 1.9) okR = false;
      digits.push(r.i);
    }
    if (!okR) continue;
    const end = bcNorm(runs, i + 56, 3, 3).w;
    if (end.some((x) => x < 0.45 || x > 1.7)) continue;
    if (i + 60 < runs.length && runs[i + 59] < quietMin * g.unit) continue;
    const first = T.EAN_FIRST.indexOf(parity);
    if (first < 0) continue;
    const all = [first].concat(digits);
    let sum = 0;
    for (let k = 0; k < 12; k++) sum += all[k] * (k % 2 ? 3 : 1);
    if ((10 - (sum % 10)) % 10 !== all[12]) continue;
    return all.join('');
  }
  return null;
}
function bcRunsOf(v) {
  const n = v ? v.length : 0;
  if (n < 40) return null;
  let lo = Infinity, hi = -Infinity;
  for (let k = 0; k < n; k++) { if (v[k] < lo) lo = v[k]; if (v[k] > hi) hi = v[k]; }
  if (hi - lo < 40) return null;
  const mid = (lo + hi) / 2, flat = (hi - lo) * 0.3;
  const W = Math.max(12, Math.round(n / 14));
  const th = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    let a = Infinity, b = -Infinity;
    for (let q = Math.max(0, k - W); q <= Math.min(n - 1, k + W); q += 2) { const x = v[q]; if (x < a) a = x; if (x > b) b = x; }
    th[k] = b - a < flat ? mid : (a + b) / 2;
  }
  const runs = [];
  let dark = v[0] < th[0], start = 0;
  if (dark) runs.push(0);
  for (let k = 1; k < n; k++) {
    const d = v[k] < th[k];
    if (d !== dark) {
      const a = v[k - 1] - th[k - 1], b = v[k] - th[k];
      const x = k - 1 + (a === b ? 0.5 : a / (a - b));
      runs.push(Math.max(0.2, x - start));
      start = x; dark = d;
    }
  }
  runs.push(n - start);
  if (runs.length % 2 === 0) runs.push(n);
  return runs;
}
function bcDecodeRuns(runs) {
  if (!runs || runs.length < 30) return null;
  const rev = runs.slice().reverse();
  return bcRead128(runs, 3.5) || bcRead128(rev, 3.5) || bcReadEan13(runs, 3) || bcReadEan13(rev, 3);
}
function bcSampleLine(gray, w, h, x0, y0, x1, y1) {
  const len = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(len);
  if (n < 40) return null;
  const dx = (x1 - x0) / len, dy = (y1 - y0) / len, nx = -dy, ny = dx;
  const out = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    let s = 0;
    for (let o = -1; o <= 1; o++) {
      const x = x0 + dx * k + nx * o, y = y0 + dy * k + ny * o;
      const xi = Math.max(0, Math.min(w - 2, Math.floor(x))), yi = Math.max(0, Math.min(h - 2, Math.floor(y)));
      const fx = Math.max(0, Math.min(1, x - xi)), fy = Math.max(0, Math.min(1, y - yi));
      const p = yi * w + xi;
      s += (gray[p] * (1 - fx) + gray[p + 1] * fx) * (1 - fy) + (gray[p + w] * (1 - fx) + gray[p + w + 1] * fx) * fy;
    }
    out[k] = s / 3;
  }
  return out;
}
function bcClip(w, h, cx, cy, dx, dy) {
  let t0 = -Infinity, t1 = Infinity;
  const ax = [[cx, dx, w - 1], [cy, dy, h - 1]];
  for (let k = 0; k < 2; k++) {
    const p = ax[k][0], d = ax[k][1], max = ax[k][2];
    if (Math.abs(d) < 1e-9) { if (p < 0 || p > max) return null; continue; }
    let a = (0 - p) / d, b = (max - p) / d;
    if (a > b) { const t = a; a = b; b = t; }
    t0 = Math.max(t0, a); t1 = Math.min(t1, b);
  }
  return t1 - t0 > 40 ? [cx + dx * t0, cy + dy * t0, cx + dx * t1, cy + dy * t1] : null;
}
function bcDecodeGray(gray, w, h, quick) {
  const votes = {};
  const angles = quick ? [0, 90, 8, -8] : [0, 90, 8, -8, 82, 98, 18, -18, 30, -30, 60, 120];
  const offsets = quick ? [0, -0.08, 0.08, -0.16, 0.16, -0.25, 0.25] : [0, -0.06, 0.06, -0.12, 0.12, -0.18, 0.18, -0.25, 0.25, -0.32, 0.32, -0.4, 0.4];
  let bestKey = null;
  for (const deg of angles) {
    const a = (deg * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a);
    const span = Math.abs(dx) > Math.abs(dy) ? h : w;
    for (const o of offsets) {
      const seg = bcClip(w, h, w / 2 - dy * o * span, h / 2 + dx * o * span, dx, dy);
      if (!seg) continue;
      const hit = bcDecodeRuns(bcRunsOf(bcSampleLine(gray, w, h, seg[0], seg[1], seg[2], seg[3])));
      if (!hit) continue;
      votes[hit] = (votes[hit] || 0) + 1;
      if (votes[hit] >= (quick ? 2 : 3)) return hit;
      if (!bestKey || votes[hit] > votes[bestKey]) bestKey = hit;
    }
  }
  return quick ? null : bestKey;
}
function bcGray(ctx, w, h) {
  const px = ctx.getImageData(0, 0, w, h).data;
  const gray = new Float32Array(w * h);
  for (let k = 0, p = 0; k < gray.length; k++, p += 4) gray[k] = 0.299 * px[p] + 0.587 * px[p + 1] + 0.114 * px[p + 2];
  return gray;
}
async function bcReadImage(file) {
  // a photo or image file -> the barcode text in it (BarcodeDetector first where the browser has one)
  let bmp;
  try { bmp = await createImageBitmap(file); } catch (e) {
    const url = URL.createObjectURL(file);
    const img = new Image(); img.src = url; await img.decode(); bmp = img;
  }
  if (typeof window !== 'undefined' && window.BarcodeDetector) {
    try { const r = await new window.BarcodeDetector().detect(bmp); if (r && r.length) return r[0].rawValue; } catch (e) {}
  }
  const sw = bmp.naturalWidth || bmp.width, sh = bmp.naturalHeight || bmp.height;
  const tries = [Math.min(1, 1600 / Math.max(sw, sh)), Math.min(1, 900 / Math.max(sw, sh))];
  for (const sc of tries) {
    const w = Math.max(1, Math.round(sw * sc)), h = Math.max(1, Math.round(sh * sc));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(bmp, 0, 0, w, h);
    const hit = bcDecodeGray(bcGray(g, w, h), w, h, false);
    if (hit) return hit;
  }
  return null;
}
