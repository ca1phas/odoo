"""the head of the result page: the time of the state, and what was found beside the list"""
import re,time
p='/tmp/claude-0/s/904649822862/scratchpad/report/site/index.html'; s=open(p,encoding='utf-8').read(); t=time.gmtime(time.time()+8*3600)
s,n=re.subn(r'状态更新：\d+ 日 [\d:]+',f'状态更新：{t.tm_mday} 日 {t.tm_hour:02d}:{t.tm_min:02d}',s); assert n==1
a='Li Wei 晚上又测了库存相关的 24 项，都没有问题再出现。'; b='Li Wei 又测了库存相关的 30 项，都没有问题再出现。清单以外还发现两个问题，也修好了：同一批次分放两个货架时，其中一个货架的库存没有更新；报废单的 Confirm 按了没有反应。'
if a in s: s=s.replace(a,b)
assert b in s; s=s.replace('整个流程没有从头再走一次。还有一部分：有一项没修完，或者有一步在这里测不了。','整个流程没有从头再走一次。'); open(p,'w',encoding='utf-8').write(s); print(re.search(r'<p class="sub">测试[^<]*',s)[0])
