import json,html,collections,sys,io,contextlib,re,shutil,os
P='/tmp/claude-0/s/904649822862/scratchpad/roleplan/'; SITE=P+'site/'; sys.path[:0]=[P,'/tmp/claude-0/s/904649822862/scratchpad/nav','/tmp/claude-0/s/904649822862/scratchpad/report/.lib']
with contextlib.redirect_stdout(io.StringIO()): import data as X
from plan_full import CH,CLOSE,VIEWS,W,NM,diff,NOW,T,PG; from zh_names import *
DONE=os.environ.get('DONE',''); REPO=os.environ.get('REPO',''); e=html.escape; zh=X.zh; D=json.load(open(P+'data.json',encoding='utf-8'))
# ---- data: one record per line
rec=[dict(t='role',**r) for r in D['roles']]+[dict(t='module',n=m['n'],z=m['z']) for m in D['mods']]
for m in D['mods']:
    for g in m['g']:
        for l in g['l']:
            c={}
            for i,(now,to,why,part) in enumerate(l['c']):
                if now[0] or to: c[i]=[now,to]+([why,part] if part else [why] if why else [])
            rec.append(dict(t='sheet',m=m['n'],f=g['n'],fz=g['z'],n=l['n'],z=l['z'],c=c))
rec+=[dict(t='page',**p) for p in D['pages']]+[dict(t='deck',**p) for p in D['deck']]
open(SITE+'data.json','w',encoding='utf-8').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rec)+'\n]\n')
# ---- fixed text
who=lambda l: ''.join(f'<span class="who">{ROLES[r][0]}'+(f'<i lang="en">{e(r)}</i>' if ROLES[r][0]!=r else '')+'</span>' for r in l); nm=lambda l: ''.join(f'<span class="who" style="font-weight:500">{zh(x)}<i lang="en">{e(x)}</i></span>' for x in l)
txt={(3,0,0,0):'只能看',(3,3,3,0):'看、新增、修改',(1,3,1,0):'只限自己的'}
def table(heads,rows): return f'<table class="t stack{" four" if len(heads)==4 else ""}"><thead><tr>'+''.join(f'<th>{h}</th>' for h in heads)+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td{" class=to" if h=="改成" else ""}>{c}</td>' for h,c in zip(heads,r))+'</tr>' for r in rows)+'</tbody></table>'
H4=['哪张表','哪个角色','改成','原因']; nM=sum(r=='Member' for r,i in diff); keep=sum(x[0]>0 for x in T['Member'].values())
tight=table(H4,[[f'{nM} 张表和 6 个页面',who(['Member']),f'只留 {keep} 张表','没有指定岗位的人，现在看得到全公司的订单、线索和库存，还能新增税率和仓库。改后只看得到联系人、产品、产品变体，和自己的活动。']]+[[nm(ls),who(rs),txt[tuple(v)],w] for k,w,rs,ls,v in CH if k=='收紧'])
opened=table(H4,[[nm(ls),who(rs),txt[tuple(v)],w] for k,w,rs,ls,v in CH if k=='开放'])
VW={('Stages','Archived'):'找回已归档的阶段',('Sources','Archived'):'找回已归档的来源',('Activity Plans','Archived'):'找回已归档的活动计划',('POS Payments','Unpaid Orders'):'删除还没付清的订单上的付款',('Work Orders','Open Work Orders'):'看还没完成的工单',('Work Orders','Planning'):'看工单的排期',('Services','All'):'看全部服务记录，包括已停用的车',('Analytic Lines','Not Billed'):'看还没开票的工时',('Activities','Meetings Calendar'):'看会议日历'}
views=table(['哪个视图','用来做什么','给谁'],[[f'{zh(a)}<span class="en" lang="en">{e(a)} › {e(b)}</span>',VW[(a,b)],who(r)] for (a,b),r in VIEWS.items()])
BZ={'Archive':'归档','Unarchive':'取消归档','Remove Shipping':'拿掉运费','Print RFQ':'打印询价单','Create Repair':'开维修单','Delete Line':'删除明细行','Plan':'排期','Unplan':'取消排期','Duplicate':'复制','Update BoM':'更新物料清单','Debit Note':'开借记单','Reconcile':'核销','Delete Hours':'删除工时','Remove Share':'删除分摊'}
by=collections.OrderedDict()
for (s,b,_),r in CLOSE.items(): by.setdefault((s,tuple(r)),[]).append(b)
btn=table(['哪张表','按钮','对谁关掉'],[[nm([s]),''.join(f'<span class="who">{BZ[x]}<i lang="en">{e(x)}</i></span>' for x in b),who(r)] for (s,r),b in by.items()])
secret=table(['资料','哪些角色看得到'],[['员工的私人资料、合同和银行账户',who(['HR Officer'])],['工时成本和每小时成本',who(['CEO','Accounting Administrator','Accountant','Invoicing','Accounting Read-only','Project Administrator'])],['项目的成本和利润',who(['CEO','Project Administrator'])],['会计科目余额和发票分录',who(['CEO','Accounting Administrator','Accountant','Accounting Read-only'])],['联系人上的发票、订单和采购统计','CEO 看得到全部；每个部门只看得到跟自己有关的部分']])
delo=sum(1 for i in W if not W[i]['switches'].get('39',True) and i in X.seen); newo=sum(1 for i in W if not W[i]['switches'].get('10',True) and i in X.seen); ns=sum(1 for r in rec if r['t']=='sheet'); np=sum(1 for r in rec if r['t']=='page'); cells=ns*30; nb=len(CLOSE)
seeC=sum(1 for r in rec if r['t']=='sheet' and 0 in r['c']); pagC=sum(1 for r in rec if r['t']=='page' and r['c'][0][1]); nt=sum(len(ls) for k,w,rs,ls,v in CH if k=='收紧'); no=sum(len(ls) for k,w,rs,ls,v in CH if k=='开放')
old=open('/home/user/odoo/nocoly/artifacts/ems-user-flow-test/src/page.html',encoding='utf-8').read(); logos='\n  '.join(re.findall(r'<img class="logo logo-[ld]"[^>]*>',old)); assert logos.count('<img')==2
page=f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>EMS 角色权限计划</title>
<meta name="claude:search" content="Chinese plan for the role permissions of the whole EMS app: what each of 31 roles may see, add, change and delete on all {ns} worksheets and {np} pages, now and after the plan. Look at one module as a table of worksheets by roles, show only the cells that change, search a worksheet, or pick one role and read everything it may do. NOCOLY brand, white page, deep blue at night. Also called an access matrix, permission matrix or role-based access plan.">
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="band"><div class="wrap">
  {logos}
  <div class="lead">
    <div>
      <h1>EMS 角色权限计划</h1>
      <p class="sub">{"2026-12-25，已经照计划设置好" if DONE else "2026-12-25，只是计划，还没有改动任何权限"}</p>
      <p>整个 app 有 {ns} 张表、{np} 个页面和 31 个角色，其中 CEO 是新加的。大部分权限本来就合理：原来 30 个角色的 {cells:,} 格里只改 {len(diff)} 格，其中 {nM} 格是默认角色 Member。</p>
      <p>{'现在还没有同事只用这些角色，所以角色权限还没有对任何人生效。等同事放进对应的角色，才会照这份计划限制。' if REPO else '现在 5 个账号全部是管理员，所以角色权限还没有对任何人生效。等你把同事放进对应的角色，才会照这份计划限制。'}</p>
      <ul class="figs">
        <li><b>{nM} → {keep}</b><small>Member 看得到的表</small></li>
        <li><b>{seeC}</b><small>张表 CEO 看得到</small></li>
        <li><b>{nt}</b><small>张表对个别角色收紧</small></li>
        <li><b>{no}</b><small>张表开放给需要的角色</small></li>
        <li><b>{nb}</b><small>个新按钮对只能看的角色关掉</small></li>
        <li><b>16</b><small>个 Operation Deck 页面分给各自的角色</small></li>
      </ul>
    </div>
    <div>
      <h3>改后，每个角色在每个模块能做什么</h3>
      <p class="key"><span style="--k:var(--see)">只能看</span><span style="--k:var(--edit)">能改一部分</span><span style="--k:var(--full)">能改大部分</span><span class="kc">会改</span></p>
      <table class="map" id="map"></table>
    </div>
  </div>
