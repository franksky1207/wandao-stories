import os
import pathlib, json,zipfile,subprocess,hashlib,wave,math,collections,re,sys
import numpy as np
from scipy.signal import butter,sosfilt
HERE=pathlib.Path(__file__).resolve().parent
ROOT=next(p for p in HERE.parents if (p/'assets/sound-effects/sound-index.json').is_file())
D=pathlib.Path(os.environ['WANDAO_STAGE3_AUDIO_WORK']).resolve()
SOURCEDIR=pathlib.Path(os.environ['WANDAO_STAGE3_AUDIO_SOURCES']).resolve()
OUT=D/'files';OUT.mkdir(exist_ok=True)
RDIR=ROOT/'research/art/battle-av-rebuild'
req=json.load(open(RDIR/'audio-requirements.json'))['sounds']
effects=json.load(open(RDIR/'effects.json'))['rows']
old=json.load(open(ROOT/'assets/sound-effects/sound-index.json'))['sounds']
proto=json.load(open(ROOT/'assets/sound-effects/prototype/prototype-index.json'))['sounds']
prov2=json.load(open(RDIR/'audio-prototype-evidence.json'))
archive={k:v for row in prov2['inputArchives'] for k,v in row.items()}
aliases={'r':'rpg-rubber','x':'rubber100','a':'rpg-artistic','k':'kenney-rpg','s':'sword','c':'clash'}
# names in stage2 evidence are key labels sword/clash/art/rpg/100/ken/electric/...; source archive identification uses actual file, not aliases.
filekeys={pathlib.Path(v['file']).stem:k for k,v in archive.items()}
for v in archive.values():
 p=SOURCEDIR/v['file']; assert p.exists(),p; assert hashlib.sha256(p.read_bytes()).hexdigest()==v['sha256'], p
sr=44100
sha=lambda b:hashlib.sha256(b).hexdigest()
def read_sound(data):
 out=subprocess.run(['ffmpeg','-v','error','-i','pipe:0','-ac','1','-ar',str(sr),'-f','f32le','pipe:1'],input=data,stdout=subprocess.PIPE,check=True)
 return np.frombuffer(out.stdout,dtype='<f4').astype(np.float64)
def stat(x):
 peak=float(np.max(np.abs(x))) if len(x) else 0
 blocks=np.array([np.sqrt(np.mean(x[i:i+882]**2)) for i in range(0,len(x),882)]); th=max(.001,peak*.075); active=blocks[blocks>th]
 active_rms=float(np.sqrt(np.mean(active**2))) if len(active) else 0
 nz=np.flatnonzero(np.abs(x)>max(.0005,peak*.015))
 sp=np.abs(np.fft.rfft(x*np.hanning(len(x)))) if len(x)>2 else np.array([0.])
 f=np.fft.rfftfreq(len(x),1/sr) if len(x)>2 else np.array([0.])
 db=lambda v:round(20*math.log10(max(v,1e-12)),3)
 band={}
 power=sp**2
 for lo,hi in [(0,250),(250,1000),(1000,4000),(4000,12000),(12000,22051)]:band[f'{lo}-{hi}']=round(float(power[(f>=lo)&(f<hi)].sum()/max(power.sum(),1e-20)),5)
 return dict(duration=round(len(x)/sr,6),peak=round(peak,7),peakDbfs=db(peak),rmsDbfs=db(float(np.sqrt(np.mean(x*x)))),activeRmsDbfs=db(active_rms),activeRms=active_rms,activeFraction=round(float(len(active)/max(1,len(blocks))),4),leadingSilence=round(nz[0]/sr,5) if len(nz) else len(x)/sr,trailingSilence=round((len(x)-1-nz[-1])/sr,5) if len(nz) else len(x)/sr,clippedSamples=int(np.sum(np.abs(x)>=.9999)),centroidHz=round(float((f*sp).sum()/max(sp.sum(),1e-20)),2),frequencyBands=band,headSample=round(float(x[0]),6),tailSample=round(float(x[-1]),6))
