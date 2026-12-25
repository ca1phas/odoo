import json,html,collections,sys,io,contextlib
with contextlib.redirect_stdout(io.StringIO()): import data as X
from plan_full import CH,CLOSE,VIEWS,W,NM; from zh_names import *
P='/tmp/claude-0/s/904649822862/scratchpad/roleplan/'; e=html.escape; D=open('/tmp/claude-0/s/904649822862/scratchpad/roleplan/data.json',encoding='utf-8').read(); z=X.zh; rn=lambda r: f'{ROLES[r][0]}<i>{e(r)}</i>'
join=lambda l: ''.join(f'<span class="who">{rn(r)}</span>' for r in l)
txt={(3,0,0,0):'只能看',(3,3,3,0):'看、新增、修改',(1,3,1,0):'只限自己的'}
def rows(kind): return ''.join(f'<tr><th>{"、".join(f"{z(l)}<i>{e(l)}</i>" for l in ls)}</th><td>{join(rs)}</td><td class="to">{txt[tuple(v)]}</td><td>{why}</td></tr>' for k,why,rs,ls,v in CH if k==kind)
member='<tr class="big"><th>64 张表和 6 个页面</th><td>'+join(['Member'])+'</td><td class="to">只留 4 张表</td><td>没有指定岗位的人，现在看得到全公司的订单、线索和库存，还能新增税率和仓库。改后只看得到联系人、产品、产品变体，和自己的活动。</td></tr>'
why={('Stages','Archived'):'找回已归档的阶段',('Sources','Archived'):'找回已归档的来源',('Activity Plans','Archived'):'找回已归档的活动计划',('POS Payments','Unpaid Orders'):'删除还没付清的订单上的付款',('Work Orders','Open Work Orders'):'看还没完成的工单',('Work Orders','Planning'):'看工单的排期',('Services','All'):'看全部服务记录，包括已停用的车',('Analytic Lines','Not Billed'):'看还没开票的工时',('Activities','Meetings Calendar'):'看会议日历'}
views=''.join(f'<tr><th>{z(a)} › {e(b)}<i>{e(a)}</i></th><td>{why[(a,b)]}</td><td>{join(r)}</td></tr>' for (a,b),r in VIEWS.items())
by=collections.OrderedDict()
for (s,b,_),r in CLOSE.items(): by.setdefault((s,tuple(r)),[]).append(b)
bz={'Archive':'归档','Unarchive':'取消归档','Remove Shipping':'拿掉运费','Print RFQ':'打印询价单','Create Repair':'开维修单','Delete Line':'删除明细行','Plan':'排期','Unplan':'取消排期','Duplicate':'复制','Update BoM':'更新物料清单','Debit Note':'开借记单','Reconcile':'核销','Delete Hours':'删除工时','Remove Share':'删除分摊'}
btn=''.join(f'<tr><th>{z(s)}<i>{e(s)}</i></th><td>{"".join(f"<span class=who>{bz[x]}<i>{e(x)}</i></span>" for x in b)}</td><td>{join(r)}</td></tr>' for (s,r),b in by.items())
delo=sum(1 for i in W if not W[i]['switches'].get('39',True) and i in X.seen); newo=sum(1 for i in W if not W[i]['switches'].get('10',True) and i in X.seen); nb=len(CLOSE); nd=sum(sum(d['c']) for d in X.deck)
CSS=open(P+'style.css',encoding='utf-8').read(); JS=open(P+'app.js',encoding='utf-8').read()
H=f'''<!doctype html><html lang="zh-Hans"><head><meta charset="utf-8"><title>EMS 角色权限计划</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>{CSS}</style></head><body>
<header><h1>EMS 角色权限计划</h1><p>整个 app 的 204 张表、26 个页面和 30 个角色，每一格都列在这里。现在还没有改动任何权限。</p>
<nav>{"".join(f'<button type="button" data-t="{k}">{v}</button>' for k,v in (("change","会改什么"),("sheets","每张表"),("roles","每个角色"),("pages","页面"),("buttons","按钮和敏感资料"),("how","怎么做")))}</nav></header>
<main>
<section id="change"><div class="note"><b>先知道一件事：</b>现在 5 个账号全部是管理员，所以角色权限还没有对任何人生效。等你把同事从管理员改成对应的角色，才会照这份计划限制。</div>
<h2>要收紧的</h2><div class="card"><table class="t"><thead><tr><th>哪张表</th><th>哪个角色</th><th>改成</th><th>原因</th></tr></thead><tbody>{member}{rows('收紧')}</tbody></table></div>
<h2>要开放的</h2><div class="card"><table class="t"><thead><tr><th>哪张表</th><th>哪个角色</th><th>改成</th><th>原因</th></tr></thead><tbody>{rows('开放')}</tbody></table></div>
<h2>今天新做的东西</h2><div class="card"><table class="t"><thead><tr><th>什么</th><th>现在</th><th>改成</th></tr></thead><tbody><tr><th>Operation Deck 的 16 个页面</th><td>只有管理员看得到</td><td>每个角色看到自己模块的页面。<a data-go="pages">看表</a></td></tr><tr><th>9 个新视图和报销分析页</th><td>对所有角色关闭</td><td>只给用得到的角色。<a data-go="buttons">看表</a></td></tr><tr><th>{nb} 个新按钮</th><td>打开记录的人都能按</td><td>对只能看的角色关掉。<a data-go="buttons">看表</a></td></tr></tbody></table></div>
<h2>保持不变的</h2><ul class="keep"><li><b>删除：</b>{delo} 张表已经整张关掉删除，任何角色都删不了，改用归档或取消。其余的表照现状。</li><li><b>导出：</b>只有财务主管可以。导入和公开分享，所有角色都不行。</li><li><b>九月已经决定的：</b>会计可以改日记账，财务角色可以新增订单，州/省和联系人标签由财务维护。</li><li><b>系统表：</b>{newo} 张由流程自动写入的表，不能手动新增。</li></ul></section>
<section id="sheets" hidden><div class="bar"><div class="mods" id="mods"></div><label class="only"><input type="checkbox" id="only"> 只看会改的</label><input type="search" id="find" placeholder="找一张表" aria-label="找一张表"></div>
<p class="legend"><span class="c v">看</span>只能看 <span class="c e">看增改</span>也能新增和修改 <span class="c d">看增改删</span>还能删除 <span class="c e">看增改<small>自己的</small></span>只限自己的记录 <span class="c v ch">看<small>原 看增改</small></span>会改的格子 <span class="blank"></span>看不到。格子下面的小字是范围，例如「供应商账单」代表只看得到这一部分。</p><div id="grid"></div></section>
<section id="roles" hidden><div class="two"><div class="list" id="rlist"></div><div id="rone"></div></div></section>
<section id="pages" hidden><h2>Operation Deck 的页面</h2><p class="n">现在只有管理员看得到。绿点代表改后看得到。</p><div id="deck"></div><h2>其他页面</h2><p class="n">绿点代表看得到。黄底的格子会改：绿点是新开放，空圈是会关掉。</p><div id="dash"></div></section>
<section id="buttons" hidden><h2>要对这些角色关掉的新按钮</h2><div class="card"><table class="t"><thead><tr><th>哪张表</th><th>按钮</th><th>对谁关掉</th></tr></thead><tbody>{btn}</tbody></table></div><p class="n up">旧的按钮都检查过：341 个在用的按钮里，只能看的角色没有按得到不该按的旧按钮。</p>
<h2>要开放的新视图</h2><div class="card"><table class="t"><thead><tr><th>哪个视图</th><th>用来做什么</th><th>给谁</th></tr></thead><tbody>{views}</tbody></table></div>
<h2>敏感资料，保持现状</h2><div class="card"><table class="t"><thead><tr><th>资料</th><th>谁看得到</th></tr></thead><tbody><tr><th>员工的私人资料、合同和银行账户</th><td>{join(['HR Officer'])}</td></tr><tr><th>工时成本和每小时成本</th><td>{join(['Accounting Administrator','Accountant','Invoicing','Accounting Read-only','Project Administrator'])}</td></tr><tr><th>项目的成本和利润</th><td>{join(['Project Administrator'])}</td></tr><tr><th>会计科目余额和发票分录</th><td>{join(['Accounting Administrator','Accountant','Accounting Read-only'])}</td></tr><tr><th>联系人上的发票、订单和采购统计</th><td>每个部门只看得到跟自己有关的部分</td></tr></tbody></table></div></section>
<section id="how" hidden><div class="cols"><div class="card pad"><h2>步骤</h2><ol><li>先换上新版 Operation Deck：角色只能通过自己有权看的视图读资料。</li><li>备份 30 个角色现在的设置。</li><li>一次改一个角色，改完马上读回来，逐格核对。</li><li>用你的账号切换成 6 个角色各看一遍，约 10 分钟：收银员、销售员、一般员工、项目成员、仓管员、查账。</li><li>有不对的地方当场改，最后切换回管理员。</li><li>把结果写进 GitHub，让同事知道。</li></ol></div><div class="card pad"><h2>影响和还原</h2><ul><li>管理员不受影响，所以今天没有人会突然看不到东西。</li><li>不会新增或移除角色成员，也不会改动任何记录。</li><li>切换角色测试时，你在 EMS 会看到受限的画面，测完就恢复。</li><li>要还原：用备份把角色设置放回去。</li><li>谁放进哪个角色，由你决定。</li></ul></div></div></section>
</main><script>const D={D};{JS}</script></body></html>'''
open('/tmp/claude-0/s/904649822862/scratchpad/roleplan/ems-role-plan.html','w',encoding='utf-8').write(H); print(len(H)//1024,'KB',nd,'deck cells',nb,'buttons')
