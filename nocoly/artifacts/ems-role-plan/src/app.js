{
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
// a right is [see, add, change, delete]: 0 none, 1 own records, 2 the team's, 3 all. A cell is [now, planned or 0, reason, part].
const none=c=>!c||!c[0];
const word=c=>none(c)?'':'看'+(c[1]?'增':'')+(c[2]?'改':'')+(c[3]?'删':'');
const reach=c=>none(c)?'':c[0]===1?'自己的':c[0]===2?'团队的':c[2]===1?'改自己的':'';
const lvl=c=>c[3]?3:c[1]||c[2]?2:1;
const plan=c=>c?c[1]||c[0]:0;
let roles=[],mods=[],sheets=[],pages=[],deck=[],mod=0,role=0;

function chip(c){
  if(!c) return '';
  const [now,to,,part]=c, x=to||now, note=[reach(x),part].filter(Boolean).join('，');
  if(!to) return none(now)?'':`<span class="c l${lvl(now)}">${word(now)}</span>${note?`<small>${E(note)}</small>`:''}`;
  return `<span class="c ch ${none(to)?'no':'l'+lvl(to)}">${none(to)?'关闭':word(to)}</span><small>原 ${none(now)?'看不到':word(now)}</small>${note?`<small>${E(note)}</small>`:''}`;
}
const roleHead=r=>`<th scope="col" title="${E(r.d)}"><i lang="en">${E(r.n)}</i><b>${E(r.z)}${r.neu?'（新）':''}</b></th>`;
const inMod=m=>sheets.filter(s=>s.m===m.n);
const changes=m=>inMod(m).filter(s=>Object.entries(s.c).some(([r,c])=>c[1]&&roles[r].n!=='Member')).length;

function overview(){
  let g='', h=`<thead><tr><th></th>${mods.map((m,i)=>`<th scope="col"><a href="#sheets-${id(m.n)}" title="${E(m.n)}">${E(m.z)}</a></th>`).join('')}</tr></thead><tbody>`;
  roles.forEach((r,i)=>{
    if(r.g!==g&&g) h+=`<tr class="gap" aria-hidden="true"><th></th></tr>`; g=r.g;
    h+=`<tr><th scope="row"><a href="#role-${id(r.n)}" title="${E(r.n)}">${E(r.z)}${r.neu?'（新）':''}</a></th>`+mods.map(m=>{
      const l=inMod(m), a=l.map(s=>s.c[i]).filter(Boolean), v=a.map(plan).filter(c=>!none(c)), e=v.filter(c=>c[1]||c[2]).length, ch=a.some(c=>c[1]);
      const k=!v.length?0:!e?1:e/l.length<.6?2:3;
      return `<td class="${k?'l'+k:''}${ch?' ch':''}"><a tabindex="-1" href="#sheets-${id(m.n)}" title="${E(r.z)} · ${E(m.z)}：${v.length?`看得到 ${v.length} 张表，能改 ${e} 张`:'看不到'}${ch?'（这次改过）':''}"></a></td>`;
    }).join('')+'</tr>';
  });
  $('#map').innerHTML=h+'</tbody>';
}
function matrix(){
  const only=$('#only').checked, q=$('#find').value.trim().toLowerCase();
  $('#mods').innerHTML=mods.map((m,i)=>`<button type="button" data-i="${i}" aria-pressed="${!q&&i===mod}" title="${E(m.n)}">${E(m.z)}${changes(m)?`<b>${changes(m)}</b>`:''}</button>`).join('');
  const l=sheets.filter(s=>(q?(s.n+' '+s.z).toLowerCase().includes(q):s.m===mods[mod].n)&&(!only||Object.values(s.c).some(c=>c[1])));
  const cols=roles.map((r,i)=>i).filter(i=>l.some(s=>s.c[i]&&(!only||s.c[i][1])));
  let g=null;
  $('#grid').innerHTML=l.length?`<table class="mx"><thead><tr><th class="name">${q?'找到的表':E(mods[mod].z)+` <span class="en" lang="en">${E(mods[mod].n)}</span>`}</th>${cols.map(i=>roleHead(roles[i])).join('')}</tr></thead><tbody>${l.map(s=>{
    const t=q?mods.find(m=>m.n===s.m).z:s.fz; const head=t!==g&&t?`<tr class="g"><th class="name" scope="rowgroup">${E(t)}</th><td colspan="${cols.length}"></td></tr>`:''; g=t;
    return head+`<tr><th class="name" scope="row">${E(s.z)}<span class="en" lang="en">${E(s.n)}</span></th>${cols.map(i=>`<td${s.c[i]&&s.c[i][2]?` title="${E(s.c[i][2])}"`:''}>${chip(s.c[i])}</td>`).join('')}</tr>`;
  }).join('')}</tbody></table>`:`<p class="none">${q?'没有这个名字的表。':'这个模块没有改过的表。'}</p>`;
}
const KIND=[['新增、修改、删除',c=>c[0]===3&&c[2]!==1&&c[3]],['新增和修改',c=>c[0]===3&&c[2]!==1&&(c[1]||c[2])],['看全部，改自己的',c=>c[0]===3&&c[2]===1],['只限团队的',c=>c[0]===2],['只限自己的',c=>c[0]===1],['只能看',c=>c[0]===3]];
function one(){
  const r=roles[role], i=role; $('#role').value=i; const names=(l,f)=>l.map(x=>`<span class="${f(x)?'ch':''}" title="${E(x.n)}">${E(x.z)}${x.c[i]&&x.c[i][3]?` <small>（${E(x.c[i][3])}）</small>`:''}</span>`).join('');
  const block=(t,rows)=>rows.length?`<div><h3>${E(t)}</h3><dl>${rows.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div>`:'';
  const d=deck.filter(p=>p.c[i]), pg=pages.filter(p=>p.c[i][1]), off=pages.filter(p=>p.c[i][0]&&!p.c[i][1]);
  let n=0; const body=mods.map(m=>{ const l=inMod(m).filter(s=>s.c[i]), used=new Set(), rows=[]; KIND.forEach(([t,f])=>{ const x=l.filter(s=>!used.has(s)&&!none(plan(s.c[i]))&&f(plan(s.c[i]))); x.forEach(s=>used.add(s)); n+=x.length; if(x.length) rows.push([t,names(x,s=>s.c[i][1])]); }); const shut=l.filter(s=>none(plan(s.c[i]))); if(shut.length) rows.push(['关掉了',names(shut,()=>true)]); return block(m.z,rows); }).join('');
  $('#one').innerHTML=`<h2>${E(r.z)} <span class="en" lang="en">${E(r.n)}</span></h2><p>${E(r.d)}。看得到 ${n} 张表${r.hid?`，里面有 ${r.hid} 个敏感字段对这个角色隐藏`:''}。${r.neu?'这是新加的角色。':'加框的是这次改过的。'}</p><div class="one">${block('页面',[['Operation Deck',d.length?d.map(p=>`<span class="${r.neu?'':'ch'}" title="${E(p.n)}">${E(p.z)}</span>`).join(''):'没有'],...(pg.length?[['其他页面',pg.map(p=>`<span class="${p.c[i][0]?'':'ch'}" title="${E(p.n)}">${E(p.z)}</span>`).join('')]]:[]),...(off.length?[['关掉了',off.map(p=>`<span class="ch">${E(p.z)}</span>`).join('')]]:[])])}${body}</div>`;
}
function dots(el,list,cell){
  let g=''; $(el).innerHTML=`<table class="mx dots"><thead><tr><th class="name">角色</th>${list.map(p=>`<th scope="col"><i lang="en">${E(p.n)}</i><b>${E(p.z)}</b></th>`).join('')}</tr></thead><tbody>${roles.map((r,i)=>{ const head=r.g!==g?`<tr class="g"><th class="name" scope="rowgroup">${E(g=r.g)}</th><td colspan="${list.length}"></td></tr>`:''; return head+`<tr><th class="name" scope="row">${E(r.z)}<span class="en" lang="en">${E(r.n)}</span></th>${list.map(p=>cell(p.c[i])).join('')}</tr>`; }).join('')}</tbody></table>`;
}
const TABS=$$('nav.tabs a').map(a=>a.dataset.tab);
function route(scroll){
  const h=location.hash.slice(1), m=h.match(/^sheets-(.+)$/), r=h.match(/^role-(.+)$/); let tab=m?'sheets':r?'roles':TABS.includes(h)?h:'changes';
  if(m){ const i=mods.findIndex(x=>id(x.n)===m[1]); if(i>=0){ mod=i; $('#find').value=''; matrix(); } }
  if(r){ const i=roles.findIndex(x=>id(x.n)===r[1]); if(i>=0){ role=i; one(); } }
  $$('main>section').forEach(s=>{ s.hidden=s.id!=='s-'+tab; }); $$('nav.tabs a').forEach(a=>a.dataset.tab===tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(scroll&&h) $('nav.tabs').scrollIntoView();
}
(document.getElementById('data')?Promise.resolve(JSON.parse(document.getElementById('data').textContent)):fetch('data.json').then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); })).then(d=>{
  roles=d.filter(x=>x.t==='role'); mods=d.filter(x=>x.t==='module'); sheets=d.filter(x=>x.t==='sheet'); pages=d.filter(x=>x.t==='page'); deck=d.filter(x=>x.t==='deck');
  overview(); let g=''; $('#role').innerHTML=roles.map((r,i)=>(r.g!==g?`${g?'</optgroup>':''}<optgroup label="${E(g=r.g)}">`:'')+`<option value="${i}">${E(r.z)} · ${E(r.n)}</option>`).join('')+'</optgroup>';
  matrix(); one(); dots('#deck',deck,v=>`<td>${v?'<span class="dot"></span>':''}</td>`); dots('#dash',pages,([a,b])=>`<td class="${a!==b?'ch':''}">${b?'<span class="dot"></span>':a?'<span class="dot off"></span>':''}</td>`);
  $('#mods').onclick=e=>{ const b=e.target.closest('button'); if(b) location.hash='sheets-'+id(mods[b.dataset.i].n); if(b&&+b.dataset.i===mod){ $('#find').value=''; matrix(); } };
  $('#only').onchange=matrix; $('#find').oninput=matrix; $('#role').onchange=e=>{ location.hash='role-'+id(roles[e.target.value].n); };
  addEventListener('hashchange',()=>route(true)); route(!!location.hash);
}).catch(e=>{ $('#map').outerHTML='<p class="none">资料没有读到，请重新打开这一页。</p>'; console.error(e); });
}