def clean(x,cap):
 peak=max(np.max(np.abs(x)),.0001)
 q=np.where(np.abs(x)>peak*.025)[0]
 if len(q):x=x[max(0,q[0]-int(.012*sr)):min(len(x),q[-1]+int(.035*sr))]
 x=x[:int(cap*sr)].copy(); assert len(x)>100
 x=sosfilt(butter(2,38,fs=sr,btype='highpass',output='sos'),x)
 fadein=min(int(.004*sr),len(x)//2);fadeout=min(int(.024*sr),len(x)//2)
 x[:fadein]*=np.linspace(0,1,fadein); x[-fadeout:]*=np.linspace(1,0,fadeout)
 return x
def gainnorm(x,target=.15,ceiling=.86):
 z=stat(x);g=min(ceiling/max(z['peak'],.001),target/max(z['activeRms'],.001),20)
 return x*g,round(g,7)
ZCACHE={}
def src(label):
 k,n=label.split(':',1)
 if k=='b':
  # Verified original source pages: BigSoundBank / Joseph SARDIN (CC0); isolate one documented event only.
  manifest=json.load(open(D/'supplemental-source-files.json'))
  item=manifest[n]
  blob=(SOURCEDIR/item['file']).read_bytes();assert sha(blob)==item['sha256']
  wave0=read_sound(blob);lo,hi=item['isolatedSourceSeconds'];x=wave0[int(lo*sr):int(hi*sr)]
  return x,dict(archive=None,sourceTitle=item['title'],sourceSHA256=item['sha256'],sourceBytes=len(blob),author=item['author'],pageURL=item['pageURL'],downloadURL=item['downloadURL'],license='CC0-1.0',licenseURL='https://creativecommons.org/publicdomain/zero/1.0/',isolatedSourceSeconds=item['isolatedSourceSeconds'],sourcePeakEvidence=item['sourcePeakEvidence'])

 if k=='r':name=n
 elif k=='x':name='sfx100v2_'+n
 elif k=='k':name='OGG/'+n
 elif k=='a':name='RPG Sound Pack/'+n
 elif k=='s':name='sword - StarNinjas/'+n
 else:name=n
 filekey=filekeys[aliases[k]]; ar=archive[filekey]
 if filekey not in ZCACHE: ZCACHE[filekey]=zipfile.ZipFile(SOURCEDIR/ar['file'])
 b=ZCACHE[filekey].read(name)
 return read_sound(b),dict(archive=ar['file'],archiveSHA256=ar['sha256'],sourceTitle=name,sourceSHA256=sha(b),sourceBytes=len(b),author=ar['author'],pageURL=ar['pageURL'],downloadURL=ar['downloadURL'],license='CC0-1.0',licenseURL='https://creativecommons.org/publicdomain/zero/1.0/')
all0={s['id']:s for s in old+proto}
oldstats={}
for id,r in all0.items():
 b=(ROOT/r['path']).read_bytes()
 if r.get('sha256'): assert sha(b)==r['sha256']
 oldstats[id]=dict(sha256=sha(b),bytes=len(b),pcm=stat(read_sound(b)))
groups=collections.defaultdict(list)
for r in req:
 p=r['id'].split('-');k='global' if p[1]=='global' else '-'.join(p[1:3]);groups[k].append(r['id'])
plan={}
for l in open(D/'requirement-selection.tsv'):
 k,*v=l.split()
 assert len(groups[k])==len(v),(k,len(groups[k]),len(v))
 plan.update(zip(groups[k],v))
assert len(plan)==369
recipes={}; alias_map={}
for l in open(D/'recipes.tsv'):
 if l.startswith('#') or not l.strip():continue
 k,ali,source,cap,layer,note=l.strip().split('|')
 recipes[k]=dict(aliases=ali.split(','),source=source,maxDuration=float(cap),layer=layer,note=note)
 for name in ali.split(','):
  assert name not in alias_map,name;alias_map[name]=k
selected=collections.Counter(alias_map[v] for v in plan.values())
assets={};source_details={}
allhash={v['sha256']:k for k,v in oldstats.items()}
for k,rec in recipes.items():
 if k not in selected:continue
 if rec['source'].startswith('='):
  id=rec['source'][1:];m=all0[id];p=oldstats[id]
  entry={**m,'sha256':p['sha256'],'bytes':p['bytes'],'duration':p['pcm']['duration'],'license':m.get('license','專案原創；無第三方取樣')}
  entry['formalSource']='原42正式音效' if id in {x['id'] for x in old} else '第二階段候選原檔'
  assets[k]=entry
  source_details[k]={'selection':'直接引用既有精確SHA，不重複儲存','source':entry['formalSource'],'sha256':p['sha256'],'technical':p['pcm'],'note':rec['note']}
 else:
  x,provenance=src(rec['source']); x=clean(x,rec['maxDuration']); x,g=gainnorm(x,.15,.84)
  inclusion=[dict(**provenance,role='main material',cap=rec['maxDuration'],normalizationGain=g,offsetSeconds=0)]
  if rec['layer']:
   # label is archive-char:member:cap:offset; no arbitrary pitch for artificial variant.
   label,lim,offset=rec['layer'].rsplit(':',2); lim,offset=float(lim),float(offset); z,prov=src(label); z=clean(z,lim); z,g2=gainnorm(z,.09,.5); off=int(offset*sr)
   mixed=np.zeros(min(int(rec['maxDuration']*sr),max(len(x),off+len(z))))
   mixed[:min(len(x),len(mixed))]+=x[:len(mixed)]
   take=min(len(mixed)-off,len(z))
   if take>0:mixed[off:off+take]+=z[:take]
   x=mixed;inclusion.append(dict(**prov,role='second material/transient',cap=lim,normalizationGain=g2,offsetSeconds=offset))
  x,gain=gainnorm(x,.139,.84)
  nf=min(int(.025*sr),len(x)//2);x[-nf:]*=np.linspace(1,0,nf);x[0]=0;x[-1]=0
  pcm=np.round(np.clip(x,-.98,.98)*32767).astype('<i2');p=OUT/(k+'.wav')
  with wave.open(str(p),'wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(sr);f.writeframes(pcm.tobytes())
  h=sha(p.read_bytes());m=stat(pcm.astype(float)/32768)
  if h in allhash:
   # only exact byte reuse of committed old/prototype counterpart or previously produced file.
   id=allhash[h]
   if id in all0:
    assets[k]={**all0[id],**{i:oldstats[id][i] for i in ['sha256','bytes']}}
   else:assets[k]=next(y for y in assets.values() if y['id']==id)
   p.unlink()
   source_details[k]={'selection':'完全相同SHA去重','target':assets[k]['id'],'source':inclusion,'technical':m,'note':rec['note']}
  else:
   id='AV-'+k.upper();allhash[h]=id
   entry=dict(id=id,family=id,name=k.replace('-',' '),path='assets/sound-effects/rebuild/'+p.name,duration=m['duration'],priority=2,sha256=h,bytes=p.stat().st_size,license='CC0-1.0',sourceLabel=' / '.join(dict.fromkeys(i['author'] for i in inclusion)),manifestId='sfx-rebuild-'+k)
   assets[k]=entry;source_details[k]={'selection':'合法CC0加工／分層，位元不重複','source':inclusion,'technical':m,'format':'44100Hz mono PCM16 WAV','gainAfterMix':gain,'note':rec['note']}
 if len(assets)%20==0:print('built recipes',len(assets),flush=True)
# complete selection with materials and actual source; all 42 old/new assessed same PCM workflow.
usedids={s['id'] for s in assets.values()}
decisions=[]
for r in req:
 k=alias_map[plan[r['id']]]; a=assets[k]; details=source_details[k]
 reuse='同材質同用途共用' if selected[k]>1 else '獨立語義音響'
 suffix=r['id'].split('-')[-1]
 decisions.append({'requirementId':r['id'],'name':r['name'],'effects':r['effect_ids'],'materialRecipe':k,'aliases':recipes[k]['aliases'],'soundIds':[a['id']],'sourceAssessment':{'layer1-existingMaterial': '已逐項與84個舊／原型聲進行同尺度PCM核驗；若 exact 材質及語義合適便直接承接，否則查來源或混音。','layer2-sourceReuse':details['selection'],'layer3-legalEditAndMix': '已合法取得來源包、核對SHA、按實際素材截段／去首尾／高通及峰值、必要時混入第二不同材質；不以每階音高變化硬湊。' if 'source' in details and isinstance(details['source'],list) else '既有檔案不重新有損加工。','layer4-newCreation':'本需求有合適現成/既有音色的可驗證工程選擇，不增不必要創作。'+(' 真正素材（例如冰、弓弦、法槌等）取得後可在第四階段聽辨擇優。' if '代理' in recipes[k]['note'] else '')},'decisionReason':reuse+'；'+recipes[k]['note'],'adoptionLevel':'技術/語義採用候選；聽感未裁決','triggerContract':r['trigger'],'sourceCandidateIds':r.get('source_candidate_ids',[]),'sharedRecipeUseCount':selected[k]})
# explicit event roles per requirement and segments. Mapping reads formal stage1 matrix; prevents hit at cast and fake heal/control.
reqmap={r['requirementId']:r for r in decisions}
def role(id):
 if '-global-' in id:return 'global'
 suffix=id.split('-',3)[-1].lower()
 if suffix.startswith('heal'):return 'heal'
 if suffix in ['contact','hit','impact','shatter','drop-burst','finisher','blast','closing','stun','shard','core','tick','venom','dot','mergeimpact','palmseal','pounce','sametarget0','sametarget1','sametarget2','sametarget3','collapse','pressure','wallmerge','endingimpact','finishingpalm','gavel','gavel-shock','chalk-hit']:return 'hit'
 if suffix in ['cast','launch','summonentry','entry','place','slide','rise','draw','drop','brand','mark','charge','projectile']:return 'start'
 if suffix in ['exit','summonexit','end','flameend','hero-end','tail','closingword']:return 'endOrSegment'
 if suffix in ['bind','stun','push','retarget','gavel-push','arch-push']:return 'controlOrSegment'
 if '-D-' in id:return 'itemTrigger'
 return 'segment'
def binding(id,phase,force=None):
 if id not in reqmap:raise KeyError(id)
 d=reqmap[id]
 return {'requirementId':id,'soundIds':d['soundIds'],'role':force or role(id),'phase':phase,'guard':'合法權威事件；真傷／療效／接受控場才播對應接觸音；未中/無靶/拒控不得假造。'}
mapping=[]
for e in effects:
 segs=[];seq=[]
 for x in e.get('segments',[]):
  fam=x['eventFamily'];kind=x['kind'];ls=[]
  for a in x.get('audio',[]):
   r=role(a)
   if fam=='heal': r='heal'
   elif fam=='control':r='control'
   elif kind.lower() in ['summonentry']:r='spawn'
   elif kind.lower() in ['summonexit']:r='segmentOrSummonEnd'
   elif fam=='T':r='hit'
   elif r=='hit':r='hit'
   elif r=='endOrSegment':r='segment'
   elif r=='controlOrSegment':r='control' if fam=='control' else 'segment'
   else:r='segment'
   ls.append(binding(a,kind,r))
  segs.append({'segmentIndex':x['index'],'kind':kind,'eventFamily':fam,'bindings':ls})
 for x in e.get('sequence',[]):
  phase=x['event'];bindings=[]
  for a in x.get('audio',[]):
   rr=None
   if phase=='cast':rr='cast'
   elif e['id'].endswith('D') and not e.get('segments'):rr='itemTrigger'
   elif phase=='control':rr='control'
   elif '合法目標轉向' in phase:rr='retarget'
   bindings.append(binding(a,phase,rr))
  seq.append({'event':phase,'phase':x.get('phase'),'bindings':bindings})
 mapping.append({'effectId':e['id'],'name':e['name'],'formalGuard':e['guard'],'cast':[] if not seq else [j for x in seq if x['event']=='cast' for j in x['bindings']], 'segments':segs,'sequence':seq,'guard':'以現有權威事件與合法來源觸發，不由畫面或音訊回推戰鬥。未命中、無效治療、控免及不存在召喚不得播放相應成效音。'})
assert len(mapping)==296
declared={x['requirementId'] for d in mapping for s in d['segments']+d['sequence'] for x in s['bindings']}
globals=[r for r in decisions if r['requirementId'].startswith('au-global-')]
unreferenced=sorted(set(reqmap)-declared-{r['requirementId'] for r in globals})
# ensure declared per requirement actual effect_ids; research may have optional or reserved requirement not linked in segments. attach explicit fallback context, not trigger automatically.
for id in unreferenced:
 d=reqmap[id]
 for fx in d['effects']:
  row=next((x for x in mapping if x['effectId']==fx),None)
  if row:row.setdefault('reservedNeed',[]).append({'requirementId':id,'soundIds':d['soundIds'],'role':role(id),'guard':'需權威事件合法觸發；原研究未明確給出事件索引，不自動播放。'})
# old/prototype pair full equivalent technical metrics and choice
pairassess=[]
oldids=set(x['id'] for x in old)
for o in old:
 id=o['id'];p='P-'+id
 used_old=id in usedids;used_proto=p in usedids
 reason='兩檔均完成同樣PCM技術檢查，無主觀聽感能力。'
 if used_old and used_proto:reason+='兩個皆有合適、不同語義用途，保留各自相符的材質。'
 elif used_old:reason+='原版符合短提示或特定既有聲型，不為更新而改；新聲仍保留待第四階段評估。'
 elif used_proto:reason+='實取候選的材質來源與目前需求較直接匹配；舊聲留至第四階段。'
 else:reason+='未選作本輪需求的主音或材料，保留原/候選待最終選擇；不硬套配額。'
 if id in ['G04','G05']:reason+=' 使用者稱原勝敗聲不錯，保留最高優先結算原檔；此非永遠鎖死。'
 pairassess.append({'oldId':id,'prototypeId':p,'old':oldstats[id],'prototype':oldstats[p],'technicalGain':{'old':min(.85/max(oldstats[id]['pcm']['peak'],.001),.12/max(oldstats[id]['pcm']['activeRms'],.001)),'prototype':min(.85/max(oldstats[p]['pcm']['peak'],.001),.12/max(oldstats[p]['pcm']['activeRms'],.001))},'adoptedOld':used_old,'adoptedPrototype':used_proto,'reason':reason})
# unique returned files by ID. include new manifest-compatible record. no path duplicates.
unq={}
for k,s in assets.items():unq[s['id']]=s
new=[s for s in unq.values() if s['id'].startswith('AV-')]
DUMP=lambda name,d:(D/name).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
DUMP('index-fragment.json',{'schemaVersion':1,'status':'第三階段音訊技術採用候選，源音不含新增音樂；第四階段正式接線/人耳評估及清理。','sounds':list(unq.values()),'newSounds':new,'reuseIds':[s['id'] for s in unq.values() if not s['id'].startswith('AV-')],'globalBindings':globals,'counts':{'requirements':369,'effectRows':296,'uniqueFiles':len(unq),'new':len(new),'oldReused':sum(x in oldids for x in unq),'prototypeReused':sum(x.startswith('P-') for x in unq),'newBytes':sum(x['bytes'] for x in new)}})
DUMP('requirement-decisions.json',{'status':'逐項四層評估；聲音技術/語義候選，不宣稱主觀聽感','rows':decisions,'summary':{'total':len(decisions),'recipesUsed':len(assets),'uniqueReferencedFiles':len(unq),'shared':sum(v>1 for v in selected.values()),'reservedNeed':unreferenced}})
DUMP('effect-audio-map.json',{'status':'296權威事件映射候選，僅呈現，不改正式機制；第四階段接線必須核對事件合法性。','rows':mapping,'global':globals,'coverage':{'effects':len(mapping),'segments':sum(len(r['segments']) for r in mapping),'allNeeds':len(reqmap),'directReferencedNeeds':len(declared),'globalNeeds':len(globals),'reservedNeeds':len(unreferenced),'reservedNeedIds':unreferenced}})
DUMP('source-evidence.json',{'supplementalSources':json.load(open(D/'supplemental-source-files.json')) if (D/'supplemental-source-files.json').exists() else {},'status':'全部取材源包SHA與第2階段一致；實際來源合法CC0與加工資料，候選源音非主觀聽感。','sourceArchives':list(archive.values()),'recipes':source_details,'oldPrototypePairs':pairassess,'technicalComparison':{'old':42,'prototype':42,'sameMeasurement':True,'humanListening':False,'limitations':['來源未提供單個實檔授權者已在第二階段記錄原作者原頁明示CC0；取材SHA一致。','外部來源尺寸未定時以用途中短片段提供候選；原始未用檔不進正式庫。','本輪音源、候選與正式舊聲都未宣稱人耳美學驗收；只做客觀/語義選擇及可重現混音。']}})
print('summary',len(assets),len(unq),len(new),sum(x['bytes'] for x in new),'old',sum(x in oldids for x in unq),'proto',sum(x.startswith('P-') for x in unq),'unreferenced',unreferenced)
