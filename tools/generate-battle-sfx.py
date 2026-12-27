#!/usr/bin/env python3
"""Rebuild original deterministic procedural sound effects; no sampled material or third-party melodies."""
import hashlib,json,math,wave,pathlib,sys
import numpy as np
ROOT=pathlib.Path(__file__).resolve().parent.parent
OUTPUT=ROOT/'assets'/'sound-effects'
SR=44100
families=[('S01','細掠','寬掠'),('S02','短刃','斜切刃'),('S03','細矢突刺','粒彈接觸'),('S04','鈍撞','重落撞'),('S05','石層開裂','碎礫崩散'),('S06','能量細射','能量瞬爆'),('S07','折門開合','短空間轉折'),('S08','單雷放電','鏈段放電'),('S09','水刃拍濺','黏液破裂'),('S10','火熱爆啵','短灼滋響'),('S11','霜結','冰晶碎裂'),('S12','根纖萌動','木纖斷黏'),('S13','短印落','印記釋放'),('S14','機關扣合','砲座短驅動'),('S15','短物件出現','布膜消散／移動'),('S16','短鐘鼓共鳴','短弦振動'),('S17','柔短治療','獨立回升音'),('S18','吸拽位移','阻滯／釋放')]
global_cues=['玩家實扣痛擊','敵權威死亡','Boss登場','勝利提示','失敗提示','重要抗性／狀態']
def synth(fam,v,dur,seed):
 n=int(SR*dur);t=np.arange(n)/SR;x=t/dur;rng=np.random.default_rng(seed);noise=rng.uniform(-1,1,n)
 def bp(low,high):
  freqs=np.fft.rfftfreq(n,1/SR);h=(freqs/(freqs+low+1))**2*np.exp(-(freqs/high)**3);s=np.fft.irfft(np.fft.rfft(noise)*h,n);return s/(np.max(np.abs(s))+1e-9)
 def tone(start,end,decay=3,mod=0):
  f=start+(end-start)*x;phase=2*np.pi*np.cumsum(f)/SR;return np.sin(phase+mod*np.sin(phase*1.61))*np.exp(-decay*x)
 def pulse(pos,width):return np.exp(-((x-pos)/width)**2)
 def reson(f,decay=6):return np.sin(2*np.pi*f*t)*np.exp(-decay*x)
 if fam==1:y=bp(650,5500)*np.sin(np.pi*x)**(1.5 if v==0 else 3)+.15*tone(1300,380,2,1)
 elif fam==2:y=.85*bp(1250,9200)*np.exp(-9*x)+.35*tone(3200,1100,6,1.6)+(v*.25)*bp(260,2800)*pulse(.22,.12)
 elif fam==3:y=.65*tone(2200 if not v else 700,180,11,2)+.5*bp(900,5500)*np.exp(-18*x)
 elif fam==4:y=.7*tone(150 if not v else 94,44,7)+.35*bp(50,1100)*np.exp(-7*x)+.15*reson(270,8)
 elif fam==5:y=bp(400,5100)*sum(pulse(p,.03+v*.015)*(.8**i) for i,p in enumerate([.03,.12,.27,.44,.64] if v else [.02,.1,.18]))+.2*tone(240,65,4)
 elif fam==6:y=.65*tone(240 if not v else 1650,2600 if not v else 220,3,1.8)+.3*bp(420,5200)*pulse(.25 if not v else .08,.12)
 elif fam==7:y=.65*tone(300,600 if not v else 160,2,3)*np.sin(np.pi*x)**.5+.24*bp(100,1300)*pulse(.55,.21)
 elif fam==8:y=.8*bp(600,8500)*sum(pulse(p,.035)*(.85**i) for i,p in enumerate([.03,.18,.43,.65] if v else [.04,.13]))+.2*tone(3200,600,5,3)
 elif fam==9:y=.55*bp(90,1800)*np.sin(np.pi*x)**(1 if v else 2)+.35*sum(tone(f,f*.5,7)*(pulse(p,.08)) for f,p in [(440,.04),(710,.3),(280,.55)]) 
 elif fam==10:y=.7*bp(500,5300)*np.exp(-3*x)*(0.5+.5*np.cos(30*np.pi*x)**2)+.45*tone(125,40,7)
 elif fam==11:y=.45*sum(reson(f,5+v*2) for f in [1070,1673,2611,3199])+.3*bp(900,7700)*pulse(.07,.07)
 elif fam==12:y=.65*bp(150,3200)*sum(pulse(p,.065) for p in ([.12,.44,.72] if not v else [.05,.22]))+.25*tone(100,260,4,1)
 elif fam==13:y=.65*reson(570 if not v else 390,6)+.33*reson(1251 if not v else 817,8)+.15*bp(500,3400)*np.exp(-15*x)
 elif fam==14:y=.6*bp(300,4500)*sum(pulse(p,.035) for p in ([.05,.18] if not v else [.08,.2,.33,.46]))+.3*tone(140,390,2,2)*pulse(.4,.3)
 elif fam==15:y=.7*bp(240,2900)*np.sin(np.pi*x)**2+.4*tone(260,430 if not v else 120,3,1.8)
 elif fam==16:y=.4*sum(reson(f,4+v*3) for f in ([270,587,1021] if not v else [628,940,1265,1900]))+.2*bp(700,3800)*np.exp(-12*x)
 elif fam==17:y=.5*tone(450,700 if not v else 900,1.5)+.18*tone(950,1200 if not v else 1670,2.5)+.12*bp(700,2200)*pulse(.15,.12)
 elif fam==18:y=.6*tone(440,130 if not v else 790,2,1.4)*np.sin(np.pi*x)**.5+.4*bp(60,1600)*pulse(.7 if not v else .1,.16)
 elif fam==19:y=.7*tone(122,47,6)+.55*bp(300,3900)*np.exp(-10*x)
 elif fam==20:y=.65*bp(180,2600)*np.exp(-5*x)+.3*tone(310,70,4,1.4)
 elif fam==21:y=.55*tone(90,58,1,2)+.25*reson(172,2)+.3*bp(90,1600)*pulse(.55,.38)
 elif fam in (22,23):
  # Original brief UI fanfare/stinger, intentionally unrelated to pre-existing works.
  # Layered partials and independently articulated motif notes; no samples.
  y=np.zeros(n)
  def note(f,start,hold,level,bright):
   tt=t-start;active=(tt>=0)&(tt<hold);u=np.maximum(tt,0.0)
   env=np.minimum(1,u/.013)*np.minimum(1,np.maximum(hold-u,0)/.11)*np.exp(-.90*u)
   harmonic=np.sin(2*np.pi*f*u)+(.36 if bright else .17)*np.sin(2*np.pi*f*2*u)+(.18 if bright else .07)*np.sin(2*np.pi*f*3*u)
   return level*harmonic*env*active
  # Bright ascending, staggered arpeggio -> wide resolving major chord.
  # Loss: lower descending, dark sustained minor harmony with a dry bass accent.
  if fam==22:
   for f,start,hold,lev in [(440,.04,.25,.48),(554.37,.23,.27,.52),(659.25,.45,.31,.56),(830.61,.67,.30,.48),(880,.90,.66,.58),(554.37,.92,.56,.24),(659.25,.93,.56,.30),(220,.92,.62,.32)]:
    y+=note(f,start,hold,lev,True)
   y+=.09*bp(900,5200)*pulse(.045,.025)+.06*bp(1300,6200)*pulse(.59,.05)
  else:
   for f,start,hold,lev in [(349.23,.04,.34,.58),(277.18,.29,.35,.58),(207.65,.57,.54,.63),(138.59,.59,.62,.33),(82.41,.57,.70,.52)]:
    y+=note(f,start,hold,lev,False)
   y+=.13*bp(80,620)*pulse(.49,.035)
 else:y=.55*tone(1000,580,5,1)+.28*reson(1900,7)+.1*bp(900,5000)*pulse(.04,.06)
 # transient room and tail are synthesized from same waveform, not sampled.
 y+=.08*np.roll(y,int(SR*.013))
 fade_in=np.minimum(1,t/.003);fade_out=np.minimum(1,(dur-t)/.016);y*=fade_in*fade_out
 peak=np.max(np.abs(y));target=.80 if fam in (22,23) else .48 if fam<19 else .61;y*=target/max(peak,1e-9)
 q=np.round(np.clip(y,-1,1)*32767).astype('<i2');q[0]=q[-1]=0;return q
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def generate():
 sounds=[];OUTPUT.mkdir(parents=True,exist_ok=True);(OUTPUT/'battle').mkdir(exist_ok=True)
 for i,(fam,a,b) in enumerate(families,1):
  for v,name in enumerate([a,b]):
   dur=[.22,.13,.16,.21,.29,.25,.28,.25,.34,.25,.31,.36,.24,.29,.30,.36,.43,.30][i-1]*(1+(.23 if v else 0))
   sounds.append(save(fam+'-'+('a' if v==0 else 'b'),fam,name,i,v,dur))
 for i,name in enumerate(global_cues,1):
  sounds.append(save(f'G{i:02d}',f'G{i:02d}',name,18+i,0,[.24,.28,.72,1.60,1.32,.18][i-1]))
 doc={'schemaVersion':1,'scope':'全遊戲共用音訊／目前戰鬥初始42首原創非音樂音效','generator':'tools/generate-battle-sfx.py','license':'自行程式合成；無第三方錄音／旋律／外部素材','sounds':sounds}
 (OUTPUT/'sound-index.json').write_text(json.dumps(doc,ensure_ascii=False,indent=2)+'\n')
