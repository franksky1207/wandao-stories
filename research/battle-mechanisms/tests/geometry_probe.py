#!/usr/bin/env python3
"""Isolated movement and attack-gate witnesses; NOT an engine or balance simulator.
Run: python geometry_probe.py --index assets/battle/battle-index.json --config research/enemy-ability/battle-enemy-ability-candidates.json --out result.json
"""
import argparse,collections,itertools,json,math,platform,random,statistics,time
from pathlib import Path
R={'player':.032,'small':.021,'medium':.030,'large':.040,'boss':.060}
MULT={'small':1.15,'medium':1.0,'large':.80,'boss':.70}
CD={'small':2.6,'medium':2.8,'large':3.2,'boss':2.8}
BASE=.12; GAP=.012; STOP=.005; EPS=1e-10; CELL=.12
P=(.50,.85); DT=.05 # only probe precision; not formal engine tick
def d(a,b):return math.hypot(a[0]-b[0],a[1]-b[1])
def cl(p,r): return tuple(max(r,min(1-r,x)) for x in p)
def clip_ordinary_to_player(st,en,r):
    radius=R['player']+r
    if d(st,P)<radius-EPS:
        return en if d(en,P)>=d(st,P)-EPS else st
    if d(st,en)<=EPS:return st
    # segment entry into the protected player disk, no point-by-point/visual test
    dx,dy=en[0]-st[0],en[1]-st[1];px,py=st[0]-P[0],st[1]-P[1]
    aa=dx*dx+dy*dy;bb=2*(px*dx+py*dy);cc=px*px+py*py-radius**2
    discriminant=bb*bb-4*aa*cc
    if discriminant<=EPS:return en
    root=math.sqrt(discriminant);enter=(-bb-root)/(2*aa);exit=(-bb+root)/(2*aa)
    if exit<=EPS or enter>=1-EPS:return en
    if enter>=-EPS:return (st[0]+max(0,enter)*dx,st[1]+max(0,enter)*dy)
    return en
def attack_range(k):return R['player']+R[k]+GAP
def stop_distance(k):return R['player']+R[k]+STOP
def legal_basic(k,x):return d(x,P)<=attack_range(k)+EPS
def move(k,x,dt=DT,mode='approach',can_move=True,slow=0,force=None,base=BASE):
    # simple mathematical line segment with candidate hysteresis, not AI runtime
    if force is not None: return (cl(force,R[k]),'forced') # one authority already approved force; boss immunity separately tested as contract below
    if not can_move:return x,mode
    DD=d(x,P)
    if mode=='hold' and DD<=attack_range(k)+EPS:return x,'hold'
    if DD<=stop_distance(k)+EPS:return x,'hold'
    amount=min(base*MULT[k]*(1-slow)*dt,DD-stop_distance(k))
    if amount<=0:return x,mode
    n=cl((x[0]+(P[0]-x[0])*amount/DD,x[1]+(P[1]-x[1])*amount/DD),R[k])
    return n,'hold' if d(n,P)<=stop_distance(k)+EPS else 'approach'
def trial_approach(k,x,base=BASE,slow=0):
    t=0;mode='approach';first=None
    start=x
    for i in range(1,1001):
        x,mode=move(k,x,base=base,mode=mode,slow=slow);t=i*DT
        if first is None and legal_basic(k,x):first=round(t,9)
        if mode=='hold':break
    expect=max(0,d(start,P)-stop_distance(k))/(base*MULT[k]*(1-slow))
    return {'class':k,'start':start,'base':base,'slow':slow,'first_in_range':first,'stop_time':round(t,9),'analytical_stop_seconds':expect,'stopping_error_sec':max(0,t-expect),'end':x,'end_distance':d(x,P),'pass':abs(d(x,P)-stop_distance(k))<1e-8 and -1e-9<=t-expect<=DT+1e-8}
def attack_gate(k,steps,first_ready=0):
    # Cooldown gate witness only; no combat damage, target effects or skill implementation.
    due=first_ready;cases=[]
    for x in steps:
        t,inside,enabled,alive,miss=x
        e=alive and enabled and inside and t+EPS>=due
        if e:due=t+CD[k]
        cases.append({'t':t,'inside':inside,'enabled':enabled,'alive':alive,'attempt':e,'hit':e and not miss,'due':round(due,9)})
    return cases
def brute_pairs(actors):
    return {(a,b) for a,b in itertools.combinations(range(len(actors)),2) if d(actors[a][1],actors[b][1])<R[actors[a][0]]+R[actors[b][0]]-EPS}
def cells_pairs(actors):
    cell=collections.defaultdict(list)
    for i,(k,p) in enumerate(actors):cell[math.floor(p[0]/CELL),math.floor(p[1]/CELL)].append(i)
    pairs=set()
    for (x,y),ids in cell.items():
        for a in ids:
            for dx in (-1,0,1):
                for dy in (-1,0,1):
                    for b in cell.get((x+dx,y+dy),[]):
                        if a<b:pairs.add((a,b))
    overlaps={(a,b) for a,b in pairs if d(actors[a][1],actors[b][1])<R[actors[a][0]]+R[actors[b][0]]-EPS}
    return pairs,overlaps
