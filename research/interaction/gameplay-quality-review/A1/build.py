import json,pathlib,statistics,subprocess, collections,re
P=pathlib.Path('/tmp/quality-review/A1')
read=lambda p:json.loads((P/p).read_text())
guide=read('guides.json')
orig={r['key']:r for r in read('browser.json')['rows']}
retest={r['key']:r for r in read('browser-retest.json')['rows']}
timed={r['key']:r for r in read('browser-timed.json')['rows']}
seq={r['key']:r for r in read('sequence-analysis.json')}
fall={r['key']:r for r in read('falling-block-analysis.json')}
lamp={r['key']:r for r in read('lamp-analysis.json')}
ass={}
for line in (P/'assess.tsv').read_text().splitlines():
 v,g,dim,reason,issues=line.split('\t');ass[v]=(g,list(map(int,dim.split(','))),reason,issues)
assert len(ass)==55 and len(orig)==106
def candidates(s):
 if s=='-':return []
 a=[]
 for term in re.split(r'；(?=[A-Z_]+:L[0-9]:)',s):
  code,L,proposal=term.split(':',2);future=L=='L6';a.append({'code':code,'problem':{'DEPTH_CONFIG':'現行代表配置決策不足或過於單純','VISUAL_INFO':'資訊雖公開但視覺定位不直觀','RULE_COMPLEX':'多個真實規則同時要求理解，操作結果不易預演','CONDITIONS':'同時條件過多，應分級配置','SEQUENCE_INFO':'後續供件/批次資訊與規劃需求需匹配'}.get(code,code),'layer':L,'proposal':proposal,'priority':'P3-量產規範' if future else 'P2-局部改善','severity':'候選規範，非現行缺陷' if future else '局部體驗/配置問題','impact':'同類具名版本/代表題材，依適配個別處理','shared':code in ['SEQUENCE_INFO','VISUAL_INFO','DEPTH_CONFIG'],'cost':'低至中（代表資料/本玩法UI）；L6為配置規範與離線驗證' if L in ['L1','L2','L6'] else '中','assets':'不需生圖/新音訊','authorityChange':False,'regression':'受影響各版代表盤、UI可見、必要合法勝敗及公平性定點','needsUserDecision':not future,'expected':'在不透露答案前提下提高可掌握性與實質挑戰；保留既有核心深度','level':L,'recommendation':proposal})
 return a
