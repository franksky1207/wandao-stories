#!/usr/bin/env python3
"""Verify explicit foreground/background token pairs. Not a canvas/pixel accessibility audit."""
import json
from pathlib import Path

def srgb(x):
    x=int(x,16)/255
    return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4

def lum(hex):
    h=hex.lstrip('#'); return sum(c*srgb(h[i:i+2]) for c,i in [(0.2126,0),(0.7152,2),(0.0722,4)])
def cr(a,b):
    a,b=sorted([lum(a),lum(b)]);return round((b+.05)/(a+.05),2)

themes={
 'ink':dict(surface='#18232f',raised='#253341',ink='#f6eee0',muted='#c4ced7',title='#f4d9a2',rule='#78889a',control_edge='#78889a',action='#2b3a49',action_ink='#f6eee0',primary='#dfbf85',primary_ink='#29231e',focus='#ffe4a8',ok='#bde7bd',warn='#ffd1a6',danger='#ffded4',danger_fill='#693b37'),
 'paper':dict(surface='#f0e6d2',raised='#e5dac3',ink='#302e29',muted='#514b43',title='#66472d',rule='#8d7f6b',control_edge='#786b58',action='#e4d6bd',action_ink='#302e29',primary='#6d4a2e',primary_ink='#fff4df',focus='#62492d',ok='#285935',warn='#824421',danger='#fff5ee',danger_fill='#843b35'),
 'forge':dict(surface='#292722',raised='#39332b',ink='#f7edde',muted='#dbcfbc',title='#f3d098',rule='#827665',control_edge='#a2937e',action='#443c32',action_ink='#fff0d7',primary='#e4c18b',primary_ink='#2e2418',focus='#f9dd9e',ok='#bde7bd',warn='#ffd1a6',danger='#ffded4',danger_fill='#693b37')}
pairs=[(f,b,4.5) for f in ('ink','muted','title','ok','warn') for b in ('surface','raised')]+[('action_ink','action',4.5),('primary_ink','primary',4.5),('danger','danger_fill',4.5),('focus','surface',3),('focus','raised',3),('focus','action',3),('control_edge','surface',3),('control_edge','action',3)]
rows=[]
for theme,tokens in themes.items():
 for fg,bg,target in pairs:
  ratio=cr(tokens[fg],tokens[bg]);rows.append(dict(theme=theme,fg=fg,bg=bg,colors=[tokens[fg],tokens[bg]],ratio=ratio,target=target,pass_=ratio>=target))
for r in rows:
 if not r['pass_']: print('FAIL',r)
print('pass',sum(r['pass_'] for r in rows),'/',len(rows))
Path(__file__).resolve().parents[1].joinpath('evidence','token-audit.json').write_text(json.dumps({'method':'WCAG relative sRGB contrast: explicit solid token pairs, no blending or actual pixel audit. 4.5:1 text, 3:1 adjacent interactive outline/focus only; decorative rules not inherently required 3:1.', 'rows':rows},ensure_ascii=False,indent=2))
