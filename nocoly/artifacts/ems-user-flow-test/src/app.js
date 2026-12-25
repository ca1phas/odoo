{
const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>Number(n).toLocaleString('en');
// a text is Chinese, or {en:…} while it still waits for its translation
const raw=v=>typeof v==='string'?v:v?.en??'', T=v=>typeof v==='string'?esc(v):`<span lang="en">${esc(raw(v))}</span>`;
const E=v=>`<span lang="en">${esc(v)}</span>`;
const V={satisfied:'满足',partly:'部分满足',bug:'有 bug',open:'未测完'}, VO=Object.keys(V);
// how a flow stands now: the verdict of the test, then the repairs of its findings
const W={satisfied:'满足',repaired:'已修好',partly:'还有一部分',bug:'还有 bug'}, WO=Object.keys(W);
const WS={satisfied:'测试时每一步都对',repaired:'找到的问题都修好了',partly:'有一项没修完，或有一步在这里测不了',bug:'还有没修的 bug'};
const RS={pass:'通过',fail:'不对',blocked:'做不了',skip:'跳过','':'没做'};
const KD={bug:'bug',gap:'缺少的功能'};
const CH={confirmed:'已确认',fixed_meanwhile:'已经修好',cannot_test:'没法复查','':'未复查',not_confirmed:'第二次没有看到',by_design:'本来就这样设计'};
const CO={yes:'原因也对。',no:'写的原因不对，要再查。',unclear:'原因还不确定。'};
const FS={done:'已做好',partly:'做好一部分',colleague:'先前已做好',no:'平台做不到',open:'还没做'}, FO=Object.keys(FS), fs=p=>p.fx?p.fx.s:'';
const off=p=>p.c==='not_confirmed'||p.c==='by_design';
const JOB={main:'主要流程',exception:'例外情况',setup:'设置',reporting:'报表'}, TY={refusal:'试错的值',automation:'自动化','cross-module':'跨模块'};
const OW={platform:'平台','?':'没查明'}, own=p=>p.own.map(o=>OW[o]||o).join('、');
let D=null, M={}, F={}, P={}, vf='', kp='';

/* ---- pages: #flows, #flows-crm, #f-CRM-01, #p-CRM-B1 ---- */
const tabs=[...document.querySelectorAll('nav.tabs a')], names=tabs.map(a=>a.dataset.tab);
function show(){
  const h=location.hash.slice(1), g=h.match(/^(modules|flows|findings|rest)(?:-([a-z]+))?$/), one=/^[fp]-/.test(h);
  const t=one?(h[0]==='f'?'flows':'findings'):g?g[1]:names[0];
  for(const n of names) $('t-'+n).hidden=n!==t;
  for(const a of tabs) a.dataset.tab===t?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
  if(!D) return;
  const m=g&&M[g[2]]?g[2]:'';
  if(t==='flows'&&(one||m)){vf='';$('qf').value='';$('mf').value=m;drawF()}
  if(t==='findings'&&(one||m)){kp='';for(const i of ['qp','op','rp','sp']) $(i).value='';$('mp').value=m;drawP()}
  if(t==='rest'&&m){$('mr').value=m;drawR()}
  const e=one&&$(h);
  if(e){fill(e);e.open=true;e.scrollIntoView({block:'start'});e.firstElementChild.focus({preventScroll:true})}
  else if(h) scrollTo(0,document.querySelector('nav.tabs').offsetTop)}
addEventListener('hashchange',show);
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]'); if(a&&a.getAttribute('href')===location.hash) show()});

