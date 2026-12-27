import argparse,pathlib,json,zipfile,subprocess,hashlib,wave,math,numpy as np
from scipy.signal import resample_poly,butter,sosfilt
ap=argparse.ArgumentParser(description='Build isolated, unadopted AV prototype candidates from separately acquired CC0 source files. Never replaces the original battle SFX.')
ap.add_argument('--sources',required=True,type=pathlib.Path,help='directory of verified source archives/files; see research evidence for exact URLs and hashes')
ap.add_argument('--root',type=pathlib.Path,default=pathlib.Path(__file__).resolve().parents[1])
a=ap.parse_args()
P=a.sources.resolve()
ROOT=a.root.resolve()
OUT=ROOT/'assets/sound-effects/prototype'
OUT.mkdir(exist_ok=True)
sources={
'sword':('sword.zip','StarNinjas','https://opengameart.org/content/20-sword-sound-effects-attacks-and-clashes','https://opengameart.org/sites/default/files/sword_-_starninjas.zip'),
'clash':('clash.zip','StarNinjas','https://opengameart.org/content/20-sword-sound-effects-attacks-and-clashes','https://opengameart.org/sites/default/files/sword_clash_-_starninjas_0.zip'),
'art':('rpg-artistic.zip','artisticdude','https://opengameart.org/content/rpg-sound-pack','https://opengameart.org/sites/default/files/rpg_sound_pack.zip'),
'rpg':('rpg-rubber.zip','rubberduck','https://opengameart.org/content/80-cc0-rpg-sfx','https://opengameart.org/sites/default/files/80-CC0-RPG-SFX_0.zip'),
'100':('rubber100.zip','rubberduck','https://opengameart.org/content/100-cc0-sfx-2','https://opengameart.org/sites/default/files/sfx_100_v2.zip'),
'ken':('kenney-rpg.zip','Kenney','https://opengameart.org/content/50-rpg-sound-effects','https://opengameart.org/sites/default/files/RPGsounds_Kenney.zip'),
'electric':('electric-hit.wav','faxcorp','https://opengameart.org/content/electricity-game-sound-pack','https://opengameart.org/sites/default/files/hit.wav'),
'teleport':('teleport.wav','faxcorp','https://opengameart.org/content/electricity-game-sound-pack','https://opengameart.org/sites/default/files/teleport_1.wav'),
'shield':('shieldhit.wav','faxcorp','https://opengameart.org/content/electricity-game-sound-pack','https://opengameart.org/sites/default/files/shieldhit.wav'),
}
SR=44100
sha=lambda b:hashlib.sha256(b).hexdigest()
def raw(key,name):
 file,author,url,download=sources[key]; data=(P/file).read_bytes()
 if file.endswith('.zip'):
  with zipfile.ZipFile(P/file) as z: b=z.read(name)
 else:
  assert not name or name==file,(key,name);b=data;name=file
 return b,dict(author=author,pageURL=url,downloadURL=download,archive=file,archiveSHA256=sha(data),originalName=name,originalSHA256=sha(b),originalBytes=len(b),license='CC0-1.0',licenseURL='https://creativecommons.org/publicdomain/zero/1.0/',modification='可修改、商用及公開Git內獨立再散布；作者署名保存')
def decode(b):
 p=subprocess.run(['ffmpeg','-v','error','-i','pipe:0','-ac','1','-ar','44100','-f','f32le','pipe:1'],input=b,stdout=subprocess.PIPE,check=True)
 return np.frombuffer(p.stdout,dtype='<f4').astype(float)