</div></header>

<nav class="tabs band" aria-label="页面内容"><div class="wrap">
  <a href="#changes" data-tab="changes">会改什么</a><a href="#sheets" data-tab="sheets">每张表</a><a href="#roles" data-tab="roles">每个角色</a><a href="#pages" data-tab="pages">页面</a><a href="#buttons" data-tab="buttons">按钮和敏感资料</a><a href="#steps" data-tab="steps">怎么做</a>
</div></nav>

<main>
<section id="s-changes" class="band"><div class="wrap">
  <h2>新加的角色：CEO</h2>
  <ul class="facts">
    <li><b>看得到</b><span>全公司 {seeC} 张表、{pagC} 个页面和 Operation Deck 的 16 个页面。<a href="#role-ceo">看是哪些</a></span></li>
    <li><b>可以审批</b><span>采购订单、报销，以及指定由 CEO 批准的休假。</span></li>
    <li><b>不能改</b><span>不能新增、修改或删除任何单据。只能加自己的活动和计算会计报表。</span></li>
    <li><b>看不到</b><span>员工的私人资料、工资和合同，仍然只有人事看得到。</span></li>
    <li><b>自己请假或报销</b><span>同一个人再加上 Employee 角色就可以。</span></li>
  </ul>
  <h2>要收紧的</h2>
  {tight}
  <h2>要开放的</h2>
  {opened}
  <h2>今天新做的东西</h2>
  <ul class="facts">
    <li><b>Operation Deck 的 16 个页面</b><span>现在只有管理员看得到。改后，每个角色看到自己模块的页面。<a href="#pages">看是哪些</a></span></li>
    <li><b>9 个新视图和报销分析页</b><span>现在对所有角色关闭。改后，只给用得到的角色。<a href="#buttons">看是哪些</a></span></li>
    <li><b>{nb} 个新按钮</b><span>现在打开记录的人都能按。改后，对只能看的角色关掉。<a href="#buttons">看是哪些</a></span></li>
  </ul>
  <h2>保持不变的</h2>
  <ul class="facts">
    <li><b>删除</b><span>{delo} 张表已经整张关掉删除，任何角色都删不了，改用归档或取消。其余的表照现状。</span></li>
    <li><b>导出、导入和公开分享</b><span>角色里只有财务主管可以导出。导入和公开分享，所有角色都不行。</span></li>
    <li><b>九月已经决定的</b><span>会计可以改日记账，财务角色可以新增订单，州/省和联系人标签由财务维护。</span></li>
    <li><b>流程自动写入的表</b><span>{newo} 张表不能手动新增。</span></li>
  </ul>