/* ---- first screen ---- */
function bar(n){return WO.filter(v=>n[v]).map(v=>`<i class="c-${v}" style="flex:${Number(n[v])} 0 0px" title="${W[v]} ${Number(n[v])} 个"></i>`).join('')}
function first(){
  const a=D.all, max=Math.max(...D.modules.map(m=>m.flows)), left=a.steps-a.done, not=D.modules.reduce((t,m)=>t+Number(m.s.blocked||0)+Number(m.s.skip||0),0);
  $('sum').innerHTML=`${num(a.flows)} 个流程，${num(a.steps)} 步，${left?`做了 ${num(a.done)} 步`:not?`其中 ${num(not)} 步没法在这里测`:'全部做完'}。找到 <a href="#findings">${num(a.bug)} 个 bug 和 ${num(a.gap)} 处缺少的功能</a>${a.fixed?`，其中 ${num(a.fixed)} 个在测试期间就修好了`:''}。${D.finds.some(p=>p.fx)?`其余的到现在：${FO.map(k=>[k,D.finds.filter(p=>fs(p)===k).length]).filter(x=>x[1]).map(([k,n])=>`${FS[k]} ${num(n)}`).join('，')}。`:''}`;
  $('then').textContent=`测试时的结果：${VO.filter(v=>a.v[v]).map(v=>`${num(a.v[v])} 个${V[v]}`).join('，')}。下面是修复以后的状态。`;
  $('figs').innerHTML=WO.map(v=>`<li class="c-${v}"><b>${num(a.z[v])}</b><span>${W[v]}</span><small>${WS[v]}</small></li>`).join('');
  $('chart').innerHTML=`<li class="row top" aria-hidden="true"><span>模块</span>${WO.map(v=>`<span>${W[v]}</span>`).join('')}</li>`+D.modules.map(m=>`<li><a class="row" href="#flows-${esc(m.id)}" aria-label="${esc(m.n)}：${WO.map(v=>`${W[v]} ${Number(m.z[v])}`).join('，')}，共 ${Number(m.flows)} 个流程"><span class="m">${esc(m.n)}</span><span class="b"><span style="display:flex;gap:2px;width:${Number(m.flows)/max*100}%">${bar(m.z)}</span></span>${WO.map(v=>`<span class="n${m.z[v]?'':' zero'}">${Number(m.z[v])}</span>`).join('')}</a></li>`).join('');
  $('when').textContent=`数据读取时间：${D.read}（应用时间）。`}

/* ---- modules ---- */
function drawM(){$('mods').innerHTML=D.modules.map(m=>{const s=m.s;
  return `<li><div><h3>${esc(m.n)}</h3><p class="sub" lang="en">${esc(m.en)}${m.cls===m.en?'':` · ${esc(m.cls)}`}</p><p>${esc(m.say)}</p>
  <p class="sub">${m.ws.length} 张工作表：${E(m.ws.join(', '))}</p>${m.pages.length?`<p class="sub">${m.pages.length} 个页面：${E(m.pages.join(', '))}</p>`:''}<p class="sub">${num(m.buttons)} 个按钮，${num(m.rules)} 条业务规则，${num(m.wf)} 个工作流（开着 ${num(m.on)} 个）</p></div>
  <div><p>${m.flows} 个流程，现在：${WO.filter(v=>m.z[v]).map(v=>`${m.z[v]} 个${W[v]}`).join('，')}。</p>
  <p class="sub">测试时：${VO.filter(v=>m.v[v]).map(v=>`${m.v[v]} 个${V[v]}`).join('，')}。</p>
  <p>${num(m.steps)} 步：${['pass','fail','blocked','skip',''].filter(r=>s[r]).map(r=>`${num(s[r])} 步${RS[r]}`).join('，')}。</p>
  <p>${m.bug} 个 bug，${m.gap} 处缺少的功能${m.off?`；另外 ${m.off} 个复查后不算`:''}。</p>
  <p class="links"><a href="#flows-${esc(m.id)}">看流程</a><a href="#findings-${esc(m.id)}">看问题</a><a href="#rest-${esc(m.id)}">没测到的</a></p></div></li>`}).join('')}

/* ---- lists: chips with counts, search, one group per module ---- */
const hit=(o,q)=>!q||o._s.includes(q);
function chips(id,cur,list,set){$(id).innerHTML=list.map(([k,l,n])=>`<button type="button" data-k="${k}" aria-pressed="${cur===k}">${l}<b>${n}</b></button>`).join('');
  $(id).onclick=e=>{const b=e.target.closest('button'); if(b){set(b.dataset.k);$(id).querySelector(`[data-k="${b.dataset.k}"]`)?.focus()}}}
