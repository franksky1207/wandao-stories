import json,statistics as st
from pathlib import Path
from collections import defaultdict
D=Path(__file__).resolve().parent
d=json.loads((D/'evidence-index.json').read_text()); pairs=d['pairs']; vs=['v3c-195-alternative','endgame-A-high-p1','endgame-B-extreme-p1','endgame-C-ultimate-p1']; name=dict(zip(vs,['原配置','A','B','C']))
def outcome(x):
 if x['materialOutcomeUnresolved']:return '未決'
 return '勝' if x['rows'][1]['result']=='win' else '敗'
def fmt(x):
 r=x['rows'][1]; out='勝' if r['result']=='win' else '敗'
 if x['materialOutcomeUnresolved']:out+='*'
 return f"{out}{r['time']:.1f}s／{r['minHp']/r['maxHp']*100:.1f}%"
def median(a):return f'{st.median(a):.1f}' if a else '—'
t=['## 四品質｜三個配對種子（2720、2721、2722）','', '各方案每品質3個真實輸入，非母體勝率；下表勝／敗／未決採0.0125與必要0.00625勝敗及擊倒方向一致性。時間與血線使用同一0.0125主步，不混用精度；勝場耗時中位含主步勝但精度未決者，故只作描述，非正式排名。最低血線含敗局0；承傷/治療包含敗局截尾，不宜直接當同等工作負荷下的性能。原配置基準3E四種子另有完整歷史表。','', '|方案|品質|勝／敗／未決|主步勝場秒數中位|最低血線中位%|承傷／實療中位|','|---|---|---:|---:|---:|---:|']
for v in vs[1:]:
 for q in ('ordinary','reasonable','high','theory'):
  x=[p for p in pairs if p['version']==v and p['stage']==200 and p['build'].startswith('Q-'+q)]
  assert len(x)==3
  r=[p['rows'][1] for p in x]; o=[outcome(p) for p in x]; t.append(f"|{name[v]}|{q}|{o.count('勝')}／{o.count('敗')}／{o.count('未決')}|{median([a['time'] for a in r if a['result']=='win'])}|{median([100*a['minHp']/a['maxHp'] for a in r])}|{median([a['received'] for a in r])}／{median([a['healed'] for a in r])}|")
t+=['','## 養成與歷史真首通反事實（單場，不授予通關）','','0.0125 主步結果／最低生命比例，*為兩細步勝敗或重要生成擊殺不一致，保留未決。配對指紋與細步全部在證據包。','','|合法來源／種子|A|B|C|','|---|---|---|---|']
for build,seed in [('career-balanced-316',1898082361),('career-casual-479',3019845483),('G-balanced-2026122702-260',2026122720),('G-balanced-2026122702-390',2026122720),('G-balanced-2026122702-520',2026122720),('G-balanced-2026122702-780',2026122720),('G-casual-2026122701-520',2026122720),('G-casual-2026122701-780',2026122720)]:
 t.append('|'+build+'／'+str(seed)+'|'+'|'.join(fmt(next(p for p in pairs if p['version']==v and p['stage']==200 and p['build']==build and p['seed']==seed)) for v in vs[1:])+'|')
t+=['','既有真首通種子與舊法定build精確復用本身作新情境輸入，舊通關結果不搬移。原316週均衡真勝74.06秒（.00625），原479週隨興真勝44.73秒（.0125）；上表是其新數值反事實。','','## 曲線代表性完整戰鬥','','各格格式與前表相同；較高週次為實際合法快照而非真通關。','','|關／合法快照|A|B|C|','|---|---|---|---|']
for stage,week in [(50,52),(100,104),(124,156),(135,156),(135,260),(150,260),(175,260),(190,390),(195,390),(199,390)]:
 b=f'G-balanced-2026122701-{week}'
 t.append(f'|{stage}／{week}週|'+'|'.join(fmt(next(p for p in pairs if p['version']==v and p['stage']==stage and p['build']==b)) for v in vs[1:])+'|')
for stage,week in [(75,44),(125,71),(175,241),(199,266)]:
 b=f'career-balanced-{week}-s{stage}'
 t.append(f'|{stage}／原真首通{week}週|'+'|'.join(fmt(next(p for p in pairs if p['version']==v and p['stage']==stage and p['build']==b)) for v in vs[1:])+'|')
t+=['','## 精度未決（勝敗／擊殺／生成）','','|方案|關|build|seed|0.025→0.0125→0.00625|主要旗標|','|---|---:|---|---:|---|---|']
for p in pairs:
 if p['materialOutcomeUnresolved']:
  t.append(f"|{name[p['version']]}|{p['stage']}|{p['build']}|{p['seed']}|"+'→'.join(r['result']+f"({r['killed']}/{r['planned']})" for r in p['rows'])+'|'+','.join(p['referenceFlags'])+'|')
(D/'comparison-tables.md').write_text('\n'.join(t)+'\n')
