#!/usr/bin/env python3
"""Generate four-attribute portfolio study from the sealed study table (Python, NumPy, SciPy)."""
import json,re,random,math,itertools,sys
from collections import Counter
from pathlib import Path
import numpy as np
from scipy.optimize import linprog,milp,LinearConstraint,Bounds
ROOT=Path(sys.argv[1] if len(sys.argv)>1 else '.')
DIR=ROOT/'research/balance-model'
NAMES='推理 感知 操控 構造 轉化 生命 精神 時序 協調 策略'.split()
K='LOMFTBPSCR'
rows=[]
for line in (ROOT/'研習數值系統研究.md').read_text().splitlines():
    if re.match(r'^\| \d\d \|',line): rows.append([i.strip() for i in line.split('|')[1:-1]])
assert len(rows)==len({r[0] for r in rows})==40
A=np.zeros((10,40),dtype=int)
for i,(code,school,main,subs) in enumerate(rows):
    A[NAMES.index(main),i]=3
    for s in subs.split('、'): A[NAMES.index(s),i]=1
assert (A.sum(0)==5).all()
TITLES='學術辯論大賽 神射手大賽 機械發明大賽 料理大賽 音樂演奏大賽 極限救護大賽 商業經營大賽 幻獸競速大賽 雕塑創作大賽 棋王爭霸賽 生態造景大賽 煙火藝術大賽 魔法決鬥大賽'.split()
# Base, indispensable discipline-related skills, admissible substitutions (not every list subset makes sense).
THEMES=[
 ('LOPC','LP','LOPSCR','論證、辨識反證、維持注意、攻防分工；時序可對應限時陳詞，策略可對應論點取捨。'),
 ('OMPR','OM','OMPSCR','辨靶、施力、注意及靶序；時序可對應出手機會，協調可對應呼吸與動作配合。'),
 ('LMFR','LF','LOMFTSR','推導及組裝不可少；辨材、調校、換態、測試順序和零件取捨皆是明確發明工作。'),
 ('OTBS','TB','LOFTBSCR','烹調換態與食材狀態不可少；辨熟度、支架與成形、出餐時點、工序配合、盤算備料均有意義。'),
 ('OMSC','SC','OMFPSCR','合奏聲部協調與時序不可少；辨音、指法、樂器與空間、注意、曲目取捨皆可比較個人演奏。'),
 ('LMBP','LB','LOMBPSCR','判斷處置及維持生命不可少；可比較辨傷、精準操作、抗壓、急救先後、協作或資源分級。'),
 ('LTCR','LR','LOFTBSCR','推演與資源取捨不可少；辨貨、組供應鏈、調換製程、交付時窗、協調供需皆可表現；生命只在活體商品題，故不選。'),
 ('MBSR','BS','OMBPSCR','活體理解與計時不可少；辨路、引導、穩定注意、騎手和幻獸配合、賽道選擇是個人比較依據。'),
 ('OMFT','F','OMFTPCR','立體構造不可少；看形、操作工具、換材、心像、動作配合或構圖取捨可形成實際工藝評分。'),
 ('LPSR','LR','LOPSCR','推演與有限棋步取捨不可少；觀測局勢、注意、計時、棋子配合可表現對弈。'),
 ('OFBC','FB','LOMFTBSCR','構造棲區及活體共生不可少；辨棲地、導引、換質、生命週期及群體協調都是實際操作。'),
 ('FTSC','TS','LOMFTSCR','色料換態及引信先後不可少；辨色、定向、架構、協調多發、火點取捨各有具體工作對應。'),
 ('FTBP','P','LOMFTBPSCR','維持意念不可少；陣式、換態、生命支援、索引、施力、排程和連動可作為一對一題材。')
]
def mask(s):return sum(1<<K.index(i) for i in s)
def inds(m):return tuple(i for i in range(10) if m>>i&1)
BASE=[mask(t[0]) for t in THEMES]
def options(i):
    a,b,c,_=THEMES[i]
    c=c.replace('B','') if i==6 else c
    return sorted({mask(x) for x in itertools.combinations(c,4) if set(b)<=set(x) and len(set(x)&set(a))>=2})
OPTS=list(map(options,range(13)))
MASKS=sorted(set.union(*(set(x) for x in OPTS)))
T=np.ones(40)
def lp(ms,goal=1,start=None,integer=False):
    target=np.full(10,float(goal)) if np.isscalar(goal) else np.asarray(goal)
    required=((target if start is None else np.maximum(target-np.asarray(start),0))[list(ms)])
    c=T+np.arange(40)*1e-6
    factors=A[list(ms)]*(6 if integer else 6.6)
    z=(milp(c,integrality=np.ones(40),bounds=Bounds(0,np.inf),constraints=LinearConstraint(factors,required,np.inf))
       if integer else linprog(c,A_ub=-factors,b_ub=-required,method='highs'))
    assert z.success,z.message
    return z.x,float(sum(z.x))