</div></section>

<section id="s-sheets" class="band" hidden><div class="wrap">
  <h2>每张表，每个角色</h2>
  <div class="chips" id="mods"></div>
  <div class="tools"><input type="search" id="find" placeholder="找一张表，例如 发票" aria-label="找一张表"><label for="only"><input type="checkbox" id="only">只看会改的</label></div>
  <p class="legend"><span><span class="c l1">看</span>只能看</span><span><span class="c l2">看增改</span>也能新增和修改</span><span><span class="c l3">看增改删</span>还能删除</span><span><span class="c l1 ch">看</span>加框的会改</span><span>空白是看不到</span><span>小字是范围，例如「自己的」「供应商账单」</span></p>
  <div class="scroll" id="grid" tabindex="0" role="region" aria-label="每张表的权限"></div>
</div></section>

<section id="s-roles" class="band" hidden><div class="wrap">
  <div class="tools" style="margin-top:0"><label for="role">选一个角色</label><select id="role"></select></div>
  <div id="one"></div>
</div></section>

<section id="s-pages" class="band" hidden><div class="wrap">
  <h2>Operation Deck 的页面</h2>
  <p>现在只有管理员看得到。圆点代表改后看得到。</p>
  <div class="scroll" id="deck" tabindex="0" role="region" aria-label="Operation Deck 的页面"></div>
  <h2>其他页面</h2>
  <p>圆点代表看得到。加框的会改：实心是新开放，空心是会关掉。</p>
  <div class="scroll" id="dash" tabindex="0" role="region" aria-label="其他页面"></div>
