H.f2 = async v => { for (let k=0;k<3;k++) { try { return await ems.fill(v); } catch(e) { if(k==2) return String(e).slice(0,250); await sleep(2000); } } };