const groups=(l,item,none)=>D.modules.map(m=>[m,l.filter(x=>x.m===m.id)]).filter(x=>x[1].length).map(([m,x])=>`<div class="group"><h3>${esc(m.n)}</h3><div class="items">${x.map(item).join('')}</div></div>`).join('')||`<p class="none">${none}</p>`;
const tag=(k,hot,soft,l)=>k===hot?`<span class="tag hot">${l}</span>`:k===soft?`<span class="tag">${l}</span>`:`<span${k==='satisfied'||k==='repaired'?' class="plain"':''}>${l}</span>`;

const fItem=f=>`<details id="f-${esc(f.id)}"><summary><span class="h"><span class="meta">${tag(f.z,'bug','partly',W[f.z]||V[f.v])}${E(f.id)}${f.v==='satisfied'?'':`<span>测试时：${V[f.v]}</span>`}<span>${JOB[f.k]||esc(f.k)}</span><span>${f.done<f.st.length?`${f.done} / ${f.st.length} 步`:`${f.st.length} 步`}</span></span><span class="name">${T(f.n)}</span>${f.w?`<span class="say">${T(f.w)}</span>`:''}</span></summary><div class="body"></div></details>`;
function drawF(){const q=$('qf').value.trim().toLowerCase(),m=$('mf').value, base=D.flows.filter(f=>hit(f,q)&&(!m||f.m===m));
  chips('cf',vf,[['','全部',base.length],...WO.map(v=>[v,W[v],base.filter(f=>f.z===v).length]).filter(x=>x[2]||x[0]===vf)],k=>{vf=k;drawF()});
  const l=base.filter(f=>!vf||f.z===vf);
  $('nf').textContent=`显示 ${l.length} 个，共 ${D.flows.length} 个`;
  $('lf').innerHTML=groups(l,fItem,'没有符合的流程。换一个结果，或清空搜索。')}

const pItem=p=>`<details id="p-${esc(p.id)}"><summary><span class="h"><span class="meta">${tag(off(p)?'':p.k,'bug','gap',KD[p.k])}${E(p.id)}<span>${CH[p.c]}${off(p)?'，不算':''}</span><span>${esc(own(p))}</span>${p.fx?`<span class="state s-${esc(fs(p))}">${FS[fs(p)]}${p.fx.k==='ok'?'，已复查':''}</span>`:''}</span><span class="name">${T(p.t)}</span></span></summary><div class="body"></div></details>`;
function drawP(){const q=$('qp').value.trim().toLowerCase(),m=$('mp').value,o=$('op').value,r=$('rp').value,z=$('sp').value;
  const base=D.finds.filter(p=>hit(p,q)&&(!m||p.m===m)&&(!o||p.own.includes(o))&&(!r||(p.c||'none')===r)&&(!z||fs(p)===z)), kind=p=>off(p)?'off':p.k;
  chips('cp',kp,[['','全部',base.length],...[['bug',KD.bug],['gap',KD.gap],['off','复查后不算']].map(([k,l])=>[k,l,base.filter(p=>kind(p)===k).length]).filter(x=>x[2]||x[0]===kp)],k=>{kp=k;drawP()});
  const l=base.filter(p=>!kp||kind(p)===kp);
  $('np').textContent=`显示 ${l.length} 个，共 ${D.finds.length} 个`;
  $('lp').innerHTML=groups(l,pItem,'没有符合的问题。换一个条件，或清空搜索。')}