</div></section>

<section id="s-buttons" class="band" hidden><div class="wrap">
  <h2>要对这些角色关掉的新按钮</h2>
  <p>旧的按钮都检查过：341 个在用的按钮里，只能看的角色按不到不该按的旧按钮。</p>
  {btn}
  <h2>要开放的新视图</h2>
  {views}
  <h2>敏感资料，保持现状</h2>
  {secret}
</div></section>

<section id="s-steps" class="band" hidden><div class="wrap two">
  <div><h2>步骤</h2><ol class="steps">
    <li>先换上新版 Operation Deck：角色只能通过自己有权看的视图读资料。</li>
    <li>备份 30 个角色现在的设置，再新加 CEO。</li>
    <li>一次改一个角色，改完马上读回来，逐格核对。</li>
    <li>用你的账号切换成 7 个角色各看一遍，约 10 分钟：收银员、销售员、一般员工、项目成员、仓管员、查账和 CEO。</li>
    <li>有不对的地方当场改，最后切换回管理员。</li>
    <li>把结果写进 GitHub，让同事知道。</li>
  </ol></div>
  <div><h2>影响和还原</h2><ul class="steps">
    <li>管理员不受影响，所以没有人会突然看不到东西。</li>
    <li>不会新增或移除角色成员，也不会改动任何记录。</li>
    <li>切换角色测试时，你在 EMS 会看到受限的画面，测完就恢复。</li>
    <li>要还原：用备份把角色设置放回去。</li>
    <li>谁放进哪个角色，由你决定。</li>
  </ul></div>
