# 只驗候選邏輯局部，不是正式戰鬥引擎、非200關數值模擬。
from pathlib import Path
import json
from dataclasses import dataclass
passed=[]
def check(name, value):
 assert value, name
 passed.append(name)
def may_cast(now,ready,alive,legal,blocked):
 return alive and legal and not blocked and now>=ready
# 活著且有合法目標才消耗；空靶與受控保持ready，不積累待施放數。
ready=5
check('無合法靶：冷卻到期仍不施放',not may_cast(12,ready,True,False,False))
check('解除凍結且有靶：僅立刻施放1根',may_cast(12,ready,True,True,False))
ready=12+6
check('長等待後不補發積欠施放',not may_cast(12,ready,True,True,False))
check('凍結阻止新施放（B候選）',not may_cast(20,ready,True,True,True))
check('死亡禁止新根',not may_cast(20,ready,False,True,False))
check('治療缺血即為合法自靶，不需要外敵',may_cast(20,ready,True,67<100,False))
check('滿血自療不消耗技能就緒',not may_cast(20,ready,True,100<100,False))
# 控制：合法和抗性須先於拒控分類。
def ctrl(target_kind,kind,mode='B',legal_hit=True,wall=False,resist=False):
 if not legal_hit: return 'miss_or_illegal'
 if kind in {'slow','root','push','pull','fold','move','taunt'} and target_kind=='player': return 'not_applicable'
 if target_kind=='player' and kind in {'freeze','stun'} and mode=='A': return 'not_applicable'
 if wall: return 'geometry_refusal'
 if resist or (target_kind=='boss' and kind in {'root','freeze','stun','push','pull','fold','move','taunt'}): return 'explicit_resist'
 return 'apply'
def q(outcome): return outcome=='explicit_resist'
check('玩家固定不吃緩速、束地、強移或普通敵誘導',all(ctrl('player',k)=='not_applicable' for k in ('slow','root','push','pull','fold','move','taunt')))
check('原身分守門A玩家未被凍／暈',ctrl('player','freeze','A')=='not_applicable' and ctrl('player','stun','A')=='not_applicable')
check('B候選允許合法凍／暈，仍不是普通敵',ctrl('player','freeze','B')=='apply' and ctrl('player','stun','B')=='apply')
check('不適用固定玩家不可轉30D Q',not q(ctrl('player','pull')))
check('真魔王硬控抗性才是Q',q(ctrl('boss','freeze')))
check('未中、牆阻不可記Q',not q(ctrl('enemy','push',legal_hit=False)) and not q(ctrl('enemy','push',wall=True)))
check('控制可生效但同靶免疫才是Q',q(ctrl('enemy','freeze',resist=True)))
def slow(slots,now):return max((s for s,e in slots if now<e),default=0)
check('緩速各自保留期限；不疊強度、不延強',slow([(0.5,2),(0.2,4)],1)==.5 and slow([(0.5,2),(0.2,4)],3)==.2)
# 共享硬控遞減候選；示例倍率並非已裁決。
def hc(end, now, base, n, dr=(1,.5,.25,0)):
 duration=base*dr[min(n,len(dr)-1)]
 return max(end,now+duration) if duration>0 else end
check('同刻兩硬控只取較長期限而非相加',hc(hc(0,0,1,0),0,1.5,1)==1)
check('四次候選遞減最後0，不以免疫無效延長期限',hc(2,1,5,3)==2)
# P/S/T/I及B分離；I終端實扣可真死亡但無K。
def k_of(family,hp_before,hp_after):return family in ('P','S','T') and hp_before>0 and hp_after==0
def dealt(amount,hp):return min(max(amount,0),max(hp,0))
def heal(hp,hmax,amount):return hp+min(max(hmax-hp,0),max(amount,0)) if hp>0 else hp
check('真實扣血限制於受擊前血量',dealt(150,60)==60)
check('終端I／普攻B真死亡不具原根K',not k_of('I',60,0) and not k_of('B',60,0))
check('P/S/T唯一本體擊倒可讀K',all(k_of(f,60,0) for f in ('P','S','T')) and not k_of('P',0,0))
check('死者不療、不復活，滿血亦不儲療',heal(0,100,20)==0 and heal(90,100,20)==100)
def r_of(family,actual,enemy_direct):return enemy_direct and actual>0 and family in ('P','S','B')
check('B普攻可作被攻者直接實扣R，不可反用為P',r_of('B',10,True) and not k_of('B',10,0))
check('I,T,自己或零傷不產R',all(not r_of(f,10,True)for f in ('I','T')) and not r_of('P',0,True) and not r_of('P',10,False))
def unique(key,seen):
 if key in seen:return False
 seen.add(key);return True
seen=set()
k=('battle','owner','root','seg','target','effect')
check('同來源真子段同靶同效果通知去重',unique(k,seen) and not unique(k,seen))
check('不同owner合法相同技能效果不被誤去重',unique(('battle','owner2','root','seg','target','effect'),seen))
# 單靶與身份守門。
def extra_neighbor(foes,visited):return next((f for f in foes if f not in visited),None)
check('連鎖單敵無旁靶自然停止',extra_neighbor(['player'],{'player'}) is None)
check('另有合法靶才可接力，不把友軍當旁靶',extra_neighbor(['player','hostile_summon'],{'player'})=='hostile_summon')
def can_execute(kind,alive,low,locked):return kind in ('normal','elite') and alive and low and not locked
check('34D玩家與魔王從未成為普通/精英處決靶',not can_execute('player',True,True,False) and not can_execute('boss',True,True,False))
check('34D合法普通可處決、既死鎖血均不可',can_execute('normal',True,True,False) and not can_execute('normal',False,True,False) and not can_execute('elite',True,True,True))
def summ_target(kind,tier,normal_switch,active):
 return kind=='35A' and tier>=2 and normal_switch and active
check('35A-I無誘導；玩家不能被普通改靶，II+只既有合法普通敵可改',not summ_target('35A',1,True,True) and not summ_target('35A',2,False,True) and summ_target('35A',2,True,True))
check('終局不繼續未來既投實體、未終局已承諾依自身期限',all((t<expire and not finished)==expect for t,expire,finished,expect in [(2,4,False,True),(4,4,False,False),(2,4,True,False)]))
def scope_thing(kind,owner):
 return kind,owner
check('同件不同敵個體槽與冷卻獨立',scope_thing('21D','E-1')!=scope_thing('21D','E-2'))
o={'scope':'手工定點候選邏輯探針；無正式數值、非實機或完整模型','passed':len(passed),'failed':0,'cases':passed}
Path(__file__).with_name('logic-results.json').write_text(json.dumps(o,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(o,ensure_ascii=False))
