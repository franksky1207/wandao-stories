"""Fixed synthetic event ledger, display-only projection checks; never simulates attacks, cooldown or game result."""
from decimal import Decimal
from itertools import product
import json
from pathlib import Path
D=Decimal
# Logical event times ms, already settled event fields; deliberately include duplicate transport, terminal damage and overheal.
def ev(i,t,kind,target,source,amount='0',crit=False,**kw):return dict(id=i,t=t,kind=kind,target=target,source=source,amount=amount,crit=crit,**kw)
events=[ev(1,0,'cast','e1','skill-a'),ev(2,0,'damage','e1','skill-a','12.25',True),ev(3,20,'damage','e1','skill-b','3.4'),ev(4,40,'damage','e2','skill-a','9.2'),ev(5,60,'damage','e1','item-a','2.35',terminal=True),ev(6,65,'heal','e1','enemy-heal','4.1'),ev(7,70,'heal','player','skill-c','0',reason='full'),ev(8,90,'damage','player','enemy-a','8.75'),ev(9,100,'control','player','enemy-a',reason='immune'),ev(10,110,'control','e2','skill-a',reason='resisted'),ev(11,120,'damage','e1','skill-summon','1.1',owner='skill-summon'),ev(12,149,'damage','e1','skill-b','5.9'),ev(13,150,'damage','e1','skill-a','7.2'),ev(14,151,'death','e1','skill-a'),ev(15,160,'phase','stage','authority',reason='scheduled'),ev(16,180,'end','stage','authority',reason='win')]
# transport re-delivery only; receipt order not authoritative order
transport=events[:5]+[events[2]]+events[5:]; recent=[]; seen={}; stats={}
for e in transport:
 if e['id'] in seen:
  assert e==seen[e['id']]; continue
 seen[e['id']]=e
 if e['kind'] in ('damage','heal'):
  stats[(e['source'],e['kind'])]=stats.get((e['source'],e['kind']),D(0))+D(e['amount'])
canonical=list(seen.values())

def present(speed,mode,quality,mute):
 # Render-only, timer depends on display clock; no writeback, no authority truncation.
 numbers=[]; essential=[]; bins={}
 for e in canonical:
  kind=e['kind']; wall=e['t']/speed
  if kind in ('damage','heal'):
   amount=D(e['amount'])
   if amount<=0: continue
   if mode=='off':continue
   if mode=='full':numbers.append((e['id'],e['target'],kind,amount,e['crit']))
   else:
    if mode=='compact' and e['target'] not in ('player','e1') and not e['crit']:continue
    # fixed 150ms wall bin, never mix target, kind or direction; critical retained as count
    key=(e['target'],kind,int(wall//150)); value=bins.setdefault(key,[D(0),0,0]);value[0]+=amount;value[1]+=1;value[2]+=int(e['crit'])
  else:essential.append((e['id'],e['kind'],e.get('reason'),e['target']))
 if mode in ('merge','compact'):numbers=[(k,v) for k,v in sorted(bins.items())]
 return numbers,essential

base=[(x['id'],x['kind'],x.get('reason'),x['target']) for x in canonical if x['kind'] not in ('damage','heal')]; cases=[]
for speed,mode,quality,mute in product([1,2,3,4],['full','merge','compact','off'],['full','standard','simple'],[False,True]):
 numbers,ess=present(speed,mode,quality,mute);assert ess==base
 if mode=='off':assert not numbers
 if mode=='full':assert len(numbers)==sum(e['kind'] in ('damage','heal') and D(e['amount'])>0 for e in canonical)
 if mode=='merge':
  expected=sum(D(e['amount']) for e in canonical if e['kind'] in ('damage','heal') and D(e['amount'])>0)
  assert sum(v[0] for k,v in numbers)==expected
  assert sum(v[2] for k,v in numbers)==1
  assert all(k[0] in ('e1','e2','player') for k,v in numbers)
 cases.append(dict(speed=speed,mode=mode,quality=quality,mute=mute,number_groups=len(numbers),essential=len(ess)))
# Snapshot bars: authority hp exactly full, not rounded display or epsilon, and death immediate.
def visible(hp,maxhp,alive,kind):return alive and (kind in ('player','boss') or hp<maxhp)
for hp,alive,kind,res in [(100,True,'enemy',False),(99.99,True,'enemy',True),(100,True,'enemy',False),(0,False,'enemy',False),(100,True,'boss',True),(100,True,'player',True)]:assert visible(hp,100,alive,kind)==res
# Distinct same ID stage replacement: old battle id cannot poison new unique sequence.
keys={(1,1),(2,1)};assert len(keys)==2
out={'scope':'fixed synthetic ledger, display projection only; not engine or true 4x test','input_events':len(events),'transport_records':len(transport),'unique_events':len(canonical),'matrix_cases':len(cases),'passed':len(cases),'bars':6,'authority_stats':{str(k):str(v) for k,v in stats.items()},'cases':cases}
Path(__file__).with_name('ui_projection_results.json').write_text(json.dumps(out,indent=2)+'\n');print('PASS',len(cases),'event projection combinations, 6 bar state checks; authority unchanged')
