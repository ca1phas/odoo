const M=process.mainModule.require(_p);
for(const k of ['h1','h2','h3','h4']){ if(W.keep[k]) continue; const o=await W.out('B WMS-17 '+k,'', 'B Bracket',2,'Ready'); W.keep[k]=o.id; W.keep['r'+k]=o.ref; say(k,o.ref,o.st); }