mods={'C01':'batch3-d','C02':'batch2-a','C03':'batch3-b','C04':'batch4a-a','C05':'batch1-grid','C06':'batch3-a','C07':'batch5a-a','C08':'batch1-realtime','C09':'batch4a-b','C10':'batch3-a','C11':'batch4a-a','C12':'batch2-a','C13':'batch3-a','C14':'batch1-grid','C15':'batch4a-b','C16':'batch2-b','C17':'batch1-realtime','C18':'batch5a-b','C19':'batch5a-c','C20':'batch5a-d','C21':'batch2-b','C22':'batch4a-c','C23':'batch2-c','C24':'batch3-b'}
stages={'batch3-d':'batch3/line-d','batch2-a':'batch2/line-a','batch3-b':'batch3/line-b','batch4a-a':'batch4A/line-a','batch1-grid':'batch1rc','batch3-a':'batch3/line-a','batch5a-a':'batch5A/line-a','batch1-realtime':'batch1rc','batch4a-b':'batch4A/line-b','batch2-b':'batch2/line-b','batch5a-b':'batch5A/line-b','batch5a-c':'batch5A/line-c','batch5a-d':'batch5A/line-d','batch4a-c':'batch4A/line-c','batch2-c':'batch2/line-c'}
rngs={'C06':('fixed-hidden-preview','固定卡牌且開局完整預覽，蓋起後需記憶；同盤重試，隱藏屬核心樂趣'),'C10':('fixed-hidden-deduction','固定雷位及已揭線索，推理資訊故意隱藏，不可直接揭雷；同盤重試'),'C03':('fixed-public','無補件或固定各欄補件串；盤下以字母顯示，耗盡留空'),'C07':('fixed-partial-sequence','固定形狀序列，下一塊圖與剩餘數公開，後續才揭露；同序列重試'),'C08':('fixed-partial-sequence','固定障礙/物件序列，本輪及下一輪預告，過關需實際移動時間'),'C09':('fixed-opponent','電腦對手固定最有利終局策略，平手排序固定，非隨機'),'C15':('fixed-opponent','電腦走位固定判斷，非抽籤'),'C17':('deterministic-physics','固定球、磚、初始方向與底板碰撞決定軌跡，可由技巧改變；無亂數'),'C18':('fixed-public','固定譜面及有效窗，真計時，非隨機，重試同譜'),'C19':('fixed-public','固定整串供球，控件預覽角度與實際落點，整串顏色列在盤旁'),'C20':('fixed-public','固定全食位順序，金圈當前、虛線後續，身體占住使合法延後出現'),'C21':('fixed-public','固定完整有限供件列與掃描補位規則；有效移動才補入'),'C22':('fixed-partial-sequence','固定各輪貨件/批次/粒序，部分題材只顯示當前批次；對跨輪累積子類需評估，而每輪獨立分配不需預知'),'C24':('fixed-partial-sequence','固定組序，當前組形狀可見，下組不預告，首組盤保留；同序列重試')}
pairs=[]
for t in guide:
 k=t['key'];v=t['version'];id=t['id'];g,dim,reason,iss=ass[v];r=timed.get(k) or retest.get(k) or orig[k];assert r['changed'] and r['actions']
 b,a=r['before']['game'],r['after']['game'];changes=[x for x in a if x not in ['elapsedMs','tick','last','feedback','context','sessionId','clock'] and a[x]!=b.get(x)]
 ops=[o.get('label') or o.get('selector') or o.get('keyboard') for o in r['actions']]
 detail='公開任務：'+t['guide']['goal']+'；實際操作：'+'、'.join(str(x) for x in ops[:4])+'；前後改變欄位 '+','.join(changes[:10])+'；'
 if a.get('result'):detail+='實際結算'+('成功' if a['result'].get('success') else '失敗')+'。'
 else:detail+='仍在進行，未聲稱通關。'
 if 'moves' in a:detail+=' 操作計數 '+str(b.get('moves'))+'→'+str(a.get('moves'))+'。'
 if k in seq:
  z=seq[k]
  if id=='C03':detail+=f"定點首手枚舉：合法{z['firstLegal']}，一手真勝{z['firstSuccess']}，固定欄補件{z['queues']}。"
  else:detail+=f"首放{z['firstLegal']}合法、{z['firstCompletable']}可續解、{z['firstDead']}不可完成；首輪合格進下一組去重{z['firstRoundDistinctNextGroupStates']}，其中{z['firstRoundFinish']['dead']}無後續合法解。"
 if k in fall:
  z=fall[k];detail+=f"出生高度選向硬落測試找出{sum(x['foundTopOnlyWin'] is True for x in z['firstDrops'])}/{len(z['firstDrops'])}種首落可續解，限定搜索非完整可達性證明。"
 if k in lamp:detail+=f"有限BFS最短{lamp[k]['shortest']}按。"
 rt,rr=rngs.get(id,('deterministic','固定盤面、公開規則與玩家操作決定結果；同盤重試；該核心非真亂數'))
 if id=='C22' and v in ['C22-1','C22-4','C22-3']:rt='fixed-public' if v!='C22-1' else 'fixed-round-independent';rr={'C22-1':'每輪獨立，公開當輪需求與貨件；下一輪不影響本輪終盤','C22-3':'固定全部源頭與下一粒，目前閘向可見，按拍更新','C22-4':'訪客公開牌序偏好、路線與座容量，結果固定'}[v]
 ev={'browser':('browser-timed.json' if k in timed else 'browser-retest.json' if k in retest else 'browser.json')+'#'+k,'initialBrowser':'browser.json#'+k,'screen':'webp sheet (see index)','source':'src/interaction/challenge/'+mods[id]+'.mjs','prior':'research/interaction/'+stages[mods[id]]+'/README.md'}
 if k in seq:ev['offline']='sequence-analysis.json#'+k
 if k in fall:ev['offline']='falling-block-analysis.json#'+k
 if k in lamp:ev['offline']='lamp-analysis.json#'+k
 issues=candidates(iss)
 # L6 only not current defect, explicit marker
 for x in issues:x['key']=k;x['affected']=k
 pairs.append({'key':k,'id':id,'coreId':id,'versionId':v,'academyId':t['academy'],'name':t['label'],'grade':g,'dimensions':dim,'scores':dim,'reason':reason+' '+detail,'analysis':reason+' '+detail,'operation':{'actions':r['actions'],'beforeFields':list(b),'changedFields':changes,'actualResult':a.get('result'),'stateChanged':True},'rng':{'type':rt,'rule':rr,'trueRandom':False,'retry':'同盤/固定序列'},'rngType':rt,'rngRule':rr,'predictable':t['guide']['controls']+'  '+rr,'issues':issues,'evidence':ev,'actualOperated':True})
versions=[]
for v,(g,d,reason,iss) in sorted(ass.items()):
 rows=[x for x in pairs if x['versionId']==v];versions.append({'id':v,'versionId':v,'coreId':v.split('-')[0],'grade':g,'dimensions':d,'scores':d,'reason':reason,'analysis':reason,'rng':rows[0]['rng'],'issues':candidates(iss),'pairKeys':[x['key'] for x in rows]})
cores=[]
for id in sorted(mods):
 vs=[v for v in versions if v['coreId']==id];g=max(vs,key=lambda v:'ABCD'.index(v['grade']))['grade'];d=[int(statistics.median(v['dimensions'][i] for v in vs)+.5) for i in range(7)]
 cores.append({'id':id,'coreId':id,'grade':g,'dimensions':d,'scores':d,'reason':'核心保留；最高受影響層級為'+g+'，各版本分開判讀，並非所有版本均同級。'+'；'.join(v['versionId']+' '+v['grade']+' '+v['reason'] for v in vs),'analysis':'；'.join(v['versionId']+' '+v['reason'] for v in vs),'issues':[i for v in vs for i in v['issues']],'versionIds':[v['id'] for v in vs]})
for f,x in [('pairs.json',pairs),('versions.json',versions),('cores.json',cores)]: (P/f).write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
print([(len(x),collections.Counter(y['grade'] for y in x)) for x in [pairs,versions,cores]])