/* ---- the inside of an item is made when it is opened ---- */
const h4=(t,b)=>b?`<h4>${t}</h4>${b}`:'', para=v=>raw(v)?`<p>${T(v)}</p>`:'';
const en=v=>Array.isArray(v)?(v.length>1?`<ol lang="en">${v.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:v.length?`<p lang="en">${esc(v[0])}</p>`:''):v?`<p lang="en">${esc(v)}</p>`:'';
const link=p=>`<li><a href="#p-${esc(p.id)}">${T(p.t)}</a></li>`;
function fBody(f){const own=f.f.map(i=>P[i]), more=f.o.map(i=>P[i]);
  return `<div>${h4('目标',para(f.g))}${h4('谁来做',en(f.who))}${h4('测试时留下的记录',en(f.rec))}</div>
  <div>${own.length?h4('这个流程找到的问题',`<ul class="fl">${own.map(link).join('')}</ul>`):''}${more.length?h4('也受这些问题影响',`<ul class="fl">${more.map(link).join('')}</ul>`):''}${own.length+more.length?'':h4('找到的问题','<p>没有。</p>')}</div>
  <div class="wide"><table class="st"><colgroup><col class="no"><col><col><col><col class="re"></colgroup><thead><tr><th scope="col">步</th><th scope="col">做什么</th><th scope="col">应该看到</th><th scope="col">实际看到</th><th scope="col">结果</th></tr></thead><tbody>${f.st.map(([no,what,where,exp,ty,res,seen,note])=>`<tr><td class="no" lang="en">${esc(no)}</td><td class="what">${E(what)}${where?`<small lang="en">${esc(where)}</small>`:''}${TY[ty]?`<small>${TY[ty]}</small>`:''}</td><td data-l="应该看到">${E(exp)}</td><td data-l="实际看到">${seen?E(seen):'<span class="sub">—</span>'}${note?`<small lang="en">${esc(note)}</small>`:''}</td><td class="re" data-l="结果">${res==='fail'?`<span class="tag hot">${RS.fail}</span>`:res==='blocked'||res==='skip'?`<span class="tag">${RS[res]}</span>`:res?RS[res]:`<span class="sub">${RS['']}</span>`}</td></tr>`).join('')}</tbody></table></div>`}
function pBody(p){const f=F[p.f];
  return `<div>${p.fx&&p.fx.z?h4(p.k==='bug'?'修复':'补上了什么',`<p>${esc(p.fx.z)}</p><p class="sub">${esc(p.fx.a)}${p.fx.k==='ok'?'，第二位测试员复查通过':''}</p>${p.fx.w?`<p class="sub">${esc(p.fx.w)}</p>`:''}${p.fx.l?`<p class="sub">还剩：<span${/[一-龥]/.test(p.fx.l)?'':' lang="en"'}>${esc(p.fx.l)}</span></p>`:''}`):''}${h4('发生了什么',para(p.h))}${h4('应该怎样',para(p.s))}${h4('谁受影响',para(p.e))}${h4('第二次检查',`<p>${CH[p.c]}${p.c?'。':''}${CO[p.cok]||''}</p>${para(p.cz)}`)}
  <button class="btn" type="button" data-copy="${esc(p.id)}">复制这个问题</button></div>
  <div>${h4('怎样再看到',en(p.r))}${h4('原因',en(p.y))}${h4('在哪里',en(p.w))}${h4('负责人',en(p.who))}${h4('证据',en(p.ev))}${h4('在哪个流程看到',`<p><a href="#f-${esc(f.id)}">${T(f.n)}</a>（${E(f.id)} 第 ${esc(p.n)} 步）</p>`)}</div>`}
function fill(e){const b=e.querySelector('.body'), id=e.id.slice(2); if(b&&!b.firstChild) b.innerHTML=e.id[0]==='f'?fBody(F[id]):pBody(P[id])}
document.addEventListener('toggle',e=>{if(e.target.open&&/^[fp]-/.test(e.target.id)) fill(e.target)},true);

function words(p){const f=F[p.f], l=(t,v)=>{v=Array.isArray(v)?v.map(x=>'- '+x).join('\n'):raw(v); return v?`\n\n${t}：${v.includes('\n')?'\n':''}${v}`:''};
  return `${p.id} ${raw(p.t)}\n${M[p.m].n}，${KD[p.k]}，${CH[p.c]}${off(p)?'，不算':''}，负责人：${own(p)}，流程 ${f.id} 第 ${p.n} 步`+l('发生了什么',p.h)+l('应该怎样',p.s)+l('谁受影响',p.e)+l('怎样再看到',p.r)+l('原因',p.y)+l('在哪里',p.w)+l('证据',p.ev)+l('第二次检查',raw(p.cz)&&raw(p.cz)+(CO[p.cok]||''))}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-copy]'); if(!b) return; const t=b.textContent;
  try{await navigator.clipboard.writeText(words(P[b.dataset.copy]));b.textContent='已复制'}catch(x){b.textContent='复制不了，请手动选取'} setTimeout(()=>b.textContent=t,2000)});

/* ---- not tested ---- */
function drawR(){const m=$('mr').value;
  $('lr').innerHTML=D.modules.filter(x=>!m||x.id===m).map(x=>{const l=D.rest.filter(r=>r.m===x.id), st=D.flows.filter(f=>f.m===x.id).flatMap(f=>f.st.filter(s=>s[5]==='blocked'||s[5]==='skip').map(s=>[f,s])), left=x.s['']||0;
    return `<div class="group"><h3>${esc(x.n)}</h3>${left?`<p>还有 ${num(left)} 步没有做，在<a href="#flows-${esc(x.id)}">没测完的流程</a>里。</p>`:''}<ul class="steps">${st.map(([f,s])=>`<li><div class="rest"><a href="#f-${esc(f.id)}">${esc(f.id)} 第 ${esc(s[0])} 步</a><span class="tag">${RS[s[5]]}</span><p lang="en">${esc(s[1])}</p></div><span lang="en">${esc(s[6])}${s[7]?`<br>${esc(s[7])}`:''}</span></li>`).join('')}${l.map(r=>`<li><b>${T(r.i)}</b><span>${T(r.y)}</span></li>`).join('')}</ul></div>`}).join('')}

/* ---- start ---- */
const opts=(id,all,l)=>{$(id).innerHTML=`<option value="">${all}</option>`+l.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('')};
const inl=document.getElementById('data');
(inl?Promise.resolve(inl.textContent).then(JSON.parse):fetch('data.json').then(r=>{if(!r.ok) throw Error(r.status); return r.json()})).then(d=>{D=d;
  for(const m of D.modules) M[m.id]=m; for(const f of D.flows) F[f.id]=f; for(const p of D.finds) P[p.id]=p;
  for(const f of D.flows) f._s=[f.id,raw(f.n),raw(f.g),raw(f.w),f.who,...f.st.flat()].join(' ').toLowerCase();
  for(const p of D.finds) p._s=[p.id,p.f,raw(p.t),raw(p.h),raw(p.s),raw(p.e),raw(p.cz),p.r,p.y,p.w,p.who,p.ev].flat().join(' ').toLowerCase();
  const mods=D.modules.map(m=>[m.id,m.n]); for(const i of ['mf','mp','mr']) opts(i,'全部模块',mods);
  opts('op','全部负责人',['Travis','Casimir','Teh Li Wei','platform','?'].filter(o=>D.finds.some(p=>p.own.includes(o))).map(o=>[o,OW[o]||o]));
  opts('rp','全部复查结果',Object.entries(CH).filter(([k])=>D.finds.some(p=>p.c===k)).map(([k,l])=>[k||'none',`${l}（${D.finds.filter(p=>p.c===k).length}）`]));
  opts('sp','全部修复状态',FO.filter(k=>D.finds.some(p=>fs(p)===k)).map(k=>[k,`${FS[k]}（${D.finds.filter(p=>fs(p)===k).length}）`]));
  for(const i of ['qf','mf']) $(i).addEventListener('input',drawF); for(const i of ['qp','mp','op','rp','sp']) $(i).addEventListener('input',drawP); $('mr').addEventListener('input',drawR);
  first(); drawM(); drawF(); drawP(); drawR(); show()
}).catch(e=>{$('sum').textContent='数据没有载入，请重新打开这一页。';console.error(e)});
show();
}
