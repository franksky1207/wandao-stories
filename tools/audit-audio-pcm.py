#!/usr/bin/env python3
import json,pathlib,hashlib,wave,numpy as np,itertools,math
R=pathlib.Path(__file__).resolve().parent.parent
manifest={r['id']:r for r in json.loads((R/'assets/manifest.json').read_text())['items']}
d=[{**s,**{k:manifest[s['manifestId']][k] for k in ('sha256','bytes')}} for s in json.loads((R/'assets/sound-effects/sound-index.json').read_text())['sounds']];results=[];waves=[]
for s in d:
 p=R/s['path']; b=p.read_bytes(); assert len(b)==s['bytes'] and hashlib.sha256(b).hexdigest()==s['sha256']
 with wave.open(str(p)) as f:
  assert f.getframerate()==44100 and f.getnchannels()==1 and f.getsampwidth()==2; x=np.frombuffer(f.readframes(f.getnframes()),dtype='<i2').astype(float)/32768;assert f.getnframes()==round(s['duration']*44100)
 assert x[0]==0 and x[-1]==0 and np.max(np.abs(x))<1 and np.count_nonzero(x)>100
 if len(x)>=(2*44100 if s['id'] in ('G04','G05') else 44100):raise ValueError('unexpected long cue')
 z=np.abs(np.fft.rfft(x)); freqs=np.fft.rfftfreq(len(x),1/44100);centroid=float(np.sum(freqs*z)/(np.sum(z)+1e-12))
 results.append({'id':s['id'],'sha256':s['sha256'],'peakDbfs':float(20*np.log10(np.max(np.abs(x)))),'rmsDbfs':float(20*np.log10(np.sqrt(np.mean(x*x)))),'duration':len(x)/44100,'spectralCentroidHz':centroid,'shaValid':True,'decodeValid':True,'endpointsZero':True,'clippedSamples':0})
 waves.append(x)
assert len({z['sha256'] for z in results})==42
# deterministic 24-voice stress with 20 normal+4 important; engine actual compressor not simulated.
rng=np.random.default_rng(2301); peaks=[]
for k in range(64):
 a=np.zeros(44100*2)
 for i in range(24):
  j=int(rng.integers(0,36)) if i<20 else [36,37,38,41][i%4];x=waves[j];start=int(rng.integers(0,4410));g=.4*(.43 if i<20 else .85)*.75;a[start:start+len(x)]+=g*x
 peaks.append(float(np.max(np.abs(a))))
out={'tracks':results,'sourceFileCount':42,'uniqueSHA':42,'bytes':sum(s['bytes'] for s in d),'minDuration':min(z['duration'] for z in results),'maxDuration':max(z['duration'] for z in results),'mixMethod':'64 seeded 24 voice PCM stress mixes excluding mutually-exclusive terminal cues (20 P2,4 nonterminal P0), 0-100ms starts, .75 SFX slider; raw pre master-compressor, no music; not real Chrome or auditory validation','isolatedTerminalWorstPeakAtFullSlider':max(.92*float(np.max(np.abs(waves[i]))) for i in (39,40)),'mixWorstPeak':max(peaks),'mixClippedCases':sum(z>=1 for z in peaks),'mixCount':64,'limitations':'PCM audit only; independent actual Chrome/WebAudio evidence separately recorded. No subjective listening, Safari hardware or all engine integration claimed.'}
(R/'research/art/battle-4c-settlement-pcm-audit.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n'); print('42 decode/SHA, mix worst peak',max(peaks),'clipped cases',out['mixClippedCases'])
