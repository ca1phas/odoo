function POSTerminal({ value, onChange, disabled, formData, env, currentControl }) {
  // The till's register: the custom field "Terminal Cashier Screen" of POS System. It runs in the browser, in Nocoly's
  // same-origin /freefield iframe, and reads and writes records through the parent page's mdyAPI as the signed-in user.
  // Keep this component as the first declaration in the script: the runtime renames the first declared name to FreeField.
  // Its sums (taxes, prices, rounding, discounts) are the functions of sums.js, joined in behind it with basics.js (small
  // helpers) and details.js (the session's sales report). Change them in the
  // repository only (nocoly/build/till, saved by till.py `code`); notes: nocoly/worksheets/54-pos-register.md.
  //
  // Every worksheet, field, option and button this screen touches is named here and nowhere else; till.py `check` compares them
  // with the live app.
  const W = {
    sessions: '6ad9aacbcf181d9d863397cc', configs: '6ad9aab28b55cec05721f228', methods: '6ad9aa9f021d1ae0606ccf5b',
    variants: '6aa90c161204328eb1af1b82', products: '6aa8ea0c4a22ad87b728cf0b', taxes: '6aad1034805aef703286ac2f',
    contacts: '6aa8a3b34a22ad87b728c4fe', orders: '6ad9d4a58b55cec05721fde6', lines: '6ad9d4bfcf181d9d8633a2aa',
    payments: '6ad9d4d8fe0c0b51fb8e347c', presets: '6adaee45cf181d9d8633c39c', combos: '6adaf89a8b55cec057221db5',
    comboItems: '6adaf8aa021d1ae0606cf66c', packLots: '6adaffb2021d1ae0606cf78b', lots: '6ac3227691143e1169ecc09f',
    rules: '6abd1f790e590eb436fdd8af', categs: '6aaa60e17d58b0f44930f052', workbench: '6ae057d18b55cec05722b722',
    quants: '6ac323b20e590eb436fe2e1c', pricelists: '6abd1f7791143e1169ec64d0', roundings: '6b2ad9944c38d63d3e7f57ee',
    companies: '6ad980d7021d1ae0606cc6d8', opTypes: '6ac3228791143e1169ecc0aa', locations: '6ac322810e590eb436fe2d65',
    tabs: '6adaee1d021d1ae0606cf5d1', cashMoves: '6b110da7e65be97d2480a913', counts: '6b18f1af6833155b66a4ccff',
    coins: '6adaee298b55cec057221cf9', notes: '6adaee36cf693fce891ad85d', values: '6b2a00a260452c88e554e886',
    countries: '6aacb572805aef7032869637', states: '6aace374805aef7032869ec9',
    packs: '6b29e14f60452c88e554dc77', units: '6aa8d14d4a73a3142152d3f6',
  };
  // the letters in front say whose field it is: wb POS System, cfg POS Configs, ses Sessions, pm Payment Methods, v Product Variants,
  // p Products, t Taxes, c Contacts, cat Product Categories, o POS Orders, l POS Order Lines, py POS Payments, pr POS Presets, cb and ci
  // Combos and their items, pl Pack Operation Lots, lot Lots, r Price Rules, q Stock, li Pricelists, rm Rounding Methods, co Companies,
  // op Operation Types, loc Locations, tab POS Categories, cm Cash Moves, ct Counted by Method, bill Coins & Bills, nt POS Notes, cy Countries, st States, pb Packaging Barcodes, un Units & Packagings
  const F = {
    pbCode: '6b29e1503c113f17705ec551', pbUnit: '6b29e1504c38d63d3e7e70d9', pbProduct: '6b29e1504c38d63d3e7e70db', unSize: '6aa8d19a4a22ad87b728cb79', pUnit: '6aa8ea304720c515252be609',
    wbConfig: '6ae057d2cf693fce891b8b4a', wbCustomer: '6ae057d2cf693fce891b8b4f', wbPreset: '6ae057d2cf693fce891b8b52',
    wbName: '6ae057d2cf693fce891b8b48', wbStatus: '6ae057d2cf693fce891b8b49', wbSession: '6ae057d2cf693fce891b8b4c',
    wbCurRef: '6ae057d2cf693fce891b8b51', wbLast: '6ae057d2cf693fce891b8b54', wbCount: '6ae057d2cf693fce891b8b55',
    wbTotal: '6ae057d2cf693fce891b8b56', wbCart: '6ae057d2cf693fce891b8b57', wbParked: '6ae057d2cf693fce891b8b58',
    cfgName: '6ad9aab2fe0c0b51fb8e2607', cfgCompany: '6ad9aab2fe0c0b51fb8e2608', cfgMethods: '6ad9aab2fe0c0b51fb8e260c',
    cfgFeeProduct: '6aeb10edcf181d9d8636a38b', cfgActive: '6ad9aab2fe0c0b51fb8e260f', cfgSession: '6ad9aae48b55cec05721f25d', cfgHeader: '6b14c238a62994a5e397ac55', cfgFooter: '6b14c238a62994a5e397ac56',
    cfgOpType: '6adaffef021d1ae0606cf798', cfgMaxOn: '6b110d3d6833155b66a35ad7', cfgMax: '6b110d3d6833155b66a35ad8',
    cfgPosition: '6b2ad9e8ee32e0febcf089be', cfgRoundOn: '6b2ad9e8ee32e0febcf089c0', cfgRound: '6b2ad9e8ee32e0febcf089c1',
    cfgRoundCash: '6b2ad9e8ee32e0febcf089c3', cfgLists: '6b2ae201ee32e0febcf08ae3', cfgList: '6b2ae201ee32e0febcf08ae5',
    cfgLimit: '6b2ae201ee32e0febcf08ae7', cfgTabs: '6b2ae201ee32e0febcf08ae8', cfgPriceControl: '6b2ae201ee32e0febcf08aea',
    cfgTipOn: '6b2b5f353c113f177060e03e', cfgTip: '6b2b5f353c113f177060e03f',
    cfgDiscOn: '6b2ae201ee32e0febcf08aeb', cfgDiscProduct: '6b2ae201ee32e0febcf08aec', cfgDiscPct: '6b2ae201ee32e0febcf08aee',
    sesName: '6ad9aacb8b55cec05721f232', sesConfig: '6ad9aacb8b55cec05721f233', sesState: '6ad9aacb8b55cec05721f236',
    sesCount: '6adae87f021d1ae0606cf4ec', sesTotal: '6adae87f021d1ae0606cf4ed', sesOpening: '6ad9aacb8b55cec05721f239',
    sesOpeningNote: '6ad9aacb8b55cec05721f23a', sesOpeningExpected: '6b110d49e65be97d2480a901', sesCounted: '6ad9aacb8b55cec05721f23b',
    sesNote: '6ad9aacb8b55cec05721f23c', sesExpected: '6adae8848b55cec057221c86', sesCash: '6adae87f021d1ae0606cf4ef',
    sesChange: '6ae98f628b55cec05723c524', sesIn: '6b110dc37b41a95eb71ff790', sesOut: '6b110dc37b41a95eb71ff791',
    sesUser: '6ad9aacb8b55cec05721f235', sesStart: '6ad9aacb8b55cec05721f237', sesStop: '6ad9aacb8b55cec05721f238',
    pmName: '6ad9aa9fcf181d9d8633979c', pmType: '6ad9aa9fcf181d9d8633979d', pmSeq: '6ad9aa9fcf181d9d8633979e',
    pmActive: '6ad9aa9fcf181d9d8633979f',
    vCode: '6aa90c161204328eb1af1b83', vBarcode: '6aa90c161204328eb1af1b84', vActive: '6aa90c69f363582dd37a622e',
    vTmpl: '6aa90c7d4a22ad87b728e9f0', vDisplay: '6aa90cd04720c515252bf923', vSale: '6aa90d9c4720c515252bf93c',
    vCost: '6aa90c69f363582dd37a6229', vPrice: '6aa90c9f4a22ad87b728e9fc', vExtra: '6b2a0107ee32e0febcefb122',
    vValues: '6b2a0106ee32e0febcefb11a', vText: '6ab343927d58b0f4498fd58e', tvAttr: '6b2a00a660452c88e554e89f', tvSeq: '6b2a00a4ee32e0febcefb0a7',
    pName: '6aa8ea0c4a22ad87b728cf0c', pType: '6aa8ea161204328eb1af1017', pPrice: '6aa8ea161204328eb1af1018',
    pActive: '6aa8ea161204328eb1af1021', pCateg: '6aaa612ee43d174ab374a1e5', pTaxes: '6aad156dbd43f55762c758c2',
    pTrack: '6ac668b35e337edf2bf21647', pCost: '6aa8ea161204328eb1af1019', pTill: '6b2ae2003c113f17705fad22',
    pTabs: '6b2ae2003c113f17705fad23', pCombos: '6b2b9296bb0a1fd6d9c457a1',
    tName: '6aad104e7d58b0f4493141f9', tKind: '6aad104e7d58b0f4493141fb', tAmount: '6aad104e7d58b0f4493141fc',
    tSeq: '6aad104e7d58b0f4493141fe', tIncluded: '6aad104e7d58b0f449314205', tActive: '6aad104e7d58b0f449314208',
    tPositions: '6ac33be4896787ba36304d25', tReplaces: '6ac33be4896787ba36304d27',
    cName: '6aa8a3b34a22ad87b728c4ff', cPhone: '6aa8a452f363582dd37a50da', cEmail: '6aa8a452f363582dd37a50d9',
    cPricelist: '6abd23f80e590eb436fdd8de', cPosition: '6ac33ecc0e590eb436fe32bb', cVat: '6aa8a452f363582dd37a50df',
    cStreet: '6aa8a452f363582dd37a50e2', cStreet2: '6aa8a452f363582dd37a50e3', cCity: '6aa8a452f363582dd37a50e4', cZip: '6aa8a452f363582dd37a50e6',
    cState: '6aace6c3e54d2a34fa4e530c', cCountry: '6aacb7e2e54d2a34fa4e42a4', cyName: '6aacb572805aef7032869638', cyCode: '6aacb5ba7d58b0f449312e3d',
    stName: '6aace374805aef7032869eca', stCountry: '6aace384bd43f55762c74891',
    cIdType: '6ad981f2fe0c0b51fb8e198f', cIdNumber: '6ad981f2fe0c0b51fb8e1990', cAddressType: '6aa8a452f363582dd37a50de',
    cParent: '6aa8a452f363582dd37a50db', cActive: '6aa8a452f363582dd37a50f1', cOwes: '6b2af1384c38d63d3e7f5c92', cLimit: '6b2ad20e60452c88e555b8e1',
    catParent: '6aaa62f67d58b0f44930f094',
    oName: '6ad9d4a68b55cec05721fdf0', oSession: '6ad9d4a68b55cec05721fdf1', oPartner: '6ad9d4a68b55cec05721fdf3',
    oDate: '6ad9d4a68b55cec05721fdf5', oUser: '6ad9d4a68b55cec05721fdf6', oState: '6ad9d4a68b55cec05721fdf7',
    oCompany: '6ad9d4a68b55cec05721fdf8', oNote: '6ad9d4a68b55cec05721fdfa', oInternal: '6ad9d4a68b55cec05721fdfb',
    oPreset: '6adaee72fe0c0b51fb8e5483', oTotal: '6ad9d4f8021d1ae0606cd7bb', oChange: '6ae9d8a3cf693fce891ca7d3',
    oRefundOf: '6ae993d1cf181d9d86356ac4', oRefundable: '6ae9da43fe0c0b51fb900ac8', oPosition: '6b2ad9e7ee32e0febcf089b1',
    oRounding: '6b2ad9e7ee32e0febcf089b3', oPricelist: '6b2ae203bb0a1fd6d9c2355d', oToInvoice: '6b2ae203bb0a1fd6d9c2355f',
    oInvoice: '6b14c218e65be97d24815c16', oInvoiced: '6b14c218e65be97d24815c18', oTogether: '6b14c218e65be97d24815c19', oMessage: '6b14c218e65be97d24815c1b', oSent: '6b17fdc0e65be97d2481eccd', oShop: '6b17fdc0e65be97d2481eccb',
    oCode: '6b2b41feee32e0febcf1539c', oEmail: '6b2b5f38bb0a1fd6d9c36391', oMailed: '6b2b5f38bb0a1fd6d9c36392', lCustomerNote: '6b2b5f334c38d63d3e80899c', lCost: '6b2b7be73c113f1770616b6d',
    lOrder: '6ad9d4bfcf181d9d8633a2b5', lProduct: '6ad9d4bfcf181d9d8633a2b7', lPrice: '6ad9d4bfcf181d9d8633a2b9',
    lQty: '6ad9d4bfcf181d9d8633a2ba', lDisc: '6ad9d4bfcf181d9d8633a2bb', lTax: '6ad9d4bfcf181d9d8633a2bc',
    lTaxRate: '6ad9d4cdfe0c0b51fb8e346b', lNote: '6ad9d4bfcf181d9d8633a2be', lName: '6ad9d4bfcf181d9d8633a2b4',
    lComboParent: '6adaf90dcf181d9d8633c436', lComboItem: '6adaf90dcf181d9d8633c438', lIsComboParent: '6adaf90dcf181d9d8633c43a',
    lRefunded: '6ae993d4cf693fce891c9aa8', lRefundable: '6ae9da3bcf693fce891ca817', lTaxes: '6b2ad9c44c38d63d3e7f57fc',
    lTaxIds: '6b2ad9c44c38d63d3e7f57fe', lRate: '6b2ad9c44c38d63d3e7f57ff', lRateIn: '6b2ad9c44c38d63d3e7f5800',
    lCateg: '6b2abdd04c38d63d3e7f4dbb', lPlace: '6b2b97423c113f177061ddad', lSub: '6ad9d4cdfe0c0b51fb8e346c', lTaxSum: '6ad9d4cdfe0c0b51fb8e346d', lTotal: '6ad9d4cdfe0c0b51fb8e346e',
    pyOrder: '6ad9d4d8cf693fce891ab866', pyMethod: '6ad9d4d8cf693fce891ab868', pyAmount: '6ad9d4d8cf693fce891ab86a',
    pyDate: '6ad9d4d8cf693fce891ab86b', pyUser: '6ad9d4d8cf693fce891ab86c', pySession: '6adae743cf181d9d8633c2c3', pyType: '6adae7a9021d1ae0606cf4d9',
    prName: '6adaee45cf693fce891ad87d', prReturn: '6adaee45cf693fce891ad87e', prIdent: '6adaee45cf693fce891ad87f',
    prFee: '6adaee45cf693fce891ad880', prFeeType: '6adaee45cf693fce891ad881', prFeeAmt: '6adaee45cf693fce891ad882',
    prConfigs: '6adaee45cf693fce891ad886', prPricelist: '6b2ae20260452c88e555beeb', prPosition: '6b2ae20260452c88e555beed',
    prTimed: '6adaee45cf693fce891ad883', prSlots: '6adaee45cf693fce891ad884', prEvery: '6adaee45cf693fce891ad885', prDays: '6b2e148ebb0a1fd6d9c6d2d7',
    prFrom: '6b2e148ebb0a1fd6d9c6d2d8', prTo: '6b2e148ebb0a1fd6d9c6d2d9', oTime: '6b2e14913c113f1770642eac',
    cbName: '6adaf89a8b55cec057221dbf', cbSeq: '6adaf89a8b55cec057221dc0', cbMax: '6adaf89a8b55cec057221dc3',
    cbFree: '6adaf89a8b55cec057221dc2', cbUpsell: '6adaf89a8b55cec057221dc4', cbPrice: '6b2b92923c113f177061d406',
    ciCombo: '6adaf8aacf693fce891ad920', ciProduct: '6adaf8aacf693fce891ad922',
    ciExtra: '6adaf8aacf693fce891ad924',
    plName: '6adaffb2cf693fce891ada5c', plLine: '6adaffb2cf693fce891ada5d', plProduct: '6adaffb2cf693fce891ada5f',
    plLot: '6adaffb2cf693fce891ada61', plQty: '6adaffb2cf693fce891ada63', plOrder: '6adaffea8b55cec057221ed5',
    lotName: '6ac322ae6f62fbbb4fe6e61f', lotProduct: '6ac327550e590eb436fe2f76', lotActive: '6ac322ae6f62fbbb4fe6e623',
    lotExpiry: '6ac322ae6f62fbbb4fe6e625',
    rCompute: '6abd21b591143e1169ec64db', rFixed: '6abd21b591143e1169ec64dc', rDisc: '6abd21b591143e1169ec64dd',
    rMarkup: '6abd21b591143e1169ec64de', rBase: '6abd21b591143e1169ec64df', rRound: '6abd21b591143e1169ec64e0',
    rExtra: '6abd21b591143e1169ec64e1', rMinMargin: '6abd21b591143e1169ec64e2', rMaxMargin: '6abd21b591143e1169ec64e3',
    rMinQty: '6abd21b591143e1169ec64e4', rStart: '6abd21b591143e1169ec64e5', rEnd: '6abd21b591143e1169ec64e6',
    rNo: '6abd21b591143e1169ec64e7', rCateg: '6abd21b90e590eb436fdd8b9', rTmpl: '6abd21b90e590eb436fdd8bb',
    rVariant: '6abd21b90e590eb436fdd8bd', rBasePl: '6abd21b90e590eb436fdd8bf', rPricelist: '6abd220d5e337edf2bf15940',
    qProduct: '6ac3276091143e1169ecc22d', qLot: '6ac3276091143e1169ecc227', qQty: '6ac323b70e590eb436fe2e28',
    qUsage: '6ac3cb640e590eb436fe40e7', qPath: '6afbc9647b4a28f4aa6763f7',
    liName: '6abd1f7791143e1169ec64d1', liActive: '6abd210b5e337edf2bf15932', liStatus: '6abfae235e337edf2bf19c48',
    liSeq: '6abd210b5e337edf2bf15931', liCurrency: '6b2ad6a04c38d63d3e7f5540',
    rmName: '6b2ad995bb0a1fd6d9c233ae', rmStep: '6b2ad996bb0a1fd6d9c233b8', rmHow: '6b2ad996bb0a1fd6d9c233b9',
    coName: '6ad980d7021d1ae0606cc6d9', coLogo: '6b2a82974c38d63d3e7f4178', coWebsite: '6b2a82974c38d63d3e7f417b',
    coVat: '6ad98204cf181d9d86338d9d', coSst: '6ad98204cf181d9d86338da2', coPhone: '6ad98204cf181d9d86338da4',
    coEmail: '6ad98204cf181d9d86338da5', coAddress: '6b2a82993c113f17705f93ae', coRegistration: '6b2a82993c113f17705f93af',
    coSelf: '6b2b42004c38d63d3e80256f', coPage: '6b2b42004c38d63d3e802570',
    opSource: '6ac327605e337edf2bf1bfee', locPath: '6ac322a50e590eb436fe2d77',
    tabName: '6adaee1dcf181d9d8633c37c', tabSeq: '6adaee1dcf181d9d8633c37d', tabParent: '6adaee1dcf181d9d8633c37e',
    tabActive: '6adaee1dcf181d9d8633c380', tabColor: '6b2ae1ffee32e0febcf08ae1',
    cmSession: '6b110dae7b41a95eb71ff786', cmType: '6b110dae7b41a95eb71ff788', cmAmount: '6b110dae7b41a95eb71ff789',
    cmReason: '6b110da7e65be97d2480a914',
    ctSession: '6b18f1c37b41a95eb7215a1f', ctName: '6b18f1af6833155b66a4cd00', ctExpected: '6b18f1b6e65be97d24822368',
    billName: '6adaee29fe0c0b51fb8e5467', billValue: '6adaee29fe0c0b51fb8e5468', billConfigs: '6adaee29fe0c0b51fb8e5469',
    ntText: '6adaee36cf693fce891ad868', ntSeq: '6adaee36cf693fce891ad869', ntConfigs: '6adaee36cf693fce891ad86b',
    ctCounted: '6b18f1b6e65be97d24822369', ctMethod: '6b18f1b6e65be97d24822366',
  };
  const K = {
    sesOpening: 'ab9d3a90-45c9-4508-b444-6922c05130b9', sesInProgress: '6d774597-6396-4d6e-9640-ee4fe3cd1ac6',
    sesClosing: '9696c732-9a76-476c-bfb8-f591cad6e04d', sesClosed: 'f409dc63-2a41-45f6-97d2-7b180c0f755d',
    oNew: 'b73e3f4d-9bc6-4012-8061-3d36df953cff', oPaid: '33b849b3-2374-43a8-a253-f34446a64f47',
    oPosted: '06ac3f60-8ac2-496d-98e7-d994a578666b', oCancelled: '36e1fd7e-e1fa-4ef8-903f-4a5c76a98daa',
    oToInvoice: 'b7c1d2e3-2e2e-4f00-9a01-7e1f0c7e2e01',
    oAtLhdn: '63c70cae-f8ce-5fd2-bf01-0c98683f1583', oValid: '9602f31f-1a36-50a4-ac7a-8ad347fbaedd', oRejected: 'af053ce7-5baf-5d40-9c56-6afe6d7f9a92',
    pCombo: '7be25a99-cd29-4d30-a0bd-7fe88692267c', pSerial: '6b007aa7-9beb-499b-a879-34994f220fdf', pLots: 'd36d1a50-fe71-4740-bb56-f0cea3a35b7b',
    pmCash: 'af7ae9dd-0516-42fd-9c5b-c8d566c4987e', pmAccount: '3ae16abc-ebf9-4f9f-b5e7-c4b85f44bade',
    prFeePct: '4f0c2fad-6d8d-4fe6-8203-041803c46cd4', prNameOnly: '6ac8dc84-40c7-4ff6-9bdc-90ecf6928a31',
    prAddress: 'ada353bb-2f39-4c57-9a9b-e0595387cce1',
    days: ['87bf62f2-04ff-4bc7-854d-d0ec90b4aae3', '7cdfb8e7-0be7-4d7c-afaa-d329f0749f43', '8da89220-ea02-456c-a26a-2adde03afadd', '53990d0a-a8b0-4081-8249-e87a32618330', // Monday to Thursday
      'be0838cd-21db-457e-b57b-aa9d8297d7b4', 'c9c9e160-b2ec-48d6-97c2-f716f5a21202', '5a62809a-a404-4cca-97ec-b9abab48dab2'],                                      // Friday to Sunday
    tPercent: 'a7101f45-bf00-4b19-98bd-08c62094258a', tIncluded: 'f08a0df2-5a27-4a5d-a05d-3cdf35cf1553',
    rDiscount: '9d95eb54-dfe1-410b-a513-32963b60ffb7', rSurcharge: '40d29df9-471d-447e-bc9b-720a58438316',
    rFixed: 'ddd0ab60-6b1e-4546-ba03-fc5842f68b7d', rBaseCost: '728a7720-b1c1-494f-a4c7-54fc0c4e6d0f',
    rBaseOther: '79ae8927-49f8-4a4f-9cc0-4dccd166fd71', liLoop: '39d683dc-7292-4fa2-a86b-25c7c0551902',
    rmUp: '162e0634-00e1-5cf8-a645-dc66e2e2b128', rmDown: '113abac0-c726-5826-b3da-830f57f19eb4',
    wbOpen: '56d6f668-09db-4953-9d3c-d79f62109d66', wbBusy: '31088e67-b16f-4c09-bfec-6d51727abda2',
    wbClosed: 'd5fb895a-ae69-4601-bca7-42c49f3a2c8f', qInternal: '0dd190ef-13b5-416f-8ef0-cb9345fcdb6c',
    cmIn: '9d0f3c1e-52a7-5b1c-8d41-2f6a0c7e1b01', cmOut: '9d0f3c1e-52a7-5b1c-8d41-2f6a0c7e1b02',
    cContact: '348478e3-7d31-4365-9565-842779f962c6', cMyKad: '2b51b00a-2da2-4369-a1b8-de8fc2751ae9',
    cBrn: '6b509e38-3ef5-4846-89b0-b24a8a6250e7', cPassport: '2664ff14-3305-4607-8d50-1ecd8d18d6e7', cArmy: '087fdbfa-8d7c-4ad3-91ef-7fcb22d36362',
  };
  // buttons pressed from here: Open Session (POS Configs); Confirm Opening, Close & Reconcile, Accept Difference & Close, Cancel Session (Sessions);
  // Invoice, Send Receipt (POS Orders)
  const B = {
    open: '6ad9ab1dfe0c0b51fb8e2656', confirm: '6ad9aaf78b55cec05721f26a', close: '6adae8d2021d1ae0606cf4fe',
    accept: '6b110f28050e3b2a11ce1885', cancel: '6b111004e65be97d2480a96f',
    invoice: '6b14c4a2a62994a5e397ac59', mail: '6b2b5f4abb0a1fd6d9c3639d',
  };

  const fd = formData || {};
  const [till, setTill] = useState({});                                         // the terminal's own record: a list may hide its fields from the form
  const fval = (id) => (fd[id] && fd[id].value) || till[id] || '';
  const recordId = (fd.rowid && fd.rowid.value) || '';
  const configId = one(fval(F.wbConfig));
  const wbCustomer = rel(fval(F.wbCustomer))[0] || null;
  const wbPresetId = one(fval(F.wbPreset));
  const readOnly = !!(disabled || (env && env.isDisabled));

  const [boot, setBoot] = useState({ loading: true, error: '' });
  const [shop, setShop] = useState(null);                                       // everything `load` read
  const [session, setSession] = useState(null);                                 // {id, name, state, count, total}
  const [cart, setCart] = useState([]);
  const [refundOf, setRefundOf] = useState(null);                               // {id, name, sent: on MyInvois, position, list, discounts}
  const [discount, setDiscount] = useState(null);                               // on the whole sale: {value, type: 'percent' | 'fixed'}
  const [listPick, setListPick] = useState(null);                               // a price list the cashier chose; null: none chosen
  const [sel, setSel] = useState(null);
  const [mode, setMode] = useState('qty');
  const [buf, setBuf] = useState('');
  const [tab, setTab] = useState('');
  const [search, setSearch] = useState('');
  const [customer, setCustomer] = useState(null);
  const [presetId, setPresetId] = useState('');
  const [time, setTime] = useState('');                                         // when the order must be ready, 'YYYY-MM-DD HH:MM': a preset with orders by time asks for it
  const [screen, setScreen] = useState('products');
  const [pays, setPays] = useState([]);
  const [paySel, setPaySel] = useState(null);
  const [payBuf, setPayBuf] = useState('');
  const [note, setNote] = useState('');
  const [toInvoice, setToInvoice] = useState(false);
  const [busy, setBusy] = useState('');
  const [result, setResult] = useState(null);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');
  const [parked, setParked] = useState([]);
  const [started, setStarted] = useState(false);
  const [width, setWidth] = useState(1200);
  const [side, setSide] = useState('products');                                 // a narrow screen shows one half at a time: 'products' | 'order'
  const [making, setMaking] = useState([]);                                     // orders whose invoice is being made while the next one is rung up
  const [told, setTold] = useState([]);                                         // what went wrong after the cashier went on: it stays until it is read
  const scanRef = useRef({ buf: '', t: 0 });
  const wbRef = useRef({ status: '', cart: '' });
  const placesRef = useRef({ countries: null, states: {} });                      // for the address of a customer
  const shownRef = useRef('');                                                  // the order whose receipt is on the screen
  const whoRef = useRef('');                                                    // the customer asked for last: an earlier answer that comes late is dropped
  const cartKey = 'pos-cart-' + (recordId || 'new');
  const undoKey = 'pos-undo-' + (recordId || 'new'), parkKey = 'pos-parked-' + (recordId || 'new');
  const me = (window.parent && window.parent.md && window.parent.md.global && window.parent.md.global.Account) || {};

  useEffect(() => {
    const f = () => setWidth(window.innerWidth || 1200);
    f(); window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  // The terminal's record is read first; then the order that was left on the screen comes back, or a new one starts as the terminal says.
  useEffect(() => {
    if (!recordId) { setTill({ read: true }); return; }
    detail(W.workbench, recordId).then((d) => { setTill({ ...d, read: true }); setParked(kept(parkKey) || json(d[F.wbParked], []) || []); }).catch(() => setTill({ read: true }));
  }, [recordId]);
  useEffect(() => {
    if (!till.read) return;
    const c = kept(cartKey);
    if (!started && c && Array.isArray(c.cart) && c.cart.length) {
      setCart(c.cart); setRefundOf(c.refundOf || null); setDiscount(c.discount || null); setPresetId(c.presetId || ''); setTime(c.time || ''); setNote(c.note || '');
      if (c.customer) loadCustomer(c.customer.id, c.customer.name);
      setListPick(c.listPick === undefined ? null : c.listPick);
    } else if (!cart.length) freshOrder();
    setStarted(true);
  }, [till.read, fval(F.wbCustomer), wbPresetId]);
  useEffect(() => { if (started) keep(cartKey, { cart, refundOf, discount, presetId, time, note, listPick, customer: customer && { id: customer.id, name: customer.name } }); }, [started, cart, refundOf, discount, presetId, time, note, listPick, customer]);
  const ready = !!configId || !!till.read;
  useEffect(() => { if (ready) load(); }, [configId, ready]);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(''), 3500); return () => clearTimeout(t); } }, [toast]);
  // The terminal record's own fields follow the screen, a moment later.
  useEffect(() => {
    if (!recordId || readOnly || boot.loading) return undefined;
    const t = setTimeout(() => {
      const status = !selling ? K.wbClosed : cart.length ? K.wbBusy : K.wbOpen;
      const text = cart.length ? JSON.stringify({ refundOf: refundOf ? refundOf.name : '', lines: goods.map((l) => ({ product: l.name, qty: l.qty, price: l.price, disc: l.disc, lots: (l.lots || []).map((x) => x.name) })) }) : '';
      const todo = [];
      if (status !== wbRef.current.status) todo.push(ctl(F.wbStatus, 11, JSON.stringify([status])));
      if (text !== wbRef.current.cart) todo.push(ctl(F.wbCart, 2, text));
      if (!todo.length) return;
      wbRef.current = { status, cart: text };
      updateWb(todo);
    }, 1500);
    return () => clearTimeout(t);
  }, [cart, session, boot.loading]);

  // ---------- reading and writing ----------
  async function api(action, params) {
    const P = window.parent;
    if (!P || typeof P.mdyAPI !== 'function') throw new Error('Open this record inside Nocoly to use the cashier screen.');
    return P.mdyAPI('Worksheet', action, params);
  }
  const called = (id) => (Object.keys(W).find((k) => W[k] === id) || id).replace(/([A-Z])/g, ' $1').toLowerCase();
  const refused = (what, id, r) => new Error(r && r.resultCode === 7 ? 'You do not have the right to do this (' + called(id) + '). Ask an administrator.' : what + ' ' + called(id) + ' failed (code ' + (r && r.resultCode) + ').');
  // Every record with every field: getType 7 is what the form's own record picker asks for. The plain list leaves fields out.
  async function rows(worksheetId, filterControls, keyWords, most) {
    // the word search looks at five words at most: the words after them are looked for among the records that the first five bring
    const words = String(keyWords || '').split(/\s+/).filter(Boolean);
    if (words.length > 5) {
      const first = await rows(worksheetId, filterControls, words.slice(0, 5).join(' '));
      return first.length ? rows(worksheetId, [{ controlId: 'rowid', dataType: 2, spliceType: 1, filterType: 2, values: first.map((r) => r.rowid) }], words.slice(5).join(' '), most) : [];
    }
    let out = [], page = 1;
    while (page < 21) {
      const r = await api('GetFilterRows', { worksheetId, pageSize: most || 500, pageIndex: page, searchType: 1, status: 1, getType: 7, keyWords: keyWords || '',
        filterControls: filterControls || [], sortControls: most ? [{ controlId: 'ctime', datatype: 16, isAsc: false }] : [] });
      if (!r || r.resultCode !== 1) throw refused('Reading', worksheetId, r);
      out = out.concat(r.data || []);
      if (most || !r.data || r.data.length < 500) break;
      page++;
    }
    return out;
  }
  const relEq = (controlId, id) => [{ controlId, dataType: 29, spliceType: 1, filterType: 24, values: Array.isArray(id) ? id : [id] }];
  const optEq = (controlId, option) => [{ controlId, dataType: 11, spliceType: 1, filterType: 2, values: [option] }];
  async function record(worksheetId, rowId) {
    const r = await api('GetRowDetail', { worksheetId, rowId, getType: 1 });
    return { row: r && r.resultCode === 1 ? json(r.rowData, {}) || {} : {}, allowEdit: !!(r && r.allowEdit) };
  }
  async function detail(worksheetId, rowId) { return (await record(worksheetId, rowId)).row; }
  async function add(worksheetId, controls) {
    const r = await api('AddWorksheetRow', { worksheetId, rowStatus: 1, receiveControls: controls.filter(Boolean),
      pushUniqueId: (window.parent.md && window.parent.md.global.Config.pushUniqueId) || '' });
    if (!r || r.resultCode !== 1 || !r.data || !r.data.rowid) throw refused('Saving to', worksheetId, r);
    return r.data;
  }
  async function update(worksheetId, rowId, controls, more) {
    const r = await api('UpdateWorksheetRow', { worksheetId, rowId, newOldControl: controls, ...(more || {}) });
    if (!r || r.resultCode !== 1) throw refused('Saving to', worksheetId, r);
    return r.data;
  }
  // A button of the record, pressed with what its form asks for.
  const press = (worksheetId, rowId, btnId, controls) => update(worksheetId, rowId, controls || [], { btnId, btnWorksheetId: worksheetId, btnRowId: rowId, btnRemark: '', noAlert: true });
  async function updateWb(controls) { try { await update(W.workbench, recordId, controls); } catch (e) { /* the sale does not wait for it */ } }

  async function load() {
    setBoot({ loading: true, error: '' });
    try {
      if (!configId) throw new Error('Pick a POS Configuration on this terminal record first.');
      const { row: cfg, allowEdit: manager } = await record(W.configs, configId);
      if (!cfg.rowid) throw new Error('The linked POS Configuration was not found or you cannot see it.');
      const on = (id) => cfg[id] === '1';
      if (!on(F.cfgActive) && !one(cfg[F.cfgSession])) throw new Error('The shop ' + cfg[F.cfgName] + ' is switched off. Tick Active on its Point of Sale to sell here again.');
      const none = () => [], unread = [];                                        // unread: what this person may not read, and what that leaves out
      const look = async (ws, id, what) => { if (!id) return {}; const d = await detail(ws, id).catch(() => ({})); if (!d.rowid && !unread.includes(what)) unread.push(what); return d; };
      const PACKS = 'the barcodes of packs, so a pack cannot be scanned';
      const PLACE = "this shop's stock location, so serial numbers of other shops are offered too";
      const [pms, vars, prods, taxRows, ctcs, prs, cbs, cis, rls, cats, tabRows, listRows, company, rounding, opType, coinRows, noteRows, valueRows, packRows, unitRows] = await Promise.all([
        rows(W.methods), rows(W.variants), rows(W.products), rows(W.taxes), rows(W.contacts), rows(W.presets), rows(W.combos), rows(W.comboItems),
        rows(W.rules), rows(W.categs), rows(W.tabs).catch(none), rows(W.pricelists),
        look(W.companies, one(cfg[F.cfgCompany]), 'the company, so its name and tax number are not on the receipt'),
        on(F.cfgRoundOn) && one(cfg[F.cfgRound]) ? detail(W.roundings, one(cfg[F.cfgRound])) : null,
        look(W.opTypes, one(cfg[F.cfgOpType]), PLACE),
        rows(W.coins).catch(none), rows(W.notes).catch(none), rows(W.values).catch(none),
        ...[W.packs, W.units].map((ws) => rows(ws).catch(() => { if (!unread.includes(PACKS)) unread.push(PACKS); return []; }))]);
      if (rounding && !num(rounding[F.rmStep])) throw new Error('The rounding method of this Point of Sale could not be read.');
      const source = await look(W.locations, one(opType[F.opSource]), PLACE);
      refreshSession();

      const taxes = {};
      taxRows.forEach((t) => { taxes[t.rowid] = { name: t[F.tName] || '', rate: num(t[F.tAmount]), percent: keys(t[F.tKind])[0] === K.tPercent, seq: num(t[F.tSeq]),
        included: keys(t[F.tIncluded])[0] === K.tIncluded, active: t[F.tActive] === '1', positions: ids(t[F.tPositions]), replaces: ids(t[F.tReplaces]) }; });
      const parents = {};
      cats.forEach((c) => { parents[c.rowid] = one(c[F.catParent]); });

      // the tabs: POS categories, a category inside another under it; without any, the products' own categories
      const tabs = {}, tabUp = {};
      tabRows.filter((t) => t[F.tabActive] === '1').forEach((t) => { tabs[t.rowid] = { id: t.rowid, name: t[F.tabName] || '', seq: num(t[F.tabSeq]), parent: one(t[F.tabParent]), color: '' }; });
      Object.keys(tabs).forEach((t) => { if (!tabs[tabs[t].parent]) tabs[t].parent = ''; tabUp[t] = tabs[t].parent; });
      const colors = await options(W.tabs, F.tabColor).catch(() => ({}));
      tabRows.forEach((t) => { if (tabs[t.rowid]) tabs[t.rowid].color = colors[keys(t[F.tabColor])[0]] || ''; });

      const tmpl = {};
      prods.forEach((p) => { tmpl[p.rowid] = p; });
      const values = {};                                                         // {a value on a product: its attribute, where it stands}
      valueRows.sort(inOrder(F.tvSeq)).forEach((x, i) => { values[x.rowid] = { of: (rel(x[F.tvAttr])[0] || {}).name || '', seq: i }; });
      const limit = on(F.cfgLimit) ? ids(cfg[F.cfgTabs]) : null;
      const products = {};
      vars.forEach((v) => {
        const t = tmpl[one(v[F.vTmpl])];
        if (!t) return;
        const categ = rel(t[F.pCateg])[0] || {}, track = keys(t[F.pTrack])[0], mine = ids(t[F.pTabs]).filter((x) => tabs[x]);
        products[v.rowid] = { id: v.rowid, tmplId: t.rowid, family: t[F.pName] || '', text: v[F.vText] || '',
          values: rel(v[F.vValues]).filter((x) => values[x.sid]).map((x) => ({ of: values[x.sid].of, seq: values[x.sid].seq, name: x.name || '' })), name: v[F.vDisplay] || t[F.pName] || '', code: v[F.vCode] || '', barcode: v[F.vBarcode] || '',
          price: filled(v[F.vPrice]) ? num(v[F.vPrice]) : num(t[F.pPrice]), extra: num(v[F.vExtra]), cost: num(v[F.vCost]) || num(t[F.pCost]), taxIds: ids(t[F.pTaxes]),
          path: upFrom(categ.sid || '', parents), categ: String(categ.name || 'Other').split('/').pop().trim(), tabs: mine,
          tracked: track === K.pSerial ? 'Serial' : track === K.pLots ? 'Lot' : '', isCombo: keys(t[F.pType])[0] === K.pCombo,
          sold: v[F.vActive] === '1' && v[F.vSale] === '1' && t[F.pActive] === '1' && t[F.pTill] === '1'
            && (!limit || mine.some((x) => upFrom(x, tabUp).some((y) => limit.includes(y)))) };
      });
      // combos: the choices of a combo product, each with its products in the order they were added
      const items = {}, choices = {}, combos = {};
      cis.sort((a, b) => String(a.ctime).localeCompare(String(b.ctime))).forEach((it) => { const slot = one(it[F.ciCombo]), pv = one(it[F.ciProduct]); if (!slot || !products[pv]) return;
        (items[slot] = items[slot] || []).push({ id: it.rowid, name: products[pv].name, productId: pv, extra: num(it[F.ciExtra]) }); });
      cbs.sort(inOrder(F.cbSeq)).forEach((c, i) => {
        const free = c[F.cbUpsell] === '1' ? 0 : filled(c[F.cbFree]) ? Math.max(0, num(c[F.cbFree])) : 1;
        if (items[c.rowid]) choices[c.rowid] = { id: c.rowid, name: c[F.cbName], at: i, base: num(c[F.cbPrice]), free, max: Math.max(1, free, num(c[F.cbMax])), items: items[c.rowid] };
      });
      Object.values(products).filter((p) => p.isCombo).forEach((p) => {
        const mine = ids(tmpl[p.tmplId][F.pCombos]);
        if (mine.length && mine.every((x) => choices[x])) combos[p.id] = mine.map((x) => choices[x]).sort((a, b) => a.at - b.at);
      });
      const catalog = Object.values(products).filter((p) => p.sold && (!p.isCombo || combos[p.id])).sort((a, b) => a.name.localeCompare(b.name));

      // the barcode of a pack: its product, and how many of the product's own unit are in it
      const size = {}, packs = {};
      unitRows.forEach((u) => { size[u.rowid] = num(u[F.unSize]); });
      packRows.forEach((b) => { const p = products[one(b[F.pbProduct])], own = p && size[one(tmpl[p.tmplId][F.pUnit])], inPack = size[one(b[F.pbUnit])];
        if (b[F.pbCode] && own && inPack) packs[String(b[F.pbCode]).trim()] = { productId: p.id, qty: Math.round(inPack / own * 1e6) / 1e6 }; });

      const allowed = ids(cfg[F.cfgMethods]), offered = ids(cfg[F.cfgLists]);
      const lists = listRows.filter((l) => l[F.liActive] === '1' && keys(l[F.liStatus])[0] !== K.liLoop && (!l[F.liCurrency] || l[F.liCurrency] === 'MYR'))
        .sort((a, b) => num(a[F.liSeq]) - num(b[F.liSeq])).map((l) => ({ id: l.rowid, name: l[F.liName] || '' }));
      const moment = (v, end) => (!v ? '' : v.length > 16 ? v.slice(0, 19) : v.length > 10 ? v + (end ? ':59' : ':00') : v + (end ? ' 23:59:59' : ' 00:00:00'));
      const rules = rls.map((r) => {
        const how = keys(r[F.rCompute])[0], from = keys(r[F.rBase])[0], other = one(r[F.rBasePl]), up = how === K.rSurcharge;
        return { pricelist: one(r[F.rPricelist]), compute: how === K.rFixed ? 'fixed' : up ? 'markup' : 'discount',
          base: up ? (from === K.rBaseCost ? 'cost' : from === K.rBaseOther && other ? 'other' : 'list') : other ? 'other' : 'list', basePl: other,
          fixed: num(r[F.rFixed]), pct: R(up ? -num(r[F.rMarkup]) : num(r[F.rDisc])), round: num(r[F.rRound]), fee: num(r[F.rExtra]),
          minMargin: num(r[F.rMinMargin]), maxMargin: num(r[F.rMaxMargin]), minQty: num(r[F.rMinQty]), start: moment(r[F.rStart]), end: moment(r[F.rEnd], true),
          no: num(r[F.rNo]), tmpl: one(r[F.rTmpl]), variant: one(r[F.rVariant]), categ: one(r[F.rCateg]) };
      });
      const how = rounding && keys(rounding[F.rmHow])[0];
      setShop({
        id: configId, name: cfg[F.cfgName], manager, companyId: one(cfg[F.cfgCompany]), header: cfg[F.cfgHeader] || '', footer: cfg[F.cfgFooter] || '',
        company: { name: company[F.coName] || '', address: company[F.coAddress] || '', phone: company[F.coPhone] || '', email: company[F.coEmail] || '', website: company[F.coWebsite] || '',
          vat: company[F.coVat] || '', sst: company[F.coSst] || '', registration: company[F.coRegistration] || '', logo: picture(company[F.coLogo]), page: company[F.coSelf] === '1' ? company[F.coPage] || '' : '' },
        methods: pms.filter((m) => allowed.includes(m.rowid) && m[F.pmActive] === '1')
          .map((m) => ({ id: m.rowid, name: m[F.pmName], isCash: keys(m[F.pmType])[0] === K.pmCash, onAccount: keys(m[F.pmType])[0] === K.pmAccount, seq: num(m[F.pmSeq]) })).sort((a, b) => a.seq - b.seq),
        products, catalog, packs, combos, taxes, rules, tabs: Object.values(tabs).sort((a, b) => a.seq - b.seq || a.name.localeCompare(b.name)), tabUp,
        lists: offered.length ? lists.filter((l) => offered.includes(l.id) || l.id === one(cfg[F.cfgList])) : lists, list: one(cfg[F.cfgList]), position: one(cfg[F.cfgPosition]),
        rounding: rounding ? { step: num(rounding[F.rmStep]), how: how === K.rmUp ? 'UP' : how === K.rmDown ? 'DOWN' : 'HALF-UP', cashOnly: on(F.cfgRoundCash), name: rounding[F.rmName] } : null,
        feeProduct: products[one(cfg[F.cfgFeeProduct])] || null, discountOn: on(F.cfgDiscOn), discountProduct: products[one(cfg[F.cfgDiscProduct])] || null, discountPct: num(cfg[F.cfgDiscPct]),
        priceControl: on(F.cfgPriceControl), maxDiff: on(F.cfgMaxOn) ? num(cfg[F.cfgMax]) : null, stock: source[F.locPath] || '',
        tipProduct: on(F.cfgTipOn) ? products[one(cfg[F.cfgTip])] || null : null,
        // of this shop, or of every shop when none is named
        coins: coinRows.filter((c) => !ids(c[F.billConfigs]).length || ids(c[F.billConfigs]).includes(configId)).map((c) => ({ id: c.rowid, name: c[F.billName] || '', value: num(c[F.billValue]) })).filter((c) => c.value > 0).sort((a, b) => b.value - a.value),
        notes: noteRows.filter((n) => n[F.ntText] && (!ids(n[F.ntConfigs]).length || ids(n[F.ntConfigs]).includes(configId))).sort((a, b) => num(a[F.ntSeq]) - num(b[F.ntSeq])).map((n) => n[F.ntText]),
        presets: prs.filter((p) => ids(p[F.prConfigs]).includes(configId)).sort(inOrder()).map((p) => ({ id: p.rowid, name: p[F.prName], isReturn: p[F.prReturn] === '1', ident: keys(p[F.prIdent])[0] || '',
          fee: p[F.prFee] === '1', feePct: keys(p[F.prFeeType])[0] === K.prFeePct, feeAmt: num(p[F.prFeeAmt]), list: one(p[F.prPricelist]), position: one(p[F.prPosition]),
          timed: p[F.prTimed] === '1' && p[F.prReturn] !== '1', slots: num(p[F.prSlots]), every: num(p[F.prEvery]), days: keys(p[F.prDays]).map((k) => K.days.indexOf(k)), from: minutes(p[F.prFrom], 0), to: minutes(p[F.prTo], 1439) })),
        contacts: ctcs.map(asContact).sort((a, b) => a.name.localeCompare(b.name)), unread,
      });
      setBoot({ loading: false, error: '' });
      finishUndo();
    } catch (e) {
      setBoot({ loading: false, error: e.message || String(e) });
    }
  }
  // {option key: colour} of a dropdown
  async function options(worksheetId, controlId) {
    const r = await api('GetWorksheetInfo', { worksheetId, getTemplate: true });
    const c = (((r && r.template) || {}).controls || []).find((x) => x.controlId === controlId) || {};
    const out = {};
    (c.options || []).forEach((o) => { out[o.key] = o.color || ''; });
    return out;
  }
  function asContact(c) { return { id: c.rowid, name: c[F.cName] || '(no name)', phone: c[F.cPhone] || '', email: c[F.cEmail] || '', vat: c[F.cVat] || '', street: c[F.cStreet] || c[F.cStreet2] || '' }; }
  // The shop's session that is not closed yet: {id, name, state, count, total, expected}, or null.
  async function readSession() {
    const s = (await rows(W.sessions, relEq(F.sesConfig, configId))).filter((x) => keys(x[F.sesState])[0] !== K.sesClosed).sort((x, y) => String(y.ctime).localeCompare(String(x.ctime)))[0];
    const now = s ? { id: s.rowid, name: s[F.sesName], state: keys(s[F.sesState])[0], count: num(s[F.sesCount]), total: num(s[F.sesTotal]), expected: num(s[F.sesOpeningExpected]) } : null;
    setSession(now);
    return now;
  }
  async function refreshSession() { try { await readSession(); } catch (e) { setToast(e.message); } }
  // Sold on this customer's account in sessions that are not posted yet: the books know nothing of it so far. An order with its own invoice is in the books.
  async function soldOnAccount(id) {
    const open = (await rows(W.orders, relEq(F.oPartner, id).concat(optEq(F.oState, K.oPaid)))).filter((o) => !ids(o[F.oInvoice]).length);
    const paid = await Promise.all(open.map((o) => rows(W.payments, relEq(F.pyOrder, o.rowid))));
    return R([].concat(...paid).filter((p) => keys(p[F.pyType]).includes(K.pmAccount)).reduce((a, p) => a + num(p[F.pyAmount]), 0));
  }
  async function loadCustomer(id, name, street = (sh.contacts.find((c) => c.id === id) || {}).street) {
    whoRef.current = id;
    setCustomer({ id, name: name || '', list: '', position: '', owes: 0, limit: null, vat: '', street });
    setListPick(null);
    try {
      const d = await detail(W.contacts, id), list = rel(d[F.cPricelist])[0] || {}, position = rel(d[F.cPosition])[0] || {};
      const sold = await soldOnAccount(id).catch(() => 0);
      if (whoRef.current !== id) return;
      setCustomer({ id, name: d[F.cName] || name || '', list: list.sid || '', position: position.sid || '', positionName: position.name || '', vat: d[F.cVat] || '',
        phone: d[F.cPhone] || '', street: d[F.cStreet] || d[F.cStreet2] || '', owes: R(num(d[F.cOwes]) + sold), limit: num(d[F.cLimit]) > 0 ? num(d[F.cLimit]) : null });
    } catch (e) { setToast('Could not read the customer: their price list and taxes are not used. Choose them again.'); }
  }

  // ---------- the sale, worked out afresh each time the screen is drawn (sums.js) ----------
  const sh = shop || nothing();
  const preset = sh.presets.find((p) => p.id === presetId) || null;
  const isRefund = !!refundOf;
  const selling = !!session && session.state === K.sesInProgress;
  const mayPrice = !sh.priceControl || sh.manager;
  const money = (n) => 'RM ' + (Number(n) || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  // price list: the sale's own for a refund, the preset's, the cashier's choice, the customer's, the shop's
  const known = (id) => (id && sh.lists.some((l) => l.id === id) ? id : '');
  const listId = isRefund ? refundOf.list || '' : known(preset && preset.list) || (listPick !== null ? listPick : known(customer && customer.list) || known(sh.list));
  const listName = (sh.lists.find((l) => l.id === listId) || {}).name || '';
  // fiscal position: the sale's own for a refund, the preset's, the customer's, the shop's
  const position = isRefund ? refundOf.position || '' : (preset && preset.position) || (customer && customer.position) || sh.position;
  const now = stamp(new Date());
  const priceFor = (p, qty) => R(priceOf(listId, p, qty, sh.rules, now).price);
  // a combo costs nothing itself: what was chosen in it shares its price, each at its own taxes
  const inCombo = {};
  cart.filter((l) => l.picks).forEach((l) => {
    const p = sh.products[l.productId], kids = cart.filter((x) => x.comboParent === l.key);
    comboPrices(p ? priceFor(p, 1) : l.price, kids.map((x) => x.piece)).forEach((price, i) => { inCombo[kids[i].key] = price; });
  });
  function worked(l) {
    const p = sh.products[l.productId];
    const price = l.key in inCombo ? inCombo[l.key] : l.picks ? 0 : l.refundedLine || l.manualPrice || l.comboParent || !p ? l.price : priceFor(p, l.qty);
    const taxIds = l.refundedLine ? l.taxIds || (l.taxId ? [l.taxId] : []) : l.picks || !p ? [] : mapTaxes(p.taxIds, position, sh.taxes);
    const rates = l.refundedLine ? l.rates || { all: l.taxRate || 0, included: 0 } : ratesOf(taxIds, sh.taxes);
    return { ...l, price, taxIds, rates, sums: lineSums(price, l.qty, l.disc, rates) };
  }
  const goods = cart.map(worked);
  const sets = (withDiscounts) => groupsOf(goods.filter((l) => !l.isFee && !l.isTip).map((l) => ({ ids: l.taxIds, rates: l.rates, gross: lineSums(l.price, l.qty, withDiscounts ? l.disc : 0, l.rates).gross })));
  const shared = (kind, product, name, list) => list.map((g, i) => ({ key: kind + i, kind, productId: product.id, name, price: g.price, qty: 1, disc: 0, taxIds: g.ids, rates: g.rates, sums: lineSums(g.price, 1, 0, g.rates) }));
  const fees = !isRefund && preset && preset.fee && sh.feeProduct && preset.feeAmt ? shared('fee', sh.feeProduct, sh.feeProduct.name + (preset.feePct ? ' (' + preset.feeAmt + '%)' : ''), shareLines(sets(false), preset.feeAmt, preset.feePct ? 'percent' : 'fixed', 1)) : [];
  const taken = !isRefund && discount && sh.discountProduct ? shared('discount', sh.discountProduct, sh.discountProduct.name + (discount.type === 'percent' ? ' (' + discount.value + '%)' : ''), shareLines(sets(true), discount.value, discount.type, -1)) : [];
  // goods that come back take their share of the sale's discount back with them
  const given = !isRefund ? [] : (refundOf.discounts || []).map((d, i) => {
    const back = R(goods.filter((l) => !l.isFee && setOf(l.taxIds) === setOf(d.taxIds)).reduce((a, l) => a + l.sums.gross, 0));
    const x = discountBack(d.price, d.sold, back, d.left, Math.abs(back) >= d.open - 0.004);
    return { key: 'given' + i, kind: 'given', productId: d.productId, name: d.name, price: x.price, qty: x.qty, disc: 0, taxIds: d.taxIds, rates: d.rates, refundedLine: d.refundedLine, sums: lineSums(x.price, x.qty, 0, d.rates) };
  }).filter((l) => l.qty);
  const all = goods.concat(fees, taken, given);
  const totals = all.reduce((a, l) => ({ sub: R(a.sub + l.sums.sub), tax: R(a.tax + l.sums.tax), total: R(a.total + l.sums.total) }), { sub: 0, tax: 0, total: 0 });
  const taxLines = taxTotals([].concat(...all.map((l) => taxParts(l.sums, l.taxIds, sh.taxes))));
  // what stands beside a line: a combo shows what is in it added up
  const shownFor = (l) => R(lineSums(l.price, l.qty, l.disc, l.rates).gross + (l.isComboParent ? goods.filter((x) => x.comboParent === l.key).reduce((a, x) => a + lineSums(x.price, x.qty, l.disc, x.rates).gross, 0) : 0));
  const moreFor = (piece) => { const more = piece ? R(piece.extra + (piece.free ? 0 : piece.base)) : 0; return more ? (more > 0 ? ' · + ' : ' · - ') + money(Math.abs(more)) : ''; };
  const lotsMissing = (l) => !!l.tracked && !l.refundedLine && (l.tracked === 'Serial' ? (l.lots || []).length !== Math.abs(l.qty) : !(l.lots || []).length);
  const lotProblem = goods.find(lotsMissing);
  const newKey = () => 'l' + Date.now() + Math.random().toString(36).slice(2, 7);

  // ---------- the order on the screen ----------
  const takesBack = !!preset && preset.isReturn && !isRefund;                    // Return Mode: everything on the order comes back
  const below = (l) => l.qty < 0 || Object.is(l.qty, -0);
  function tapProduct(p, n = 1) {
    if (readOnly) return;
    if (isRefund) { setToast('Finish or clear the refund first.'); return; }
    if (p.isCombo) { openCombo(p, null); return; }
    if (takesBack) n = -n;
    if (p.tracked) { openLots(p, null, n); return; }
    addLine(p, [], n);
  }
  function addLine(p, lots, n = 1) {
    const same = cart.find((l) => l.productId === p.id && !l.manualPrice && !l.disc && !l.comboParent && !l.isComboParent && !l.note && p.tracked !== 'Lot' && below(l) === n < 0);
    if (same) {
      setCart((prev) => prev.map((l) => (l.key === same.key ? { ...l, qty: R(l.qty + n), lots: (l.lots || []).concat(lots) } : l)));
      setSel(same.key);
    } else {
      const key = newKey();
      setCart((prev) => prev.concat([{ key, productId: p.id, name: p.name, price: p.price, qty: n, disc: 0, tracked: p.tracked, lots }]));
      setSel(key);
    }
    setBuf(''); setMode('qty');
  }
  // A product in several variants stands once among the products: its values are asked for.
  function tapFamily(list) {
    if (readOnly) return;
    if (isRefund) { setToast('Finish or clear the refund first.'); return; }
    setModal({ type: 'variant', name: list[0].family, list, picks: {} });
  }
  // A choice with one product is made already; a combo with nothing left to choose goes straight on the order.
  const picked = (picks, s) => Object.values(picks[s.id] || {}).reduce((a, n) => a + n, 0);
  function openCombo(p, line) {
    const slots = sh.combos[p.id] || [], picks = line ? line.picks : Object.fromEntries(slots.filter((s) => s.items.length === 1).map((s) => [s.id, { [s.items[0].id]: 1 }]));
    if (!line && slots.every((s) => s.items.length === 1 && s.max === 1)) { putCombo(p, picks, null); return; }
    setModal({ type: 'combo', product: p, picks, line });
  }
  function putCombo(p, picks, line) {
    const slots = sh.combos[p.id] || [], key = line ? line.key : newKey(), qty = line ? line.qty : takesBack ? -1 : 1;
    const kids = comboPieces(slots, picks).map((piece) => {
      const it = slots.find((s) => s.id === piece.slot).items.find((x) => x.id === piece.item), cp = sh.products[it.productId];
      return { key: newKey(), productId: it.productId, name: cp.name, price: 0, qty: qty * piece.each, each: piece.each, disc: line ? line.disc : 0, tracked: cp.tracked, lots: [], comboParent: key, comboItem: it.id, piece };
    });
    const combo = { ...(line || { key, productId: p.id, name: p.name, price: 0, qty, disc: 0, isComboParent: true, lots: [] }), picks };
    setCart((prev) => (line ? prev.filter((l) => l.comboParent !== key) : prev.concat([combo])).flatMap((l) => (l.key === key ? [combo].concat(kids) : [l])));
    setSel(key); setBuf(''); setMode('qty');
    const needs = kids.find((c) => c.tracked);
    if (needs) setToast('Pick the ' + (needs.tracked === 'Serial' ? 'serial number' : 'lot') + ' of ' + needs.name + ': select its line, then "Serials".');
  }
  // Only what is in this shop's stock location, or in a location inside it, can be handed over.
  async function openLots(p, lineKey, n = 1) {
    setModal({ type: 'lots', product: p, lineKey, qty: n, loading: true, list: [], q: '' });
    try {
      const [ls, held] = await Promise.all([rows(W.lots, relEq(F.lotProduct, p.id)), rows(W.quants, relEq(F.qProduct, p.id))]);
      const here = {}, used = {}, today = stamp(new Date()).slice(0, 10);
      held.forEach((b) => {
        const lot = one(b[F.qLot]), path = String(b[F.qPath] || ''), usage = String(b[F.qUsage] || '');
        const inside = sh.stock ? path === sh.stock || path.startsWith(sh.stock + '/') : usage.includes(K.qInternal) || usage.includes('Internal');
        if (lot && inside) here[lot] = R((here[lot] || 0) + num(b[F.qQty]));
      });
      const own = cart.find((l) => l.key === lineKey), back = own ? below(own) : n < 0;
      cart.forEach((l) => { if (below(l) === back && (l.key !== lineKey || l.tracked === 'Serial')) (l.lots || []).forEach((x) => { used[x.id] = (used[x.id] || 0) + (l.tracked === 'Serial' ? 1 : Math.abs(l.qty)); }); });
      const list = ls.filter((x) => x[F.lotActive] !== '0').map((x) => ({ id: x.rowid, name: x[F.lotName] || x.rowid, onHand: R((here[x.rowid] || 0) - (back ? 0 : used[x.rowid] || 0)), expiry: String(x[F.lotExpiry] || '').slice(0, 10) }))
        .map((x) => ({ ...x, expired: !!x.expiry && x.expiry < today })).filter((x) => (back ? p.tracked === 'Lot' || (x.onHand <= 0 && !used[x.id]) : x.onHand > 0))
        .sort((a, b) => a.expired - b.expired || (a.expiry || '9').localeCompare(b.expiry || '9') || a.name.localeCompare(b.name));
      setModal({ type: 'lots', product: p, lineKey, qty: n, loading: false, q: '', list, back });
    } catch (e) { setModal(null); setToast(e.message); }
  }
  function chooseLot(m, lot) {
    const x = { id: lot.id, name: lot.name, here: lot.onHand > 0 };
    setModal(null);
    if (!m.lineKey) { addLine(m.product, [x], m.qty); return; }
    setCart((prev) => prev.map((l) => {
      if (l.key !== m.lineKey) return l;
      if (l.tracked === 'Lot') return { ...l, lots: [x] };
      const lots = (l.lots || []).concat([x]);
      return { ...l, lots, qty: below(l) ? Math.min(l.qty, -lots.length) : Math.max(l.qty, lots.length) };
    }));
  }
  // why this line takes no other price or discount, '' when it does
  const fixed = (line, k) => (k === 'qty' ? '' : line.refundedLine ? 'Refund lines keep the original price.' : !mayPrice ? 'Only a POS manager can change prices or discounts.'
    : k === 'price' && (line.isComboParent || line.comboParent) ? 'A combo has one price, shared by what is chosen in it. Give a discount instead.' : '');
  function pressPad(k) {
    const line = cart.find((l) => l.key === sel);
    if (readOnly || !line) return;
    // the digits that follow belong to the key pressed last, also when it was refused: they never go to the quantity instead
    if (k === 'qty' || k === 'disc' || k === 'price') { setMode(k); setBuf(''); if (fixed(line, k)) setToast(fixed(line, k)); return; }
    if (line.comboParent && cart.some((l) => l.key === line.comboParent)) { setToast('Change the combo itself: it is one line.'); return; }
    if (k === 'sign') {
      if (line.refundedLine) { setToast('A refund only gives back goods.'); return; }
      if (line.isTip) { setToast('A tip cannot come back.'); return; }
      if (takesBack) { setToast('With ' + preset.name + ' everything on the order comes back.'); return; }
      setCart((prev) => prev.map((l) => (l.key === line.key || l.comboParent === line.key ? turned(l) : l))); setBuf(''); setMode('qty'); return;
    }
    if (fixed(line, mode)) { setToast(fixed(line, mode)); return; }
    let nb = buf;
    if (k === 'back') {
      if (!buf) { if (mode === 'qty') removeLine(sel); else applyLine(line, 0); return; }
      nb = buf.slice(0, -1);
    } else if (k === '.') { if (buf.includes('.')) return; nb = (buf || '0') + '.'; }
    else if (/\.\d\d$/.test(buf)) return;
    else nb = buf + k;
    setBuf(nb);
    applyLine(line, nb === '' || nb === '-' ? 0 : parseFloat(nb));
  }
  // goods handed over become goods that come back, and the other way round. A lot stays, unless it would be handed over and is not here; serial numbers are picked again
  const turned = (l) => ({ ...l, qty: -l.qty, lots: l.tracked === 'Lot' && (!below(l) || (l.lots || []).every((x) => x.here)) ? l.lots : [] });
  function applyLine(line, n) {
    if (isNaN(n)) return;
    const by = me.fullname || '';
    setCart((prev) => prev.map((l) => {
      const inside = l.comboParent === line.key;                                 // a combo's quantity and discount are those of what is in it
      if (l.key !== line.key && !(inside && mode !== 'price')) return l;
      const qty = inside ? n * (l.each || 1) : n;
      if (mode === 'qty') return { ...l, qty: l.refundedLine ? -Math.min(Math.abs(qty) || 0, l.maxRefund) : takesBack || below(l) ? -Math.abs(qty) : qty };
      if (mode === 'disc') return { ...l, disc: Math.max(0, Math.min(100, n)), by };
      return { ...l, price: R(Math.max(0, n)), manualPrice: true, by };
    }));
  }
  function openOrders() { setModal({ type: 'orders', q: '', list: [] }); searchOrders(''); }
  // a preset with Return Mode turns every quantity on the order below zero, and those that follow
  function choosePreset(id) {
    const p = sh.presets.find((x) => x.id === id);
    if (!p || !p.isReturn) { setPresetId(id); setTime(''); if (p && p.timed) openTimes(p); return; }
    setPresetId(id); setTime(''); setCart((prev) => prev.map((l) => (l.isTip || below(l) ? l : turned(l))));
    setToast('Everything on this order comes back. With the receipt, open Orders and press Refund instead.');
  }
  // how many orders each time of a preset has: the orders of every till, paid or not, and those parked on the tills
  async function timesTaken(id) {
    const today = [{ controlId: F.oTime, dataType: 16, spliceType: 1, filterType: 34, dateRange: 18, value: stamp(new Date()).slice(0, 10) }];
    const [saved, tills] = await Promise.all([rows(W.orders, relEq(F.oPreset, id).concat(today)), rows(W.workbench)]), taken = {};
    const other = [].concat(...tills.filter((x) => x.rowid !== recordId).map((x) => json(x[F.wbParked], []) || []));
    saved.filter((o) => keys(o[F.oState])[0] !== K.oCancelled).map((o) => String(o[F.oTime] || '').slice(0, 16))
      .concat(parked.concat(other).filter((x) => x.presetId === id).map((x) => x.time)).filter(Boolean).forEach((at) => { taken[at] = (taken[at] || 0) + 1; });
    return taken;
  }
  async function openTimes(p, why) {
    setModal({ type: 'times', preset: p, why: why || '', day: time.slice(0, 10), loading: true });
    const show = (more) => setModal((x) => (x && x.type === 'times' ? { ...x, loading: false, ...more } : x));
    try { const taken = await timesTaken(p.id); show({ taken }); } catch (e) { show({ error: e.message }); }
  }
  // dates as everywhere in EMS: DD/MM/YYYY hh:mm:ss AM/PM
  const sayMoment = (v) => { const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/); if (!m) return String(v || ''); const h = Number(m[4]); return m[3] + '/' + m[2] + '/' + m[1] + (m[4] ? ' ' + String(h % 12 || 12).padStart(2, '0') + ':' + m[5] + ':' + (m[6] || '00') + (h < 12 ? ' AM' : ' PM') : ''); };
  const sayTime = (at, day) => sayMoment(at).replace(/:\d\d (AM|PM)$/, ' $1').slice(at.slice(0, 10) === (day || stamp(new Date())).slice(0, 10) ? 11 : 0);
  function removeLine(key) { setCart((prev) => prev.filter((l) => l.key !== key && l.comboParent !== key)); setSel(null); setBuf(''); }
  function emptyOrder() { setCart([]); setRefundOf(null); setDiscount(null); setSel(null); setBuf(''); setPays([]); setPaySel(null); setNote(''); setTime(''); setToInvoice(false); }
  function noCustomer() { whoRef.current = ''; setCustomer(null); setListPick(null); }
  function freshOrder() { setPresetId(wbPresetId); if (wbCustomer) loadCustomer(wbCustomer.sid, wbCustomer.name); else noCustomer(); }
  const inLines = (list) => { const n = list.filter((l) => !l.comboParent).length; return n + (n === 1 ? ' line' : ' lines'); };
  function clearOrder() { emptyOrder(); setScreen('products'); setSide('products'); setSearch(''); setResult(null); freshOrder(); }
  // a tip is a line of its own, at the price given; none takes it off
  const tipLine = cart.find((l) => l.isTip);
  function setTip(amount) {
    const p = sh.tipProduct, rest = cart.filter((l) => !l.isTip);
    setCart(amount > 0 ? rest.concat([{ key: tipLine ? tipLine.key : newKey(), productId: p.id, name: p.name, price: amount, qty: 1, disc: 0, tracked: '', lots: [], manualPrice: true, isTip: true }]) : rest);
    setModal(null);
  }
  // who changed a price or a discount stays on the line
  function noteOf(l) {
    const p = sh.products[l.productId], said = [];
    if (l.refundedLine || l.isTip) return '';
    if (l.manualPrice) said.push('Price set to ' + l.price.toFixed(2) + (p ? ' (list ' + priceFor(p, l.qty).toFixed(2) + ')' : ''));
    if (l.disc) said.push(l.disc + '% discount');
    return said.length ? said.join(', ') + (l.by ? ' by ' + l.by : '') : '';
  }

  // ---------- parked orders (kept on the terminal record) ----------
  const keepParked = (list) => {
    setParked(list);
    update(W.workbench, recordId, [ctl(F.wbParked, 2, list.length ? JSON.stringify(list) : '')]).then(() => keep(parkKey, null))
      .catch(() => { keep(parkKey, list); setToast('Kept on this device only: you may not save to this terminal.'); });
  };
  const aside = () => ({ id: 'T' + Date.now(), at: stamp(new Date()), customer, presetId, time, note, cart, discount, listPick, total: totals.total });
  function parkOrder() {
    if (!cart.length || isRefund) return;
    keepParked(parked.concat([aside()]));
    clearOrder(); setToast('Order parked');
  }
  function resumeOrder(t) {
    const list = parked.filter((x) => x.id !== t.id);
    if (cart.length && !isRefund) list.push(aside());
    keepParked(list);
    emptyOrder(); setModal(null);
    if (t.customer) loadCustomer(t.customer.id, t.customer.name); else noCustomer();
    setCart(t.cart || []); setPresetId(t.presetId || ''); setTime(t.time || ''); setNote(t.note || ''); setDiscount(t.discount || null); setListPick(t.listPick === undefined ? null : t.listPick);
  }

  // ---------- earlier orders: a receipt again, or a refund ----------
  async function searchOrders(q) {
    setModal((m) => ({ ...m, loading: true, error: '', q }));
    try {
      const list = await rows(W.orders, q ? [] : relEq(F.oShop, configId), q || '', 50);
      setModal((m) => (m && m.type === 'orders' ? { ...m, loading: false, list: list.map((o) => ({ id: o.rowid, name: o[F.oName], total: num(o[F.oTotal]), date: o[F.oDate] || o.ctime, time: String(o[F.oTime] || '').slice(0, 16), state: keys(o[F.oState])[0],
        customer: (rel(o[F.oPartner])[0] || {}).name || '', isRefund: ids(o[F.oRefundOf]).length > 0, left: num(o[F.oRefundable]) })) } : m));
    } catch (e) { setModal((m) => ({ ...m, loading: false, error: e.message })); }
  }
  async function pickRefund(o) {
    if (cart.length) { setToast('Finish, park or clear the order on the screen first.'); return; }
    setModal((m) => ({ ...m, loading: true, error: '' }));
    try {
      const od = await detail(W.orders, o.id);
      if (ids(od[F.oRefundOf]).length) throw new Error('That order is itself a refund.');
      const ls = (await rows(W.lines, relEq(F.lOrder, o.id))).sort((a, b) => num(a[F.lPlace]) - num(b[F.lPlace]) || byNumber(a, b)), out = [], off = [], sold = {}, open = {}, keyOf = {};
      const lots = ls.length ? await rows(W.packLots, relEq(F.plLine, ls.map((l) => l.rowid))) : [];
      ls.forEach((l) => { keyOf[l.rowid] = newKey(); });
      ls.forEach((l) => {
        const was = asSold(l), left = num(l[F.lRefundable]), set = setOf(was.taxIds), isFee = !!sh.feeProduct && was.productId === sh.feeProduct.id;
        const inside = ls.find((x) => x.rowid === one(l[F.lComboParent]));
        if (was.price < 0 && !inside) { off.push({ ...was, left, refundedLine: l.rowid }); return; }
        if (!isFee) {
          sold[set] = R((sold[set] || 0) + was.sums.gross);
          open[set] = R((open[set] || 0) + lineSums(was.price, Math.max(0, left), was.disc, was.rates).gross);
        }
        if (left <= 0) return;
        out.push({ key: keyOf[l.rowid], productId: was.productId, name: was.name, price: was.price, qty: -left, maxRefund: left, disc: was.disc, taxIds: was.taxIds, rates: was.rates, isFee, refundedLine: l.rowid,
          tracked: (sh.products[was.productId] || {}).tracked || '', lots: lots.filter((x) => one(x[F.plLine]) === l.rowid).map((x) => ({ id: one(x[F.plLot]), name: x[F.plName] })),
          isComboParent: l[F.lIsComboParent] === '1', comboParent: inside ? keyOf[inside.rowid] : '', each: inside && num(inside[F.lQty]) ? was.qty / num(inside[F.lQty]) : 1 });
      });
      if (!out.length) throw new Error('Everything on ' + o.name + ' has already been refunded.');
      const cust = rel(od[F.oPartner])[0], ret = sh.presets.find((p) => p.isReturn);
      emptyOrder();
      const back = underParents(out, 'key', 'comboParent');
      setCart(back); setSel(back[0].key); setMode('qty');
      setRefundOf({ id: o.id, name: o.name, sent: [K.oAtLhdn, K.oValid, K.oRejected].includes(keys(od[F.oSent])[0]), position: one(od[F.oPosition]), list: one(od[F.oPricelist]), discounts: off.map((d) => ({ ...d, sold: sold[setOf(d.taxIds)] || 0, open: open[setOf(d.taxIds)] || 0 })) });
      if (cust) loadCustomer(cust.sid, cust.name); else noCustomer();
      setPresetId(ret ? ret.id : '');
      setModal(null); setResult(null); setScreen('products'); setSide('order'); setToast('Refund loaded. Lower quantities or remove lines for a partial refund.');
    } catch (e) { setModal((m) => ({ ...m, loading: false, error: e.message })); }
  }
  function byNumber(a, b) { return String(a[F.lName] || '').localeCompare(String(b[F.lName] || ''), undefined, { numeric: true }); }
  // a saved line with the taxes and rates it was sold at; a line of before 23 Dec 2026 has only its one tax
  function asSold(l) {
    const product = rel(l[F.lProduct])[0] || {}, p = sh.products[product.sid] || {}, price = num(l[F.lPrice]), qty = num(l[F.lQty]), disc = num(l[F.lDisc]);
    const taxIds = l[F.lTaxIds] ? String(l[F.lTaxIds]).split(',').filter(Boolean) : ids(l[F.lTax]);
    const rates = filled(l[F.lRate]) ? { all: num(l[F.lRate]), included: num(l[F.lRateIn]) } : { all: num(l[F.lTaxRate]), included: 0 };
    return { productId: product.sid || '', name: p.name || product.name || 'Product', price, qty, disc, taxIds, rates, note: l[F.lCustomerNote] || '', sums: lineSums(price, qty, disc, rates) };
  }

  // barcode scanner: fast keystrokes ending in Enter
  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const at = Date.now(), s = scanRef.current;
      if (at - s.t > 80) s.buf = '';
      s.t = at;
      if (e.key === 'Enter') {
        const code = s.buf.trim(); s.buf = '';
        if (code.length >= 4) {
          e.preventDefault();                                                    // or the button touched last, which still has the focus, is pressed once more
          if (screen !== 'products' || readOnly || modal) return;
          const own = sh.catalog.find((x) => x.barcode === code || x.code === code), pack = own ? null : sh.packs[code];
          const p = own || (pack && sh.catalog.find((x) => x.id === pack.productId));
          if (p) { tapProduct(p, pack ? pack.qty : 1); setToast('Scanned ' + (pack ? pack.qty + ' x ' : '') + p.name); } else setToast('No product with barcode ' + code);
        }
      } else if (e.key.length === 1) s.buf += e.key;
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [shop, screen, readOnly, modal, cart, refundOf, presetId]);

  // ---------- payment ----------
  const m = sh.rounding;
  const tenders = pays.map((p) => ({ ...p, amount: num(p.amount) }));
  const st = payState(totals.total, tenders, m);
  const payOut = isRefund || totals.total < 0;                                   // the shop pays: a refund, or goods back for more than what is sold
  const nonCash = R(tenders.filter((p) => !p.isCash).reduce((a, p) => a + p.amount, 0));
  const offStep = m && tenders.find((p) => (p.isCash || !m.cashOnly) && Math.abs(toStep(p.amount, { ...m, how: 'HALF-UP' }) - p.amount) > 0.004);
  const unnamed = tenders.find((p) => p.onAccount && !customer);
  // what the preset wants to know of the customer and the order does not say yet
  const lacking = !preset || isRefund ? '' : !customer && (preset.ident === K.prNameOnly || preset.ident === K.prAddress) ? preset.name + ' orders need a customer.'
    : preset.ident === K.prAddress && !customer.street ? preset.name + ' orders need the address of the customer.' : '';
  const payProblem = unnamed ? 'Customer is required for ' + unnamed.name + ' payment method.'
    : lacking ? lacking
    : offStep ? 'The amount of your payment lines must be rounded to validate the transaction. The rounding precision is ' + m.step.toFixed(2) + ' so you should set ' + toStep(offStep.amount, { ...m, how: 'HALF-UP' }).toFixed(2) + ' as payment amount instead of ' + offStep.amount.toFixed(2) + '.'
    : !payOut && nonCash > st.due + 0.001 ? 'Only cash can give change: the other payments cannot be more than the total.'
    : payOut && (st.change || tenders.some((p) => p.amount > 0)) ? 'What is paid out must be exactly the refund.'
    : isRefund && refundOf.sent && !toInvoice ? 'You must invoice a refund for an order that has been submitted to MyInvois. Tick Invoice.'
    : toInvoice && !customer ? 'An invoice needs a customer.' : '';
  const signsOk = cart.length > 0 && cart.every((l) => (isRefund ? l.qty < 0 : l.qty)) && (!isRefund || totals.total <= 0);
  const signsWhy = signsOk || !cart.length ? '' : isRefund ? 'A refund gives back goods: every quantity must be below 0.' : 'A quantity is 0. Change it or remove the line.';
  const canValidate = signsOk && st.covered && !payProblem && !lotProblem && selling && !busy && sh.methods.length > 0;

  function addPay(pm, none) {
    if (pm.onAccount && !customer) { setModal({ type: 'customer', q: '', why: 'Customer is required for ' + pm.name + ' payment method. Choose one, then press ' + pm.name + ' again.' }); return; }
    const key = 'p' + Date.now();
    setPays((prev) => prev.concat([{ key, methodId: pm.id, name: pm.name, isCash: pm.isCash, onAccount: pm.onAccount, amount: askFor(totals.total, none ? [] : tenders, pm.isCash, m).toFixed(2) }]));
    setPaySel(key); setPayBuf('');
  }
  function pressPayPad(k) {
    if (!paySel) return;
    let nb = payBuf;
    if (k === 'back') nb = payBuf.slice(0, -1);
    else if (k === '.') { if (payBuf.includes('.')) return; nb = (payBuf || '0') + '.'; }
    else if (k.startsWith('+')) nb = String(R((payBuf ? num(payBuf) : 0) + num(k.slice(1))));
    else if (/\.\d\d$/.test(payBuf)) return;
    else nb = payBuf + k;
    setPayBuf(nb);
    setPays((prev) => prev.map((p) => (p.key === paySel ? { ...p, amount: nb === '' ? '0' : (payOut ? '-' : '') + nb } : p)));
  }
  function goPay() {
    if (lotProblem) { setToast('Pick the ' + (lotProblem.tracked === 'Serial' ? 'serial numbers' : 'lot') + ' of ' + lotProblem.name + '.'); return; }
    if (lacking) { if (customer) editCustomer(customer, lacking); else setModal({ type: 'customer', q: '', why: lacking }); return; }
    if (preset && preset.timed && !isRefund && !time) { openTimes(preset, preset.name + ' orders need a time.'); return; }
    setPays([]); setPaySel(null); setPayBuf(''); setScreen('payment');
    if (sh.methods.length === 1 && !sh.methods[0].onAccount) addPay(sh.methods[0], true);
  }

  // ---------- saving a sale: the order, its lines, their lots, the total compared, the payments, Paid, the invoice, the receipt ----------
  const to = (controlId, id) => (id ? ctl(controlId, 29, JSON.stringify([{ sid: id }])) : null);
  const pick = (controlId, key) => ctl(controlId, 11, JSON.stringify([key]));
  const mine = (controlId) => (me.accountId ? ctl(controlId, 26, JSON.stringify([{ accountId: me.accountId }])) : null);
  async function validate() {
    if (!canValidate) return;
    const at = stamp(new Date()), made = [], rowOf = {};
    const did = (ws, row) => { made.push([ws, row.rowid]); keep(undoKey, made); return row; };
    let order = null, o = {}, paidIn = false;
    const read = async () => { o = await detail(W.orders, order.rowid); return o; };
    try {
      setBusy('Creating the order…');
      if (keys((await detail(W.sessions, session.id))[F.sesState])[0] !== K.sesInProgress) { refreshSession(); throw new Error('Session ' + session.name + ' is not open any more.'); }
      // another till may have given the last place of this time away
      const timed = preset && preset.timed && !isRefund && time;
      if (timed && time > at && ((await timesTaken(presetId))[time] || 0) >= preset.slots) { setTime(''); throw new Error(sayTime(time) + ' is full by now. Choose another time.'); }
      order = did(W.orders, await add(W.orders, [to(F.oSession, session.id), to(F.oPartner, customer && customer.id), ctl(F.oDate, 16, at), mine(F.oUser), pick(F.oState, K.oNew), pick(F.oInvoiced, K.oToInvoice), ctl(F.oTogether, 36, '1'),
        to(F.oCompany, sh.companyId), to(F.oPreset, presetId), to(F.oRefundOf, refundOf && refundOf.id), to(F.oPricelist, listId), to(F.oPosition, position),
        st.rounding ? ctl(F.oRounding, 6, String(st.rounding)) : null, toInvoice ? ctl(F.oToInvoice, 36, '1') : null, note ? ctl(F.oNote, 2, note) : null, timed ? ctl(F.oTime, 16, time + ':00') : null]));
      const place = (l) => String(all.indexOf(l) + 1);
      const saveLine = async (l) => {
        const taxes = l.taxIds, first = taxes.find((t) => (sh.taxes[t] || {}).percent) || taxes[0], said = noteOf(l);
        const row = did(W.lines, await add(W.lines, [to(F.lOrder, order.rowid), ctl(F.lPlace, 6, place(l)), to(F.lProduct, l.productId), ctl(F.lPrice, 8, String(l.price)), ctl(F.lQty, 6, String(l.qty)), ctl(F.lDisc, 6, String(l.disc || 0)), ctl(F.lCost, 6, String(R(l.qty * ((sh.products[l.productId] || {}).cost || 0)))),
          to(F.lTax, first), taxes.length ? ctl(F.lTaxes, 29, JSON.stringify(taxes.map((sid) => ({ sid })))) : null, ctl(F.lTaxIds, 2, taxes.join(',')),
          ctl(F.lRate, 6, String(l.rates.all)), ctl(F.lRateIn, 6, String(l.rates.included)), l.isComboParent ? ctl(F.lIsComboParent, 36, '1') : null,
          to(F.lComboParent, rowOf[l.comboParent]), to(F.lComboItem, l.comboItem), to(F.lRefunded, l.refundedLine), said ? ctl(F.lNote, 2, said) : null, l.note ? ctl(F.lCustomerNote, 2, l.note) : null]));
        rowOf[l.key] = row.rowid;
        for (const lot of (l.lots || []).filter((x) => x.name)) {
          did(W.packLots, await add(W.packLots, [ctl(F.plName, 2, lot.name), to(F.plLine, row.rowid), to(F.plProduct, l.productId), to(F.plLot, lot.id), ctl(F.plQty, 6, String(l.tracked === 'Lot' ? Math.abs(l.qty) : 1)), to(F.plOrder, order.rowid)]));
        }
      };
      // six at a time, a combo before what is chosen in it
      let done = 0;
      for (const part of [all.filter((l) => !l.comboParent), all.filter((l) => l.comboParent)]) {
        for (let i = 0; i < part.length; i += 6) {
          setBusy('Saving the lines… ' + done + ' of ' + all.length);
          const some = part.slice(i, i + 6), ends = await Promise.allSettled(some.map(saveLine)), failed = ends.find((x) => x.status === 'rejected');
          if (failed) throw failed.reason;
          done += some.length;
        }
      }
      setBusy('Checking the total…');
      const same = async () => Math.abs(num((await read())[F.oTotal]) - totals.total) < 0.005;
      if (!totals.total) await pause(2500);
      if (!(await waitFor(same, 8, 700))) {
        // lines saved at the same moment can miss each other in the order's sum: one of them saved again adds it up afresh
        await update(W.lines, rowOf[all[all.length - 1].key], [to(F.lOrder, order.rowid)]);
        if (!(await waitFor(same, 10, 1000))) throw new Error('The order total on the server (' + money(num(o[F.oTotal])) + ') does not match the screen (' + money(totals.total) + ').');
      }
      let real = tenders.filter((p) => p.amount);
      if (!real.length) { const pm = tenders[0] || sh.methods.find((x) => x.isCash) || sh.methods[0]; real = [{ methodId: pm.methodId || pm.id, name: pm.name, amount: 0 }]; }
      for (const p of real) {
        setBusy('Recording ' + p.name + '…');
        did(W.payments, await add(W.payments, [to(F.pyOrder, order.rowid), to(F.pyMethod, p.methodId), ctl(F.pyAmount, 8, String(p.amount)), ctl(F.pyDate, 16, at), mine(F.pyUser), to(F.pySession, session.id)]));
      }
      paidIn = true;
      setBusy('Confirming the payment…');
      const isNew = () => keys(o[F.oState])[0] === K.oNew, tooMuch = () => /^NOT PAID/.test(o[F.oInternal] || '');
      await waitFor(async () => { await read(); return !isNew() || tooMuch(); }, 25, 800);
      if (isNew() && tooMuch()) { paidIn = false; throw new Error((o[F.oInternal] || '').replace(/^NOT PAID: */, '').replace(/^./, (c) => c.toUpperCase())); }
      keep(undoKey, null);
      const isPaid = !isNew(), name = o[F.oName] || order[F.oName] || '', invoiced = toInvoice && isPaid;
      // the invoice takes half a minute: it is asked for now and followed while the cashier goes on
      const asked = invoiced ? press(W.orders, order.rowid, B.invoice).then(() => '', (e) => e.message) : null;
      setBusy('Printing the receipt…');
      const slip = await receiptFor(order.rowid).catch(() => null);
      setResult({ ok: true, isPaid, isRefund: payOut, said: '', making: invoiced, id: order.rowid, name, slip });
      if (invoiced) followInvoice(order.rowid, name, asked);
      emptyOrder(); setScreen('receipt');
      refreshSession(); setTimeout(refreshSession, 5000); afterSale(name);       // the session's totals count the order a moment later
    } catch (e) {
      const why = (e && e.message) || String(e), name = (order && (o[F.oName] || order[F.oName])) || '';
      let undone = '';
      if (order && !paidIn) {
        setBusy('Undoing…');
        try { await takeBack(made, why); keep(undoKey, null); undone = 'Nothing was ' + (payOut ? 'refunded' : 'sold') + ': order ' + name + ' is cancelled. What you entered is still here.'; }
        catch (x) { undone = 'Order ' + name + ' could not be cancelled (' + x.message + '). It is tried again when this screen opens next.'; }
      } else if (order) undone = 'Order ' + name + ' and its payments were saved. Look at it in POS Orders before you sell it again.';
      setResult({ ok: false, isRefund: payOut, error: why, undone, name }); setScreen('receipt');
    } finally { setBusy(''); }
  }
  const tell = (text) => setTold((x) => x.concat([{ id: Date.now() + text, text }]));
  // The invoice's number joins the receipt on the screen when it is there; what went wrong is said there, or on top when the cashier has gone on.
  async function followInvoice(id, name, asked) {
    setMaking((x) => x.concat([name]));
    let o = {}, said = '';
    const invoice = () => rel(o[F.oInvoice])[0] || null;
    const refusal = await asked;
    if (refusal) said = 'The invoice was not made: ' + refusal;
    // it is there as a draft first, and gets its number when it is confirmed
    else if (!(await waitFor(async () => { o = await detail(W.orders, id); return /\d/.test((invoice() || {}).name || '') || o[F.oMessage]; }, 90, 1000))) said = invoice() ? 'The invoice is made and still a draft. Look at it in the order.' : 'The invoice is not there yet. Look at the order in a moment.';
    else if (!invoice()) said = 'The invoice was not made: ' + o[F.oMessage];
    setMaking((x) => x.filter((n) => n !== name));
    setResult((r) => (r && r.id === id ? { ...r, making: false, said, slip: r.slip && { ...r.slip, invoice: invoice() } } : r));
    if (shownRef.current === id) return;
    if (said) tell('Order ' + name + ': ' + said); else setToast('Invoice ' + invoice().name + ' of order ' + name + ' is made');
  }
  // Asked for later, from the receipt of an earlier order, or again when it could not be made. What was said the last time goes first: followInvoice would take it for the answer.
  async function invoiceNow() {
    const { id, name } = result;
    setResult((r) => ({ ...r, making: true, said: '' }));
    try { await update(W.orders, id, [ctl(F.oMessage, 2, '')]); } catch (e) { setResult((r) => (r && r.id === id ? { ...r, making: false, said: 'The invoice was not made: ' + e.message } : r)); return; }
    followInvoice(id, name, press(W.orders, id, B.invoice).then(() => '', (e) => e.message));
  }
  // A sale that could not be finished: nobody at the till may delete, so its amounts go to zero and the order is cancelled, last things first.
  async function takeBack(list, why) {
    for (const [ws, id] of list.slice().reverse()) {
      if (ws === W.payments) await update(ws, id, [ctl(F.pyAmount, 8, '0')]);
      if (ws === W.lines) await update(ws, id, [ctl(F.lQty, 6, '0')]);
      if (ws === W.orders) await update(ws, id, [ctl(F.oRounding, 6, '0'), pick(F.oState, K.oCancelled), ctl(F.oInternal, 2, 'Cancelled at the till: the sale could not be saved. ' + why)]);
    }
  }
  async function finishUndo() {
    const left = kept(undoKey), first = Array.isArray(left) && left.find((x) => x[0] === W.orders);
    if (!first) return;
    try {
      const d = await detail(W.orders, first[1]);
      if (keys(d[F.oState])[0] === K.oNew) { await takeBack(left, 'The screen was closed before it was done.'); setToast('Unfinished order ' + (d[F.oName] || '') + ' was cancelled.'); }
      keep(undoKey, null);
    } catch (e) { setToast('An unfinished sale could not be undone: ' + e.message); }
  }
  async function afterSale(name) {
    try {
      const today = stamp(new Date()).slice(0, 10);
      const open = (await rows(W.sessions, relEq(F.sesConfig, configId))).filter((s) => keys(s[F.sesState])[0] === K.sesInProgress || String(s.ctime).slice(0, 10) === today).map((s) => s.rowid);
      const done = open.length ? (await rows(W.orders, relEq(F.oSession, open))).filter((x) => [K.oPaid, K.oPosted].includes(keys(x[F.oState])[0]) && String(x.ctime).slice(0, 10) === today) : [];
      await updateWb([ctl(F.wbLast, 2, name), ctl(F.wbCurRef, 2, ''), ctl(F.wbCount, 6, String(done.filter((x) => num(x[F.oTotal]) > 0).length)),
        ctl(F.wbTotal, 8, String(R(done.reduce((a, x) => a + num(x[F.oTotal]), 0)))), to(F.wbSession, session && session.id)].filter(Boolean));
    } catch (e) { /* the terminal's own counters can wait for the next sale */ }
  }
  // What a receipt says, read back from the saved order, so that the first print and every later one are the same.
  async function receiptFor(id) {
    const [o, ls, ps, lots] = await Promise.all([detail(W.orders, id), rows(W.lines, relEq(F.lOrder, id)), rows(W.payments, relEq(F.pyOrder, id)), rows(W.packLots, relEq(F.plOrder, id))]);
    ls.sort((a, b) => num(a[F.lPlace]) - num(b[F.lPlace]) || byNumber(a, b));
    // Whoever adds the lines up comes to a figure below them: with a price that has its tax in it on the receipt every line is shown with its
    // taxes, as Odoo does, and they make the total; without one no line is, and they make the subtotal.
    const taxed = ls.some((l) => asSold(l).rates.included), seen = (l, qty = l.qty, disc = l.disc) => lineSums(l.price, qty, disc, l.rates)[taxed ? 'total' : 'gross'];
    const lines = underParents(ls.map((l) => ({ id: l.rowid, of: one(l[F.lComboParent]), ...asSold(l), child: ids(l[F.lComboParent]).length > 0, parent: l[F.lIsComboParent] === '1', each: seen(asSold(l), 1, 0), shown: R(seen(asSold(l)) + ls.filter((x) => one(x[F.lComboParent]) === l.rowid).reduce((a, x) => a + seen(asSold(x)), 0)), lots: lots.filter((x) => one(x[F.plLine]) === l.rowid).map((x) => x[F.plName]) })), 'id', 'of');
    const who = rel(o[F.oPartner])[0] || {}, sum = (f) => R(lines.reduce((a, l) => a + f(l), 0));
    const card = who.sid ? sh.contacts.find((c) => c.id === who.sid) || {} : {};
    return { id, name: o[F.oName] || '', code: o[F.oCode] || '', email: o[F.oEmail] || card.email || '', date: String(o[F.oDate] || o.ctime || '').slice(0, 16), cashier: (rel(o[F.oUser])[0] || {}).fullname || '', customer: who.sid && who.name ? who.name : '', vat: card.vat || '',
      isRefund: ids(o[F.oRefundOf]).length > 0, refundOf: (rel(o[F.oRefundOf])[0] || {}).name || '', note: o[F.oNote] || '', preset: (rel(o[F.oPreset])[0] || {}).name || '', time: String(o[F.oTime] || '').slice(0, 16), lines,
      taxed, sub: sum((l) => l.sums.sub), total: sum((l) => l.sums.total), taxes: taxTotals([].concat(...lines.map((l) => taxParts(l.sums, l.taxIds, sh.taxes)))), rounding: num(o[F.oRounding]), change: num(o[F.oChange]),
      off: R(sum((l) => (l.price < 0 ? -seen(l) : seen(l, l.qty, 0) - seen(l)))), items: lines.filter((l) => !l.parent && !(l.price < 0 && ids(o[F.oRefundOf]).length)).reduce((a, l) => R(a + Math.abs(l.qty)), 0),
      pays: ps.sort((a, b) => String(a.ctime).localeCompare(String(b.ctime))).map((p) => ({ name: (rel(p[F.pyMethod])[0] || {}).name || '', amount: num(p[F.pyAmount]) })), invoice: rel(o[F.oInvoice])[0] || null };
  }
  // The receipt by email: the order is ticked when the email has gone out, which takes up to a minute; the cashier can go on.
  async function mailReceipt() {
    const { id, name } = result, at = String(result.mail === undefined ? result.slip.email : result.mail).trim();
    const show = (mailed) => setResult((r) => (r && r.id === id ? { ...r, mailed } : r));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(at)) { show({ bad: true, text: 'Give an email address first.' }); return; }
    show({ going: true, text: 'The receipt is being sent to ' + at + '. This takes up to a minute; you can go on.' });
    let gone = false, why = '';
    try {
      if ((await detail(W.orders, id))[F.oMailed] === '1') await update(W.orders, id, [ctl(F.oMailed, 36, '0')]);
      await press(W.orders, id, B.mail, [ctl(F.oEmail, 5, at)]);
      gone = await waitFor(async () => (await detail(W.orders, id))[F.oMailed] === '1', 60, 1500);
    } catch (e) { why = ' ' + e.message; }
    const text = gone ? 'The receipt was emailed to ' + at + '.' : 'The receipt was not emailed to ' + at + '.' + why + ' Check the address and send it again, or print it.';
    show({ bad: !gone, text });
    if (shownRef.current !== id) { if (gone) setToast(text); else tell('Order ' + name + ': ' + text); }
  }
  async function reprint(o) {
    setModal((x) => ({ ...x, loading: true, error: '' }));
    try { const slip = await receiptFor(o.id); setResult({ ok: true, isPaid: true, again: true, id: o.id, name: slip.name, isRefund: slip.isRefund, said: '', slip }); setModal(null); setScreen('receipt'); }
    catch (e) { setModal((x) => ({ ...x, loading: false, error: e.message })); }
  }

  // ---------- customers added or corrected at the till ----------
  // The words of the window: [field, type, key]. LHDN refuses an e-invoice without street, city and state; a plain sale needs none of them.
  const ABOUT = [[F.cName, 2, 'name'], [F.cPhone, 3, 'phone'], [F.cEmail, 5, 'email'], [F.cVat, 2, 'vat'], [F.cIdNumber, 2, 'idNumber'],
    [F.cStreet, 2, 'street'], [F.cStreet2, 2, 'street2'], [F.cCity, 2, 'city'], [F.cZip, 2, 'zip']];
  const WHERE = [[F.cState, 'state'], [F.cCountry, 'country']];
  const inWindow = (change) => setModal((x) => (x && x.type === 'newCustomer' ? change(x) : x));
  // The countries, and the states of the chosen one, read once each when the window needs them. A new customer starts in Malaysia.
  async function loadPlaces(country, fresh) {
    const kept_ = placesRef.current, byName = (a, b) => a.name.localeCompare(b.name);
    try {
      if (!kept_.countries) kept_.countries = (await rows(W.countries)).map((r) => ({ id: r.rowid, name: r[F.cyName] || '', code: r[F.cyCode] || '' })).sort(byName);
      const at = country || (fresh ? (kept_.countries.find((x) => x.code === 'MY') || {}).id || '' : '');
      if (at && !kept_.states[at]) kept_.states[at] = (await rows(W.states, relEq(F.stCountry, at))).map((r) => ({ id: r.rowid, name: r[F.stName] || '' })).sort(byName);
      inWindow((x) => ({ ...x, country: x.country || at, countries: kept_.countries, states: kept_.states[x.country || at] || [] }));
    } catch (e) { inWindow((x) => ({ ...x, noPlaces: true })); }
  }
  function newCustomer(name) { setModal({ type: 'newCustomer', name, idType: K.cBrn }); loadPlaces('', true); }
  async function editCustomer(c, why) {
    setModal({ type: 'newCustomer', id: c.id, name: c.name, busy: true, why });
    try {
      const { row: d, allowEdit } = await record(W.contacts, c.id);
      if (!d.rowid) throw new Error('This customer could not be read.');
      const was = { name: d[F.cName] || '', phone: d[F.cPhone] || '', email: d[F.cEmail] || '', vat: d[F.cVat] || '', idType: keys(d[F.cIdType])[0] || '', idNumber: d[F.cIdNumber] || '',
        street: d[F.cStreet] || '', street2: d[F.cStreet2] || '', city: d[F.cCity] || '', zip: d[F.cZip] || '', state: (rel(d[F.cState])[0] || {}).sid || '', country: (rel(d[F.cCountry])[0] || {}).sid || '' };
      setModal({ type: 'newCustomer', id: c.id, ...was, idType: was.idType || K.cBrn, was, company: (rel(d[F.cParent])[0] || {}).name || '', locked: !allowEdit, why });
      loadPlaces(was.country, false);
    } catch (e) { setModal({ type: 'customer', q: c.name, error: e.message }); }
  }
  async function correctCustomer(x) {
    const now = { ...x, name: x.name.trim(), phone: phoneOf(x.phone) };
    const changed = ABOUT.filter((f) => (now[f[2]] || '') !== x.was[f[2]]).map((f) => ctl(f[0], f[1], now[f[2]] || ''))
      .concat(WHERE.filter((f) => (now[f[1]] || '') !== x.was[f[1]]).map((f) => ctl(f[0], 29, JSON.stringify(now[f[1]] ? [{ sid: now[f[1]] }] : []))));
    if (x.idNumber && x.idType !== x.was.idType) changed.push(pick(F.cIdType, x.idType));
    if (changed.length) await update(W.contacts, x.id, changed);
    const c = { id: x.id, name: now.name, phone: now.phone, email: x.email || '', vat: x.vat || '', street: x.street || x.street2 || '' };
    setShop((s) => ({ ...s, contacts: s.contacts.filter((o) => o.id !== c.id).concat([c]).sort((a, b) => a.name.localeCompare(b.name)) }));
    if (customer && customer.id === c.id) { loadCustomer(c.id, c.name, c.street); setModal(null); } else setModal({ type: 'customer', q: c.name });
    setToast(changed.length ? c.name + ' saved' : 'Nothing was changed');
  }
  async function saveCustomer(x) {
    if (!String(x.name || '').trim()) { setModal({ ...x, error: 'A name is needed.' }); return; }
    if (String(x.email || '').trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(x.email).trim())) { setModal({ ...x, error: 'This is not an email address: ' + x.email }); return; }
    setModal({ ...x, busy: true, error: '' });
    try {
      if (x.id) { await correctCustomer(x); return; }
      const now = { ...x, name: x.name.trim(), phone: phoneOf(x.phone) };
      const own = ABOUT.map((f) => ctl(f[0], f[1], now[f[2]] || '')).concat([x.idNumber ? pick(F.cIdType, x.idType || K.cBrn) : null]).filter((c) => c && c.value)
        .concat(WHERE.filter((f) => x[f[1]]).map((f) => ctl(f[0], 29, JSON.stringify([{ sid: x[f[1]] }]))));
      const row = await add(W.contacts, own.concat(await formStart(W.contacts, own)));
      const c = { id: row.rowid, name: x.name.trim(), phone: phoneOf(x.phone), email: x.email || '', vat: x.vat || '', street: x.street || x.street2 || '' };
      setShop((s) => ({ ...s, contacts: s.contacts.concat([c]).sort((a, b) => a.name.localeCompare(b.name)) }));
      loadCustomer(c.id, c.name, c.street); setModal(null); setToast(c.name + ' added');
    } catch (e) { setModal({ ...x, busy: false, error: e.message }); }
  }
  // what the worksheet's own form starts with, for the fields not given here
  async function formStart(worksheetId, given) {
    const r = await api('GetWorksheetInfo', { worksheetId, getTemplate: true });
    return (((r && r.template) || {}).controls || []).map((c) => {
      const d = json((c.advancedSetting || {}).defsource, []) || [], v = d.length === 1 && !d[0].cid ? d[0].staticValue : '';
      if (!v || given.some((g) => g.controlId === c.controlId)) return null;
      if (c.type === 29) { const linked = (json(v, []) || []).map((x) => (typeof x === 'string' ? json(x, {}) : x)).filter((x) => x && x.rowid); return linked.length ? ctl(c.controlId, 29, JSON.stringify(linked.map((x) => ({ sid: x.rowid })))) : null; }
      return ctl(c.controlId, c.type, c.type === 9 || c.type === 11 ? JSON.stringify(keys(v)) : v);
    }).filter(Boolean);
  }

  // ---------- the session: open, count, cash in and out, close ----------
  const boxed = (x) => setModal((p) => (p && p.type === 'session' ? { ...p, ...x } : p));
  async function act(label, fn) {
    boxed({ busy: label, error: '' });
    try { await fn(); } catch (e) { boxed({ error: e.message || String(e) }); } finally { boxed({ busy: '' }); }
  }
  async function openBox() {
    setModal({ type: 'session', loading: true, error: '', busy: '' });
    try { await readBox(); } catch (e) { boxed({ loading: false, error: e.message }); }
  }
  async function readBox(typed) {      // typed: the window as it stands, whose counts and note are kept
    const s = await readSession();
    if (!s || s.state === K.sesOpening) { boxed({ loading: false, s, counted: s ? s.expected.toFixed(2) : '', note: '' }); return; }
    const [d, os, ps, ct, mv] = await Promise.all([detail(W.sessions, s.id), rows(W.orders, relEq(F.oSession, s.id)), rows(W.payments, relEq(F.pySession, s.id)), rows(W.counts, relEq(F.ctSession, s.id)), rows(W.cashMoves, relEq(F.cmSession, s.id))]);
    const by = {};
    ps.forEach((p) => { const x = rel(p[F.pyMethod])[0] || {}; by[x.sid] = by[x.sid] || { id: x.sid, name: x.name, amount: 0 }; by[x.sid].amount = R(by[x.sid].amount + num(p[F.pyAmount])); });
    const cash = {}; sh.methods.forEach((x) => { cash[x.id] = x.isCash; });
    boxed({ loading: false, s, coins: typed ? typed.coins : null, note: typed ? typed.note : d[F.sesNote] || '', counted: typed && num(typed.counted) !== typed.expected ? typed.counted : num(s.state === K.sesClosing && filled(d[F.sesCounted]) ? d[F.sesCounted] : d[F.sesExpected]).toFixed(2), expected: num(d[F.sesExpected]), opening: num(d[F.sesOpening]), received: num(d[F.sesCash]), change: num(d[F.sesChange]),
      cashIn: num(d[F.sesIn]), cashOut: num(d[F.sesOut]), unpaid: os.filter((x) => keys(x[F.oState])[0] === K.oNew).map((x) => x[F.oName]), count: os.filter((x) => [K.oPaid, K.oPosted].includes(keys(x[F.oState])[0])).length, any: os.length,
      others: Object.values(by).filter((x) => !cash[x.id]), counts: ct.map((x) => { const id = one(x[F.ctMethod]); return { id: x.rowid, name: x[F.ctName] || '', expected: (by[id] || {}).amount || 0, counted: ((typed ? typed.counts : []).find((c) => c.id === x.rowid) || { counted: filled(x[F.ctCounted]) ? num(x[F.ctCounted]).toFixed(2) : '' }).counted, was: filled(x[F.ctCounted]) ? num(x[F.ctCounted]).toFixed(2) : '' }; }),
      moves: mv.map((x) => ({ id: x.rowid, reason: x[F.cmReason], out: keys(x[F.cmType])[0] === K.cmOut, amount: num(x[F.cmAmount]) })), ask: false, over: s.state === K.sesClosing, move: null });
  }
  const openSession = () => act('Opening a session…', async () => {
    await press(W.configs, configId, B.open);
    if (!(await waitFor(async () => !!(await readSession()), 20, 1000))) throw new Error('No session was opened. Your notices say why.');
    await readBox();
  });
  const confirmOpening = (x) => act('Opening the session…', async () => {
    if (!filled(x.counted)) throw new Error('Count the cash in the drawer first.');
    await press(W.sessions, x.s.id, B.confirm, [ctl(F.sesOpening, 8, String(num(x.counted))), ctl(F.sesOpeningNote, 2, noteWith(x))]);
    if (!(await waitFor(async () => ((await readSession()) || {}).state === K.sesInProgress, 20, 1000))) throw new Error('The session is not open yet. Try again in a moment.');
    setModal(null); setToast('The session is open.');
  });
  const cancelSession = (x) => act('Cancelling the session…', async () => {
    await press(W.sessions, x.s.id, B.cancel);
    if (!(await waitFor(async () => !(await readSession()), 15, 1000))) throw new Error('You can only cancel a session that is in opening control state and has no orders.');
    await readBox();
  });
  const moveCash = (x) => act('Saving…', async () => {
    if (!(num(x.move.amount) > 0)) throw new Error('The amount must be above 0.');
    if (!String(x.move.reason || '').trim()) throw new Error('Give a reason.');
    // the drawer is counted while the session closes: no money goes in or out until it is open again
    if (keys((await detail(W.sessions, x.s.id))[F.sesState])[0] !== K.sesInProgress) { await readBox(); throw new Error('Session ' + x.s.name + ' is being closed: cash can no longer be moved.'); }
    await add(W.cashMoves, [to(F.cmSession, x.s.id), pick(F.cmType, x.move.out ? K.cmOut : K.cmIn), ctl(F.cmAmount, 8, String(R(num(x.move.amount)))), ctl(F.cmReason, 2, x.move.reason.trim())]);
    await waitFor(async () => { const d = await detail(W.sessions, x.s.id); return R(num(d[F.sesIn]) + num(d[F.sesOut])) !== R(x.cashIn + x.cashOut); }, 8, 700);
    await readBox(x);
  });
  const gaps = (x) => [R(num(x.counted) - x.expected)].concat((x.counts || []).filter((c) => filled(c.counted)).map((c) => R(num(c.counted) - c.expected))).filter(Boolean);
  const keepCounts = async (x) => { for (const c of x.counts) if (c.counted !== c.was) await update(W.counts, c.id, [ctl(F.ctCounted, 8, filled(c.counted) ? String(num(c.counted)) : '')]); };
  const stillMaking = () => { if (making.length) boxed({ error: 'The invoice of ' + making.join(', ') + ' is still being made. Close in a moment.' }); return making.length > 0; };
  const closeSession = (x, sure) => {
    if (stillMaking()) return;
    if (gaps(x).length && !sure) { boxed({ ask: true, error: '' }); return; }
    act('Closing the session…', async () => {
      await keepCounts(x);
      await press(W.sessions, x.s.id, B.close, [ctl(F.sesCounted, 8, String(num(x.counted))), ctl(F.sesNote, 2, noteWith(x))]);
      await ended(x, x.s.state === K.sesClosing ? 12 : 25);
    });
  };
  // the manager accepts what stands in the window, also when it was counted again since the refusal
  const acceptGap = (x) => !stillMaking() && act('Closing the session…', async () => {
    await keepCounts(x);
    await update(W.sessions, x.s.id, [ctl(F.sesCounted, 8, String(num(x.counted))), ctl(F.sesNote, 2, noteWith(x))]);
    await press(W.sessions, x.s.id, B.accept);
    await ended(x, 30);
  });
  async function ended(x, tries) {
    let state = '';
    await waitFor(async () => { state = keys((await detail(W.sessions, x.s.id))[F.sesState])[0]; return state === K.sesClosed || (state === K.sesClosing && x.s.state !== K.sesClosing); }, tries, 1000);
    await readSession();
    if (state === K.sesClosed) { boxed({ s: null, done: x.s.name, doneId: x.s.id, ask: false }); return; }
    if (state === K.sesClosing) { boxed({ s: { ...x.s, state }, over: true, ask: false }); return; }
    throw new Error('The session was not closed. Your notices say why.');
  }

  // the drawer counted by notes and coins: its sum is the count, and what was counted stands in the session's note
  const gapLine = (counted, expected) => {
    if (!filled(counted)) return null;
    const g = R(num(counted) - expected);
    return <div className={'flex justify-between ' + (g ? 'text-rose-700 font-semibold' : 'text-emerald-700')}><span>Difference</span><span className="font-mono">{(g > 0 ? '+' : '') + g.toFixed(2)}</span></div>;
  };
  const coinSum = (coins) => R(sh.coins.reduce((a, c) => a + c.value * num((coins || {})[c.id]), 0));
  const noteWith = (x) => {
    const some = sh.coins.filter((c) => num((x.coins || {})[c.id]));
    if (!some.length) return x.note || '';
    return [(x.note || '').replace(/\n?Cash count:[\s\S]*$/, '').trim(), 'Cash count:\n' + some.map((c) => num(x.coins[c.id]) + ' x ' + c.name).join('\n') + '\nTotal: ' + money(coinSum(x.coins))].filter(Boolean).join('\n');
  };
  // the session's sales report, on the receipt printer: X while it is open, Z once it is closed
  const printReport = (id) => act('Working out the sales report…', async () => {
    const d = await gatherSales(rows, { W, F, K }, { session: id }), s = d.sessions[0];
    if (!s) throw new Error('The session could not be read.');
    printPage(detailsSlip(saleDetails(d, ''), { title: s.state === 'closed' ? 'Z Report' : 'X Report', session: s.name, period: [s.from, s.to].filter(Boolean).join(' – '), shops: sh.name, asOf: stamp(new Date()).slice(0, 16), by: me.fullname || '', company: sh.company }));
  });

  // ---------- the screen ----------
  shownRef.current = screen === 'receipt' && result ? result.id || '' : '';
  const small = width < 760;
  const shell = 'pos-shell h-screen min-h-[560px] flex flex-col bg-slate-100 rounded-xl overflow-hidden text-slate-800 relative';
  if (boot.loading) return <div className="h-screen flex items-center justify-center bg-slate-100 text-slate-500 text-sm rounded-xl">Loading products, payment methods and session…</div>;
  if (boot.error) return (
    <div className="h-screen flex flex-col items-center justify-center bg-slate-100 rounded-xl gap-3 p-6 text-center">
      <div className="text-rose-600 font-semibold">{boot.error}</div>
      <button onClick={load} className="px-4 py-2 rounded-lg bg-slate-800 text-white text-sm">Try again</button>
    </div>);

  const chip = 'bg-white/15 hover:bg-white/25 px-2 py-1 rounded disabled:opacity-50', plain = 'px-3 py-2 rounded-lg border text-sm bg-white disabled:opacity-50';
  const strong = (on) => 'px-3 py-2 rounded-lg font-semibold ' + (on ? 'bg-[#714B67] text-white' : 'bg-slate-200 text-slate-400');
  const pair = (left, right, className, key) => <div key={key || left} className={'flex justify-between gap-2 ' + (className || '')}><span>{left}</span><span className="font-mono">{right}</span></div>;
  const header = (<>
    <header className={'bg-[#714B67] text-white px-3 flex items-center justify-between shrink-0 gap-x-2 gap-y-1 ' + (small ? 'flex-wrap py-1.5' : 'h-11')}>
      <div className={'flex items-center gap-2 min-w-0 text-xs ' + (small ? 'flex-wrap' : '')}>
        <span className="font-bold text-sm whitespace-nowrap truncate">{sh.name}</span>
        <button onClick={openBox} disabled={readOnly || !!busy} title="Session" className={(selling ? 'bg-white/15 hover:bg-white/25' : 'bg-amber-400 text-slate-900 font-semibold') + ' flex items-center gap-1 px-2 py-1 rounded whitespace-nowrap'}>
          {selling && <span className="w-2 h-2 rounded-full bg-emerald-400"></span>}
          {selling ? session.name + ' · ' + session.count + ' · ' + money(session.total) : !session ? 'No open session: open one' : session.state === K.sesOpening ? session.name + ': count the opening cash' : session.name + ': being closed'}</button>
        {isRefund && <span className="bg-rose-500 px-2 py-0.5 rounded font-semibold whitespace-nowrap">Refund of {refundOf.name}</span>}
      </div>
      <div className={'flex items-center gap-1.5 text-xs ' + (small ? 'flex-wrap' : 'shrink-0')}>
        {sh.presets.length > 0 && (
          <select value={presetId} onChange={(e) => choosePreset(e.target.value)} disabled={readOnly || screen === 'receipt' || isRefund} className="bg-white/15 rounded px-1.5 py-1 text-white max-w-[150px]">
            <option value="" className="text-slate-900">No preset</option>
            {sh.presets.map((p) => <option key={p.id} value={p.id} className="text-slate-900">{p.name}{p.fee ? ' (+' + (p.feePct ? p.feeAmt + '%' : 'RM ' + p.feeAmt) + ')' : ''}</option>)}
          </select>)}
        {preset && preset.timed && !isRefund && screen !== 'receipt' && <button onClick={() => openTimes(preset)} disabled={readOnly || !!busy} title="Preset Time" className={chip + ' whitespace-nowrap'}>🕑 {time ? sayTime(time) : '--:--'}</button>}
        <button onClick={() => setModal({ type: 'customer', q: '' })} disabled={readOnly || screen === 'receipt' || isRefund} className={chip + ' max-w-[160px] truncate'}>{customer ? '👤 ' + customer.name : '👤 Customer'}</button>
        <button onClick={openOrders} disabled={readOnly || !!busy} className={chip}>🧾 Orders</button>
        <button onClick={() => setModal({ type: 'parked' })} disabled={readOnly || screen !== 'products'} className={chip} title="Parked orders">🗂 {parked.length}</button>
        <button onClick={load} disabled={!!busy} className={chip} title="Reload">⟳</button>
      </div>
    </header>
    {sh.unread.length > 0 && <div className="px-3 py-1.5 text-xs bg-amber-50 text-amber-800 border-b shrink-0">You may not read {sh.unread.join('; nor ')}. Ask an administrator for the right.</div>}
    {told.map((x) => <div key={x.id} className="px-3 py-1.5 text-xs bg-rose-50 text-rose-700 border-b shrink-0 flex justify-between gap-3"><span>{x.text}</span><button onClick={() => setTold((l) => l.filter((y) => y.id !== x.id))} title="Read">✕</button></div>)}
  </>);

  // the windows
  const modalBox = (title, body) => (
    <div className="absolute inset-0 bg-black/40 z-40 flex items-center justify-center p-4" onClick={() => { if (!modal.busy) setModal(null); }}>
      <div className="bg-white rounded-xl w-full max-w-lg max-h-[90%] flex flex-col overflow-hidden text-slate-800" onClick={(e) => e.stopPropagation()}>
        <div className="px-4 py-3 border-b font-semibold flex justify-between"><span>{title}</span><button onClick={() => { if (!modal.busy) setModal(null); }}>✕</button></div>
        {modal.error && <div className="px-4 py-2 text-sm text-rose-600 bg-rose-50 whitespace-pre-line">{modal.error}</div>}
        {body}
      </div>
    </div>);
  // (no {...props} on an element anywhere: the compiler would put a helper function of its own before the component)
  const entry = (label, key, keyboard, first, hint) => (
    <label key={key} className="text-xs text-slate-500 flex flex-col gap-1">{label}
      <input value={modal[key] || ''} onChange={(e) => setModal({ ...modal, [key]: e.target.value })} inputMode={keyboard || 'text'} autoFocus={!!first} placeholder={hint || ''} aria-label={label}
        onFocus={(e) => { if (keyboard === 'decimal') e.target.select(); }} className="border rounded-lg px-3 py-2 text-sm text-slate-800" /></label>);
  let modalEl = null;
  if (modal && modal.type === 'customer') modalEl = modalBox('Customer', (<>
    {modal.why && <div className="px-4 py-2 text-sm text-amber-800 bg-amber-50">{modal.why}</div>}
    <div className="p-3 border-b flex gap-2">
      <input autoFocus value={modal.q} onChange={(e) => setModal({ ...modal, q: e.target.value })} placeholder="Search name, phone, email or tax number" className="flex-1 border rounded-lg px-3 py-2 text-sm" />
      {customer && <button onClick={() => { noCustomer(); setToInvoice(false); setModal(null); }} className={plain}>No customer</button>}
      <button onClick={() => newCustomer(modal.q || '')} className={plain}>+ New</button>
    </div>
    <div className="overflow-y-auto">
      {sh.contacts.filter((c) => !modal.q || (c.name + ' ' + c.phone + ' ' + c.email + ' ' + c.vat).toLowerCase().includes(modal.q.toLowerCase())).slice(0, 200).map((c) => (
        <div key={c.id} onClick={() => { setModal(null); loadCustomer(c.id, c.name); }} className={'px-4 py-2.5 border-b cursor-pointer hover:bg-slate-50 flex items-center gap-2 ' + (customer && customer.id === c.id ? 'bg-[#714B67]/10' : '')}>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium">{c.name}</div>
            <div className="text-xs text-slate-500 break-words">{[c.phone, c.email, c.vat].filter(Boolean).join(' · ')}</div>
          </div>
          <button onClick={(e) => { e.stopPropagation(); editCustomer(c); }} className="px-2 py-1 rounded border text-xs text-slate-600 bg-white">Edit</button>
        </div>))}
    </div></>));
  if (modal && modal.type === 'newCustomer') modalEl = modalBox(modal.id ? 'Edit customer' : 'New customer', (<>
    {modal.why && <div className="px-4 py-2 text-sm text-amber-800 bg-amber-50">{modal.why}</div>}
    {modal.locked && <div className="px-4 py-2 text-sm text-amber-800 bg-amber-50">You may see this customer but not change it. Ask a manager.</div>}
    <div className="p-4 grid grid-cols-2 gap-3 overflow-y-auto">
      <div className="col-span-2">{entry('Name', 'name', 'text', true)}</div>
      {entry('Phone', 'phone', 'tel', false, '+60123456789')}
      {entry('Email', 'email', 'email')}
      {modal.company && <div className="col-span-2 text-xs text-slate-500">The address, the tax number and the ID are those of {modal.company}.</div>}
      {!modal.company && entry('Tax ID', 'vat')}
      {!modal.company && <label className="text-xs text-slate-500 flex flex-col gap-1">ID Type
        <select value={modal.idType} onChange={(e) => setModal({ ...modal, idType: e.target.value })} className="border rounded-lg px-3 py-2 text-sm text-slate-800 bg-white">
          <option value={K.cMyKad}>MyKad/MyTentera/MyPR/MyKAS</option><option value={K.cBrn}>Business Registration Number</option><option value={K.cPassport}>Passport</option><option value={K.cArmy}>Army</option>
        </select></label>}
      {!modal.company && entry('ID Number', 'idNumber')}
      {!modal.company && <div className="col-span-2 text-xs text-slate-500 border-t pt-2">{modal.why ? 'Address' : 'Address: only needed for an e-invoice.'}</div>}
      {!modal.company && <div className="col-span-2">{entry('Street', 'street')}</div>}
      {!modal.company && entry('Street 2', 'street2')}
      {!modal.company && entry('City', 'city')}
      {!modal.company && entry('ZIP', 'zip', 'numeric')}
      {!modal.company && !modal.noPlaces && <label className="text-xs text-slate-500 flex flex-col gap-1">State
        <select aria-label="State" value={modal.state || ''} onChange={(e) => setModal({ ...modal, state: e.target.value })} className="border rounded-lg px-3 py-2 text-sm text-slate-800 bg-white">
          <option value="">{modal.countries ? '' : 'Loading…'}</option>{(modal.states || []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select></label>}
      {!modal.company && !modal.noPlaces && <label className="text-xs text-slate-500 flex flex-col gap-1">Country
        <select aria-label="Country" value={modal.country || ''} onChange={(e) => { setModal({ ...modal, country: e.target.value, state: '', states: [] }); loadPlaces(e.target.value, false); }} className="border rounded-lg px-3 py-2 text-sm text-slate-800 bg-white">
          <option value="">{modal.countries ? '' : 'Loading…'}</option>{(modal.countries || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select></label>}
    </div>
    <div className="p-3 border-t flex justify-end gap-2">
      <button onClick={() => setModal({ type: 'customer', q: modal.id ? modal.name : '' })} disabled={modal.busy} className={plain}>Back</button>
      <button onClick={() => saveCustomer(modal)} disabled={modal.busy || modal.locked} className={strong(!modal.busy && !modal.locked)}>{modal.busy ? 'One moment…' : 'Save'}</button>
    </div></>));
  if (modal && modal.type === 'times') {
    const week = timesOf(modal.preset, new Date()), day = week.find((d) => d.day === modal.day) || week.find((d) => d.times.length) || week[0], taken = modal.taken || {};
    modalEl = modalBox('Time for ' + modal.preset.name, (<>
      {modal.why && <div className="px-4 py-2 text-sm text-amber-800 bg-amber-50">{modal.why}</div>}
      {modal.loading ? <div className="p-4 text-sm text-slate-400">Loading…</div> : modal.taken && (<>
        <div className="p-3 border-b flex flex-wrap gap-2">
          {week.map((d) => <button key={d.day} onClick={() => setModal({ ...modal, day: d.day })} disabled={!d.times.length} className={'px-2 py-1.5 rounded border text-xs disabled:opacity-40 ' + (d === day ? 'bg-[#714B67] text-white' : 'bg-white')}>{d.name + ' ' + d.day.slice(8) + '/' + d.day.slice(5, 7)}</button>)}</div>
        <div className="p-3 overflow-y-auto flex flex-wrap gap-2">
          {!day.times.length && <div className="text-sm text-slate-500">No time is free on the next seven days. Look at the days and hours of this preset.</div>}
          {day.times.map((at) => { const full = (taken[at] || 0) >= modal.preset.slots; return (
            <button key={at} onClick={() => { setTime(at); setModal(null); }} disabled={full} title={(taken[at] || 0) + ' of ' + modal.preset.slots + ' orders'}
              className={'px-3 py-2 rounded-lg border text-sm font-mono disabled:opacity-40 disabled:line-through ' + (at === time ? 'bg-[#714B67] text-white' : 'bg-white')}>{sayTime(at, at)}{full ? ' full' : ''}</button>); })}</div></>)}</>));
  }
  if (modal && modal.type === 'lots') modalEl = modalBox((modal.product.tracked === 'Serial' ? 'Serial number' : 'Lot') + ' for ' + modal.product.name, (<>
    <div className="p-3 border-b"><input autoFocus value={modal.q} onChange={(e) => setModal({ ...modal, q: e.target.value })} placeholder="Search or scan" className="w-full border rounded-lg px-3 py-2 text-sm"
      onKeyDown={(e) => { if (e.key === 'Enter') { const hit = modal.list.find((x) => x.name.toLowerCase() === modal.q.trim().toLowerCase()); if (hit) chooseLot(modal, hit); } }} /></div>
    <div className="overflow-y-auto">
      {modal.loading && <div className="p-4 text-sm text-slate-400">Loading…</div>}
      {!modal.loading && modal.list.length === 0 && <div className="p-4 text-sm text-slate-500">No {modal.product.tracked === 'Serial' ? 'serial number' : 'lot'} of this product {modal.back ? 'is known that could come back' : 'is on hand' + (sh.stock ? ' in ' + sh.stock : '')}.</div>}
      {modal.list.filter((x) => !modal.q || x.name.toLowerCase().includes(modal.q.toLowerCase())).map((x) => (
        <div key={x.id} onClick={() => chooseLot(modal, x)} className="px-4 py-2.5 border-b cursor-pointer hover:bg-slate-50 text-sm flex justify-between"><span className="font-mono">{x.name}</span>
          <span className="text-xs">{x.expiry && <span className={x.expired ? 'text-rose-600 font-semibold mr-2' : 'text-slate-500 mr-2'}>{x.expired ? 'Expired ' : 'Expires '}{sayMoment(x.expiry)}</span>}{!(modal.back && x.onHand <= 0) && <span className="text-emerald-700">On hand {x.onHand}</span>}</span></div>))}
    </div></>));
  if (modal && modal.type === 'variant') {
    // one row for each attribute; the variants without them are told apart by their words
    const { list, picks } = modal, told = list.every((p) => p.values.length && p.values.length === list[0].values.length), of = (p) => (told ? p.values : [{ of: '', seq: 0, name: p.text || p.name }]);
    const rowsOf = of(list[0]).map((x) => x.of), left = (chosen) => list.filter((p) => of(p).every((x) => !chosen[x.of] || chosen[x.of] === x.name)), hits = left(picks), done = rowsOf.every((r) => picks[r]) && hits[0];
    const choose = (row, name) => {
      let next = { ...picks, [row]: name };
      if (!left(next).length) next = { [row]: name };                            // no such pair: the other values are asked for again
      if (rowsOf.length === 1) { setModal(null); tapProduct(left(next)[0]); } else setModal({ ...modal, picks: next });
    };
    modalEl = modalBox(modal.name, (<>
      <div className="overflow-y-auto p-4 flex flex-col gap-4">
        {rowsOf.map((row) => {
          const seen = {}; list.forEach((p) => of(p).filter((x) => x.of === row).forEach((x) => { seen[x.name] = x.seq; }));
          return (
            <div key={row}>
              {row && <div className="text-sm font-semibold mb-2">{row}</div>}
              <div className="flex flex-wrap gap-2">
                {Object.keys(seen).sort((a, b) => seen[a] - seen[b]).map((name) => { const fits = left({ ...picks, [row]: name }), prices = fits.map((p) => priceFor(p, 1));
                  return (
                    <button key={name} onClick={() => choose(row, name)} className={'border rounded-lg px-3 py-2 text-sm ' + (picks[row] === name ? 'border-[#714B67] bg-[#714B67]/10' : fits.length ? '' : 'text-slate-400')}>{name}
                      {rowsOf.length === 1 && <span className="text-xs text-slate-500 ml-2">{money(prices[0])}</span>}</button>); })}
              </div>
            </div>); })}
      </div>
      {rowsOf.length > 1 && <div className="p-3 border-t"><button disabled={!done} onClick={() => { setModal(null); tapProduct(hits[0]); }} className={'w-full ' + strong(done)}>{done ? 'Add to order · ' + money(priceFor(hits[0], 1)) : 'Add to order'}</button></div>}</>));
  }
  if (modal && modal.type === 'combo') {
    const slots = sh.combos[modal.product.id] || [], { picks } = modal, count = (s, it) => (picks[s.id] || {})[it.id] || 0;
    const put = (s, it, n) => setModal({ ...modal, picks: { ...picks, [s.id]: { ...(s.max === 1 ? {} : picks[s.id]), [it.id]: Math.max(0, Math.min(n, s.max === 1 ? 1 : count(s, it) + s.max - picked(picks, s))) } } });
    const short = slots.find((s) => picked(picks, s) < s.free), all = comboPieces(slots, picks), cost = R(comboPrices(priceFor(modal.product, 1), all).reduce((a, u, i) => a + u * all[i].each, 0));
    modalEl = modalBox(modal.product.name, (<>
      <div className="overflow-y-auto p-4 flex flex-col gap-4">
        {slots.map((s) => (
          <div key={s.id}>
            <div className="text-sm font-semibold mb-2">{s.name} <span className="text-xs text-slate-500 font-normal">{s.free ? (s.free > 1 ? Math.min(picked(picks, s), s.free) + '/' + s.free : '1') + ' included' : 'from ' + money(s.base)}{s.max > Math.max(1, s.free) ? ', up to ' + s.max : ''}</span></div>
            <div className="grid grid-cols-2 gap-2">
              {s.items.map((it) => { const n = count(s, it), full = picked(picks, s) >= s.max;
                return (
                  <div key={it.id} className={'border rounded-lg text-sm flex items-stretch ' + (n ? 'border-[#714B67] bg-[#714B67]/10' : '')}>
                    <button onClick={() => put(s, it, s.max === 1 ? 1 - (s.free ? 0 : n) : n + 1)} className="flex-1 p-2 text-left">
                      <div className="font-medium">{it.name}</div>
                      <div className="text-xs text-slate-500">{it.extra ? (it.extra > 0 ? '+ ' : '- ') + money(Math.abs(it.extra)) : s.free ? 'included' : ''}</div>
                    </button>
                    {n > 0 && s.max > 1 && <div className="flex items-center gap-1 pr-2">
                      <button aria-label={'One less of ' + it.name} onClick={() => put(s, it, n - 1)} className="w-7 h-7 rounded border bg-white">−</button><b>{n}</b>
                      <button aria-label={'One more of ' + it.name} disabled={full} onClick={() => put(s, it, n + 1)} className="w-7 h-7 rounded border bg-white disabled:opacity-40">+</button></div>}
                  </div>); })}
            </div>
          </div>))}
      </div>
      <div className="p-3 border-t"><button disabled={!!short} onClick={() => { const x = modal; setModal(null); putCombo(x.product, x.picks, x.line); }} className={'w-full ' + strong(!short)}>
        {short ? 'Choose: ' + short.name : (modal.line ? 'Change the order' : 'Add to order') + ' · ' + money(cost)}</button></div></>));
  }
  if (modal && modal.type === 'orders') modalEl = modalBox('Orders', (<>
    <div className="p-3 border-b flex gap-2">
      <input autoFocus value={modal.q} onChange={(e) => setModal({ ...modal, q: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') searchOrders(modal.q); }} placeholder="Order reference, e.g. 00009" className="flex-1 border rounded-lg px-3 py-2 text-sm" />
      <button onClick={() => searchOrders(modal.q)} className={plain}>Search</button>
    </div>
    <div className="overflow-y-auto">
      {modal.loading && <div className="p-4 text-sm text-slate-400">Loading…</div>}
      {!modal.loading && (modal.list || []).length === 0 && <div className="p-4 text-sm text-slate-500">No orders found.</div>}
      {!modal.loading && (modal.list || []).map((o) => { const done = o.state === K.oPaid || o.state === K.oPosted; return (
        <div key={o.id} className="px-4 py-2 border-b flex justify-between items-center text-sm gap-2">
          <div className="min-w-0"><div className="font-medium">{o.name}{o.isRefund ? ' (refund)' : ''}</div><div className="text-xs text-slate-400 truncate">{[sayMoment(o.date), o.time && '🕑 ' + sayTime(o.time), o.customer, done ? '' : o.state === K.oCancelled ? 'Cancelled' : 'Not paid'].filter(Boolean).join(' · ')}</div></div>
          <div className="flex items-center gap-2 shrink-0"><span className="font-mono">{money(o.total)}</span>
            {done && <button onClick={() => reprint(o)} className="px-2 py-1 rounded border">Receipt</button>}
            {done && !o.isRefund && o.left > 0 && <button onClick={() => pickRefund(o)} className="px-2 py-1 rounded border text-rose-700">Refund</button>}</div>
        </div>); })}
    </div></>));
  if (modal && modal.type === 'parked') modalEl = modalBox('Parked orders', (
    <div className="overflow-y-auto">
      {parked.length === 0 && <div className="p-4 text-sm text-slate-500">No parked orders. Use "Park" to put the current order aside.</div>}
      {parked.map((t) => (
        <div key={t.id} className="px-4 py-2.5 border-b flex justify-between items-center text-sm">
          <div><div className="font-medium">{t.customer ? t.customer.name : 'Walk-in'} · {inLines(t.cart || [])}</div><div className="text-xs text-slate-400">{sayMoment(t.at)}{t.time ? ' · 🕑 ' + sayTime(t.time) : ''}</div></div>
          <div className="flex items-center gap-2"><span className="font-mono">{money(t.total)}</span>
            <button onClick={() => resumeOrder(t)} className="px-3 py-1 rounded bg-[#714B67] text-white">Resume</button>
            <button onClick={() => keepParked(parked.filter((x) => x.id !== t.id))} className="px-2 py-1 rounded border">✕</button></div>
        </div>))}
    </div>));
  if (modal && modal.type === 'lists') modalEl = modalBox('Price list', (
    <div className="overflow-y-auto">
      {(known(sh.list) ? [] : [{ id: '', name: 'Sales prices' }]).concat(sh.lists).map((l) => (
        <div key={l.id || 'none'} onClick={() => { setListPick(l.id); setModal(null); }} className={'px-4 py-2.5 border-b cursor-pointer hover:bg-slate-50 text-sm ' + (l.id === listId ? 'bg-[#714B67]/10 font-semibold' : '')}>{l.name}</div>))}
    </div>));
  if (modal && modal.type === 'tip') modalEl = modalBox('Tip', (<>
    <div className="p-4">{entry('Amount', 'value', 'decimal', true)}</div>
    <div className="p-3 border-t flex justify-end gap-2">
      {tipLine && <button onClick={() => setTip(0)} className={plain}>Take it off</button>}
      <button onClick={() => setTip(R(Math.max(0, num(modal.value))))} className={strong(true)}>Apply</button>
    </div></>));
  if (modal && modal.type === 'note') modalEl = modalBox('Note on ' + modal.name, (<>
    <div className="p-4 flex flex-col gap-3">
      <textarea autoFocus value={modal.note} onChange={(e) => setModal({ ...modal, note: e.target.value })} placeholder="Printed on the receipt" className="border rounded-lg p-2 text-sm h-20" />
      <div className="flex flex-wrap gap-2">{sh.notes.map((n) => <button key={n} onClick={() => setModal({ ...modal, note: [modal.note.trim(), n].filter(Boolean).join(', ') })} className={plain}>{n}</button>)}</div>
    </div>
    <div className="p-3 border-t flex justify-end gap-2">
      <button onClick={() => { const x = modal; setCart((prev) => prev.map((l) => (l.key === x.key ? { ...l, note: x.note.trim() } : l))); setModal(null); }} className={strong(true)}>Save</button>
    </div></>));
  if (modal && modal.type === 'discount') modalEl = modalBox('Discount on the whole sale', (<>
    <div className="p-4 flex gap-2 items-end">
      {entry(modal.kind === 'fixed' ? 'Amount, with the taxes in it' : 'Percentage', 'value', 'decimal', true)}
      {[['percent', '%'], ['fixed', 'RM']].map((x) => <button key={x[0]} onClick={() => setModal({ ...modal, kind: x[0] })} className={strong(modal.kind === x[0])}>{x[1]}</button>)}
    </div>
    <div className="p-3 border-t flex justify-end gap-2">
      {discount && <button onClick={() => { setDiscount(null); setModal(null); }} className={plain}>Take it off</button>}
      <button onClick={() => { const v = Math.max(0, num(modal.value)); setDiscount(v ? { value: modal.kind === 'fixed' ? R(v) : Math.min(100, v), type: modal.kind } : null); setModal(null); }} className={strong(true)}>Apply</button>
    </div></>));
  if (modal && modal.type === 'session') modalEl = modalBox('Session' + (modal.s ? ' ' + modal.s.name : ''), sessionBody());

  function sessionBody() {
    const x = modal, off = !!x.busy, set = (more) => setModal({ ...modal, ...more, error: '' });
    const noteBox = <textarea value={x.note || ''} onChange={(e) => set({ note: e.target.value })} placeholder="Note (optional)" className="border rounded-lg p-2 text-sm h-14 shrink-0 w-full" />;
    const coinBox = sh.coins.length > 0 && (!x.coins ? <button onClick={() => set({ coins: {} })} disabled={off} className={plain}>Count notes and coins</button> : (
      <div className="border rounded-lg p-3 grid grid-cols-2 gap-x-6 gap-y-1 text-sm">{sh.coins.map((c) => (
        <label key={c.id} className="flex justify-between items-center gap-2"><span>{c.name}</span>
          <input value={x.coins[c.id] || ''} inputMode="numeric" placeholder="0" aria-label={'How many ' + c.name} onChange={(e) => { const coins = { ...x.coins, [c.id]: e.target.value.replace(/[^0-9]/g, '') }; set({ coins, counted: coinSum(coins).toFixed(2), ask: false }); }} className="border rounded px-2 py-0.5 w-20 text-right" /></label>))}</div>));
    const foot = (buttons) => <div className="p-3 border-t flex justify-end gap-2 items-center">{off && <span className="text-sm text-slate-500 mr-auto">{x.busy}</span>}{buttons}</div>;
    if (x.loading) return <div className="p-4 text-sm text-slate-400">Loading…</div>;
    if (!x.s) return (<>
      <div className="p-4 text-sm">{x.done ? 'Session ' + x.done + ' is closed.' : 'No session is open at ' + sh.name + '.'}</div>
      {foot(<>{x.doneId && <button onClick={() => printReport(x.doneId)} disabled={off} className={plain}>🖨 Sales report</button>}
        <button onClick={openSession} disabled={off} className={strong(!off)}>Open a session</button></>)}</>);
    if (x.s.state === K.sesOpening) return (<>
      <div className="p-4 flex flex-col gap-3">
        {entry('Cash in the drawer', 'counted', 'decimal', true)}
        {coinBox}
        <div className="text-xs text-slate-500">The last closing left {money(x.s.expected)}.</div>
        {noteBox}
      </div>
      {foot(<><button onClick={() => cancelSession(x)} disabled={off} className={plain}>Cancel session</button><button onClick={() => confirmOpening(x)} disabled={off} className={strong(!off)}>Open the register</button></>)}</>);
    const gap = gaps(x);
    // refused before, and still beyond the limit as counted now: the largest of the differences, as the server judges it
    const beyond = x.over && sh.maxDiff !== null && gap.some((g) => Math.abs(g) > Math.abs(sh.maxDiff) + 0.000001);
    return (<>
      <div className="p-4 flex flex-col gap-3 overflow-y-auto text-sm">
        {x.unpaid.length > 0 && <div className="text-rose-700 bg-rose-50 rounded p-2">Cannot close session {x.s.name}: {x.unpaid.length} order(s) are still in draft (New) state ({x.unpaid.slice(0, 5).join(', ')}). Please pay or cancel all orders before closing the session.</div>}
        <div className="border rounded-lg p-3">
          <div className="font-semibold mb-1">Cash · {x.count} orders</div>
          {pair('Opening', x.opening.toFixed(2))}{pair('Cash received', x.received.toFixed(2))}{pair('Change given', (-x.change).toFixed(2))}
          {x.moves.map((v) => pair((v.out ? 'Cash out: ' : 'Cash in: ') + v.reason, (v.out ? '-' : '') + v.amount.toFixed(2), 'text-slate-500', v.id))}
          {pair('Expected in the drawer', x.expected.toFixed(2), 'font-semibold border-t mt-1 pt-1')}
        </div>
        {x.others.filter((o) => !x.counts.some((c) => c.name === o.name)).map((o) => pair(o.name, o.amount.toFixed(2), '', o.id))}
        {x.counts.map((c) => (<div key={c.id} className="flex flex-col gap-1">
          <div className="flex justify-between items-center gap-2"><span>{c.name} <span className="text-xs text-slate-500">expected {c.expected.toFixed(2)}</span></span>
            <input value={c.counted} inputMode="decimal" placeholder="Counted" onChange={(e) => set({ ask: false, counts: x.counts.map((y) => (y.id === c.id ? { ...y, counted: e.target.value } : y)) })} className="border rounded-lg px-3 py-1.5 w-32 text-right" /></div>
          {gapLine(c.counted, c.expected)}</div>))}
        <div className="flex justify-between items-center gap-2 font-semibold"><span>Cash counted</span>
          <input value={x.counted} inputMode="decimal" onChange={(e) => set({ counted: e.target.value, ask: false })} onFocus={(e) => e.target.select()} className="border rounded-lg px-3 py-1.5 w-32 text-right" /></div>
        {gapLine(x.counted, x.expected)}
        {coinBox}
        {noteBox}
        {x.move && (
          <div className="border rounded-lg p-3 flex flex-col gap-2">
            <div className="flex gap-2">{[[false, 'Cash in'], [true, 'Cash out']].map((y) => <button key={y[1]} onClick={() => set({ move: { ...x.move, out: y[0] } })} className={strong(x.move.out === y[0])}>{y[1]}</button>)}
              <input value={x.move.amount} inputMode="decimal" placeholder="Amount" onChange={(e) => set({ move: { ...x.move, amount: e.target.value } })} className="border rounded-lg px-3 py-1.5 w-28 text-right" /></div>
            <input value={x.move.reason} placeholder="Reason" onChange={(e) => set({ move: { ...x.move, reason: e.target.value } })} className="border rounded-lg px-3 py-1.5" />
            <div className="flex justify-end gap-2"><button onClick={() => set({ move: null })} disabled={off} className={plain}>Discard</button><button onClick={() => moveCash(x)} disabled={off} className={strong(!off)}>Save</button></div>
          </div>)}
      </div>
      {(x.ask || beyond) && <div className="px-4 pt-2 text-sm shrink-0">
          {beyond && !x.ask && <div className="text-rose-700 bg-rose-50 rounded p-2 whitespace-pre-line">{'The maximum difference allowed is ' + money(sh.maxDiff) + '.\n'}Please contact your manager to accept the closing difference.</div>}
          {x.ask && <div className="text-amber-800 bg-amber-50 rounded p-2">The money counted doesn't match what we expected ({gap.map((g) => (g > 0 ? '+' : '') + g.toFixed(2)).join(', ')}). Want to log the difference for the books?</div>}
      </div>}
      {foot(<>
        {!x.move && !x.ask && <button onClick={() => printReport(x.s.id)} disabled={off} className={plain}>🖨 Sales report</button>}
        {sh.manager && x.s.state === K.sesInProgress && !x.move && !x.ask && <button onClick={() => set({ move: { out: true, amount: '', reason: '' } })} disabled={off} className={plain}>Cash in / out</button>}
        {beyond && sh.manager && <button onClick={() => acceptGap(x)} disabled={off} className={plain}>Accept the difference and close</button>}
        {x.ask && <button onClick={() => set({ ask: false })} disabled={off} className={plain}>Discard</button>}
        <button onClick={() => closeSession(x, x.ask)} disabled={off || x.unpaid.length > 0 || !filled(x.counted)} className={strong(!off && !x.unpaid.length)}>{x.ask ? 'Proceed anyway' : 'Close the session'}</button></>)}</>);
  }

  const pad = (list, onPress, active) => (
    <div className="grid grid-cols-4 gap-1">
      {list.map((k) => (
        <button key={k[0]} onClick={() => onPress(k[0])} disabled={!k[0]} className={'h-9 rounded text-sm font-semibold border ' + (active === k[0] ? 'bg-[#714B67] text-white border-[#714B67]' : 'bg-white hover:bg-slate-100 border-slate-200')}>{k[1]}</button>))}
    </div>);
  const toastEl = toast && <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-sm px-4 py-2 rounded-lg z-50">{toast}</div>;

  // how the customer asks for an e-invoice later: the page as a code to scan and as its address, and the receipt's code
  function askView(page, s) {
    const q = qrPath(page + (page.includes('?') ? '&' : '?') + 'source=' + s.name + '%20' + s.code);
    return (
      <div className="flex gap-2 mt-2 items-start">
        {q && <svg viewBox={'0 0 ' + q.size + ' ' + q.size} width="92" height="92" className="shrink-0" shapeRendering="crispEdges"><rect width={q.size} height={q.size} fill="#fff" /><path d={q.path} fill="#000" /></svg>}
        <div className="min-w-0"><div className="font-bold">Need an e-invoice?</div><div className="text-[10px] break-all">{page}</div><div className="text-[11px]">Code: <b>{s.code}</b></div></div>
      </div>);
  }
  // the receipt, in the order Odoo prints it; amounts of a refund are shown without a minus
  function slipView(s, invoicing) {
    const up = s.isRefund ? -1 : 1, n = (v) => (v * up).toFixed(2), co = sh.company, rule = <div className="border-t border-dashed border-slate-500 my-2"></div>;
    return (
      <div id="pos-receipt" className="bg-white w-[300px] p-4 text-[12px] leading-snug shadow text-black">
        <style>{'@media print { body * { visibility: hidden !important; } #pos-receipt, #pos-receipt * { visibility: visible !important; } html, body, .pos-shell, .pos-shell * { overflow: visible !important; height: auto !important; min-height: 0 !important; } #pos-receipt { position: absolute; left: 0; top: 0; width: 72mm; padding: 0; box-shadow: none; } @page { size: 80mm auto; margin: 4mm; } }'}</style>
        {co.logo && <img src={co.logo} alt="" className="max-h-16 mx-auto mb-1" />}
        <div className="text-center font-bold text-sm">{s.isRefund ? 'Refund ' : 'Ticket '}{s.name}</div>
        {s.refundOf && <div className="text-center">of {s.refundOf}</div>}
        <div className="text-center">{sayMoment(s.date)}</div>
        {s.cashier && <div className="text-center">Served by: {s.cashier}</div>}
        {s.customer && <div className="text-center font-semibold mt-1">{s.customer}</div>}
        {s.vat && <div className="text-center">Tax ID: {s.vat}</div>}
        {s.preset && <div className="text-center">{s.preset}{s.time ? ': ' + sayTime(s.time, s.date) : ''}</div>}
        {sh.header && <div className="text-center whitespace-pre-line mt-1">{sh.header}</div>}
        {rule}
        {s.lines.map((l) => (
          <div key={l.id} className={'mb-1 ' + (l.child ? 'pl-3' : '')}>
            <div className="flex justify-between gap-2"><span>{l.qty * up} {l.name}</span>{!l.child && <span className="font-mono">{n(l.shown)}</span>}</div>
            {!l.child && !l.parent && l.price > 0 && Math.abs(l.qty) !== 1 && <div className="text-[11px] pl-3">{l.each.toFixed(2)} / unit</div>}
            {l.disc > 0 && !l.child && <div className="text-[11px] pl-3">{l.disc}% discount off{l.parent ? '' : ' on ' + l.each.toFixed(2)}</div>}
            {l.lots.length > 0 && <div className="text-[11px] pl-3">SN/Lot: {l.lots.join(', ')}</div>}
            {l.note && <div className="text-[11px] pl-3 italic">{l.note}</div>}
          </div>))}
        {s.note && <div className="italic">{s.note}</div>}
        {rule}
        {pair(s.taxed ? 'Subtotal without tax' : 'Subtotal', n(s.sub))}
        {s.taxes.map((t) => <div key={t.id}>{pair(t.name + (t.rate ? '' : ' (0%)'), n(t.amount))}<div className="text-[11px] pl-3 text-slate-600">Base {n(t.base)}</div></div>)}
        {s.rounding !== 0 && pair('Rounding', n(s.rounding))}
        {pair('Total', money(R(s.total + s.rounding) * up), 'font-bold text-sm mt-1')}
        {s.off > 0.004 && !s.isRefund && pair('Discount', s.off.toFixed(2))}
        {rule}
        {s.pays.map((p, i) => pair(p.name, n(p.amount), '', 'pay' + i))}
        {s.change > 0 && pair('Change', s.change.toFixed(2), 'font-semibold')}
        {pair('Total Items', String(s.items))}
        {co.page && s.code && !s.isRefund && s.total >= 0 && !s.invoice && !invoicing && askView(co.page, s)}
        {rule}
        <div className="text-center">
          <div className="font-semibold">{sh.name}</div>
          {co.name && <div>{co.name}</div>}
          {co.address && <div className="whitespace-pre-line">{co.address}</div>}
          {[co.phone && 'Tel: ' + co.phone, co.email, co.website].filter(Boolean).map((x) => <div key={x}>{x}</div>)}
          {co.registration ? <div>{co.registration}</div> : co.vat && <div>Tax ID: {co.vat}</div>}
          {co.sst && co.sst !== 'NA' && <div>SST {co.sst}</div>}
          {sh.footer && <div className="whitespace-pre-line mt-1">{sh.footer}</div>}
        </div>
      </div>);
  }

  if (screen === 'receipt' && result) {
    const paper = (<div key="paper" className="shrink-0">
      {result.ok && result.slip && slipView(result.slip, result.making)}
      {result.ok && !result.slip && <div className="bg-white p-6 rounded-xl max-w-md shadow text-sm">Order {result.name} is saved. Its receipt could not be read: open it from Orders.</div>}
      {!result.ok && (
        <div className="bg-white p-6 rounded-xl max-w-md shadow">
          <div className="text-rose-600 font-semibold mb-2">The {result.isRefund ? 'refund' : 'sale'} was not completed</div>
          <div className="text-sm mb-3">{result.error}</div>
          {result.undone && <div className="text-sm text-slate-600">{result.undone}</div>}
        </div>)}
    </div>);
    const next = (<div key="next" className={'flex flex-col gap-3 shrink-0 ' + (small ? 'w-full max-w-sm' : 'w-60')}>
      {result.ok && !result.again && <div className={'p-3 rounded-lg text-sm ' + (result.isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800')}>
        {result.isPaid ? (result.isRefund ? 'Refund paid.' : 'Paid.') : 'Saved, but the order is not marked Paid yet. Look at it in POS Orders in a moment.'}
        {result.isPaid && result.slip && result.slip.change > 0 && <div className="text-2xl font-bold mt-1">Change {money(result.slip.change)}</div>}</div>}
      {result.making && <div className="p-3 rounded-lg text-sm bg-slate-200 text-slate-700">The invoice is being made. You can go on with the next order.</div>}
      {result.said && <div className="p-3 rounded-lg text-sm bg-amber-100 text-amber-800">{result.said}</div>}
      {result.slip && result.slip.invoice && <a href={result.slip.invoice.link || '#'} target="_blank" rel="noreferrer" className="py-3 rounded-lg bg-white border font-semibold text-center">Invoice {result.slip.invoice.name}</a>}
      {result.ok && result.isPaid && result.slip && result.slip.customer && !result.slip.invoice && !result.making && <button onClick={invoiceNow} className="py-3 rounded-lg bg-white border font-semibold">Make the invoice</button>}
      {result.ok && result.slip && <button onClick={() => window.print()} className="py-3 rounded-lg bg-white border font-semibold">🖨 Print receipt</button>}
      {result.ok && result.slip && <div className="flex gap-1"><input value={result.mail === undefined ? result.slip.email : result.mail} onChange={(e) => setResult({ ...result, mail: e.target.value })} placeholder="Email address" className="border rounded-lg px-2 py-2 text-sm min-w-0 flex-1" />
        <button onClick={mailReceipt} disabled={!!(result.mailed && result.mailed.going)} className={plain}>{result.mailed && result.mailed.going ? '…' : '✉ Send'}</button></div>}
      {result.mailed && <div className={'p-3 rounded-lg text-sm ' + (result.mailed.going ? 'bg-slate-200 text-slate-700' : result.mailed.bad ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800')}>{result.mailed.text}</div>}
      {!result.ok && cart.length > 0 && <button onClick={() => { setResult(null); setScreen('products'); }} className="py-3 rounded-lg bg-white border font-semibold">Back to the order</button>}
      {result.again && <button onClick={() => { setResult(null); setScreen('products'); }} className="py-4 rounded-lg bg-[#714B67] text-white font-bold text-lg">Back to selling</button>}
      {!result.again && <button onClick={clearOrder} className="py-4 rounded-lg bg-[#714B67] text-white font-bold text-lg">New Order</button>}
    </div>);
    // on a narrow screen what to do next stands first and the paper under it, down to its last line
    return (
      <div key={screen} className={shell}>
        {header}
        <div className={'flex-1 min-h-0 flex gap-6 p-4 overflow-y-auto ' + (small ? 'flex-col items-center justify-start' : 'justify-center items-start')}>
          {small ? [next, paper] : [paper, next]}
        </div>
        {toastEl}{modalEl}
      </div>);
  }

  const summary = (<>
    {pair('Untaxed', money(totals.sub), 'text-slate-500')}
    {taxLines.map((t) => pair(t.name, money(t.amount), 'text-slate-500', t.id))}</>);

  if (screen === 'payment') return (
    <div key={screen} className={shell}>
      {header}
      <div className={'flex flex-1 ' + (small ? 'flex-col overflow-y-auto' : 'overflow-hidden')}>
        <div className={'bg-white p-3 flex flex-col gap-2 ' + (small ? 'border-b shrink-0' : 'w-56 border-r overflow-y-auto')}>
          <button onClick={() => setScreen('products')} disabled={!!busy} className="text-sm text-left text-slate-600 mb-1">← Back to order</button>
          <div className="text-xs uppercase text-slate-400 font-semibold">{payOut ? 'Pay out with' : 'Payment methods'}</div>
          {sh.methods.length === 0 && <div className="text-sm text-rose-600">No active payment methods on this POS Configuration.</div>}
          {sh.methods.map((pm) => (
            <button key={pm.id} onClick={() => addPay(pm)} disabled={!!busy} className="py-2.5 px-3 rounded-lg border bg-slate-50 hover:bg-slate-100 text-left font-semibold">
              {pm.isCash ? '💵 ' : pm.onAccount ? '📒 ' : '💳 '}{pm.name}</button>))}
          {customer && sh.methods.some((pm) => pm.onAccount) && (
            <div className="text-xs text-slate-500 border-t pt-2">{customer.name} owes {money(customer.owes)}{customer.limit !== null ? ', limit ' + money(customer.limit) : ''}
              {customer.limit !== null && tenders.some((p) => p.onAccount) && customer.owes + tenders.filter((p) => p.onAccount).reduce((a, p) => a + p.amount, 0) > customer.limit && <div className="text-rose-600 font-semibold">This sale goes over the limit.</div>}</div>)}
        </div>
        <div className={'flex-1 flex flex-col p-4 gap-3 ' + (small ? 'shrink-0' : 'overflow-y-auto')}>
          <div className="text-center">
            <div className="text-sm text-slate-500">{!st.covered ? (payOut ? 'Still to pay out' : 'Remaining') : st.change ? 'Change' : payOut ? 'Ready to pay out' : 'Paid in full'}</div>
            <div className={'text-4xl font-bold ' + (st.covered ? 'text-emerald-600' : 'text-slate-900')}>{money(Math.abs(st.covered ? st.change : st.left))}</div>
            <div className="text-sm text-slate-500 mt-1">{payOut ? 'Refund total ' : 'Total due '}{money(Math.abs(totals.total))}{st.rounding ? ' · Rounding ' + (payOut ? -st.rounding : st.rounding).toFixed(2) : ''}</div>
          </div>
          <div className="bg-white rounded-xl border divide-y">
            {pays.length === 0 && <div className="p-3 text-sm text-slate-400 text-center">{totals.total ? 'Choose a payment method.' : 'Nothing to pay.'}</div>}
            {pays.map((p) => (
              <div key={p.key} onClick={() => { setPaySel(p.key); setPayBuf(''); }} className={'flex items-center justify-between px-4 py-2.5 cursor-pointer ' + (paySel === p.key ? 'bg-[#714B67]/10' : '')}>
                <span className="font-medium">{p.name}</span>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-lg">{num(p.amount).toFixed(2)}</span>
                  <button onClick={(e) => { e.stopPropagation(); setPays((prev) => prev.filter((x) => x.key !== p.key)); }} disabled={!!busy} className="text-rose-500 text-lg">✕</button>
                </div>
              </div>))}
          </div>
          {payProblem && <div className="text-sm text-rose-600">{payProblem}</div>}
          <div className={'flex gap-4 ' + (small ? 'flex-col' : 'items-start')}>
            <div className={small ? '' : 'w-72'}>{pad([['1', '1'], ['2', '2'], ['3', '3'], ['+10', '+10'], ['4', '4'], ['5', '5'], ['6', '6'], ['+20', '+20'], ['7', '7'], ['8', '8'], ['9', '9'], ['+50', '+50'], ['.', '.'], ['0', '0'], ['back', '⌫'], ['+100', '+100']], pressPayPad, '')}</div>
            <div className="flex-1 flex flex-col gap-2">
              <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Customer note (optional)" className="border rounded-lg p-2 text-sm h-16" />
              <button onClick={() => { if (!toInvoice && !customer) { setModal({ type: 'customer', q: '', why: 'An invoice needs a customer. Choose one, then press Invoice again.' }); return; } setToInvoice(!toInvoice); }} disabled={!!busy}
                className={'py-2 rounded-lg border text-sm font-semibold ' + (toInvoice ? 'bg-[#714B67] text-white' : 'bg-white')}>{toInvoice ? '☑ Invoice' : '☐ Invoice'}{customer ? ' for ' + customer.name : ''}</button>
              {!payOut && sh.tipProduct && <button onClick={() => setModal({ type: 'tip', value: tipLine ? tipLine.price.toFixed(2) : st.covered && st.change ? st.change.toFixed(2) : '' })} disabled={!!busy} className="py-2 rounded-lg border text-sm font-semibold bg-white">{tipLine ? 'Tip ' + money(tipLine.price) : 'Tip'}</button>}
              <button onClick={validate} disabled={!canValidate} className={'py-4 rounded-xl font-bold text-xl ' + (canValidate ? 'bg-[#714B67] text-white' : 'bg-slate-300 text-slate-500')}>{busy || (payOut ? 'Validate refund' : 'Validate')}</button>
              {!selling && <div className="text-xs text-amber-700">Open a session for this POS before taking payment.</div>}
            </div>
          </div>
        </div>
      </div>
      {toastEl}{modalEl}
    </div>);

  // the tabs: the top ones, then what is inside the one chosen
  const byTabs = sh.catalog.some((p) => p.tabs.length), above = (id) => upFrom(id, sh.tabUp), inTab = (p, t) => p.tabs.some((x) => above(x).includes(t));
  const live = byTabs ? sh.tabs.filter((t) => sh.catalog.some((p) => inTab(p, t.id))) : Array.from(new Set(sh.catalog.map((p) => p.categ))).sort().map((c) => ({ id: c, name: c, parent: '', color: '' }));
  const chosen = live.some((t) => t.id === tab) ? tab : '';
  const tabRows = [[{ id: '', name: 'All', color: '' }].concat(live.filter((t) => !t.parent))].concat((byTabs && chosen ? above(chosen).slice().reverse() : []).map((id) => live.filter((t) => t.parent === id)).filter((r) => r.length));
  const shown = sh.catalog.filter((p) => (!chosen || (byTabs ? inTab(p, chosen) : p.categ === chosen)) && (!search || (p.name + ' ' + p.code + ' ' + p.barcode).toLowerCase().includes(search.toLowerCase())));
  // a product's variants stand together, unless one of them was asked for
  const tiles = Object.values(shown.reduce((a, p) => { (a[p.tmplId] = a[p.tmplId] || []).push(p); return a; }, {}));
  const selLine = cart.find((l) => l.key === sel);
  return (
    <div className={shell + ' select-none'}>
      {header}
      <div className="flex flex-1 overflow-hidden">
        {(!small || side === 'order') && <div className={'flex flex-col bg-white border-r min-h-0 ' + (small ? 'flex-1' : 'w-[40%] min-w-[330px] max-w-[540px]')}>
          <div className="flex-1 overflow-y-auto min-h-0">
            {cart.length === 0 && <div className="h-full flex items-center justify-center text-slate-400 text-sm p-4 text-center">Tap a product or scan a barcode to start.</div>}
            {all.map((l) => { const bad = lotsMissing(l); return (
              <div key={l.key} onClick={() => { if (l.kind) { setToast(l.kind === 'fee' ? 'The service charge follows the order.' : 'You cannot edit a discount line.'); return; } setSel(l.comboParent && !l.tracked && cart.some((x) => x.key === l.comboParent) ? l.comboParent : l.key); setBuf(''); }}
                className={'px-3 py-1.5 border-b ' + (l.kind ? 'bg-slate-50 ' : 'cursor-pointer ') + (sel === l.key ? 'bg-[#714B67]/10 border-l-4 border-l-[#714B67]' : '')}>
                <div className="flex justify-between gap-2"><span className={'text-sm ' + (l.comboParent ? 'text-slate-600 pl-3' : 'font-medium')}>{l.name}</span>{!l.comboParent && <span className="font-mono text-sm">{shownFor(l).toFixed(2)}</span>}</div>
                <div className={'text-xs text-slate-500 ' + (l.comboParent ? 'pl-3' : '')}>{l.comboParent ? l.qty + ' ×' + moreFor(l.piece) : l.qty + ' × ' + (l.isComboParent && l.qty ? shownFor({ ...l, disc: 0 }) / l.qty : l.price).toFixed(2)}{l.disc && !l.comboParent ? ' · ' + l.disc + '% off' : ''}{l.manualPrice ? ' · price set' : ''}{l.rates.included ? ' · tax included' : ''}
                  {(l.lots || []).length > 0 && <span className="text-slate-600"> · {l.lots.map((x) => x.name).join(', ')}</span>}
                  {bad && <span className="text-rose-600 font-semibold"> · {l.tracked === 'Serial' ? 'serials needed: ' + Math.abs(l.qty) : 'lot needed'}</span>}</div>
                {l.note && <div className={'text-xs italic text-slate-600 ' + (l.comboParent ? 'pl-3' : '')}>{l.note}</div>}
              </div>); })}
          </div>
          <div className="px-3 py-1.5 border-t text-sm">
            <div className="flex gap-2 text-xs mb-1">
              {!isRefund && sh.lists.length > 0 && <button onClick={() => setModal({ type: 'lists' })} disabled={readOnly || !!(preset && known(preset.list))} className="px-2 py-1 rounded border disabled:opacity-60">🏷 {listName || 'Sales prices'}</button>}
              {!isRefund && sh.discountOn && <button onClick={() => { if (!mayPrice) { setToast('Only a POS manager can change prices or discounts.'); return; } if (!sh.discountProduct) { setToast('No discount product found: choose one on the POS Configuration.'); return; } setModal({ type: 'discount', value: String(discount ? discount.value : sh.discountPct || ''), kind: discount ? discount.type : 'percent' }); }} disabled={readOnly || !cart.length} className="px-2 py-1 rounded border disabled:opacity-60">{mayPrice ? '' : '🔒 '}Discount{discount ? ' ' + (discount.type === 'fixed' ? money(discount.value) : discount.value + '%') : ''}</button>}
              {customer && customer.positionName && !isRefund && position === customer.position && <span className="py-1 text-slate-500">{customer.positionName}</span>}
            </div>
            {summary}
            {pair(payOut ? 'Refund' : 'Total', money(payOut ? Math.abs(totals.total) : totals.total), 'font-bold text-lg')}
            {signsWhy && <div className="text-xs text-rose-700">{signsWhy}</div>}
          </div>
          <div className="p-2 border-t">{pad([['1', '1'], ['2', '2'], ['3', '3'], ['qty', 'Qty'], ['4', '4'], ['5', '5'], ['6', '6'], ['disc', (mayPrice ? '' : '🔒 ') + '% Disc'], ['7', '7'], ['8', '8'], ['9', '9'], ['price', (mayPrice ? '' : '🔒 ') + 'Price'], [isRefund ? '' : 'sign', isRefund ? '' : '+/-'], ['0', '0'], ['.', '.'], ['back', '⌫']], pressPad, mode)}</div>
          <div className="p-2 pt-0 flex gap-1.5">
            <button onClick={clearOrder} disabled={readOnly || (cart.length === 0 && !customer)} className="px-3 py-3 rounded-lg border text-sm">Clear</button>
            <button onClick={parkOrder} disabled={readOnly || cart.length === 0 || isRefund} className="px-3 py-3 rounded-lg border text-sm">Park</button>
            {selLine && selLine.tracked && !selLine.refundedLine && <button onClick={() => { const p = sh.products[selLine.productId]; if (p) openLots(p, selLine.key); }} className="px-3 py-3 rounded-lg border text-sm">Serials</button>}
            {selLine && selLine.picks && <button onClick={() => openCombo(sh.products[selLine.productId], selLine)} disabled={readOnly || !sh.products[selLine.productId]} className="px-3 py-3 rounded-lg border text-sm">Choices</button>}
            {selLine && !selLine.refundedLine && <button onClick={() => setModal({ type: 'note', key: selLine.key, name: selLine.name, note: selLine.note || '' })} disabled={readOnly} className="px-3 py-3 rounded-lg border text-sm">Note</button>}
            <button onClick={goPay} disabled={readOnly || !signsOk} className={'flex-1 py-3 rounded-lg font-bold text-lg ' + (signsOk && !readOnly ? 'bg-[#714B67] text-white' : 'bg-slate-300 text-slate-500')}>{payOut ? 'Refund' : 'Payment'}</button>
          </div>
        </div>}
        {(!small || side === 'products') && <div className="flex-1 min-w-0 flex flex-col p-2.5 overflow-hidden min-h-0">
          <div className="flex gap-2 mb-2">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products, reference or barcode" className="flex-1 border rounded-lg px-3 py-1.5 text-sm bg-white" />
            {search && <button onClick={() => setSearch('')} className="px-3 rounded-lg border bg-white text-sm">✕</button>}
          </div>
          {tabRows.map((r, i) => (
            <div key={i} className="flex gap-1.5 overflow-x-auto pb-2 shrink-0">
              {r.map((t) => { const on = t.id === chosen || (byTabs && chosen && above(chosen).includes(t.id));
                return <button key={t.id || 'all'} onClick={() => setTab(t.id)} style={!on && t.color ? { borderColor: t.color, background: t.color + '22' } : on && t.color ? { background: t.color, borderColor: t.color } : undefined}
                  className={'px-3 py-1 rounded-full text-sm whitespace-nowrap border ' + (on ? 'bg-[#714B67] text-white border-[#714B67]' : 'bg-white')}>{t.name}</button>; })}
            </div>))}
          <div className="flex-1 overflow-y-auto grid gap-2 content-start min-h-0" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(128px, 1fr))' }}>
            {tiles.slice(0, 200).map((l) => { const many = l.length > 1, p = l.slice().sort((a, b) => priceFor(a, 1) - priceFor(b, 1))[0], pr = priceFor(p, 1), name = many ? p.family : p.name; return (
              <button key={p.tmplId} title={name} onClick={() => (many ? tapFamily(l) : tapProduct(p))} disabled={readOnly} className="bg-white rounded-lg border p-2 text-left hover:border-[#714B67] hover:shadow active:scale-95 transition flex flex-col h-32">
                <div className="h-8 w-8 rounded bg-[#714B67]/10 text-[#714B67] font-bold flex items-center justify-center text-xs mb-1">{initials(name)}</div>
                <div className="text-xs font-medium leading-tight line-clamp-4 break-words">{name}</div>
                <div className="mt-auto flex justify-between items-end"><span className="text-xs font-semibold">{many && l.some((x) => priceFor(x, 1) !== pr) && 'from '}{pr !== p.price && <s className="text-slate-400 mr-1">{p.price.toFixed(2)}</s>}{money(pr)}</span>
                  {(many || p.tracked || p.isCombo) && <span className="text-[10px] text-amber-700">{many ? l.length + ' kinds' : p.isCombo ? 'Combo' : p.tracked}</span>}</div>
              </button>); })}
            {shown.length === 0 && <div className="col-span-full text-center text-sm text-slate-400 py-10">{sh.catalog.length ? 'No products match.' : 'No product is sold here. Tick "Available in POS" on the products to sell.'}</div>}
            {tiles.length > 200 && <div className="col-span-full text-center text-sm text-slate-400 py-4">{tiles.length - 200} more: search for them.</div>}
          </div>
        </div>}
      </div>
      {small && <button onClick={() => setSide(side === 'order' ? 'products' : 'order')} className="shrink-0 bg-[#714B67] text-white font-semibold py-3 px-4 flex justify-between">
        <span>{side === 'order' ? '← Products' : 'Order · ' + inLines(goods)}</span><span className="font-mono">{money(Math.abs(totals.total))}</span></button>}
      {toastEl}{modalEl}
    </div>);
}

// '08:30' in minutes after midnight
function minutes(text, none) { return text ? num(String(text).slice(0, 2)) * 60 + num(String(text).slice(3, 5)) : none; }
// the times of a preset, today and the six days after it: from its first to its last time, every so many minutes, and only what is still to come
function timesOf(p, now) {
  return [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i), at = (d.getDay() + 6) % 7, times = [];
    if (p.every > 0 && (!p.days.length || p.days.includes(at))) for (let m = p.from; m <= p.to; m += p.every) {
      const t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, m);
      if (t >= now) times.push(stamp(t).slice(0, 16));
    }
    return { day: stamp(d).slice(0, 10), name: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][at], times };
  });
}
// a shop before it is read
function nothing() { return { name: '', manager: false, methods: [], products: {}, catalog: [], packs: {}, combos: {}, taxes: {}, rules: [], tabs: [], tabUp: {}, lists: [], list: '', position: '', rounding: null, tipProduct: null, coins: [], notes: [], presets: [], contacts: [], company: {}, maxDiff: null, stock: '', unread: [] }; }

// The till's sums: taxes, prices, cash rounding and totals. Plain functions without a worksheet, a field or a screen in them.
// till.py `code` joins this file in behind register.jsx when it saves the register; sums_check.js tries it by itself (node).
// The same arithmetic stands in three other places, and they must agree to the sen: the formulas of POS Order Lines (till.py
// `fields`), the formulas of Invoice Lines (07-invoice-lines.md) and the closing entry (pos_closing.js).

// ── money ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// Two decimals, a half away from zero, on both sides of zero: a refund comes to exactly what its sale came to. The server's
// formulas give the same figures as long as they are written without spaces (54-pos-register.md, "How HAP rounds").
function R(x) { return Math.round((x + (x < 0 ? -1 : 1) * 1e-9) * 100) / 100 + 0; }

// ── taxes ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// taxes: {id: {name, rate, percent, included, active, seq, positions: [fiscal position ids], replaces: [tax ids]}}
function byOrder(taxes) { return (a, b) => (taxes[a].seq - taxes[b].seq) || (taxes[a].name < taxes[b].name ? -1 : taxes[a].name > taxes[b].name ? 1 : 0); }
// What a product's taxes become under a fiscal position (account.fiscal.position map_tax; fpos_swap.js does it on orders): every
// tax of the position that lists a product tax under Replaces stands in for it; a tax nothing replaces stays only when it belongs
// to no position or to this one. Without a position they stay as they are. Archived taxes are left out.
function mapTaxes(ids, position, taxes) {
  const out = [];
  const add = (id) => { if (out.indexOf(id) < 0) out.push(id); };
  (ids || []).filter((id) => taxes[id] && taxes[id].active).forEach((id) => {
    if (!position) { add(id); return; }
    const instead = Object.keys(taxes).filter((t) => taxes[t].active && taxes[t].positions.indexOf(position) >= 0 && taxes[t].replaces.indexOf(id) >= 0);
    if (instead.length) instead.forEach(add);
    else if (!taxes[id].positions.length || taxes[id].positions.indexOf(position) >= 0) add(id);
  });
  return out.sort(byOrder(taxes));
}
// {all, included}: the percentages added up, as an invoice line adds them, and how much of it is already in the price.
function ratesOf(ids, taxes) {
  let all = 0, included = 0;
  (ids || []).forEach((id) => {
    const t = taxes[id];
    if (!t || !t.percent) return;
    all += t.rate;
    if (t.included) included += t.rate;
  });
  return { all: Math.round(all * 10000) / 10000, included: Math.round(included * 10000) / 10000 };
}
// One line. `gross` is what the customer sees beside the product: the price with the taxes that are in it.
function lineSums(price, qty, disc, rates) {
  const all = rates.all || 0, inc = rates.included || 0;
  const g = price * qty * (1 - (disc || 0) / 100);
  const inside = R(g * inc / (100 + inc));
  const sub = R(g - inside);
  const tax = R(inside + sub * (all - inc) / 100);
  return { gross: R(g), sub, tax, total: R(sub + tax) };
}
// A line's tax shared over its taxes, as the ledger shares it (ledger_post.js): each its own percentage of the base, the last the rest.
function taxParts(sums, ids, taxes) {
  const list = (ids || []).filter((id) => taxes[id]);
  const paying = list.filter((id) => taxes[id].percent && taxes[id].rate);
  let left = sums.tax;
  return list.map((id) => {
    const t = taxes[id];
    let amount = 0;
    if (paying.indexOf(id) >= 0) { amount = id === paying[paying.length - 1] ? R(left) : R(sums.sub * t.rate / 100); left -= amount; }
    return { id, name: t.name, rate: t.rate, base: sums.sub, amount };
  });
}
// Several lines' parts added up, one entry per tax, in the taxes' order.
function taxTotals(parts) {
  const by = {}, order = [];
  parts.forEach((p) => {
    if (!by[p.id]) { by[p.id] = { id: p.id, name: p.name, rate: p.rate, base: 0, amount: 0 }; order.push(p.id); }
    by[p.id].base = R(by[p.id].base + p.base);
    by[p.id].amount = R(by[p.id].amount + p.amount);
  });
  return order.map((id) => by[id]);
}

// ── a discount on the whole sale (pos_discount), a service charge (a preset's) ───────────────────────────────────────────
// Lines {ids, rates, gross} brought together by their taxes: one entry per set of taxes, its gross added up.
function groupsOf(lines) {
  const by = {}, order = [];
  lines.forEach((l) => {
    const k = l.ids.slice().sort().join(',');
    if (!by[k]) { by[k] = { key: k, ids: l.ids, rates: l.rates, gross: 0 }; order.push(k); }
    by[k].gross = R(by[k].gross + l.gross);
  });
  return order.map((k) => by[k]);
}
// Lines added to a whole sale, one per set of taxes, so that every tax moves with the goods it is on: a discount (sign -1) or a service charge
// (sign 1). value: a percentage, or (type 'fixed') an amount with the taxes in it; a discount is never more than the sale.
function shareLines(groups, value, type, sign) {
  const line = (g, price) => ({ ids: g.ids, rates: g.rates, price: R(price) });
  const total = (l) => lineSums(l.price, 1, 0, l.rates).total;
  if (type !== 'fixed') return groups.map((g) => line(g, sign * g.gross * value / 100)).filter((l) => l.price);
  const all = R(groups.reduce((a, g) => a + lineSums(g.gross, 1, 0, g.rates).total, 0));
  if (!(all > 0) || !(value > 0)) return [];
  const amount = sign < 0 ? Math.min(value, all) : value;
  const out = groups.map((g) => line(g, sign * g.gross * amount / all));
  // what rounding left over goes to the largest of them
  const off = R(sign * amount - out.reduce((a, l) => a + total(l), 0));
  if (off) {
    const big = out.reduce((a, l) => (Math.abs(l.price) > Math.abs(a.price) ? l : a), out[0]);
    big.price = R(big.price + off / (1 + ((big.rates.all || 0) - (big.rates.included || 0)) / 100));
  }
  return out.filter((l) => l.price);
}
// A sale's discount line when goods come back: as much of it as the goods returned (gross) are of the goods sold with it (gross). The quantity
// is that share, in hundredths, and the price makes the amount exact. left: how much of the line has not been taken back yet; whole: whether
// everything that was left of the goods comes back.
function discountBack(price, sold, back, left, whole) {
  if (!sold || !back || !(left > 0)) return { qty: 0, price };
  if (whole && left >= 1) return { qty: -1, price };
  const share = Math.min(1, Math.abs(back) / Math.abs(sold));
  const qty = whole ? left : Math.max(0.01, Math.min(left, R(share)));
  return { qty: -qty, price: R(R(price * share) / qty) };
}

// ── combos (point_of_sale product_template_accounting.js getComboPrice) ──────────────────────────────────────────────────
// What one combo is made of. slots: its choices {id, base: the price of one more of it (the lowest of its products), free: how many are in the
// combo's price, items: [{id, extra}]}; picks: {choice: {item: quantity}}. Gives [{slot, item, base, extra, each, free}], what the combo's price
// covers first. The last piece that shares that price is one unit, so that it can take what the rounding of the others leaves.
function comboPieces(slots, picks) {
  const free = [], more = [];
  slots.forEach((s) => {
    let left = s.free;
    s.items.forEach((it) => {
      const qty = (picks[s.id] || {})[it.id] || 0, within = Math.min(qty, left);
      const piece = (each, isFree) => ({ slot: s.id, item: it.id, base: s.base, extra: it.extra, each, free: isFree });
      left -= within;
      if (within) free.push(piece(within, true));
      if (qty > within) more.push(piece(qty - within, false));
    });
  });
  const share = free.length ? free : more, last = share[share.length - 1];
  if (last && last.each > 1) { last.each -= 1; share.push({ ...last, each: 1 }); }
  return free.concat(more);
}
// Their unit prices: the combo's own price shared by what each choice is worth, then the item's extra price. A piece beyond the free ones costs
// the choice's price as well; where nothing is free, the combo's price is shared over those.
function comboPrices(price, pieces) {
  const some = pieces.some((p) => p.free), share = pieces.filter((p) => p.free === some), last = share[share.length - 1];
  const worth = share.reduce((a, p) => a + p.base * p.each, 0), count = share.reduce((a, p) => a + p.each, 0);
  let left = price;
  return pieces.map((p) => {
    let unit = p.free ? 0 : R(p.base);
    if (p.free === some) {
      const part = R(worth ? p.base * price / worth : price / count);
      left = R(left - part * p.each);
      unit += part + (p === last ? left : 0);
    }
    return R(unit + p.extra);
  });
}

// ── cash rounding (account.cash.rounding) ────────────────────────────────────────────────────────────────────────────────
// how: 'UP', 'DOWN' or 'HALF-UP' (Nearest). `toStep` treats both signs alike, `toStepBack` turns the way round for what goes back.
function step(x, size, how) {
  if (!x || !size) return x || 0;
  const q = Math.abs(x) / size;
  const n = how === 'UP' ? Math.ceil(q - 1e-7) : how === 'DOWN' ? Math.floor(q + 1e-7) : how === 'HALF-DOWN' ? Math.ceil(q - 0.5 - 1e-7) : Math.floor(q + 0.5 + 1e-7);
  return R((x < 0 ? -1 : 1) * n * size);
}
function back(how) { return how === 'UP' ? 'DOWN' : how === 'DOWN' ? 'UP' : 'HALF-DOWN'; }
function toStep(x, m) { return step(x, m.step, m.how); }
function toStepBack(x, m) { return step(x, m.step, x < 0 ? back(m.how) : m.how); }
// Where a payment stands (point_of_sale pos_order_accounting.js): total and pays signed as the order is (a refund below zero).
//   rounding  what the rounding adds to the total (10.02 paid with 10.00 in cash: -0.02), 0 until it is covered
//   left      still to pay, 0 once covered; change  what goes back; covered  whether the order can be closed
// m: null, or {step, how, cashOnly}. Rounding only cash: a card pays its exact share, and the cash rounds what is left.
function payState(total, pays, m) {
  const s = total < 0 ? -1 : 1;
  const paid = R(pays.reduce((a, p) => a + (p.amount || 0), 0));
  const rounds = !!m && (!m.cashOnly || pays.some((p) => p.isCash));
  const due = m && !m.cashOnly ? toStep(total, m) : total;
  const open = R(due - paid) * s;
  const left = open <= 0 ? 0 : rounds && toStepBack(open, m) === 0 ? 0 : open;
  const rest = R(total - paid) * s;
  const settled = rounds && (rest <= 0 || toStepBack(rest, m) === 0);
  const rounding = settled ? R(s * (toStepBack(rest, m) - rest)) : 0;
  let change = 0;
  if (open < 0) { const over = R(Math.abs(total) - Math.abs(paid) + s * rounding); change = -(m ? toStepBack(over, m) : over) + 0; }
  return { paid, due, left: R(left * s), rounding, change: R(change), covered: left === 0 };
}
// What a method is asked for when it is added: what is left, in cash rounded.
function askFor(total, pays, isCash, m) {
  const st = payState(total, pays, m);
  return isCash && m && m.cashOnly ? toStep(st.left, m) : st.left;
}

// ── prices (product.pricelist, as pricing_block.js works them out on order lines) ────────────────────────────────────────
// p: {id, tmplId, price, extra, cost, path: [its category, the one above, …]}; rules: {pricelist, compute: 'fixed'|'markup'|'discount',
// base: 'list'|'cost'|'other', basePl, fixed, pct (below zero for a surcharge), round, fee, minMargin, maxMargin, minQty, start, end,
// no, tmpl, variant, categ}. now: 'YYYY-MM-DD HH:MM:SS'. Gives {price, rule}; a price list that leads back to itself gives the sales price.
function roundTo(value, size) { if (!size || !value) return value; const n = Math.abs(value) / size; return (value < 0 ? -1 : 1) * Math.floor(n + 0.5 + 1e-9) * size; }
function ruleFor(listId, p, qty, rules, now) {
  const fits = rules.filter((r) => r.pricelist === listId && (!r.start || r.start <= now) && (!r.end || r.end >= now)
    && (!r.tmpl || r.tmpl === p.tmplId) && (!r.variant || r.variant === p.id) && (!r.categ || p.path.indexOf(r.categ) >= 0));
  const rank = (r) => (r.categ ? 2 : r.variant ? 0 : r.tmpl ? 1 : 3);
  // the variant, the product, the deepest category, everything; then the highest quantity, then the newest rule
  fits.sort((a, b) => rank(a) - rank(b) || (b.minQty || 0) - (a.minQty || 0)
    || (a.categ ? p.path.indexOf(a.categ) : 0) - (b.categ ? p.path.indexOf(b.categ) : 0) || (b.no || 0) - (a.no || 0));
  return fits.find((r) => !r.minQty || Math.abs(qty) >= r.minQty) || null;
}
function priceOf(listId, p, qty, rules, now, depth) {
  const rule = listId ? ruleFor(listId, p, qty, rules, now) : null;
  if (!rule) return { price: p.price, rule: null };
  if (rule.compute === 'fixed') return { price: rule.fixed + (rule.variant ? 0 : p.extra || 0), rule };
  let base = p.price;
  if (rule.base === 'cost') base = p.cost || 0;
  if (rule.base === 'other' && rule.basePl) {
    if ((depth || 0) >= 10) return { price: p.price, rule: null, loops: true };
    const other = priceOf(rule.basePl, p, qty, rules, now, (depth || 0) + 1);
    if (other.loops) return { price: p.price, rule: null, loops: true };
    base = other.price;
  }
  let price = base - base * (rule.pct || 0) / 100;
  if (rule.round) price = roundTo(price, rule.round);
  if (rule.fee) price += rule.fee;
  if (rule.minMargin) price = Math.max(price, base + rule.minMargin);
  if (rule.maxMargin) price = Math.min(price, base + rule.maxMargin);
  return { price, rule };
}

// Small helpers of the till's scripts (the register and the sales report): what a record's values hold, dates, waiting. compile.js joins this file in.

function json(v, otherwise) { try { const x = JSON.parse(v || 'null'); return x === null ? otherwise : x; } catch (e) { return otherwise; } }
function rel(v) { const a = Array.isArray(v) ? v : json(v, []); return Array.isArray(a) ? a : []; }
function ids(v) { return rel(v).map((x) => x.sid).filter(Boolean); }
function one(v) { return ids(v)[0] || ''; }
function keys(v) { if (!v) return []; if (Array.isArray(v)) return v; const a = json(v, null); return Array.isArray(a) ? a : [String(v)]; }
function filled(v) { return v !== undefined && v !== null && v !== ''; }
function num(v) { const n = parseFloat(v); return isNaN(n) ? 0 : n; }
// by Sequence; with the same one, or without, what was made first stands first, as in the lists of the app (autoid: the place in what was made in one go)
function inOrder(seq) { return (a, b) => num(a[seq]) - num(b[seq]) || String(a.ctime).localeCompare(String(b.ctime)) || num(a.autoid) - num(b.autoid); }
function setOf(taxIds) { return (taxIds || []).slice().sort().join(','); }
function upFrom(id, up) { const out = []; let c = id; while (c && out.length < 20) { out.push(c); c = up[c]; } return out; }
function ctl(controlId, type, value) { return { controlId, type, value }; }
function picture(v) { const a = rel(v)[0] || {}; return a.viewUrl || a.previewUrl || a.original_file_full_path || a.DownloadUrl || ''; }
function kept(key) { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } }
function keep(key, value) { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private window: nothing is kept */ } }
function pad2(n) { return String(n).padStart(2, '0'); }
function stamp(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds()); }
function initials(s) { return String(s || '?').replace(/\[[^\]]*\]/g, '').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase(); }
// a phone as contacts keep it, with the country's code: a number typed as it is dialled at home loses its leading 0
function phoneOf(v) {
  const n = String(v || '').replace(/[^0-9+]/g, '').replace(/^00/, '+');
  if (!n) return '';
  if (n[0] === '+') return n.replace(/^\+600+/, '+60');
  return /^60\d{8,}$/.test(n) ? '+' + n : '+60' + n.replace(/^0+/, '');
}
// a list with each entry's own entries right under it, in the order they had
function underParents(list, id, parent) {
  const own = (x) => list.filter((y) => y[parent] === x[id]), top = list.filter((x) => !x[parent] || !list.some((y) => y[id] === x[parent]));
  return [].concat(...top.map((x) => [x].concat(own(x))));
}
function pause(ms) { return new Promise((r) => setTimeout(r, ms)); }
async function waitFor(fn, tries, ms) {
  for (let i = 0; i < tries; i++) { try { if (await fn()) return true; } catch (e) { /* asked again */ } await pause(ms || 1000); }
  return false;
}

// The till's sales report, of one session or of a period: Odoo's Sales Details (point_of_sale report_sale_details.py), with the cashiers added.
// Plain functions, no screen: `gatherSales` reads through the function it is given, `saleDetails` adds up, `detailsPage` writes the report for A4 and
// `detailsSlip` for the receipt printer. report.jsx shows the page, register.jsx prints the slip. Tried by details_check.js (node).

// what: {session: id} or {from, to, shops: [ids]}. read(worksheet, filters) gives every record that fits. Gives plain records for `saleDetails`.
async function gatherSales(read, names, what) {
  const { W, F, K } = names;
  const is = (field, list) => [{ controlId: field, dataType: 29, spliceType: 1, filterType: 24, values: list }];
  const during = (field) => [{ controlId: field, dataType: 16, spliceType: 1, filterType: 31, dateRange: 18, minValue: what.from, maxValue: what.to }];
  // the records that belong to these: a hundred asked for at a time, three questions at once
  const among = async (ws, field, list) => {
    const parts = [], out = [];
    for (let i = 0; i < list.length; i += 100) parts.push(list.slice(i, i + 100));
    for (let i = 0; i < parts.length; i += 3) (await Promise.all(parts.slice(i, i + 3).map((p) => read(ws, is(field, p))))).forEach((r) => out.push(...r));
    return out;
  };
  const of = (field) => (what.shops && what.shops.length ? is(field, what.shops) : []);
  const [found, opened, shops, taxRows, methods, tabbed] = await Promise.all([
    read(W.orders, what.session ? is(F.oSession, [what.session]) : during(F.oDate).concat(of(F.oShop))),
    what.session ? read(W.sessions, [{ controlId: 'rowid', dataType: 2, spliceType: 1, filterType: 2, values: [what.session] }]) : read(W.sessions, during(F.sesStart).concat(of(F.sesConfig))),
    read(W.configs, []), read(W.taxes, []), read(W.methods, []),
    read(W.products, [{ controlId: F.pTabs, dataType: 29, spliceType: 1, filterType: 8 }])]);
  if (found.length >= 10000) throw new Error('More than 10,000 orders. Choose a shorter period, or one shop.');
  const orders = found.filter((o) => [K.oPaid, K.oPosted, K.oCancelled].includes(keys(o[F.oState])[0])), mine = orders.map((o) => o.rowid), boxes = opened.map((s) => s.rowid);
  const [lines, paid, taken, moves, counts, kinds] = await Promise.all([among(W.lines, F.lOrder, mine), among(W.payments, F.pyOrder, mine), what.session ? null : among(W.payments, F.pySession, boxes),
    among(W.cashMoves, F.cmSession, boxes), among(W.counts, F.ctSession, boxes), among(W.variants, F.vTmpl, tabbed.map((p) => p.rowid))]);
  // the category a product is shown under: its first Point of Sale Category, or else its product category
  const tab = {}, tabOf = {};
  tabbed.forEach((p) => { tab[p.rowid] = (rel(p[F.pTabs])[0] || {}).name || ''; });
  kinds.forEach((v) => { tabOf[v.rowid] = tab[one(v[F.vTmpl])] || ''; });
  const cash = {}, taxes = {}, off = {}, shopOf = {};
  methods.forEach((m) => { cash[m.rowid] = keys(m[F.pmType])[0] === K.pmCash; });
  taxRows.forEach((t) => { taxes[t.rowid] = { name: t[F.tName] || '', rate: num(t[F.tAmount]), percent: keys(t[F.tKind])[0] === K.tPercent }; });
  shops.forEach((s) => { off[s.rowid] = one(s[F.cfgDiscProduct]); shopOf[s.rowid] = s[F.cfgName] || ''; });
  const pay = (p) => { const m = rel(p[F.pyMethod])[0] || {}; return { order: one(p[F.pyOrder]), session: one(p[F.pySession]), method: m.sid || '', name: m.name || 'Payment', cash: !!cash[m.sid], amount: num(p[F.pyAmount]) }; };
  // what is in a combo stands behind its name, in the order of the lines
  const inside = {};
  lines.slice().sort((a, b) => num(a[F.lPlace]) - num(b[F.lPlace])).forEach((l) => { const c = one(l[F.lComboParent]); if (c) (inside[c] = inside[c] || []).push((rel(l[F.lProduct])[0] || {}).name || 'Product'); });
  const global = {};
  orders.forEach((o) => { global[o.rowid] = off[one(o[F.oShop])] || ''; });
  return {
    taxes, shops: shops.map((s) => ({ id: s.rowid, name: s[F.cfgName] || '', company: one(s[F.cfgCompany]) })),
    orders: orders.map((o) => {
      const who = rel(o[F.oUser])[0] || {}, invoice = rel(o[F.oInvoice])[0];
      return { id: o.rowid, name: o[F.oName] || '', session: one(o[F.oSession]), shop: shopOf[one(o[F.oShop])] || '', cashier: { id: who.accountId || '', name: who.fullname || 'No cashier' }, paid: keys(o[F.oState])[0] !== K.oCancelled,
        refund: ids(o[F.oRefundOf]).length > 0 || num(o[F.oTotal]) < 0, total: num(o[F.oTotal]), rounding: num(o[F.oRounding]), change: num(o[F.oChange]), invoice: invoice ? invoice.name || '' : '' };
    }),
    lines: lines.map((l) => {
      const p = rel(l[F.lProduct])[0] || {}, kind = rel(l[F.lCateg])[0], order = one(l[F.lOrder]);
      return { order, product: p.sid || '', name: (p.name || 'Product') + (inside[l.rowid] ? ' (' + inside[l.rowid].join(', ') + ')' : ''), categ: tabOf[p.sid] || (kind && kind.name ? String(kind.name).split('/').pop().trim() : '') || 'Not Categorized', price: num(l[F.lPrice]), qty: num(l[F.lQty]), disc: num(l[F.lDisc]),
        taxIds: l[F.lTaxIds] ? String(l[F.lTaxIds]).split(',').filter(Boolean) : ids(l[F.lTax]), rates: filled(l[F.lRate]) ? { all: num(l[F.lRate]), included: num(l[F.lRateIn]) } : { all: num(l[F.lTaxRate]), included: 0 },
        sub: num(l[F.lSub]), tax: num(l[F.lTaxSum]), total: num(l[F.lTotal]), whole: !!p.sid && p.sid === global[order] };
    }),
    payments: paid.map(pay), taken: (taken || paid).map(pay),
    sessions: opened.map((s) => ({ id: s.rowid, name: s[F.sesName] || '', shop: (rel(s[F.sesConfig])[0] || {}).name || '', state: keys(s[F.sesState])[0] === K.sesClosed ? 'closed' : keys(s[F.sesState])[0] === K.sesClosing ? 'closing' : 'open',
      by: (rel(s[F.sesUser])[0] || {}).fullname || '', from: String(s[F.sesStart] || '').slice(0, 16), to: String(s[F.sesStop] || '').slice(0, 16), openNote: s[F.sesOpeningNote] || '', note: s[F.sesNote] || '',
      opening: num(s[F.sesOpening]), expected: num(s[F.sesExpected]), counted: num(s[F.sesCounted]), change: num(s[F.sesChange]),
      moves: moves.filter((m) => one(m[F.cmSession]) === s.rowid).map((m) => ({ out: keys(m[F.cmType])[0] === K.cmOut, reason: m[F.cmReason] || '', amount: num(m[F.cmAmount]) })),
      counts: counts.filter((c) => one(c[F.ctSession]) === s.rowid).map((c) => ({ method: one(c[F.ctMethod]), name: c[F.ctName] || '', counted: filled(c[F.ctCounted]) ? num(c[F.ctCounted]) : null })) })),
  };
}

// The report. cashier: an account's id for one cashier only ('' for all); the count of the drawer is then left out, as it is nobody's own.
function saleDetails(d, cashier) {
  const sum = (list, f) => R(list.reduce((a, x) => a + f(x), 0));
  const chosen = d.orders.filter((o) => !cashier || o.cashier.id === cashier), orders = chosen.filter((o) => o.paid), by = {};
  orders.forEach((o) => { by[o.id] = o; });
  const lines = d.lines.filter((l) => by[l.order]), gone = {};
  chosen.filter((o) => !o.paid).forEach((o) => { gone[o.id] = o; });
  // products by category, a product at another price or discount on a line of its own; the discount on the whole sale at the end
  const part = (list) => {
    const groups = {}, whole = list.filter((l) => l.whole);
    list.filter((l) => !l.whole).forEach((l) => {
      const g = groups[l.categ] = groups[l.categ] || { name: l.categ, items: {} }, k = [l.product, l.name, l.price, l.disc].join('|');
      const i = g.items[k] = g.items[k] || { name: l.name, price: l.price, disc: l.disc, qty: 0, sub: 0, total: 0 };
      i.qty = Math.round((i.qty + Math.abs(l.qty)) * 1e6) / 1e6; i.sub = R(i.sub + l.sub); i.total = R(i.total + l.total);
    });
    const say = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : a.price - b.price || a.disc - b.disc);
    const out = Object.values(groups).sort(say).map((g) => { const items = Object.values(g.items).sort(say); return { name: g.name, items, qty: Math.round(items.reduce((a, i) => a + i.qty, 0) * 1e6) / 1e6, sub: sum(items, (i) => i.sub), total: sum(items, (i) => i.total) }; });
    return { groups: out, qty: Math.round(out.reduce((a, g) => a + g.qty, 0) * 1e6) / 1e6, whole: whole.length ? { sub: sum(whole, (l) => l.sub), total: sum(whole, (l) => l.total) } : null, sub: sum(list, (l) => l.sub), total: sum(list, (l) => l.total) };
  };
  const taxed = (list) => {
    const rows = taxTotals([].concat(...list.filter((l) => l.taxIds.some((t) => d.taxes[t])).map((l) => taxParts({ sub: l.sub, tax: l.tax }, l.taxIds, d.taxes)))).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    const free = list.filter((l) => !l.taxIds.some((t) => d.taxes[t]));
    if (free.length) rows.push({ id: '', name: 'No Taxes', base: sum(free, (l) => l.sub), amount: sum(free, (l) => l.tax) });
    return { rows, base: sum(list, (l) => l.sub), amount: sum(list, (l) => l.tax) };
  };
  const sold = lines.filter((l) => !by[l.order].refund), back = lines.filter((l) => by[l.order].refund);
  // what each method took, the change taken off the largest cash payment of its order
  const net = (list, given) => {
    const pays = list.map((p) => ({ ...p })), out = {};
    given.filter((o) => o.change).forEach((o) => { const c = pays.filter((p) => p.order === o.id && p.cash).sort((a, b) => b.amount - a.amount)[0]; if (c) c.amount = R(c.amount - o.change); else pays.push({ method: 'change', name: 'Change given', cash: true, amount: -o.change }); });
    pays.forEach((p) => { const m = out[p.method] = out[p.method] || { id: p.method, name: p.name, cash: p.cash, amount: 0 }; m.amount = R(m.amount + p.amount); });
    return Object.values(out).sort((a, b) => (a.cash === b.cash ? (a.name < b.name ? -1 : 1) : a.cash ? -1 : 1));
  };
  const methods = net(d.payments.filter((p) => by[p.order]), orders);
  const cut = lines.filter((l) => l.disc > 0 && !l.whole), wholes = lines.filter((l) => l.whole), people = {};
  orders.forEach((o) => { const c = people[o.cashier.id] = people[o.cashier.id] || { name: o.cashier.name, orders: 0, refunds: 0, total: 0 }; c.orders += 1; c.refunds += o.refund ? 1 : 0; c.total = R(c.total + o.total); });
  const total = sum(orders, (o) => o.total), rounding = sum(orders, (o) => o.rounding), paid = sum(methods, (m) => m.amount);
  const invoiced = orders.filter((o) => o.invoice).map((o) => ({ name: o.invoice, order: o.name, total: o.total }));
  return {
    count: orders.length, untaxed: sum(lines, (l) => l.sub), tax: sum(lines, (l) => l.tax), total, rounding, paid, off: R(total + rounding - paid),
    sold: part(sold), soldTaxes: taxed(sold), back: part(back), backTaxes: taxed(back), cancelled: Object.keys(gone).length, gone: part(d.lines.filter((l) => gone[l.order])),
    discounts: { lines: cut.length, amount: sum(cut, (l) => lineSums(l.price, l.qty, 0, l.rates).total - l.total), sales: Array.from(new Set(wholes.map((l) => l.order))).length, onSales: -sum(wholes, (l) => l.total) + 0 },
    methods, invoices: invoiced, invoiceTotal: sum(invoiced, (i) => i.total), cashiers: Object.values(people).sort((a, b) => (a.name < b.name ? -1 : 1)),
    sessions: cashier ? [] : d.sessions.map((s) => {
      const took = {}, over = s.state !== 'open';
      d.taken.filter((p) => p.session === s.id).forEach((p) => { const m = took[p.method] = took[p.method] || { id: p.method, name: p.name, cash: p.cash, amount: 0 }; m.amount = R(m.amount + p.amount); });
      const inCash = Object.values(took).filter((m) => m.cash).map((m) => m.name).sort();
      const rows = [{ name: inCash.join(', ') || 'Cash', expected: s.expected, counted: over ? s.counted : null, gap: over ? R(s.counted - s.expected) : null,
        moves: [{ name: 'Opening', amount: s.opening }].concat(s.moves.map((m) => ({ name: (m.out ? 'Cash out: ' : 'Cash in: ') + m.reason, amount: m.out ? -m.amount : m.amount }))) }];
      Object.values(took).filter((m) => !m.cash).sort((a, b) => (a.name < b.name ? -1 : 1)).forEach((m) => {
        const c = s.counts.find((x) => x.method === m.id), counted = c && c.counted !== null ? c.counted : null;
        rows.push({ name: m.name, expected: m.amount, counted, gap: counted === null ? null : R(counted - m.amount), moves: [] });
      });
      return { ...s, rows };
    }),
  };
}

// ── on paper ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
function plainText(t) { return String(t === undefined || t === null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function amount(x) { const s = Math.abs(x).toFixed(2).split('.'); return (R(x) < 0 ? '-' : '') + s[0].replace(/\B(?=(\d{3})+$)/g, ',') + '.' + s[1]; }
function pieces(q) { return String(Math.round(q * 1e4) / 1e4); }

// head: {title, session, period, shops, company: {name, address, registration, sst}, asOf, by, cashier}
function detailsPage(r, head) {
  const t = plainText, num2 = (x) => '<td class="n">' + (x === null ? '' : amount(x)) + '</td>';
  const row = (cells, kind) => '<tr' + (kind ? ' class="' + kind + '"' : '') + '>' + cells.join('') + '</tr>';
  const table = (heads, rows) => '<table>' + (heads.length ? '<thead><tr>' + heads.map((h, i) => '<th' + (i ? ' class="n"' : '') + '>' + t(h) + '</th>').join('') + '</tr></thead>' : '') + '<tbody>' + rows.join('') + '</tbody></table>';
  const block = (title, inner, narrow) => '<section' + (narrow ? ' class="half"' : '') + '><h2>' + t(title) + '</h2>' + inner + '</section>';
  const goods = (title, p) => (p.groups.length || p.whole ? block(title, table(['Product', 'Quantity', 'Untaxed', 'With tax'], [].concat(...p.groups.map((g) => [row(['<td>' + t(g.name) + '</td>', '<td class="n">' + pieces(g.qty) + '</td>', num2(g.sub), num2(g.total)], 'b')]
    .concat(g.items.map((i) => row(['<td class="in">' + t(i.name) + '<span class="s"> ' + amount(i.price) + (i.disc ? ' · Disc: ' + pieces(i.disc) + '%' : '') + '</span></td>', '<td class="n">' + pieces(i.qty) + '</td>', num2(i.sub), num2(i.total)])))))
    .concat(p.whole ? [row(['<td>Discount on the whole sale</td>', '<td></td>', num2(p.whole.sub), num2(p.whole.total)], 'b')] : [])
    .concat([row(['<td>Total</td>', '<td class="n">' + pieces(p.qty) + '</td>', num2(p.sub), num2(p.total)], 'sum')]))) : '');
  const taxes = (title, x) => (x.rows.length ? block(title, table(['Tax', 'Tax amount', 'Base amount', 'Total'], x.rows.map((a) => row(['<td>' + t(a.name) + '</td>', num2(a.amount), num2(a.base), num2(R(a.amount + a.base))]))
    .concat([row(['<td>Total</td>', num2(x.amount), num2(x.base), num2(R(x.amount + x.base))], 'sum')]))) : '');
  const co = head.company || {}, d = r.discounts;
  const control = (s) => '<div class="keep"><p><b>' + t(s.name) + '</b> · ' + t(s.shop) + ' · opened ' + t(s.from) + (s.by ? ' by ' + t(s.by) : '') + (s.state === 'closed' ? ', closed ' + t(s.to) : s.state === 'closing' ? ', being closed' : ', still open') + '</p>'
    + table(['Payment method', 'Expected', 'Counted', 'Difference'], [].concat(...s.rows.map((m) => [row(['<td>' + t(m.name) + '</td>', num2(m.expected), num2(m.counted), num2(m.gap)], 'b')].concat(m.moves.map((v) => row(['<td class="in">' + t(v.name) + '</td>', num2(v.amount), '<td></td>', '<td></td>']))))))
    + (s.openNote ? '<p><b>Opening of session note:</b><br>' + t(s.openNote).replace(/\n/g, '<br>') + '</p>' : '') + (s.note ? '<p><b>End of session note:</b><br>' + t(s.note).replace(/\n/g, '<br>') + '</p>' : '') + '</div>';
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + t([head.title, head.session || head.period].filter(Boolean).join(' ')) + '</title><style>'
    + '@page{size:A4;margin:12mm}*{box-sizing:border-box}body{font:12px/1.45 Arial,Helvetica,sans-serif;color:#212529;margin:0;padding:18px;background:#fff}@media print{body{padding:0}}'
    + 'header{display:flex;justify-content:space-between;gap:24px;border-bottom:2px solid #714B67;padding-bottom:10px}header .who{font-size:11px;white-space:pre-line;max-width:40%}h1{font-size:20px;margin:0}header .what{text-align:right}'
    + 'h2{font-size:13px;background:#e9ecef;padding:5px 8px;margin:18px 0 4px;break-after:avoid}table{width:100%;border-collapse:collapse}th{text-align:left;font-size:10.5px;color:#6c757d;border-bottom:1px solid #adb5bd;padding:3px 8px}'
    + 'td{padding:3px 8px;border-bottom:1px solid #eceff1;vertical-align:top}tr{break-inside:avoid}.n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}.in{padding-left:24px}.s{color:#6c757d;font-size:10.5px}'
    + '.b td{font-weight:bold}.sum td{font-weight:bold;border-top:1px solid #212529;border-bottom:none}.half{width:60%}.keep{break-inside:avoid;margin-bottom:10px}p{margin:6px 8px}.warn{background:#fff3cd;padding:8px;margin:12px 0 0}</style></head><body>'
    + '<header><div class="who"><b>' + t(co.name) + '</b>' + ['address', 'registration'].filter((k) => co[k]).map((k) => '\n' + t(co[k])).join('') + (co.sst && co.sst !== 'NA' ? '\nSST ' + t(co.sst) : '') + '</div><div class="what"><h1>' + t(head.title) + '</h1>'
    + [head.session && 'Session ID: ' + head.session, head.period, head.shops && 'Point of Sale: ' + head.shops, head.cashier && 'Cashier: ' + head.cashier, 'As of ' + head.asOf + (head.by ? ', printed by ' + head.by : '')].filter(Boolean).map((x) => '<div>' + t(x) + '</div>').join('') + '</div></header>'
    + (r.count || r.sessions.length ? '' : '<p>Nothing was sold.</p>')
    + (r.off ? '<p class="warn">The payments do not come to the sales: ' + amount(r.off) + ' is missing (RM).</p>' : '')
    + goods('Sales', r.sold) + taxes('Taxes on sales', r.soldTaxes) + goods('Refunds', r.back) + taxes('Taxes on refunds', r.backTaxes)
    + (r.methods.length ? block('Payments', table([], r.methods.map((m) => row(['<td>' + t(m.name) + '</td>', num2(m.amount)])).concat([row(['<td>Total</td>', num2(r.paid)], 'sum')])), true) : '')
    + (r.cashiers.length ? block('Sales by cashier', table(['Cashier', 'Orders', 'Refunds', 'Total'], r.cashiers.map((c) => row(['<td>' + t(c.name) + '</td>', '<td class="n">' + c.orders + '</td>', '<td class="n">' + (c.refunds || '') + '</td>', num2(c.total)])))) : '')
    + (d.lines || d.sales ? block('Discounts', table(['', 'Number', 'Amount'], [row(['<td>On single products</td>', '<td class="n">' + d.lines + '</td>', num2(d.amount)]), row(['<td>On whole sales</td>', '<td class="n">' + d.sales + '</td>', num2(d.onSales)])]), true) : '')
    + (r.invoices.length ? block('Invoices', table(['Invoice', 'Order', 'Total'], r.invoices.map((i) => row(['<td>' + t(i.name) + '</td>', '<td class="n">' + t(i.order) + '</td>', num2(i.total)])).concat([row(['<td>Total</td>', '<td></td>', num2(r.invoiceTotal)], 'sum')]))) : '')
    + block('Session Control', table([], [row(['<td>Number of transactions</td>', '<td class="n">' + r.count + '</td>']), row(['<td>Total (RM)</td>', num2(r.total)], 'b')].concat(r.rounding ? [row(['<td>Cash Rounding</td>', num2(r.rounding)])] : [])
      .concat(r.cancelled ? [row(['<td>Cancelled orders</td>', '<td class="n">' + r.cancelled + '</td>'])] : [])) + r.sessions.map(control).join(''))
    + '</body></html>';
}

// the same for the receipt printer, as the register prints it: categories and products with tax, payments, taxes, the count of the drawer
function detailsSlip(r, head) {
  const t = plainText, line = (a, b, kind) => '<div class="l' + (kind ? ' ' + kind : '') + '"><span>' + t(a) + '</span><span>' + t(b) + '</span></div>', rule = '<hr>', title = (x) => '<div class="h">' + x + '</div>';
  const goods = (name, p) => (p.groups.length || p.whole ? rule + title(name) + p.groups.map((g) => line(pieces(g.qty) + 'x ' + g.name, amount(g.total), 'b') + g.items.map((i) => line(pieces(i.qty) + 'x ' + i.name + (i.disc ? ' -' + pieces(i.disc) + '%' : ''), amount(i.total), 'in')).join('')).join('')
    + (p.whole ? line('Discount on the whole sale', amount(p.whole.total), 'b') : '') : '');
  const allTaxes = taxTotals(r.soldTaxes.rows.concat(r.backTaxes.rows)), co = head.company || {};
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + t([head.title, head.session].filter(Boolean).join(' ')) + '</title><style>@page{size:80mm auto;margin:4mm}body{font:12px/1.35 Arial,Helvetica,sans-serif;width:72mm;margin:0;color:#000}'
    + '.l{display:flex;justify-content:space-between;gap:6px}.l span:last-child{white-space:nowrap}.b{font-weight:bold}.in{padding-left:8px}.h{text-align:center;font-weight:bold;font-size:14px;margin:4px 0}.c{text-align:center;white-space:pre-line}hr{border:none;border-top:1px dashed #000;margin:6px 0}</style></head><body>'
    + title(t(head.title)) + '<div class="c">' + t([head.session, head.period, head.shops].filter(Boolean).join('\n')) + '</div>' + goods('SOLD', r.sold) + goods('REFUNDED', r.back) + goods('CANCELLED', r.gone)
    + rule + title('PAYMENTS') + r.methods.map((m) => line(m.name, amount(m.amount))).join('') + rule + title('TAXES') + allTaxes.map((x) => line(x.name, amount(x.amount))).join('')
    + rule + title('TOTAL') + line('Orders', String(r.count)) + line('Total', amount(r.total), 'b') + (r.rounding ? line('Rounding', amount(r.rounding)) : '') + line('Total paid', amount(r.paid), 'b')
    + r.sessions.map((s) => rule + title('DRAWER') + s.rows.map((m) => (m.moves.length ? m.moves.map((v) => line(v.name, amount(v.amount), 'in')).join('') : '') + line(m.name + ' expected', amount(m.expected), 'b') + (m.counted === null ? '' : line('Counted', amount(m.counted), 'in') + line('Difference', amount(m.gap), 'in'))).join('')
      + (s.openNote ? '<div>Opening note: ' + t(s.openNote).replace(/\n/g, '<br>') + '</div>' : '') + (s.note ? '<div>Closing note: ' + t(s.note).replace(/\n/g, '<br>') + '</div>' : '')).join('')
    + rule + '<div class="c">' + t([co.name, co.address, co.registration, 'As of ' + head.asOf + (head.by ? ', ' + head.by : '')].filter(Boolean).join('\n')) + '</div></body></html>';
}

// a page of its own sent to the printer, without anything of the screen around it
function printPage(html) {
  const doc = window.document, f = doc.createElement('iframe');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  f.onload = () => { setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 60000); }, 200); };
  f.srcdoc = html;
  doc.body.appendChild(f);
}

// A QR code drawn by the register itself (ISO/IEC 18004: bytes, error correction M, versions 1 to 10, up to 213 characters), so that no other site
// ever sees a receipt's link. qr_check.js compares it, square by square, with another library's.
function qrMatrix(text, forced) {
  const bytes = []; for (const c of unescape(encodeURIComponent(text))) bytes.push(c.charCodeAt(0));
  // version: error bytes a block, blocks as [how many, data bytes]
  const M = [null, [10, [[1, 16]]], [16, [[1, 28]]], [26, [[1, 44]]], [18, [[2, 32]]], [24, [[2, 43]]], [16, [[4, 27]]], [18, [[4, 31]]], [22, [[2, 38], [2, 39]]], [22, [[3, 36], [2, 37]]], [26, [[4, 43], [1, 44]]]];
  const room = (v) => M[v][1].reduce((a, b) => a + b[0] * b[1], 0);
  let v = 1; while (v <= 10 && room(v) * 8 < 4 + (v > 9 ? 16 : 8) + bytes.length * 8) v++;
  if (v > 10) return null;
  const bits = [], push = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1); };
  push(4, 4); push(bytes.length, v > 9 ? 16 : 8); bytes.forEach((b) => push(b, 8)); push(0, Math.min(4, room(v) * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let p = 0; data.length < room(v); p++) data.push(p % 2 ? 17 : 236);
  // the error bytes: what is left when the data is divided by the generator, in GF(256)
  const exp = [], log = []; for (let i = 0, x = 1; i < 255; i++) { exp[i] = x; log[x] = i; x = x << 1 ^ (x > 127 ? 285 : 0); }
  const times = (a, b) => (a && b ? exp[(log[a] + log[b]) % 255] : 0), ec = M[v][0];
  let gen = [1]; for (let i = 0; i < ec; i++) { const next = gen.concat([0]); gen.forEach((g, k) => { next[k + 1] ^= times(g, exp[i]); }); gen = next; }
  const blocks = []; let at = 0;
  M[v][1].forEach(([n, size]) => { for (let k = 0; k < n; k++) { const d = data.slice(at, at + size), r = d.concat(Array(ec).fill(0)); at += size; for (let i = 0; i < size; i++) { const f = r[i]; if (f) gen.forEach((g, j) => { r[i + j] ^= times(g, f); }); } blocks.push([d, r.slice(size)]); } });
  const out = []; for (let i = 0; i < 44; i++) blocks.forEach((b) => { if (i < b[0].length) out.push(b[0][i]); }); for (let i = 0; i < ec; i++) blocks.forEach((b) => out.push(b[1][i]));
  // the fixed squares
  const n = 17 + 4 * v, grid = Array.from({ length: n }, () => Array(n).fill(null)), set = (r, c, x) => { if (r >= 0 && c >= 0 && r < n && c < n) grid[r][c] = x ? 1 : 0; };
  [[0, 0], [0, n - 7], [n - 7, 0]].forEach(([r, c]) => { for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) { const d = Math.max(Math.abs(i - 3), Math.abs(j - 3)); set(r + i, c + j, d !== 2 && d < 4); } });
  const centers = v < 2 ? [] : v < 7 ? [6, n - 7] : [6, (n - 1) / 2, n - 7];
  centers.forEach((r) => centers.forEach((c) => { if (grid[r][c] === null) for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) set(r + i, c + j, Math.max(Math.abs(i), Math.abs(j)) !== 1); }));
  for (let i = 8; i < n - 8; i++) { if (grid[6][i] === null) set(6, i, i % 2 === 0); if (grid[i][6] === null) set(i, 6, i % 2 === 0); }
  const rest = (x, poly, size) => { let r = x; for (let i = 31 - Math.clz32(r); i >= size; i = 31 - Math.clz32(r)) r ^= poly << (i - size); return r; };
  const notes = (g, mask) => {
    const f = (mask << 10 | rest(mask << 10, 1335, 10)) ^ 21522, bit = (i) => (f >>> i) & 1;
    for (let i = 0; i < 15; i++) { g[i < 6 ? i : i < 8 ? i + 1 : n - 15 + i][8] = bit(i); g[8][i < 8 ? n - 1 - i : i < 9 ? 7 : 14 - i] = bit(i); }
    g[n - 8][8] = 1;
    if (v > 6) { const w = v << 12 | rest(v << 12, 7973, 12); for (let i = 0; i < 18; i++) { const x = (w >>> i) & 1, a = Math.floor(i / 3), b = i % 3 + n - 11; g[a][b] = x; g[b][a] = x; } }
  };
  notes(grid, 0);
  const free = grid.map((r) => r.map((x) => x === null)), flips = [(r, c) => (r + c) % 2, (r) => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2, (r, c) => r * c % 2 + r * c % 3, (r, c) => (r * c % 2 + r * c % 3) % 2, (r, c) => ((r + c) % 2 + r * c % 3) % 2];
  let k = 0; for (let c = n - 1, up = true; c > 0; c -= 2, up = !up) { if (c === 6) c--; for (let i = 0; i < n; i++) { const r = up ? n - 1 - i : i; [c, c - 1].forEach((d) => { if (free[r][d]) { grid[r][d] = k < out.length * 8 ? (out[k >> 3] >>> (7 - (k & 7))) & 1 : 0; k++; } }); } }
  // the mask that reads best: few runs of one colour, few blocks, nothing like a corner, as much dark as light
  const cost = (g) => {
    let s = 0, dark = 0; const turned = g[0].map((_, c) => g.map((r) => r[c]));
    [g, turned].forEach((m) => m.forEach((r) => { let run = 1; for (let i = 1; i <= n; i++) { if (i < n && r[i] === r[i - 1]) run++; else { if (run > 4) s += run - 2; run = 1; } } const t = r.join(''); for (let i = 0; i + 11 <= n; i++) { const w = t.substr(i, 11); if (w === '10111010000' || w === '00001011101') s += 40; } }));
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { dark += g[r][c]; if (r && c && g[r][c] === g[r - 1][c] && g[r][c] === g[r][c - 1] && g[r][c] === g[r - 1][c - 1]) s += 3; }
    return s + 10 * Math.floor(Math.abs(dark * 100 / (n * n) - 50) / 5);
  };
  let best = null, least = Infinity;
  for (let m = 0; m < 8; m++) { if (forced !== undefined && forced !== m) continue; const g = grid.map((r, i) => r.map((x, j) => (free[i][j] ? x ^ (flips[m](i, j) === 0 ? 1 : 0) : x))); notes(g, m); const p = cost(g); if (p < least) { least = p; best = g; } }
  return best;
}
// as the path of a drawing whose side is the squares and four of white around them: {size, path}
function qrPath(text) {
  const g = qrMatrix(text); if (!g) return null;
  return { size: g.length + 8, path: g.map((r, i) => r.map((x, j) => (x ? 'M' + (j + 4) + ' ' + (i + 4) + 'h1v1h-1z' : '')).join('')).join('') };
}
