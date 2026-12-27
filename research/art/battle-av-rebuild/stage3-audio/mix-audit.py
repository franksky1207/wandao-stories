import os
"""Offline measured PCM mix of authorized existing project BGM and selected SFX.
Uses source library only; does not create an output audio mix or alter the music files.
Numbers are an isolated model, not actual browser or subjective listening.
"""
import pathlib,json,hashlib,subprocess,collections,math
import numpy as np
HERE=pathlib.Path(__file__).resolve().parent
ROOT=next(p for p in HERE.parents if (p/'assets/sound-effects/sound-index.json').is_file())
D=pathlib.Path(os.environ['WANDAO_STAGE3_AUDIO_WORK']).resolve()
idx=json.load(open(D/'index-fragment.json'));qa=json.load(open(D/'quality-audit.json'));sr=44100
cfg=json.load(open(D/'bgm-test/manifest.json'))
sound={s['id']:s for s in idx['sounds']}
get=lambda id:(D/'files'/pathlib.Path(sound[id]['path']).name) if id.startswith('AV-') else ROOT/sound[id]['path']
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def decode(p,duration=None):
 cmd=['ffmpeg','-v','error','-i',str(p),'-ac','1','-ar',str(sr)]
 if duration:cmd+=['-t',str(duration)]
 cmd+=['-f','f32le','pipe:1']
 return np.frombuffer(subprocess.check_output(cmd),dtype='<f4').astype(float)
clips={s['id']:decode(get(s['id'])) for s in idx['sounds']}
for id,a in clips.items():
 assert len(a)>0 and np.isfinite(a).all() and np.max(abs(a))<1, id
assert len(clips)==123
sourceBgms=[]
for kind in ('general','boss'):
 p=D/'bgm-test'/(kind+'.m4a')
 gp='assets/music/battle/'+kind+'/01.m4a'
 expected=next(m['sha256'] for m in cfg['items'] if m.get('path')==gp)
 assert sha(p)==expected
 sourceBgms.append({'category':kind,'path':gp,'source':'既有使用者專案Git blob 原檔，無另行網路取材','sha256':expected,'samplesUsedSec':3.0})
bgms={i['category']:decode(D/'bgm-test'/(i['category']+'.m4a'),3.0) for i in sourceBgms}
def amp(a):return float(np.max(abs(a))) if len(a) else 0
def rms(a):return float(np.sqrt(np.mean(a*a))) if len(a) else 0
def db(a):return round(20*math.log10(max(a,1e-10)),3)
# Linear bus-level explicit signal comparison. Model the original voice/merge contract, then verify output even before limiter.
# Use 16 materially distinct adopted clips, including all critical categories, no new artificial waveform.
low=[x for x in ['AV-METAL-FLIGHT','P-S01-b','P-S02-a','AV-ICE-IMPACT','AV-ARROW-HIT','AV-WATER-CAST','AV-ROCK-DROP','AV-FIRE-IMPACT','AV-CLOTH-WHIP','AV-EARTH-PULSE','AV-GAVEL-CAST','P-S06-b','AV-BOW-LAUNCH','S08-a','P-S09-b','AV-DIGITAL-CAST','AV-ROOT-RISE'] if x in clips]
important=['G06','S17-a','G03']
assert all(x in clips for x in important) and len(low)>=12
def perform(kind,speed,outcome,maxVoice,merge):
 length=3*sr;cut=.85;timeline=[];voices=[];recent={};accepted=0;merged=0;drops=0;evict=0;urgent=[];maxactive=0
 # Simulated authority timestamps for mixing only, not combat outcome or effect execution.
 total=80*speed
 for k in range(total):
  t=(k+.05)*(cut-.06)/total
  id=important[k%3] if k%23==0 else low[k%len(low)]
  p=0 if id=='G03' else 1 if id in important else 2
  timeline.append((t,id,p,k))
 for t,id,p,k in timeline:
  voices=[v for v in voices if v['end']>t]
  key=(id,k%3)
  if merge and p>0 and key in recent and t-recent[key]<.08:
   merged+=1
   if p==1:urgent.append({'event':k,'sound':id,'result':'merged by same source and position'})
   continue
  recent[key]=t
  if maxVoice is not None and len(voices)>=maxVoice:
   victim=max(voices,key=lambda v:(v['priority'],-v['end']))
   if victim['priority']>p:
    victim['end']=t;voices.remove(victim);evict+=1
   elif p>=2:
    drops+=1;continue
   else:
    # critical traffic can replace same-priority older signal without exceeding active capacity.
    victim=max(voices,key=lambda v:(v['priority'],-v['end']))
    victim['end']=t;voices.remove(victim);evict+=1
  v={'start':t,'id':id,'priority':p,'end':min(cut,t+len(clips[id])/sr)}
  voices.append(v);accepted+=1;maxactive=max(maxactive,len(voices))
  if p<=1:urgent.append({'event':k,'sound':id,'result':'played'})
  live.append(v)
 # explicit settlement clear at cut; BGM fade from cut, zero after .12 seconds, isolated terminal gain; no ordinary voice remains.
 bg=np.zeros(length);base=bgms[kind][:length];bg[:len(base)]=base*.7
 t=np.arange(length)/sr;bg*=np.where(t<cut,1,np.exp(-(t-cut)/.022));bg[t>=cut+.12]=0
 # current priority routing ducks BGM during important cues; only demonstrate conservative no-duck collision.
 sfx=np.zeros(length)
 for v in live:
  i=int(v['start']*sr);end=int(v['end']*sr);n=min(len(clips[v['id']]),end-i);gain=(.85 if v['priority']==0 else .69 if v['priority']==1 else .43)*.75*.4
  if n>0:sfx[i:i+n]+=clips[v['id']][:n]*gain
 cue='G04' if outcome=='win' else 'G05';i=int(cut*sr);z=np.zeros(length);n=min(length-i,len(clips[cue]));z[i:i+n]=clips[cue][:n]*.75*.92
 mixed=bg+sfx+z
 # Existing limiter threshold -7 dB ratio12, knee3. We do not equate this isolated analytical instantaneous ceiling to real WebAudio dynamics compressor.
 estimated=np.sign(mixed)*np.where(abs(mixed)<=10**(-7/20),abs(mixed),10**(-7/20)+(abs(mixed)-10**(-7/20))/12)
 st=int((cut+.12)*sr);en=min(length,i+n)
 return dict(bgm=kind,speed=speed,outcome=outcome,requested=total,played=accepted,merged=merged,dropped=drops,evicted=evict,maxactive=maxactive,importantEvents=urgent,sourceMixPeak=amp(mixed),sourceMixClipSamples=int(sum(abs(mixed)>=1)),analyticalLimitedPeak=amp(estimated),analyticalLimitedClipSamples=int(sum(abs(estimated)>=1)),terminalAfterFadeRmsDbfs=db(rms(z[st:en])),otherSfxAfterTerminalPeak=amp(sfx[i+1:]),bgmAfterFadePeak=amp(bg[st:]),terminalAfterFadePeak=amp(z[st:en]),soundCount=len(set(v['id'] for v in live)),terminalId=cue)
