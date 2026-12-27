"""Summarize exact saved evidence; never estimate unobserved wins/weeks."""
import argparse,collections,json,gzip,statistics
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('archive',type=Path);p.add_argument('--out',type=Path);a=p.parse_args()
raw=json.loads(gzip.decompress(a.archive.read_bytes()))
result={'status':'actual journal evidence only','sourceArchive':str(a.archive.name),'policyResults':{}}
for label,entry in raw['prefixes'].items():
    d=entry['files'];rows=d['results.jsonl'];dec=d['decisions.jsonl'];rmap={x['inputHash']:x for x in rows}
    wins=[];losses=[];holds=[];selected=[];uncertain=[]
    for j in dec:
        all_hash=j['comparisonInputHashes'];assert all(k in rmap for k in all_hash)
        if j['defer']:holds.append(j);continue
        r=rmap[j['inputHash']];assert r['authorityDigest']==j['authorityDigest'] and r['stage']==j['stage'] and r['seed']==j['attemptSeed'] and r['step']==j['step']
        selected.append(r)
        if j['outcome']=='win':
            assert r['outcome']=='win' and r['hp']>0 and r['counts']['planned']==r['counts']['killed']==r['counts']['spawned']
            wins.append(j)
        else:
            assert j['outcome'] in ('loss','timeout') and r['outcome']==j['outcome']
            losses.append(j)
        if j['referenceFlags']:uncertain.append(j)
    assert [x['stage'] for x in wins]==list(range(1,len(wins)+1))
    summary=d.get('summary.json') or {};life=summary.get('life')
    if life is not None:
        assert life['final']['trueProgress']==len(wins)
        assert life['firstClears']==[x['week'] for x in wins]
        assert life['final']['attemptCount']==len(wins)+len(losses)
    def build(x):
        p=x['player'];r=collections.Counter(p['ranks'].values());n=collections.Counter(p['nonCombatRanks'].values())
        return {'stage':x['stage'],'week':x['week'],'step':x['step'],'counts':x['counts'],'time':x['time'],'hp':x['hp'],'maxHp':x['maxHp'],'active':[r[i] for i in range(1,5)],'nonCombat':[n[i] for i in range(1,5)],'items':len(p['items']),'equipment':[{'kind':g['kind'],'tier':g['tier'],'rollQuality':[round(z['q'],6) for z in g['rolls']]} if g else None for g in p['equipment']],'inputHash':x['inputHash'],'authorityDigest':x['authorityDigest']}
    m=[1,5,25,50,75,100,125,150,175,190,195,198,200]
    metrics={'status':'full observation' if life is not None else 'partial prefix only','seed':d['meta.json']['seed'],'configHash':d['meta.json']['configHash'],'modelHash':d['meta.json']['modelHash'],'sourceHash':d['meta.json']['sourceHash'],'trueProgress':len(wins),'actualAttempts':len(wins)+len(losses),'losses':len(losses),'holds':len(holds),'lossDistribution':dict(collections.Counter(x['stage'] for x in losses)),'lossExamples':[{**{k:x[k] for k in ('stage','week','step','counts','time','hp','maxHp','outcome','inputHash','authorityDigest')},'active':len(x['player']['ranks'])} for x in losses[:12]],'holdStages':dict(collections.Counter(x['stage'] for x in holds)),'nonProgressFineFlagStages':dict(collections.Counter(x['stage'] for x in uncertain)),'firstClearMilestones':[build(x) for x in wins if x['stage'] in m],'latestTrueWin':build(wins[-1]) if wins else None,'gameplayTimeSecs':sum(x['time'] for x in selected),'allSimulationRows':len(rows),'exactReuseRows':sum(bool(x['reused']) for x in rows),'simulationByStep':dict(collections.Counter(str(x['step']) for x in rows)),'simulationCpuSecs':sum(x['cpuMs'] for x in rows if not x['reused'])/1000,'sumIndividualWallSecs':sum(x['wallMs'] for x in rows if not x['reused'])/1000,'processWallMsThisRun':summary.get('summary',{}).get('wallMs')}
    if life is not None:
        metrics['observationEnd']={k:life['final'][k] for k in ('week','chapter','combatLevelCounts','nonCombatLevelCounts','artifactActive','crafted','washes','look','home','realHours','gameBattleSeconds','attemptCount','trueProgress')}
    result['policyResults'][label]=metrics
if a.out:a.out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:{l:v[l] for l in ('status','trueProgress','losses','holds','allSimulationRows','simulationCpuSecs')} for k,v in result['policyResults'].items()}))