LPS={m:lp(inds(m)) for m in MASKS}
# Cost of transferring from each exact optimal source route at matching target.
TRANSFER={(m,n):lp(inds(n),start=(6.6*A@LPS[m][0]))[1] for m in MASKS for n in MASKS}
def stats(x):
    d=[sum(m>>i&1 for m in x) for i in range(10)]
    o=[(a&b).bit_count() for a,b in itertools.combinations(x,2)]
    assert len(x)==len(set(x))==13 and all(5<=p<=6 for p in d) and max(o)<=2
    return d,[o.count(i) for i in range(3)]
def evaluate(x,mode):
    d=[sum(m>>i&1 for m in x) for i in range(10)]
    co=Counter((a&b).bit_count() for a,b in itertools.combinations(x,2))
    invalid=sum(max(5-v,0,v-6)**2 for v in d)+sum((k-2)*co[k] for k in [3,4])
    if mode=='B':return 50*invalid+co[0]+.015*sum(4-(m&BASE[i]).bit_count() for i,m in enumerate(x))
    v=[LPS[m][1]*100 for m in x]
    usage=sum((LPS[m][0]/LPS[m][1] for m in x),np.zeros(40))
    trans=[TRANSFER[a,b]*100 for a,b in itertools.permutations(x,2)]
    return (50*invalid+.24*co[0]+ .22*(max(v)-min(v))+.10*sum(v)/13
            +.52*max(usage)+.35*sum(usage**2)/13
            +.25*sum(trans)/len(trans)+.08*sum(4-(m&BASE[i]).bit_count() for i,m in enumerate(x)))
def anneal(mode):
    rng=random.Random(717 if mode=='B' else 313)
    best=BASE[:]; b=evaluate(best,mode)
    for run in range(8):
        a=BASE[:] if run%2==0 else best[:]
        score=evaluate(a,mode)
        for k in range(5500):
            h=a[:];i=rng.randrange(13);h[i]=rng.choice(OPTS[i])
            if rng.random()<.33:
                j=rng.randrange(13)
                if j!=i:h[j]=rng.choice(OPTS[j])
            if a==h:continue
            s=evaluate(h,mode)
            temp=(9 if mode=='B' else 7)*(.035**(k/5500))
            if s<score or rng.random()<math.exp((score-s)/temp): a,score=h,s
            if s<b:best,b=h,s
    return best,b
