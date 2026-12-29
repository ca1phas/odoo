(function(){
  const $=id=>document.getElementById(id);
  const wall=$('wall'), chips=$('chips'), detail=$('detail'), stats=$('stats'), ph=$('ph'), phl=$('phl');
  if(!wall) return;
  const PHNAME={1:'Core Foundation'}; PHASES.forEach(p=>PHNAME[p[0]]=p[1]);
  const on=new Set(['bcat','bcoa','bterm','bgeo','btax','butm','bteam','bpay','bpl','bplan','bfp','binc','bcombo','btag']);
  let live=true;
  const DROPPED=new Set(["qtpl","qtpll","hdr"]);
  const LIVE=new Set(["contacts", "units", "products", "variants", "journals", "invoices", "invlines", "taxes", "accounts", "categories", "terms", "termlines", "paymeth", "payments", "pricelists", "pricerules", "campaigns", "sources", "mediums", "teams", "countries", "states", "fiscal", "incoterms", "combos", "comboitems", "acttypes", "actplans", "actsteps", "tags", "stages", "lost", "recur", "leads", "orders", "ordl", "pospm", "poscfg", "possess", "posord", "posline", "pospay", "poscat", "posbill", "posnote", "pospre", "posprn", "poslot", "purchase", "stock", "recon", "expense", "bankst", "anaacc", "analine", "mrp", "maint", "repair", "project", "timesheet", "hr", "timeoff", "recruit", "fleet", "attrs", "attrvals", "attrlines", "tav", "currencies"]);
  const LIVELBL='实际 —— 应用中已建成的部分（2026 年 12 月 29 日）', LIVEBTN='实际 —— 2026 年 12 月 29 日的应用', LIVESTATS=(b,d)=>`<span>本方案的 worksheet 中已在应用里建成 <b>${b}</b> / 233</span><span>实线 = 已建成 · 虚线 = 未建</span>`+(d?`<span>功能缺失 <b>${d}</b> —— 它用到的 optional bundle 未建</span>`:``), LIVESAY=id=>`<br><span class="k">应用中</span> ${LIVE.has(id)?`已建成`:DROPPED.has(id)?`<span class="miss">未建 —— 9 月 21 日已从方案中移除，模板改放在 Orders 上</span>`:`<span class="miss">未建</span>`}`;
  const META={}; // id -> {name, sub, deps, kind, count, course}
  CORE.forEach(w=>META[w[0]]={name:w[1],sub:w[2],deps:w[3],kind:'core',count:1,course:1});
  BUNDLES.forEach(b=>b[4].forEach(w=>META[w[0]]={name:w[1],sub:w[2],deps:w[3],kind:'bundle',count:1,course:1,bundle:b[0]}));
  PHASES.forEach(p=>p[2].forEach(w=>META[w[0]]={name:w[1],sub:w[2],deps:w[3],kind:'phase',count:w[4]||1,course:p[0]}));
  // '!' prefix = hard dependency even when the target lives in an optional bundle
  Object.values(META).forEach(m=>{
    m.hard=new Set(m.deps.filter(d=>d[0]==='!').map(d=>d.slice(1)));
    m.deps=m.deps.map(d=>d[0]==='!'?d.slice(1):d);
  });
  const RDEP={}; Object.entries(META).forEach(([id,m])=>m.deps.forEach(d=>(RDEP[d]=RDEP[d]||[]).push(id)));

  function act0(){return BUNDLES.filter(b=>on.has(b[0])).map(b=>b[0]);}
  function present(){
    if(live) return new Set([...LIVE].filter(id=>META[id]));
    const p=+ph.value, s=new Set();
    CORE.forEach(w=>s.add(w[0]));
    BUNDLES.forEach(b=>{ if(on.has(b[0])) b[4].forEach(w=>s.add(w[0])); });
    PHASES.forEach(x=>{ if(x[0]<=p) x[2].forEach(w=>s.add(w[0])); });
    return s;
  }
  function status(id,S){
    const m=META[id]; if(!m) return {};
    const miss=m.deps.filter(d=>!S.has(d)&&!(live&&DROPPED.has(d)));
    const hard=miss.filter(d=>m.hard.has(d)||!META[d]||META[d].kind!=='bundle');
    return {miss,hard};
  }
  function brick(id,S,extra){
    const m=META[id], st=status(id,S);
    if(live&&!S.has(id)) return `<button class="brk off" data-id="${id}" type="button">${m.name}<span>${m.sub}</span></button>`;
    const cls=['brk',m.kind==='core'?'core':m.kind==='bundle'?'bundle':''];
    if(st.hard.length) cls.push('blocked');
    else if(st.miss.length) cls.push('degraded');
    if(extra) cls.push(extra);
    return `<button class="${cls.join(' ')}" data-id="${id}" type="button">${m.name}<span>${m.sub}</span></button>`;
  }
  function render(){
    const p=live?11:+ph.value, S=present();
    phl.textContent=live?LIVELBL:`${p} — ${PHNAME[p]}`;
    let html='';
    // course 1: core
    html+=`<div class="course"><div class="chead"><b>第 1 阶段</b><span>Core Foundation</span><i>${CORE.length} 张 worksheet · 约 ${(HOURS.core/HOURS.week).toFixed(1)} 周</i></div>
      <div class="bricks">${CORE.map(w=>brick(w[0],S)).join('')}</div></div>`;
    // course 2: enabled bundles
    const act=live?BUNDLES:BUNDLES.filter(b=>on.has(b[0]));
    const nb=act.reduce((a,b)=>a+b[4].length,0);
    html+=`<div class="course"><div class="chead"><b>可选</b><span>Feature bundles</span><i>${live?'已建成 '+act.filter(b=>b[4].every(w=>LIVE.has(w[0]))).length+' 个':'已启用 '+act.length+' 个'} · ${nb} 张 worksheet · 约 ${((act.reduce((a,b)=>a+(HOURS.bundles[b[0]]||0),0)+(act.length?HOURS.bundleApp:0))/HOURS.week).toFixed(1)} 周</i></div>
      <div class="bricks">${act.length?act.flatMap(b=>b[4].map(w=>brick(w[0],S))).join(''):'<span class="wdetail" style="border:0;margin:0;padding:0;min-height:0">未启用任何 bundle —— 在上方点选一个</span>'}</div></div>`;
    // phases
    PHASES.filter(x=>x[0]<=p).forEach(x=>{
      const n=x[2].reduce((a,w)=>a+(w[4]||1),0);
      html+=`<div class="course"><div class="chead"><b>第 ${x[0]} 阶段</b><span>${x[1]}</span><i>${n} 张 worksheet · 约 ${((HOURS.phases[x[0]]||0)/HOURS.week).toFixed(1)} 周</i></div>
        <div class="bricks">${x[2].map(w=>brick(w[0],S)).join('')}</div></div>`;
    });
    wall.innerHTML=html;
    // stats
    let built=0,blocked=0,degraded=0;
    S.forEach(id=>{const m=META[id]; if(!m)return; built+=m.count;
      const st=status(id,S); if(st.hard.length) blocked+=m.count; else if(st.miss.length) degraded+=m.count;});
    let hrs=HOURS.core+act0().reduce((a,b)=>a+(HOURS.bundles[b]||0),0)+(act0().length?HOURS.bundleApp:0)
      +PHASES.filter(x=>x[0]<=p).reduce((a,x)=>a+(HOURS.phases[x[0]]||0),0);
    if(live){stats.innerHTML=LIVESTATS(built,degraded);return;}
    stats.innerHTML=`<span>已建 worksheet <b>${built}</b> / 233</span>`
      +`<span>累计 <b>${(hrs/HOURS.week).toFixed(1)}</b> 周（每周 40 小时）· 约 ${Math.round(hrs)} 小时</span>`
      +(blocked?`<span class="warn">受阻 <b>${blocked}</b> —— 依赖的必需 worksheet 尚未建立</span>`:'')
      +(degraded?`<span>功能缺失 <b>${degraded}</b> —— 它用到的 optional bundle 未启用</span>`:'');
  }
  function say(id){
    const S=present(), m=META[id], st=status(id,S);
    const nm=x=>META[x]?META[x].name:x;
    const up=(RDEP[id]||[]).filter(x=>S.has(x));
    detail.innerHTML=`<b>${m.name}</b> <span class="k">${m.sub}</span><br>`
      +`<span class="k">建立在</span> ${m.deps.length?m.deps.map(d=>S.has(d)?nm(d):`<span class="miss">${nm(d)}（未建立）</span>`).join(' · '):'无 —— 它可以是系统里的第一张 worksheet'}<br>`
      +`<span class="k">支撑着</span> ${up.length?up.map(nm).join(' · '):'暂无'}`;
    if(live) detail.innerHTML+=LIVESAY(id);
    wall.classList.add('sel');
    wall.querySelectorAll('.brk').forEach(b=>{
      b.classList.toggle('on',b.dataset.id===id);
      b.classList.toggle('dep',m.deps.includes(b.dataset.id));
      b.classList.toggle('rdep',up.includes(b.dataset.id));
    });
  }
  function clear(){
    wall.classList.remove('sel');
    wall.querySelectorAll('.brk').forEach(b=>b.classList.remove('on','dep','rdep'));
    detail.innerHTML='<span class="k">把鼠标移到任意砖块上（或用 Tab 键），即可看到它建立在什么之上、又支撑着什么。</span>';
  }
  chips.innerHTML='<span class="lbl">feature bundles</span>'+BUNDLES.map(b=>
    `<button class="bchip" type="button" data-b="${b[0]}" aria-pressed="${on.has(b[0])}" title="${b[2]!=='—'?b[2]+' · ':''}需要它的是 ${b[3]}">${b[1]} <span style="opacity:.6">${b[4].length}</span></button>`).join('');
  chips.addEventListener('click',e=>{const t=e.target.closest('.bchip'); if(!t)return;
    const k=t.dataset.b; on.has(k)?on.delete(k):on.add(k);
    t.setAttribute('aria-pressed',on.has(k)); render(); clear();});
  ph.addEventListener('input',()=>{render();clear();});
  wall.addEventListener('mouseover',e=>{const b=e.target.closest('.brk'); if(b)say(b.dataset.id);});
  wall.addEventListener('mouseleave',clear);
  wall.addEventListener('focusin',e=>{const b=e.target.closest('.brk'); if(b)say(b.dataset.id);});
  const lb=document.createElement('button'); lb.type='button'; lb.className='bchip livebtn'; lb.textContent=LIVEBTN;
  ph.closest('.wctl').prepend(lb);
  function syncLive(){ lb.setAttribute('aria-pressed',live); ph.disabled=live;
    chips.querySelectorAll('.bchip').forEach(c=>c.disabled=live); chips.classList.toggle('dim',live); ph.parentElement.classList.toggle('dim',live); }
  lb.addEventListener('click',()=>{ live=!live; syncLive(); render(); clear(); });
  syncLive(); render(); clear();
})();