</div></section>
</main>
<script src="app.js"></script>
</body>
</html>
'''
# ---- once the plan is carried out the page says what was done, not what is planned
def said(t,prs):
    for a,b in prs:
        assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
    return t
TRIED=[(['Employee'],'休假、报销、员工、保养','没有一处被拒绝；同事的资料只能看'),(['Salesperson - Personal Pipeline'],'客户开发、销售、联系人','只看得到自己的 72 个商机，看不到别人的'),(['Project User'],'项目、联系人','没有一处被拒绝；看不到工时'),(['Inventory User'],'库存、维修、联系人','没有一处被拒绝；看不到到岸成本'),(['Accounting Read-only'],'财务（40 个菜单）、报销、联系人','只能看，没有「新增」和其他按钮'),(['CEO'],'全部 16 个页面','只能看；批准了一张测试用的报销'),(['POS Cashier'],'POS（23 个菜单）、联系人','做完收银员的一天：开班 RM 100.00，收现金 RM 6.60，关班过账，差额 RM 0.00')]
if DONE:
    a,b=page.index('  <div><h2>步骤</h2>'),page.index('  <div><h2>影响和还原</h2>')
    page=page[:a]+'  <div><h2>已经做好</h2><ol class="steps">'+''.join(f'<li>{x}</li>' for x in ('新版 Operation Deck 换上了：角色只通过自己有权看的视图读资料。','30 个角色原来的设置都备份好，再新加 CEO。','一次改一个角色，改完马上读回来，逐格核对，全部照计划。','用你的账号切换成 7 个角色各看一遍，没有一个画面被拒绝。结果在下面。','测试中发现 5 个画面问题，当晚都改好了。','结果写进了 GitHub，同事看得到。'))+'</ol></div>\n'+page[b:]
    k=page.index('</div></section>',page.index('影响和还原')); page=page[:k]+'</div>\n<div class="wrap" style="padding-top:40px">\n  <h2>用 7 个角色试过</h2>\n  '+table(['角色','看了哪些页面','结果'],[[who(r),x,y] for r,x,y in TRIED])+'\n'+page[k:]
    page=said(page,[('改后，每个角色在每个模块能做什么','每个角色在每个模块能做什么'),('<span class="kc">会改</span>','<span class="kc">这次改过</span>'),('data-tab="changes">会改什么<','data-tab="changes">改了什么<'),('data-tab="steps">怎么做<','data-tab="steps">做好了什么<'),
      ('<h2>要收紧的</h2>','<h2>收紧了的</h2>'),('<h2>要开放的</h2>','<h2>开放了的</h2>'),('没有指定岗位的人，现在看得到','没有指定岗位的人，原来看得到'),('改后只看得到联系人','现在只看得到联系人'),('现在只有管理员看得到。改后，每个角色看到自己模块的页面。','每个角色看到自己模块的页面。'),('现在对所有角色关闭。改后，只给用得到的角色。','只开放给用得到的角色。'),('现在打开记录的人都能按。改后，对只能看的角色关掉。','对只能看的角色关掉了。'),
      ('只看会改的','只看改过的'),('加框的会改</span>','加框的这次改过</span>'),('<p>现在只有管理员看得到。圆点代表改后看得到。</p>','<p>圆点代表看得到。</p>'),('加框的会改：实心是新开放，空心是会关掉。','加框的这次改过：实心是新开放，空心是关掉了。'),('要对这些角色关掉的新按钮','对这些角色关掉的新按钮'),('要开放的新视图','开放了的新视图'),
      ('不会新增或移除角色成员，也不会改动任何记录。','没有新增或移除角色成员，也没有改动别人的记录。'),('<li>切换角色测试时，你在 EMS 会看到受限的画面，测完就恢复。</li>','<li>测试已经结束，你的账号还是管理员。</li>')])
    js=open(P+'app.plan.js',encoding='utf-8').read(); js=said(js,[('（会改）','（这次改过）'),('这个模块没有会改的表。','这个模块没有改过的表。'),('加框的是会改的。','加框的是这次改过的。'),('。改后看得到 ','。看得到 ')]); js=js.replace('会关闭','关掉了')
else: js=open(P+'app.plan.js',encoding='utf-8').read()
open(SITE+'app.js','w',encoding='utf-8').write(js)
open(SITE+'index.html','w',encoding='utf-8').write(page)
if REPO:      # the copy for the repository: nothing that only the user needs
    page=page.replace('用你的账号切换成','用一个账号切换成').replace('测试已经结束，你的账号还是管理员。','测试已经结束，这个账号还是管理员。').replace('切换角色测试时，你在 EMS 会看到受限的画面，测完就恢复。','切换角色测试时，这个账号在 EMS 会看到受限的画面，测完就恢复。').replace('谁放进哪个角色，由你决定。','谁放进哪个角色，由 Travis 决定。'); open(SITE+'page.html','w',encoding='utf-8').write(page)
# ---- fonts: Inter as it is, Noto Sans SC with the characters of this page only
B='/root/.agents/skills/nocoly-brand-design/assets/common/fonts/nocoly/'; A='/home/user/odoo/nocoly/artifacts/ems-user-flow-test/src/fonts/'
for f in ('inter.woff2','LICENSE-Inter.txt','LICENSE-Noto-Sans-CJK.txt'): shutil.copy(A+f,SITE+'fonts/'+f)
from fontTools import subset; from fontTools.ttLib import TTFont
inter=set(TTFont(SITE+'fonts/inter.woff2').getBestCmap()); need={ord(c) for f in ('index.html','app.js','data.json') for c in open(SITE+f,encoding='utf-8').read()}|{ord(c) for c in '，。、：；（）「」？！%·→'}
opt=subset.Options(); opt.flavor,opt.hinting,opt.name_IDs='woff2',False,['*']; font=subset.load_font(B+'NotoSansSC-VF.ttf',opt); cut=subset.Subsetter(opt); cut.populate(unicodes=sorted(need)); cut.subset(font); font.flavor='woff2'; font.save(SITE+'fonts/hans.woff2')
print(ns,np,cells,len(diff),nM,keep,'tight',nt,'open',no,'buttons',nb,'| files',{f:os.path.getsize(SITE+f)//1024 for f in ('index.html','app.js','style.css','data.json','fonts/hans.woff2','fonts/inter.woff2')},'KB; characters missing in the font:',[chr(c) for c in need if c>0x2000 and c not in TTFont(SITE+'fonts/hans.woff2').getBestCmap()])
