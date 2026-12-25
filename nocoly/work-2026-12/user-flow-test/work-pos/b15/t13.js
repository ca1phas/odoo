log('pay',globalThis.PAYM||'-', page.url().slice(-60)); const x=await api.find('Payments','TEST UAT POS pays a bill',['Number','Status','Amount','Memo']); log(J(x)); await ems.shot('b15_pay');
