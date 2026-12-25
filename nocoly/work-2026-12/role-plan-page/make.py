import sys,html,collections,json
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/nav'); import os; os.chdir('/tmp/claude-0/s/904649822862/scratchpad/nav')
from roles_plan import DECK,VIEWS,PAGES,LISTS,CLOSE; from role_new import M
DECK=dict(DECK); DECK['Employees']=['HR Officer','Employee']
P=['CRM','Sales','Point of Sale','Purchase','Inventory','Repairs','Manufacturing','Maintenance','Fleet','Invoicing','Expenses','Employees','Time Off','Recruitment','Project','Contacts']
G=[('通用',['Member','Employee']),('销售',['Salesperson - Personal Pipeline','Sales Manager']),('POS',['POS Cashier','POS Manager']),('采购',['Purchase User','Purchase Administrator']),('库存',['Inventory User','Inventory Administrator','Product Manager']),('生产与维护',['Manufacturing User','Manufacturing Administrator','Maintenance Manager']),('车队',['Fleet Manager']),('财务',['Accounting Administrator','Accountant','Invoicing','Accounting Read-only']),('报销',['Expenses - Team Approver','Expenses - All Approver','Expenses Administrator']),('人事',['HR Officer','Time Off Officer','Recruiter']),('项目与工时',['Project User','Project Administrator','Timesheets - Own Timesheets','Timesheets - All Timesheets','Timesheets Administrator'])]
allr=[r for _,l in G for r in l]; assert sorted(allr)==sorted(M),set(M)^set(allr)
e=html.escape
rows=''
for g,l in G:
    for k,r in enumerate(l):
        rows+='<tr class="%s">'%('first' if k==0 else '')+(f'<th class="g" rowspan="{len(l)}">{g}</th>' if k==0 else '')+f'<th class="r">{e(r)}</th>'+''.join('<td class="y"><i></i></td>' if r in DECK[p] else '<td></td>' for p in P)+'</tr>'
why={('Stages','Archived'):'找回已归档的阶段',('Sources','Archived'):'找回已归档的来源',('Activity Plans','Archived'):'找回已归档的活动计划',('POS Payments','Unpaid Orders'):'删除还没付清的订单上的付款',('Work Orders','Open Work Orders'):'看还没完成的工序',('Work Orders','Planning'):'看工序的排期',('Services','All'):'看全部保养记录，包括已停用的车',('Analytic Lines','Not Billed'):'看和删除还没开票的工时',('Activities','Meetings Calendar'):'看会议日历'}
v=''.join(f'<tr><th>{e(a)} › {e(b)}</th><td>{why[(a,b)]}</td><td>{e(", ".join(r))}</td></tr>' for (a,b),r in VIEWS.items())
v+=f'<tr><th>Expenses Analysis（页面）</th><td>看全公司的报销统计</td><td>{e(", ".join(PAGES["Expenses Analysis"]))}</td></tr>'
v+=f'<tr><th>Packaging Barcodes、Units &amp; Packagings（只读）</th><td>收银时扫得到整包的条码</td><td>{e(", ".join(LISTS["Packaging Barcodes"]))}</td></tr>'
by=collections.OrderedDict()
for (s,b,_),r in CLOSE.items():
    if r: by.setdefault((s,tuple(r)),[]).append(b)
