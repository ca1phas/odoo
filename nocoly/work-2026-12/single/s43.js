const l=await api.log('Batch Transfers',W.keep.B).catch(e=>e.message); say(JSON.stringify(l).slice(0,900));
