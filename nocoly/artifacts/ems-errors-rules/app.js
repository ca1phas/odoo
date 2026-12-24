{
const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const li=a=>(a||[]).map(x=>`<li>${esc(x)}</li>`).join('');
const OWN={T:'Travis',C:'Casimir',L:'Teh Li Wei'};
const ST={open:'还没修好',risk:'隐患，还没出错',unproven:'已修，待验证',fixed:'已修好',test:'测试时造成',normal:'正常停止'};
const STO=Object.keys(ST);
const KD={remove:'限制删除',required:'必填',check:'保存时检查',readonly:'只读',picker:'选项筛选',field:'字段设置',list:'功能开关',hide:'显示与隐藏',lock:'锁定记录',warn:'只提醒',range:'数字范围',unique:'不能重复',table:'明细表设置',flow:'按钮和流程'};
const GR={a:'只改设置',b:'先加隐藏字段',c:'改按钮或流程',d:'先试再用'};
const RS={todo:'还没建',done:'已经建好',drop:'不用建'};
const uniq=a=>[...new Set(a)];
const opts=(id,all,vals,lab=x=>x)=>{$(id).innerHTML=`<option value="">${all}</option>`+vals.map(v=>`<option value="${esc(v)}">${esc(lab(v))}</option>`).join('')};
let D=null,st='',kd='';

const tabs=[...document.querySelectorAll('nav.tabs a')], names=tabs.map(a=>a.dataset.tab);
function show(){const h=location.hash.slice(1); let t=names.includes(h)?h:names[0];
  if(h.startsWith('w-')) t='workflows'; if(h.startsWith('r-')) t='rules';
  for(const n of names) $('t-'+n).hidden=n!==t;
  for(const a of tabs) a.toggleAttribute('aria-current',false), a.dataset.tab===t&&a.setAttribute('aria-current','page');
  if((h.startsWith('w-')||h.startsWith('r-'))&&D){ if(t==='workflows'){st='';$('qw').value=$('ow').value=$('mw').value='';drawW()} else {kd='';$('qr').value=$('or').value=$('mr').value=$('kr').value='';drawR()}
    const e=$(h); if(e){e.open=true;e.scrollIntoView({block:'start'})} }
  else if(names.includes(h)) scrollTo(0,document.querySelector('nav.tabs').offsetTop)}
addEventListener('hashchange',show);

function hit(o,q){return !q||o._s.includes(q.toLowerCase())}
function chips(id,cur,list,set){$(id).innerHTML=list.map(([k,l,n])=>`<button type="button" data-k="${k}" aria-pressed="${cur===k}">${l}<b>${n}</b></button>`).join('');
  $(id).onclick=e=>{const b=e.target.closest('button'); if(b) set(b.dataset.k)}}

function wItem(w){const c=[]; if(w.f) c.push(`失败 ${w.f.toLocaleString('en')} 次`); if(w.s) c.push(`停止 ${w.s} 次`);
  return `<details id="w-${w.id}"><summary><span class="h"><span class="meta"><span class="tag${w.st==='open'?' hot':''}">${ST[w.st]}</span><span lang="en">${esc(OWN[w.own]||w.own)}</span><span>${esc(w.mod)}</span>${c.map(x=>`<span>${x}</span>`).join('')}</span>
  <span class="name" lang="en">${esc(w.n)}</span><span class="say">${esc(w.cause)}</span></span></summary>
  <div class="body"><div>${w.effect?`<h4>造成的影响</h4><p>${esc(w.effect)}</p>`:''}${w.rules&&w.rules.length?`<h4>相关的业务规则</h4><ul>${w.rules.map(r=>`<li><a href="#r-${r}">${esc((D.rules.find(x=>x.id===r)||{}).say||r)}</a></li>`).join('')}</ul>`:''}
    <h4>工作流编号</h4><p class="id" lang="en">${w.wid||w.id}</p></div>
  <div><h4>${w.st==='fixed'?'怎么修好的':w.st==='normal'?'要不要改':'解决方法'}</h4>${(w.fix||[]).length>1?`<ol>${li(w.fix)}</ol>`:`<p>${esc((w.fix||[])[0]||'')}</p>`}${w.retest?`<h4>怎么复测</h4><p>${esc(w.retest)}</p>`:''}</div></div></details>`}
let curW=[];
function drawW(){const q=$('qw').value.trim(),o=$('ow').value,m=$('mw').value;
  const base=D.wf.filter(w=>hit(w,q)&&(!o||w.own===o)&&(!m||w.mod===m));
  chips('cw',st,[['','全部',base.length],...STO.map(k=>[k,ST[k],base.filter(w=>w.st===k).length]).filter(x=>x[2]||x[0]===st)],k=>{st=k;drawW()});
  curW=base.filter(w=>!st||w.st===st);
  $('nw').textContent=`显示 ${curW.length} 个，共 ${D.wf.length} 个`;
  $('lw').innerHTML=curW.map(wItem).join('')||'<p class="none">没有符合的工作流。换一个状态，或清空搜索。</p>'}

function rItem(r){return `<details id="r-${r.id}"><summary><span class="h"><span class="meta"><span class="tag${r.s==='todo'?' hot':''}">${RS[r.s]}</span><span>${KD[r.k]||r.k}</span>${r.s==='todo'&&r.grp?`<span>${GR[r.grp]}</span>`:''}<span lang="en">${esc(r.ws)}</span><span lang="en">${esc(OWN[r.own]||r.own)}</span></span>
  <span class="name">${esc(r.say)}</span></span></summary>
  <div class="body"><div>${r.now?`<h4>现在的状态</h4><p>${esc(r.now)}</p>`:''}<h4>${r.s==='drop'?'当初为什么提出':'为什么要这条'}</h4><p>${esc(r.why)}</p>${r.prev&&r.prev.length?`<h4>相关的工作流</h4><ul>${r.prev.map(i=>{const w=D.wf.find(x=>x.id===i);return w?`<li><a href="#w-${i}" lang="en">${esc(w.n)}</a></li>`:''}).join('')}</ul>`:''}${r.live&&r.s!=='drop'?`<h4>对现有记录的影响</h4><p>${esc(r.live)}</p>`:''}</div>
  <div>${r.s==='drop'?'':`${r.msg?`<h4>提示语</h4><p>${esc(r.msg)}</p>`:''}${r.dep?`<h4>先要做的事</h4><p>${esc(r.dep)}</p>`:''}${r.how&&r.how.length?`<h4>怎么设</h4>${r.how.length>1?`<ol>${li(r.how)}</ol>`:`<p>${esc(r.how[0])}</p>`}`:''}${r.test&&r.test.length?`<h4>怎么测试</h4><ul>${li(r.test)}</ul>`:''}`}</div>${r.table&&r.table.length?`<div class="wide"><table><thead><tr>${r.table[0].map(x=>`<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${r.table.slice(1).map(x=>`<tr>${x.map(y=>`<td>${esc(y)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}</div></details>`}
let curR=[];
function drawR(){const q=$('qr').value.trim(),o=$('or').value,m=$('mr').value,n=$('kr').value, g=kd.length===2&&kd[0]==='g'?kd[1]:'';
  const base=D.rules.filter(r=>hit(r,q)&&(!o||r.own===o)&&(!m||r.mod===m)&&(!n||r.k===n));
  chips('cr',kd,[['','全部',base.length],...Object.keys(RS).map(k=>[k,RS[k],base.filter(r=>r.s===k).length]).filter(x=>x[2]||x[0]===kd),...Object.keys(GR).map(k=>['g'+k,GR[k],base.filter(r=>r.s==='todo'&&r.grp===k).length]).filter(x=>x[2]||x[0]===kd)],k=>{kd=k;drawR()});
  curR=base.filter(r=>!kd||(g?r.s==='todo'&&r.grp===g:r.s===kd));
  $('nr').textContent=`显示 ${curR.length} 条，共 ${D.rules.length} 条`;
  $('lr').innerHTML=uniq(curR.map(r=>r.mod)).map(g=>`<div class="group"><h3>${esc(g)}</h3><div class="items">${curR.filter(r=>r.mod===g).map(rItem).join('')}</div></div>`).join('')||'<p class="none">没有符合的规则。换一个状态，或清空搜索。</p>'}

function bars(id,rows){const max=Math.max(...rows.map(r=>r.v)); $(id).innerHTML=rows.map(r=>`<li title="${esc(r.t)}：${r.v}"><div class="t"><span>${esc(r.t)}</span><span class="n">${r.v.toLocaleString('en')}</span></div><span class="b"><i style="width:${Math.max(1,r.v/max*100)}%"></i></span>${r.p?`<p>${esc(r.p)}</p>`:''}</li>`).join('')}

const text=(l,f)=>l.map(f).join('\n\n');
async function copy(b,t){try{await navigator.clipboard.writeText(t);b.textContent='已复制'}catch(e){b.textContent='复制不了，请手动选取'}setTimeout(()=>b.textContent=b.dataset.t,2000)}

fetch('data.json').then(r=>r.json()).then(d=>{D=d;
  for(const w of D.wf) w._s=[w.n,w.wid||w.id,w.mod,w.cause,(w.fix||[]).join(' '),OWN[w.own]].join(' ').toLowerCase();
  for(const r of D.rules) r._s=[r.ws,r.say,r.msg,r.why,r.mod,OWN[r.own]].join(' ').toLowerCase();
  D.wf.sort((a,b)=>STO.indexOf(a.st)-STO.indexOf(b.st)||a.p-b.p||(b.f||0)-(a.f||0));
  const f=D.figs; $('figs').innerHTML=f.map(x=>`<div><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div>`).join('');
  bars('b-when',D.when); bars('b-cause',D.cause);
  opts('ow','全部负责人',uniq(D.wf.map(w=>w.own)),v=>OWN[v]||v); opts('mw','全部模块',uniq(D.wf.map(w=>w.mod)).sort());
  opts('or','全部负责人',uniq(D.rules.map(w=>w.own)),v=>OWN[v]||v); opts('mr','全部模块',uniq(D.rules.map(w=>w.mod))); opts('kr','全部种类',Object.keys(KD).filter(k=>D.rules.some(r=>r.k===k)),k=>KD[k]); if(D.rules.some(r=>r.s==='todo')) kd='todo';
  const S=D.scan||{}; for(const k of Object.keys(S)) if($('scan-'+k)) $('scan-'+k).innerHTML=S[k].map(x=>`<li><b>${x[2]?`<a href="#r-${x[2]}">${esc(x[0])}</a>`:esc(x[0])}</b><span>${esc(x[1])}</span></li>`).join('');
  for(const i of ['qw','ow','mw']) $(i).addEventListener('input',drawW);
  for(const i of ['qr','or','mr','kr']) $(i).addEventListener('input',drawR);
  $('team').innerHTML=D.team.map(([g,l])=>`<h3>${esc(g)}</h3><ol class="steps">${l.map(x=>`<li><b>${esc(x[0])}</b><span>${esc(x[1])}</span></li>`).join('')}</ol>`).join('');
  for(const k of ['again','next','wrong','data']) if($(k)) $(k).innerHTML=(D[k]||[]).map(x=>`<li><b>${esc(x[0])}</b><span>${esc(x[1])}</span></li>`).join('');
  for(const b of document.querySelectorAll('.btn')) b.dataset.t=b.textContent;
  $('copyw').onclick=e=>copy(e.currentTarget,text(curW,w=>`${w.n}（${ST[w.st]}，${OWN[w.own]||w.own}）\n原因：${w.cause}\n解决：\n${(w.fix||[]).map((x,i)=>`${i+1}. ${x}`).join('\n')}${w.retest?`\n复测：${w.retest}`:''}\n编号：${w.wid||w.id}`));
  $('copyr').onclick=e=>copy(e.currentTarget,text(curR,r=>`${r.ws}：${r.say}（${RS[r.s]}${r.s==='todo'&&r.grp?'，'+GR[r.grp]:''}）${r.msg?`\n提示语：${r.msg}`:''}\n原因：${r.why}`));
  drawW(); drawR(); show()
}).catch(e=>{$('figs').innerHTML='<p>数据没有载入，请重新打开这一页。</p>';console.error(e)});
show();
}