def inspect(x):
    factors=6.6*A
    d,o=stats(x); ages=[]
    for m in x:
        q,tw=lp(inds(m),40,integer=True)
        whole=np.rint(q).astype(int)
        assert np.max(np.abs(q-whole))<1e-5 and whole.sum()==round(tw)
        qstats=(6*A@whole)[list(inds(m))]
        assert int(qstats.min())>=40
        sol,opt=LPS[m]
        # Static arithmetic score milestones after passing all four gates. Not
        # win predictions: no NPC distribution, performance noise, or calendar.
        mat=6.6*A[list(inds(m))]
        milestone={}
        for target in (50,60,80):
            z=linprog(T,A_ub=-np.vstack([mat,mat.mean(0)]),b_ub=-np.array([40]*4+[target]),method='highs')
            assert z.success
            milestone[str(target)]=round(sum(z.x),5)
        ages.append({'q40WeeksNoGreatSuccess':round(tw),'expectedQ40WeeksLP':round(opt*40,4),'expectedQ1080WeeksLP':round(opt*1080,4),'examplePlanQ40NoGreatSuccess':{r[1]:int(y) for r,y in zip(rows,whole) if y>0},'exampleVectorQ40NoGreatSuccess':list(map(int,qstats)),'arithmeticMilestonesWithQ40WeeksLP':milestone,'expectedPlanQ40LP':{r[1]:round(y*40,5) for r,y in zip(rows,sol) if y>1e-7},'oneAcademyEligible':sum((A[list(inds(m))]>0).all(0).tolist())})
    ups={}
    for i,j in itertools.combinations(range(13),2):
        mm=x[i]|x[j]
        ups[f'{i+1}-{j+1}']={'targetUnionWeeksLPQ40':round(lp(inds(mm),40)[1],5),'extraWeeksAfterFirstQ40':round(40*TRANSFER[x[i],x[j]],5),'extraWeeksAfterSecondQ40':round(40*TRANSFER[x[j],x[i]],5)}
    worth=[]
    for r,a in zip(rows,factors.T):
        covers=[int(sum(a[list(inds(m))]>0)) for m in x]
        useful=sum(int(v>=2) for v in covers)
        alternative=sum(float(z)>1e-7 for z in [LPS[m][0][int(r[0])-1] for m in x])
        worth.append({'school':r[1],'covers2Plus':useful,'covers3':covers.count(3),'expectedSingleOptimalRouteCount':alternative,'coveredSlots':sum(covers)})
    U=sorted(ups,key=lambda k:ups[k]['targetUnionWeeksLPQ40'])
    mt=sum(a['targetUnionWeeksLPQ40'] for a in ups.values())/78
    strat=[]
    for nn in (1,2,3,4,13):
        best=None
        for ids in itertools.combinations(range(13),nn):
            mask_sum=0
            for i in ids:mask_sum|=x[i]
            z,w=lp(inds(mask_sum),40)
            if best is None or w<best[0]-1e-9: best=(w,ids,z,mask_sum)
        w,ids,z,mask_sum=best
        strat.append({'numberEvents':nn,'contestIndexes':[i+1 for i in ids],'uniqueStats':mask_sum.bit_count(),'weeksExpectedLPQ40':round(w,4),'examplePlan':{r[1]:round(y,5) for r,y in zip(rows,z) if y>1e-7}})
    def cost(order):return float(sum(TRANSFER[x[order[i]],x[order[(i+1)%13]]]+.5*TRANSFER[x[order[i]],x[order[(i+2)%13]]]+.25*TRANSFER[x[order[i]],x[order[(i+3)%13]]] for i in range(13))/13*40)
    std=list(range(13)); rng=random.Random(819)
    best=std[:]
    for _ in range(12000):
        h=best[:] if rng.random()<.85 else std[:]
        if h==std and rng.random()<.75:rng.shuffle(h)
        i,j=rng.sample(range(13),2);h[i],h[j]=h[j],h[i]
        if cost(h)<cost(best):best=h
    def early(order):
        # Lower bounds: first cycle/next cycles to obtain all required days by the contest date, study only.
        return [min(w for w in range(slot+1,101,13) if w>=ages[idx]['q40WeeksNoGreatSuccess']) for slot,idx in enumerate(order)]
    usage=sum((LPS[m][0]/LPS[m][1] for m in x),np.zeros(40))/13
    return {'peakLpWeekShare':{'school':rows[int(np.argmax(usage))][1],'share':round(float(max(usage)),7)},'statCounts':d,'overlapHistogram':o,'routes':ages,'schoolValue':worth,'pairs':ups,'meanUnionWeeksLPQ40':round(mt,5),'easiestPair':U[0],'hardestPair':U[-1],'specialization':strat,
            'ordering':{'currentTransferCostQ40':round(cost(std),5),'optimizedTransferCostQ40':round(cost(best),5),'currentFirstEligibleWeeksStudyOnly':early(std),'optimizedFirstEligibleWeeksStudyOnly':early(best),'suggestedContestIndices':[i+1 for i in best]}}
def main():
    bb,b=anneal('B');cc,c=anneal('C')
    # Independent deterministic seeded search witnesses validated under the same
    # theme, degree, overlap and actual-academy objective constraints.
    candidates={
        'B':list(map(mask,'LPSC OMCR LMFS LTBC OFSC LOMB LFTR BPSR OFTP LOPR FBCR MTSR MTBP'.split())),
        'C':list(map(mask,'LOPC OMPR LMFS OTBS FPSC LMBC LTCR BPSR MFTR LOSR OFBC MTSC FTBP'.split()))
    }
    for key,v in candidates.items():
        assert all(m in opts for m,opts in zip(v,OPTS))
        stats(v)
    witness_values={k:evaluate(v,k) for k,v in candidates.items()}
    if witness_values['B'] < b: bb,b=candidates['B'],witness_values['B']
    if witness_values['C'] < c: cc,c=candidates['C'],witness_values['C']
    portfolios={'A':BASE,'B':bb,'C':cc}
    titleRows={k:[[name,[NAMES[i] for i in inds(m)]] for name,m in zip(TITLES,v)] for k,v in portfolios.items()}
    (DIR/'contest-portfolio.mjs').write_text('// Reproduce from the sealed study table with contest-portfolio.py; title order is a comparison baseline, not the formal schedule.\nexport const PORTFOLIOS = '+json.dumps(titleRows,ensure_ascii=False,indent=2)+';\n')
    print('Portfolio inputs written; objectives:',b,c, flush=True)
    data={'stats':NAMES,'portfolios':titleRows,'objective':{'B':b,'C':c,'independentWitness':witness_values},'themeOptions':[{'name':title,'options':len(opts),'substitutions':t[3]} for title,opts,t in zip(TITLES,OPTS,THEMES)],'analysis':{k:inspect(v) for k,v in portfolios.items()}}
    (DIR/'contest-portfolio-results.json').write_text(json.dumps(data,ensure_ascii=False,indent=2,allow_nan=False)+'\n')
    print('Portfolio objectives:',b,c)
    for k,v in data['analysis'].items():
        print(k,v['statCounts'],v['overlapHistogram'],v['ordering'],v['meanUnionWeeksLPQ40'])
if __name__=='__main__':main()