def edit(b,limit=1.25,reverse=False,pitch=1,hp=45,fade=.022):
 x=decode(b)
 if not np.any(x):raise ValueError('silent')
 active=np.where(np.abs(x)>np.max(np.abs(x))*.025)[0]
 x=x[max(0,active[0]-int(.018*SR)):min(len(x),active[-1]+int(.05*SR))]
 if reverse:x=x[::-1]
 if pitch!=1:
  x=np.interp(np.arange(max(1,int(len(x)/pitch)))*pitch,np.arange(len(x)),x)
 x=x[:int(limit*SR)]
 x=sosfilt(butter(2,hp,fs=SR,btype='highpass',output='sos'),x)
 ni=min(int(.006*SR),len(x)//2);no=min(int(fade*SR),len(x)//2)
 x[:ni]*=np.linspace(0,1,ni);x[-no:]*=np.linspace(1,0,no)
 return x
def orig(id,dur):
 # Original non-melodic tonal/spectral one-shots. Distinct contour, no borrowed melody.
 t=np.arange(int(dur*SR))/SR
 rng=np.random.default_rng(20261227+(id=='G05')); n=rng.normal(0,1,len(t)); n=sosfilt(butter(2,[170,5000],btype='bandpass',fs=SR,output='sos'),n)
 x=np.zeros_like(t)
 if id=='G04':
  for f,a in [(196,.38),(293.5,.24),(391.8,.28),(587,.20),(784,.12),(1174,.10)]:
   u=np.maximum(t-.055,0);x+=a*np.sin(2*np.pi*(f*t+9*(1-np.exp(-u*15))))*(1-np.exp(-u*28))*np.exp(-u*2.8)*(t>=.055)
  x+=.20*n*np.exp(-t*18)
 else:
  for f,a in [(68,.48),(102,.25),(144,.18),(208,.14),(320,.09)]:
   x+=a*np.sin(2*np.pi*f*(t+.16*(1-np.exp(-t*4))))*(1-np.exp(-t*38))*np.exp(-t*3.5)
  x+=.22*n*np.exp(-t*22)
 x*=np.minimum(t/.006,1)*np.minimum((dur-t)/.12,1)
 return x
art=lambda n:'RPG Sound Pack/'+n
rub=lambda n:'sfx100v2_'+n+'.ogg'
k=lambda n:'OGG/'+n+'.ogg'
sw=lambda n:'sword - StarNinjas/sword.'+str(n)+'.ogg'
cl=lambda n:'sword_clash.'+str(n)+'.ogg'
# tuples: source key, archive member, duration cap, pitch factor, reverse, optional secondary
R={
'S01-a':('art',art('battle/swing.wav'),.42,1.08,False),
'S01-b':('art',art('battle/swing3.wav'),.58,.84,False),
'S02-a':('sword',sw(2),.40,1.0,False),
'S02-b':('clash',cl(6),.55,1.0,False),
'S03-a':('ken',k('drawKnife2'),.42,1.15,False),
'S03-b':('rpg','blade_02.ogg',.40,1.08,False),
'S04-a':('100',rub('hit_01'),.48,1.0,False),
'S04-b':('100',rub('hit_03'),.58,.80,False),
'S05-a':('rpg','stones_02.ogg',.75,.9,False),
'S05-b':('rpg','stones_04.ogg',.90,.84,False),
'S06-a':('art',art('battle/magic1.wav'),.7,1.16,False),
'S06-b':('electric','',.85,1.1,False),
'S07-a':('teleport','',.8,1.0,False),
'S07-b':('teleport','',.75,.9,True),
'S08-a':('100',rub('thunder_01'),.9,1.12,False),
'S08-b':('electric','',.34,1.34,False),
'S09-a':('art',art('inventory/bubble2.wav'),.6,1.04,False),
'S09-b':('rpg','creature_slime_03.ogg',.65,.98,False),
'S10-a':('rpg','spell_fire_01.ogg',.75,1.0,False),
'S10-b':('rpg','spell_fire_06.ogg',.75,.95,False),
'S11-a':('100',rub('glass_02'),.6,.9,True),
'S11-b':('100',rub('glass_04'),.7,1.12,False),
'S12-a':('rpg','wood_03.ogg',.65,1.0,True),
'S12-b':('100',rub('wood_hit_02'),.55,1.02,False),
'S13-a':('rpg','item_gem_01.ogg',.6,1.0,False),
'S13-b':('art',art('battle/spell.wav'),.75,.88,False),
'S14-a':('ken',k('metalLatch'),.5,1.0,False),
'S14-b':('100',rub('loop_machine_02'),.7,.9,False),
'S15-a':('rpg','spell_02.ogg',.85,1.0,False),
'S15-b':('art',art('inventory/cloth-heavy.wav'),.65,1.0,False),
'S16-a':('art',art('inventory/metal-ringing.wav'),.85,.9,False),
'S16-b':('rpg','metal_03.ogg',.7,1.22,False),
'S17-a':('rpg','item_gem_03.ogg',.9,.9,False),
'S17-b':('rpg','spell_01.ogg',.9,1.06,False),
'S18-a':('100',rub('air_03'),.7,.85,True),
'S18-b':('shield','',.7,1.05,False),
'G01':('rpg','creature_hurt_01.ogg',.52,1.0,False),
'G02':('rpg','creature_die_01.ogg',.75,1.0,False),
'G03':('rpg','creature_roar_03.ogg',1.15,.8,False),
'G06':('shield','',.38,1.35,False),
}
# Pairwise categorical design enriches separate material events. No claim of subjective quality or universal material suitability.
old=json.load(open(ROOT/'assets/sound-effects/sound-index.json'))['sounds']
def measure(x):
 p=float(np.max(np.abs(x))); chunks=np.array([np.sqrt(np.mean(x[i:min(len(x),i+882)]**2)) for i in range(0,len(x),882)]); threshold=max(.001,p*.075); act=chunks[chunks>threshold]
 active=float(np.sqrt(np.mean(act**2))) if len(act) else 0
 return dict(duration=round(len(x)/SR,6),peak=round(p,6),peakDbfs=round(20*math.log10(max(p,1e-10)),3),rmsDbfs=round(20*math.log10(max(np.sqrt(np.mean(x*x)),1e-10)),3),activeRmsDbfs=round(20*math.log10(max(active,1e-10)),3),activeRms=active,clippedSamples=int(np.sum(np.abs(x)>=.9999)),silenceRatio=round(float(np.sum(chunks<=threshold)/len(chunks)),5))
def audit_gain(m):
 return round(min(.8/max(m['peak'],.001),.12/max(m['activeRms'],.001),2.5),5)
pairs=[];snd=[];proof=[]
for r in old:
 id=r['id'];oldpath=ROOT/r['path'];b0=oldpath.read_bytes();om=measure(decode(b0))
 provenance=[]
 if id in ['G04','G05']:
  x=orig(id,1.50 if id=='G04' else 1.3)
  provenance=[dict(author='萬道學園專案原創程式合成',license='專案原創非取樣',description='頻譜亮／暗對照、無既有旋律、無外部錄音、非BGM')]
  candidateName=f"{r['name']}・原創{'光耀' if id=='G04' else '沉落'}候選"
  recipe={'type':'original DSP', 'generator':'原創和諧/不和諧泛音及瞬態，無固定旋律', 'durationCap':len(x)/SR}
 else:
  key,name,limit,pitch,rev=R[id]; b,prov=raw(key,name);provenance=[prov];x=edit(b,limit,rev,pitch,fade=.045 if limit>.65 else .025)
  candidateName=r['name']+'・現成聲源候選'
  recipe={'type':'CC0 processed','maxDuration':limit,'pitch':pitch,'reverse':rev,'sampleRate':SR,'channels':1,'highpassHz':45,'edgeFadeSeconds':.045 if limit>.65 else .025}
 # match target activeRMS, preserve headroom; this changes only prospective candidate.
 m=measure(x);factor=min(.83/max(m['peak'],.001),.14/max(m['activeRms'],.001),30);x=x*factor
 x=np.clip(x,-.98,.98); x[0]=0;x[-1]=0
 cid='P-'+id;fn=cid.lower()+'.wav';p=OUT/fn
 pcm=np.round(x*32767).astype('<i2')
 with wave.open(str(p),'wb') as f: f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes(pcm.tobytes())
 m=measure(pcm.astype(float)/32768);fp=sha(p.read_bytes())
 c={'id':cid,'family':'P-'+r['family'],'name':candidateName,'path':p.relative_to(ROOT).as_posix(),'duration':m['duration'],'priority':r['priority'],'terminalCue':id in ['G04','G05'],'terminalKind':id if id in ['G04','G05'] else None,'sourceLabel':' ／ '.join(x['author'] for x in provenance),'license':provenance[0]['license'],'auditionGain':audit_gain(m),'sha256':fp,'bytes':p.stat().st_size}
 oldMeta={'id':id,'path':r['path'],'duration':r['duration'],'auditionGain':audit_gain(om),'sha256':sha(b0)}
 reason='同用途等響度A/B；保留原檔，按材質、階段與混音選擇，不預設新檔一定好；須真正聽辨後裁決。'
 # caveats for near-proxy material signals
 if id.startswith('S11'):reason+=' 玻璃類候選僅作晶體/冰的材質代理，真正冰錄音來源仍待合法取得。'
 if id.startswith('S03'):reason+=' 鋒利投射接觸代理，非專用弓箭錄音。'
 if id.startswith('S17'):reason+=' 魔法/晶響代理，須確認語義不似命中或掉寶。'
 if id in ['G04','G05']:reason+=' Freesound 既有FS44～47 原始頁授權可讀，但下載於環境不可達；另以不含借用音樂的原創音型比較，非正式預採納。'
 pairs.append(dict(id=id,family=r['family'],name=r['name'],old=oldMeta,candidate=c,decision='平等品質評估，仍為原型候選',reason=reason))
 snd.append(c);proof.append(dict(pair=id,old=om,candidate=m,source=provenance,recipe=recipe,resultSHA=fp))
profile={r['id']:r['candidate']['id'] for r in pairs}
for r in pairs:profile.setdefault(r['family'],r['candidate']['id'])
index={'schemaVersion':1,'status':'第二階段原型／候選音效，非正式採納。正式42音效及10首BGM不變。','pairs':pairs,'sounds':snd,'profile':profile}
(OUT/'prototype-index.json').write_text(json.dumps(index,ensure_ascii=False,indent=2)+'\n')
evidence={'type':'真實合法音效實檔下載、轉碼及PCM分析；未執行主觀聽感驗收。','basis':'4dbc4b2','license':'CC0 source page verified plus where supplied archive license; all exact originals named, SHA and transform recorded.','scope':{'old':42,'candidate':42,'external_derived':40,'original_synth':2,'sources_used':len(sources),'BGM_changed':0,'selected':0},'inputArchives':[{k:{'file':v[0],'sha256':sha((P/v[0]).read_bytes()),'author':v[1],'pageURL':v[2],'downloadURL':v[3]}} for k,v in sources.items()],'pairs':proof,'limitations':['未能主觀播放感知，以上為技術分析與候選；不宣稱已完成聽感擇優。','Freesound連線逾時，未實際取得FS44～47原檔；不冒稱其已聽驗。','套裝未附檔內授權者以原作者OGA發布頁CC0為基礎；Kenney另核對內附license.txt。','所有候選採mono 44.1kHz PCM16，切頭尾、EQ、限制長度與峰值，原始檔案未部署。','音效播放優先級及權威事件語義仍由原音訊系統；候選切換無正式規則變更。']}
(ROOT/'research/art/battle-av-rebuild/audio-prototype-evidence.json').write_text(json.dumps(evidence,ensure_ascii=False,indent=2)+'\n')
print('wrote',len(snd),'candidates',sum(r['bytes'] for r in snd),'bytes;',len(set(r['sha256'] for r in snd)),'unique')