def fixture(n,seed,cluster=False):
    rnd=random.Random(seed);a=[('player',P)]
    ranks=['small','medium','large','boss']
    for i in range(n):
        k=ranks[i%3] if i<n-1 else 'boss';r=R[k]
        p=(rnd.gauss(.5,.125),rnd.gauss(.66,.105)) if cluster else (rnd.random(),rnd.random())
        a.append((k,cl(p,r)))
    return a
def bounded_repulse(actors,passes=2,dt=.05,frozen=frozenset()):
    # Pure point-set pair projection; one spatial-index rebuild each pass. 
    # Accumulated Euclidean path is limited, not neighbor count. Player is always fixed.
    q=[(k,tuple(p)) for k,p in actors];budget=[BASE*.5*dt for _ in actors];budget[0]=0
    operations=0
    for _ in range(passes):
        pairs,_=cells_pairs(q)
        for i,j in sorted(pairs):
            k,p=q[i]; l,s=q[j];dist=d(p,s);over=R[k]+R[l]-dist
            if over<=EPS:continue
            operations+=1
            if dist<=EPS:ux,uy=1,0
            else:ux,uy=(s[0]-p[0])/dist,(s[1]-p[1])/dist
            wi=0 if (i==0 or i in frozen) else 1/R[k]**2
            wj=0 if (j==0 or j in frozen) else 1/R[l]**2
            if wi+wj==0:continue
            for z,w,sign in [(i,wi,-1),(j,wj,1)]:
                k,p=q[z];amount=max(0.0,min(budget[z],over*w/(wi+wj)))
                n=cl((p[0]+sign*ux*amount,p[1]+sign*uy*amount),R[k])
                if z!=0: n=clip_ordinary_to_player(p,n,R[k])
                budget[z]=max(0.0,budget[z]-d(p,n));q[z]=(k,n)
    return q,operations
