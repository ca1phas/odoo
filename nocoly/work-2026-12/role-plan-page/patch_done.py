p='artifact.py'; t=open(p,encoding='utf-8').read()
if 'def said(' in t: raise SystemExit('is there already')
add='''# ---- once the plan is carried out the page says what was done, not what is planned
def said(t,prs):
    for a,b in prs:
        assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
    return t
TRIED=[(['Employee'],'休假、报销、员工、保养','没有一处被拒绝；同事的资料只能看'),(['Salesperson - Personal Pipeline'],'客户开发、销售、联系人','只看得到自己的 72 个商机，看不到别人的'),(['Project User'],'项目、联系人','没有一处被拒绝；看不到工时'),(['Inventory User'],'库存、维修、联系人','没有一处被拒绝；看不到到岸成本'),(['Accounting Read-only'],'财务（40 个菜单）、报销、联系人','只能看，没有「新增」和其他按钮'),(['CEO'],'全部 16 个页面','只能看；批准了一张测试用的报销'),(['POS Cashier'],'POS（23 个菜单）、联系人','做完收银员的一天：开班 RM 100.00，收现金 RM 6.60，关班过账，差额 RM 0.00')]
if DONE:
    a,b=page.index('  <div><h2>步骤</h2>'),page.index('  <div><h2>影响和还原</h2>')
    page=page[:a]+'  <div><h2>已经做好</h2><ol class="steps">'+''.join(f'<li>{x}</li>' for x in ('新版 Operation Deck 换上了：角色只通过自己有权看的视图读资料。','30 个角色原来的设置都备份好，再新加 CEO。','一次改一个角色，改完马上读回来，逐格核对，全部照计划。','用你的账号切换成 7 个角色各看一遍，没有一个画面被拒绝。结果在下面。','测试中发现 5 个画面问题，当晚都改好了。','结果写进了 GitHub，同事看得到。'))+'</ol></div>\\n'+page[b:]
    k=page.index('</div></section>',page.index('影响和还原')); page=page[:k]+'</div>\\n<div class="wrap">\\n  <h2>用 7 个角色试过</h2>\\n  '+table(['角色','看了哪些页面','结果'],[[who(r),x,y] for r,x,y in TRIED])+'\\n'+page[k:]
    page=said(page,[('改后，每个角色在每个模块能做什么','每个角色在每个模块能做什么'),('<span class="kc">会改</span>','<span class="kc">这次改过</span>'),('data-tab="changes">会改什么<','data-tab="changes">改了什么<'),('data-tab="steps">怎么做<','data-tab="steps">做好了什么<'),
      ('<h2>要收紧的</h2>','<h2>收紧了的</h2>'),('<h2>要开放的</h2>','<h2>开放了的</h2>'),('没有指定岗位的人，现在看得到','没有指定岗位的人，原来看得到'),('改后只看得到联系人','现在只看得到联系人'),('现在只有管理员看得到。改后，每个角色看到自己模块的页面。','每个角色看到自己模块的页面。'),('现在对所有角色关闭。改后，只给用得到的角色。','只开放给用得到的角色。'),('现在打开记录的人都能按。改后，对只能看的角色关掉。','对只能看的角色关掉了。'),
      ('只看会改的','只看改过的'),('加框的会改</span>','加框的这次改过</span>'),('<p>现在只有管理员看得到。圆点代表改后看得到。</p>','<p>圆点代表看得到。</p>'),('加框的会改：实心是新开放，空心是会关掉。','加框的这次改过：实心是新开放，空心是关掉了。'),('要对这些角色关掉的新按钮','对这些角色关掉的新按钮'),('要开放的新视图','开放了的新视图'),
      ('不会新增或移除角色成员，也不会改动任何记录。','没有新增或移除角色成员，也没有改动别人的记录。'),('<li>切换角色测试时，你在 EMS 会看到受限的画面，测完就恢复。</li>','<li>测试已经结束，你的账号还是管理员。</li>')])
    js=open(P+'app.plan.js',encoding='utf-8').read(); js=said(js,[('这里没有会改的表。','这里没有改过的表。'),(' · 改后看得到 ',' · 看得到 '),('黄底是会改的','黄底是这次改过的')]); js=js.replace('会关闭','关掉了')
else: js=open(P+'app.plan.js',encoding='utf-8').read()
open(SITE+'app.js','w',encoding='utf-8').write(js)
'''
k=t.index("open(SITE+'index.html','w',encoding='utf-8').write(page)"); t=t[:k]+add+t[k:]
t=t.replace(".replace('切换角色测试时，你在 EMS 会看到受限的画面，测完就恢复。',",".replace('测试已经结束，你的账号还是管理员。','测试已经结束，这个账号还是管理员。').replace('切换角色测试时，你在 EMS 会看到受限的画面，测完就恢复。',")
open(p,'w',encoding='utf-8').write(t); print('added')