zh={'Archive':'归档','Unarchive':'取消归档','Remove Shipping':'拿掉运费','Print RFQ':'打印询价单，会把状态改成已发送','Create Repair':'开维修单','Delete Line':'删除明细行','Plan':'排期','Unplan':'取消排期','Duplicate':'复制生产单','Update BoM':'更新物料清单','Debit Note':'开借记单','Reconcile':'对账','Delete Hours':'删除工时','Remove Share':'删除分摊'}
c=''.join(f'<tr><th>{e(s)}</th><td>{"、".join("<b>"+e(x)+"</b>" for x in b)}<span>{"；".join(zh[x] for x in b)}</span></td><td>{e(", ".join(r))}</td></tr>' for (s,r),b in by.items())
n=sum(len(x) for x in DECK.values()); nb=sum(1 for r in CLOSE.values() if r)
H=f'''<!doctype html><html lang="zh-Hans"><meta charset="utf-8"><title>EMS 角色权限计划</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>
*{{box-sizing:border-box}}body{{margin:0;background:#f4f7fa;color:#1c2733;font:15px/1.6 Inter,"Noto Sans SC","PingFang SC","Microsoft YaHei","WenQuanYi Zen Hei",sans-serif}}main{{max-width:1360px;margin:0 auto;padding:36px 32px 44px}}
h1{{font-size:28px;margin:0 0 6px}}.lead{{margin:0 0 26px;color:#4d5b69;max-width:920px}}h2{{font-size:19px;margin:34px 0 4px}}h2 em{{font-style:normal;color:#5b7083;font-weight:400;font-size:15px;margin-left:8px}}p.n{{margin:0 0 12px;color:#4d5b69}}
.card{{background:#fff;border:1px solid #dfe6ec;border-radius:10px;overflow:auto}}table{{border-collapse:collapse;width:100%}}
.m thead th{{height:128px;vertical-align:bottom;padding:0 0 10px;font-weight:600;font-size:13px;border-bottom:2px solid #cfd9e1}}.m thead th span{{display:inline-block;writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap}}.m thead th:first-child,.m thead th:nth-child(2){{text-align:left;padding-left:16px}}
.m td{{text-align:center;width:52px;height:31px;border-left:1px solid #eef2f5}}.m tr.first>*{{border-top:1px solid #d5dfe7}}.m th.g{{text-align:left;font-weight:600;padding:7px 16px;vertical-align:top;width:120px;color:#33506a}}.m th.r{{text-align:left;font-weight:400;padding:3px 16px;white-space:nowrap}}.y{{background:#e7f4ee}}.y i{{display:inline-block;width:12px;height:12px;border-radius:50%;background:#1d8a5c}}
.t th,.t td{{text-align:left;vertical-align:top;padding:9px 16px;border-top:1px solid #e8eef2;font-weight:400}}.t tr:first-child>*{{border-top:0}}.t thead th{{font-weight:600;font-size:13px;color:#5b7083;background:#f8fafc}}.t tbody th{{font-weight:600;width:300px}}.t td:last-child{{width:47%}}.t span{{display:block;color:#5b7083;font-size:13.5px}}
ol{{margin:10px 0 0;padding-left:22px}}li{{margin:0 0 7px}}.two{{display:grid;grid-template-columns:1fr 1fr;gap:20px}}.box{{background:#fff;border:1px solid #dfe6ec;border-radius:10px;padding:16px 22px 14px}}.box h2{{margin:0 0 4px}}.box ul{{margin:8px 0 0;padding-left:20px}}@media(max-width:900px){{.two{{grid-template-columns:1fr}}}}
</style><main><h1>EMS 角色权限计划</h1><p class="lead">让每个角色用得到自己模块的新页面，同时不能按不该按的新按钮。管理员的权限不变。</p>
<h2>1. 谁看得到 Operation Deck 的哪一页<em>30 个角色，{n} 格</em></h2><p class="n">现在只有管理员看得到。绿点代表改后看得到；页面里只显示该角色本来就有权看的资料。</p><div class="card"><table class="m"><thead><tr><th>部门</th><th>角色</th>{''.join(f'<th><span>{e(p)}</span></th>' for p in P)}</tr></thead><tbody>{rows}</tbody></table></div>
<h2>2. 要开放的新视图、页面和表</h2><p class="n">今天新做的视图和页面，默认对所有角色都是关闭的。</p><div class="card"><table class="t"><thead><tr><th>开放什么</th><th>用来做什么</th><th>给哪些角色</th></tr></thead><tbody>{v}</tbody></table></div>
<h2>3. 要关掉的新按钮<em>{nb} 个</em></h2><p class="n">今天新做的按钮，默认打开记录的人都能按。只能看、不能改的角色要关掉。</p><div class="card"><table class="t"><thead><tr><th>在哪张表</th><th>按钮</th><th>对哪些角色关掉</th></tr></thead><tbody>{c}</tbody></table></div>
<div class="two" style="margin-top:34px"><div class="box"><h2>4. 怎么做</h2><ol><li>先换上新版 Operation Deck：角色只能通过自己有权看的视图读资料。</li><li>备份 30 个角色现在的设置。</li><li>一次改一个角色，改完马上读回来核对。</li><li>用你的账号切换成 6 个角色各看一遍，约 10 分钟：POS Cashier、Salesperson、Employee、Project User、Inventory User、Accounting Read-only。</li><li>有不对的地方当场改，最后切换回管理员。</li></ol></div>
<div class="box"><h2>5. 影响和还原</h2><ul><li>管理员：不受影响。</li><li>不会新增或移除任何角色成员，也不会改动任何记录。</li><li>切换角色测试时，你在 EMS 会看到受限的画面，测完就恢复。</li><li>要还原：用备份把角色设置放回去。</li></ul></div></div></main></html>'''
open('/tmp/claude-0/s/904649822862/scratchpad/roleplan/ems-role-plan.html','w',encoding='utf-8').write(H); print(n,nb,len(by))