def run(index,config):
    t0=time.perf_counter();assets={a['id']:a for a in index['assets'] if a['type'] in ['enemy','boss']};records=config['rows'];counts=collections.Counter(assets[r['id']]['size_class'] for r in records)
    result={'status':'candidate research, not formal game or 200-level validation','index_coverage':{'assets':len(assets),'rows':len(records),'unique':len({r['id'] for r in records}),'classes':dict(counts),'basic_true':sum(r['basic_attack'] for r in records),'skills':sum(len(r['skills']) for r in records),'items':sum(len(r['items']) for r in records),'same_ids':set(assets)=={r['id'] for r in records}},'fixed':{'radius':R,'player_probe_anchor':P},'candidates':{'base_speed':BASE,'size_speed_multiplier':MULT,'attack_gap':GAP,'stop_gap':STOP,'attack_interval':CD,'damage_base_coefficient':1,'grid_cell':CELL,'soft_repulsion_budget_per_second':BASE*.5,'repulsion_passes_candidate':2},'probe_dt':DT,'seed':20261227,'environment':{'python':platform.python_version(),'platform':platform.platform(),'machine':platform.machine()}}
    arr=[]
    for k in MULT:
      for q in [(0.5,R[k]),(R[k],.2),(1-R[k],.2)]:
        for base in (.09,.12,.15):
          for slow in (0,.4):
            arr.append(trial_approach(k,q,base,slow))
    result['approach']=arr
    result['basic_gate']=[]
    for k in MULT:
      reach=attack_range(k)
      for label,gap,expected in [('contact',0,True),('inside_range',GAP-.001,True),('range_tangent',GAP,True),('outside_range',GAP+.001,False)]:
        pos=(P[0],P[1]-(R['player']+R[k]+gap));result['basic_gate'].append({'class':k,'case':label,'contact':d(pos,P)<=R['player']+R[k]+EPS,'in_range':legal_basic(k,pos),'pass':legal_basic(k,pos)==expected})
      tests=[
          ('normal immediately ready, dodge still costs',[(0,True,True,True,True),(.2,True,True,True,False),(CD[k],True,True,True,False)], [True,False,True]),
          ('out of range while ready',[(0,False,True,True,False),(10,False,True,True,False),(12,True,True,True,False),(12.01,True,True,True,False)],[False,False,True,False]),
          ('blocked by authority control; no retroactive burst',[(0,True,False,True,False),(8,True,True,True,False),(8.01,True,True,True,False)],[False,True,False]),
          ('death at same timestamp prevents uncommitted attack',[(0,True,True,False,False)],[False]),
          ('independent same-time active and basic both eligible: active no-change witness',[(0,True,True,True,False)],[True]),
      ]
      for label,seq,expected in tests:
          out=attack_gate(k,seq); result['basic_gate'].append({'class':k,'case':label,'events':out,'pass':[x['attempt'] for x in out]==expected})
    result['movement_controls']=[]
    for k in MULT:
        st=(.5,.25);h=(P[0],P[1]-stop_distance(k));hold,m=move(k,h,mode='hold');free,_=move(k,st);blocked,_=move(k,st,can_move=False);slow,_=move(k,st,slow=.4)
        after,restart=move(k,(P[0],P[1]-attack_range(k)-.03),mode='hold'); 
        result['movement_controls'].append({'class':k,'hold_no_jitter':hold==h,'hard_or_root_no_move':blocked==st,'slow_motion_ratio':d(st,slow)/d(st,free),'resume_when_outside':restart=='approach','pass':hold==h and blocked==st and abs(d(st,slow)/d(st,free)-.6)<1e-8 and restart=='approach'})
    result['spatial_index']=[]
    for n in (12,64,128,256):
      for seed in (20261227,20261228,20261229):
       for cluster in (False,True):
        a=fixture(n,seed,cluster)
        start=time.perf_counter_ns();brute=brute_pairs(a);bt=(time.perf_counter_ns()-start)/1e6
        start=time.perf_counter_ns();pairs,h= cells_pairs(a);gt=(time.perf_counter_ns()-start)/1e6
        q,ops=bounded_repulse(a)
        qq,oo=bounded_repulse(a)
        post=brute_pairs(q)
        result['spatial_index'].append({'n':n,'seed':seed,'cluster':cluster,'all_pairs':len(a)*(len(a)-1)//2,'grid_candidate_pairs':len(pairs),'actual_overlaps_before':len(brute),'actual_overlaps_after_bounded_two_passes':len(post),'grid_exact_equal':h==brute,'brute_ms':round(bt,4),'grid_ms':round(gt,4),'pair_corrections':ops,'deterministic_repeat':q==qq,'fixed_player':a[0]==q[0],'within_displacement_budget':all(d(p,s)<=BASE*.5*DT+1e-8 for (k,p),(l,s) in zip(a,q)),'in_bounds':all(cl(p,R[k])==p for k,p in q),'pass':h==brute and q==qq and a[0]==q[0] and all(d(p,s)<=BASE*.5*DT+1e-8 and cl(s,R[k])==s for (k,p),(l,s) in zip(a,q))})
    # A forced endpoint provided by a distinct authority is frozen for this step;
    # nearby ordinary body may move but cannot drag endpoint away. Boss immune
    # request is rejected *before* reaching this geometry helper.
    a=[('player',P),('medium',(.5,.8)),('large',(.5,.8))]
    q,ops=bounded_repulse(a,frozen=frozenset({1}))
    result['ordinary_player_contact']=[]
    for k in MULT:
        r=R[k];reach=R['player']+r
        tests=[('crossing',(P[0],P[1]-reach-.04),(P[0],P[1]+reach+.04),lambda v:abs(d(v,P)-reach)<1e-8),('outside lateral',(P[0]-reach-.02,P[1]-.02),(P[0]-reach-.02,P[1]+.02),lambda v:abs(v[1]-(P[1]+.02))<1e-8),('force preexisting overlap outward',(P[0],P[1]-reach*.6),(P[0],P[1]-reach*.8),lambda v:abs(d(v,P)-reach*.8)<1e-8),('force preexisting overlap inward',(P[0],P[1]-reach*.6),(P[0],P[1]-reach*.2),lambda v:abs(d(v,P)-reach*.6)<1e-8)]
        for label,st,en,f in tests:
            out=clip_ordinary_to_player(st,en,r);result['ordinary_player_contact'].append({'class':k,'case':label,'pass':f(out)})
    result['force_witness']={'initial_overlap_pairs':len(brute_pairs(a)),'after_overlap_pairs':len(brute_pairs(q)),'forced_endpoint_unchanged':q[1]==a[1],'player_fixed':q[0]==a[0],'pass':q[1]==a[1] and q[0]==a[0],'note':'Preserve authority-approved final endpoint for current logic event; no boss immunity implementation, no force skill simulation; remaining crowd overlap allowed and may be resolved in later normal steps.'}
    result['elapsed_seconds']=round(time.perf_counter()-t0,6)
    checks=[e['pass'] for k in ['approach','basic_gate','movement_controls','ordinary_player_contact','spatial_index'] for e in result[k]]+[result['force_witness']['pass']]
    result['witness_count']=len(checks);result['witness_pass']=sum(checks);return result
def main():
 p=argparse.ArgumentParser();p.add_argument('--index',type=Path,required=True);p.add_argument('--config',type=Path,required=True);p.add_argument('--out',type=Path,required=True);a=p.parse_args()
 result=run(json.loads(a.index.read_text()),json.loads(a.config.read_text())); a.out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
 print(result['index_coverage'],result['witness_pass'],result['witness_count'],'elapsed',result['elapsed_seconds'])
 if result['witness_pass']!=result['witness_count']:print([(k,[v for v in result[k] if not v['pass']]) for k in ['approach','basic_gate','movement_controls','ordinary_player_contact','spatial_index']]);raise SystemExit(1)
if __name__=='__main__':main()