def save(id,family,name,fam,v,dur):
 seed=0x57A0+fam*29+v
 q=synth(fam,v,dur,seed);rel=f'assets/sound-effects/battle/{id.lower()}.wav';p=ROOT/rel
 with wave.open(str(p),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(q.tobytes())
 r=q.astype(float)/32768;peak=float(np.max(np.abs(r)));rms=float(np.sqrt(np.mean(r*r)))
 return {'id':id,'family':family,'variant':('a' if v==0 else 'b') if fam<19 else None,'name':name,'path':rel,'format':'PCM s16le WAV','sampleRate':SR,'channels':1,'duration':len(q)/SR,'bytes':p.stat().st_size,'sha256':sha(p),'seed':seed,'peakDbfs':20*math.log10(peak),'rmsDbfs':20*math.log10(rms),'clippedSamples':int(np.sum(np.abs(r)>=.9999)),'source':'deterministic original DSP generation, no sampled material','priority':0 if id in ('G03','G04','G05') else 1 if id in ('G01','G06') else 2}
if __name__=='__main__':
 import argparse
 parser=argparse.ArgumentParser(description='Generate candidate WAVs into a new empty staging directory; never overwrite the formal index.')
 parser.add_argument('--out',required=True,type=pathlib.Path)
 args=parser.parse_args(); dest=args.out.resolve()
 if dest==ROOT or ROOT in dest.parents: raise SystemExit('Use an empty directory outside the formal repository.')
 dest.mkdir(parents=True,exist_ok=True)
 if any(dest.iterdir()): raise SystemExit('Output must be empty.')
 ROOT=dest; OUTPUT=ROOT/'assets'/'sound-effects'
 generate()