out=[]
for kind in bgms:
 for speed in [1,2,3,4]:
  for outcome in ['win','loss']:
   live=[];controlled=perform(kind,speed,outcome,16,True)
   live=[];uncontrolled=perform(kind,speed,outcome,None,False)
   assert controlled['maxactive']<=16 and controlled['otherSfxAfterTerminalPeak']==0 and controlled['bgmAfterFadePeak']==0 and controlled['analyticalLimitedClipSamples']==0
   out.append({'controlled':controlled,'unboundedComparison':{k:v for k,v in uncontrolled.items() if k not in ['importantEvents']}})
summary=dict(actualSFXFilesDecoded=len(clips),uniqueSelected=len(set(sha(get(x)) for x in clips)),actualProjectBGM=sourceBgms,cases=len(out),controlledMaxVoices=max(x['controlled']['maxactive'] for x in out),unboundedMaxVoices=max(x['unboundedComparison']['maxactive'] for x in out),controlledMaxRawPeak=max(x['controlled']['sourceMixPeak'] for x in out),unboundedMaxRawPeak=max(x['unboundedComparison']['sourceMixPeak'] for x in out),controlledRawClippedSamples=sum(x['controlled']['sourceMixClipSamples'] for x in out),unboundedRawClippedSamples=sum(x['unboundedComparison']['sourceMixClipSamples'] for x in out),controlledAnalyticalClippedSamples=sum(x['controlled']['analyticalLimitedClipSamples'] for x in out),controlledTerminalClearPass=all(x['controlled']['otherSfxAfterTerminalPeak']==0 and x['controlled']['bgmAfterFadePeak']==0 for x in out))
json.dump({'scope':'實際合法選用PCM音源與既有專案BGM真實解碼、隔離高密度數值混音；不等同WebAudio運行、權威戰鬥或人耳聽感。現有Chrome程式未裝可執行本體，第四階段實機瀏覽器接線需複驗。','summary':summary,'model':{'rate':'BGM以原速度；1–4僅增事件量，4仍為隔離分析非正式解鎖','authority':'生成隔離的可重現事件時間，不代表正式戰鬥機制；聲音來源全是真實專案素材','voices':'16限流＋同來源同位置80ms融合，壓力80–320事件／0.85s；終局清空其他聲道、高優先與BGM .12s淡出','limiter':'原bus增益保守不計遊戲的優先duck，先報原始線性混音，再用-7dB/12:1解析近似展示限流，非真正WebAudio壓縮器。'},'cases':out},open(D/'mix-evidence.json','w'),ensure_ascii=False,indent=2)
print(json.dumps(summary,ensure_ascii=False))
