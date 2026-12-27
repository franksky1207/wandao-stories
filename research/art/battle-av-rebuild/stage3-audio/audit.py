import os
import pathlib,json,hashlib,collections,wave
HERE=pathlib.Path(__file__).resolve().parent
ROOT=next(p for p in HERE.parents if (p/'assets/sound-effects/sound-index.json').is_file())
D=pathlib.Path(os.environ['WANDAO_STAGE3_AUDIO_WORK']).resolve()
load=lambda f:json.load(open(D/f))
idx=load('index-fragment.json');source=load('source-evidence.json');req=load('requirement-decisions.json');mapping=load('effect-audio-map.json')
SHA=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def tech(s):
 q=s['pcm'] if 'pcm' in s else s
 failures=[];observations=[]
 if q['duration']<.035 or q['duration']>5:failures.append('短效時長超出0.035–5秒檢查窗')
 if q['peakDbfs']<-30 or q['peakDbfs']>-.01:failures.append('峰值過低或等於滿刻度')
 if q['clippedSamples']>0:failures.append('輸出滿刻度樣本')
 if q['leadingSilence']>.08:observations.append('起始靜音偏長，需盡量貼合實際事件')
 if q['trailingSilence']>.1:observations.append('衰減尾段較長，需在第四階段確認音色自然')
 if q['activeFraction']<.15:observations.append('短瞬態／低活動比率；非缺陷，節點需密度混音')
 if q['activeRmsDbfs']<-25:observations.append('短效音量低於-25dBFS活動RMS，情境中比較聽辨')
 if failures:return 'C',failures+observations
 return ('B' if observations else 'A'),observations
recipe_grade={}
for k,s in source['recipes'].items():
 t,obs=tech(s['technical'])
 note=s['note']
 context='B' if any(x in note for x in ['代理','候選','較長','未','無人聲','不帶人聲','非冰實錄']) else 'A'
 # This is source-material/semantic fit not an audible quality rating.
 recipe_grade[k]={'technicalGrade':t,'semanticScenarioGrade':context,'technicalNotes':obs,'contextEvidence':note,'scope':'技術及來源/語義分級；未人耳聽辨，不用此分級冒稱美術主觀A級。'}
pairgrades=[]
for p in source['oldPrototypePairs']:
 o,ob=tech(p['old']);n,nb=tech(p['prototype'])
 pairgrades.append({'oldId':p['oldId'],'prototypeId':p['prototypeId'],'oldGrade':o,'oldNotes':ob,'prototypeGrade':n,'prototypeNotes':nb,'sourceMaterialComparison':p['reason'],'adoptedOld':p['adoptedOld'],'adoptedPrototype':p['adoptedPrototype'],'oldMeasurements':p['old'],'prototypeMeasurements':p['prototype'],'equalGain':p['technicalGain']})
file_report=[]
reqBySound=collections.defaultdict(list)
for r in req['rows']:
 for sid in r['soundIds']:reqBySound[sid].append(r['requirementId'])
for f in idx['sounds']:
 p=(D/'files'/pathlib.Path(f['path']).name) if f['id'].startswith('AV-') else ROOT/f['path']
 assert p.is_file() and SHA(p)==f['sha256'] and p.stat().st_size==f['bytes'],f
 # map every file to recipe and grade
 recipes=[r['materialRecipe'] for r in req['rows'] if f['id'] in r['soundIds']]
 grades=[recipe_grade[k] for k in set(recipes)]
 g=max((x['technicalGrade'] for x in grades),key=lambda k:'ABCD'.index(k))
 context=max((x['semanticScenarioGrade'] for x in grades),key=lambda k:'ABCD'.index(k))
 file_report.append({'id':f['id'],'path':f['path'],'sha256':f['sha256'],'bytes':f['bytes'],'technicalGrade':g,'semanticScenarioGrade':context,'requirements':reqBySound[f['id']],'grades':grades,'exactUnmodifiedReference':not f['id'].startswith('AV-')})
assert len(mapping['rows'])==296 and sum(len(x['segments']) for x in mapping['rows'])==829
assert len(req['rows'])==369 and len(file_report)==123
summary={'filesGrade':dict(collections.Counter(x['technicalGrade'] for x in file_report)),'filesSemanticGrade':dict(collections.Counter(x['semanticScenarioGrade'] for x in file_report)),'existing42Grade':dict(collections.Counter(x['oldGrade'] for x in pairgrades)),'prototype42Grade':dict(collections.Counter(x['prototypeGrade'] for x in pairgrades)),'newCount':len(idx['newSounds']),'exactOld':sum(x['exactUnmodifiedReference'] and not x['id'].startswith('P-') for x in file_report),'exactPrototype':sum(x['exactUnmodifiedReference'] and x['id'].startswith('P-') for x in file_report),'effectRows':296,'segments':829,'requirements':369}
assert not any(x['technicalGrade'] in ['C','D'] for x in file_report),summary
json.dump({'criteria':['A：可解碼，長度合理，沒有輸出削波且無需額外技術說明。B：可使用但尾段、極短瞬態、活動比率、聲量或來源語義代理需混音/情境注意。C：重大技術錯誤先修正及重驗，禁止採用。D：無法解碼/缺失/授權不明，禁止採用。','情境分級A/B僅表示來源與技能材質、播放階段的語義合理，不是人耳音質美學評等。所有人耳擇優仍待真實遊戲。','舊42與第二階段候選42：同樣44.1kHz PCM解碼分析、峰值/短窗RMS/頻帶/首尾與輸出削波，A/B等活動RMS增益不保證主觀均等。','精確SHA引用現有47個音效，沒有重複存正式候選，先保留未採舊/候選至第4階段引用清理。'], 'summary':summary,'files':file_report,'oldPrototypePairs':pairgrades,'recipes':recipe_grade},open(D/'quality-audit.json','w'),indent=2,ensure_ascii=False)
print(summary)
