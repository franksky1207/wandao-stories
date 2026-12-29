import json,collections,pathlib,csv
P=pathlib.Path('/tmp/wandao/research/interaction/gameplay-quality-review');R=pathlib.Path('/tmp/quality-review');levels=['cores','versions','pairs'];groups={g:{l:{r.get('key',r.get('id')):dict(r,line=g+str(n)) for n in[1,2,3] for r in json.loads((P/(g+str(n))/(l+'.json')).read_text())} for l in levels}for g in 'AB'}
owner=json.loads((R/'owners.json').read_text());roster=json.loads(pathlib.Path('/tmp/wandao/src/interaction/catalogue.json').read_text());expected={ 'cores':{r['id'] for r in roster['playgrounds'] if r['category']=='challenge'},'versions':{v['id'] for r in roster['playgrounds'] if r['category']=='challenge' for v in r['versions']},'pairs':{v['id']+':'+a for r in roster['playgrounds'] if r['category']=='challenge' for v in r['versions'] for a in v['implementedAcademies']}}
for g in 'AB':
 for l in levels:assert set(groups[g][l])==expected[l],(g,l)
# Explicit version/fixture arbitration, not worst grade or averaging. Each decision has concrete rule/operation/analysis grounds.
V={
'C01-1':('C','七片真空間推理保留；錨點不是片心、旋翻後落位對應讓盲玩多次被拒，L2加拖曳影子和落點錨。'),
'C01-2':('C','固定錨片及鏡翻值得保留，兩題同樣落點認知障礙；只改善預覽，不揭解。'),
'C03-2':('C','兩盤均一手勝（有限首交換分別3/4中各1勝）；已有固定欄隊列文字，實機畫面在盤底小字，使用者確有漏讀；L2形象化，另L1配置多步。'),
'C07-1':('B','兩件有限供件已有所有下一件資訊，預填缺口是教學盤；代表盤可保留之一並增中階配置。'),
'C07-2':('A','已有下一塊圖及剩件數；A1有限硬落分析首落27院5/5、31院12/12可續勝，無現行資訊公平缺陷；長盤多格預覽僅L6候選。'),
'C08-1':('A','相鄰線過渡與公開下一障礙仍有有效時計技巧，低壓不必算缺陷；L6延展。'),
'C11-2':('C','橋上下兩層與多端點真約束保留；初見層別占格難辨，L2層切片與連線高亮。'),
'C14-2':('B','鎖/洞有真拓樸；兩盤最短2按，代表配置未利用深度，L1/L6。'),
'C18-1':('A','真0.55秒窗、休止、固定六至七拍，練習能改善；保留低壓技術盤。'),
'C19-2':('A','一球但反彈軌跡與角度需真瞄準，少操作不等無深度；進階L6。'),
'C20-1':('B','食序完全公開且固定，蛇身可成長；3–4食的空間較開闊，配置分層而非改序列。'),
'C22-2':('C','09院只顯當批，5批完整固定量有4/32合法分派，長期資訊可更清楚；07院依其本輪公開條件分開判。'),
'C22-3':('C','上下層槽、同拍順序/三口容量/保留量為真策略；兩組都提分層動線，現狀需同時追蹤太多，L2預演，不裁減。'),
'C24-2':('A','兩盤未顯後組但A1完整有限枚舉合格首輪邊界233/233與1/1均可續通；不證實後組造成當前死局，L6仍建議適度預告。'),
'C28-3':('C','20院抽象中介加工前提與物性負擔具體，L2工序因果；36院日常料理較自然，分開判為B配置。'),
'C30-1':('C','共用柔邊兩孔競合真機制，四角偏差需自行比對，L2顯示局部餘裕；L1配置分層。'),
'C31-1':('C','真角色／所有權與時間窗保留，盲玩反覆查拍，L2時間軸和因果摘要。'),
'C31-2':('C','03院取杯轉手、椅子與指定喝茶拍並列過密；40雨傘題已有完整六拍雨位預告，不能同判。'),
'C32-2':('C','三相機六光線縱橫對應、共用罩/轉接、三組條件累積；真UI焦點罩裝配／投光後有狀態回饋。先L2同方向圖示與當前/目標並排，L1分段，再評L4。'),
'C33-2':('C','群體共享路口、容量及相容是深度；一次世界步多個體位移難預判哪格先占，L2本步占位圖，非解法。'),
'C34-1':('B','01院兩件先做A隔護再做B較明顯，32卡榫題另有操作取捨，分案。'),
'C36-1':('A','合法下一站、真預排路長/上限和撤回可見，17/13有限路線各2勝、有策略；角度抽象僅L2低優化不算缺陷。'),
'C37-1':('A','本拍預覽列出將加層座標、未耗材可撤，非不可預知；兩殼/橋有真同步規劃，保留深度。'),
'C37-2':('A','本拍預覽明示碰舟/下一格與風圈箭頭、未消耗可改；07五物較多，L6階梯配置，不把所有複雜判C。'),
'C38-1':('A','不是單純末端數字匹配：先伸到鉤再縮短，掛接歷史是真因果。'),
'C40-1':('A','兩張不同角度、逐項公開條件及當前取景預覽、有限移動額形成空間取捨；有深度，非盲猜。'),
'C40-2':('C','11院兩魚遮影有真視差但需確認鞋影完全遮住，L2遮罩與目標逐項關聯；40院起始甲已合格，兩次移站即可乙，B配置。'),
'C43-1':('A','短跳但真時間、速度、落足範圍公開，操作技巧具有改善空間，低壓保留。'),
'C43-2':('B','20院單移動終臺及公開範圍，06題反而須真起跳計時；前者配置L1。'),
'C44-1':('C','所有材料公開、任選並非未知下一件；預覽單件卻不明示疊放後各接觸面合重心，L2前後支承餘裕。'),
'C48-1':('B','目前速度入彎需求及抓地上限皆公共（4.50/2等），有合理判斷；單彎配置太短，L6；可加視覺區域但非公平缺陷。'),
'C51-1':('B','01院明顯兩插點，05有折角及禁物；保留深度、只01配置。'),
'C51-2':('A','雙瓣真分支與禁物空隙，少片仍有幾何選擇，不因一件即判缺陷；L6擴充。'),
'C52-1':('A','全隊列、★件、容量、切換只能一次，公開間隙有真策略；維持低壓例，進階L6。'),
'C53-1':('A','價格完整公開且市場成交不可逆，庫存、留料與總成本有實質取捨；短交易鏈可教學。'),
'C53-2':('B','27僅1勝1敗終態、06有3勝10敗，取捨不同；27太短用L1，06保留。'),
'C54-1':('B','公開對手順位有深度，但三輪且功能覆蓋很少，兩盤配置可分級。'),
'C55-1':('A','精確枚舉01有2勝3敗、37有6勝14敗，兩初玩真敗，短墩數不等缺深度。'),
'C64-2':('C','有限長度、方向繞柱與不自交具空間深度，初見需自行判繞向；L2顯目前圈數/方向，非解法。'),
'C66-1':('C','現在及下一拍光區與巡燈位置均已公開，完全不是暗抽；印記、牆、光區標記同時顯示過密，L2分層，保留時序深度。'),
'C67-1':('C','三面固定數量投影是真推理，層與坐標對照增加不必要理解成本；L2選格三投影同步提示，非答案。'),
'C69-1':('B','半區配置一條線常成，但真碰撞/游靈方向仍保留；代表盤需多選擇。'),
'C69-2':('C','三靈、三區、墨量與運行轉向同時追蹤；L2顯自身預約轉向及獨立分區狀態，不改動碰撞。')}
# Pair overrides distinguish different fixtures where a version has mixed grades.
PO={'C03-2:07':'C','C03-2:21':'C','C22-2:07':'A','C22-2:09':'C','C28-3:36':'B','C31-2:40':'A','C34-1:32':'A','C40-2:40':'B','C43-2:06':'A','C51-1:05':'A','C53-2:06':'A'}
# Some version grade unanimous but per-fixture disagreements reflect distinct board structure; explicitly choose on evidence.
POD={'C49-1:07':('B','少來物、公開時序，僅配置低壓'), 'C56-1:12':('B','短盤可迅速捕籌，量產分梯度'), 'C60-1:25':('A','3/4槽相同低階策略真敗，非一律兩槽易勝'), 'C60-2:20':('A','另一院非相同兩槽解，條件程序成立'), 'C61-1:05':('B','單回合固定堵點，配置可加變化'), 'C62-1:11':('B','條款數有限，盤面取捨不足，核心保留'), 'C70-1:30':('B','證據對照規模小，配置加差異'), 'C51-2:20':('A','單片仍多候選方向/禁物取捨'), 'C53-1:31':('A','交易短但價格、資源不可逆，合理入門')}
Coverride={'C01':('C','四題材共享落位錨點認知，可局部操作呈現改善，非核心重構。'),'C03':('B','共同三消核心有量產深度，現行代表配置太短，只有連鎖版的欄序呈現需局部改善。'),'C07':('A','準確落塊、旋轉、下一塊已顯，短教學與較長空盤分開，不改核心。'),'C11':('A','雙層橋版本需視圖改善，普通覆格合理；不改核心。'),'C18':('A','低壓真節奏技巧，保持。'),'C20':('A','固定食序可見，普通短盤B而狹道有真時間/路徑策略。'),'C22':('C','多版本資訊呈現與跨輪計畫需要不同L2方案，核心守恆策略保留。'),'C24':('C','跨組托盤共同有限後續資訊不足；L2/3候選，並無核心機制重構。'),'C28':('A','僅順序製程個別抽象題材有負擔。'),'C29':('A','生長接力局部呈現，分枝與週期仍真策略。'),'C30':('C','共用柔面幾何餘裕、承托顯示問題跨版本；保留真碰撞。'),'C31':('C','四版本共用排演時間軸、角色占位及因果資訊整合；不砍時序核心。'),'C32':('A','相容轉接等個別版本負擔高，核心裝置解謎保留。'),'C39':('A','多界空框版高條件，其他版獨立合理。'),'C40':('A','可見預覽和雙照片約束合理，個別遮露證據及簡盤處理。'),'C44':('A','固定堆塔的預覽資訊局部，移動載荷另有真策略，非核心重構。'),'C48':('A','共同車輛技巧有深度，側滑回正版本資訊需完善；單彎配置B。'),'C66':('C','兩版光區/角色/出口狀態整合需分層，下一拍/連續光區不同呈現；不刪巡探。'),'C67':('C','三視圖↔操作層對應跨版本負擔，保留立體投影推理。'),'C52':('A','分類核心合理；僅逐件雙隊列固定等待須局部規則候選。')}
# Map core/variant groups and exact records. For agreed ratings preserve judgment unless concrete adjudication supersedes (C03 etc).
def grade(l,k,a,b):
 if l=='versions' and k in V:return V[k]
 if l=='cores' and k in Coverride:return Coverride[k]
 if l=='pairs':
  if k in POD:return POD[k]
  if k in PO:return PO[k],V.get(k.split(':')[0],('', '依該題材實際不同配置'))[1]
  v=k.split(':')[0]
  if a['grade']!=b['grade'] and v in V:return V[v]
 if a['grade']==b['grade']:return a['grade'],'兩組一致；保留各自實際操作／機制證據。'
 # Remaining discrepancy: if minor A/B and clear explicit board-level evidence, select B; no adverse mechanical changes.
 if set((a['grade'],b['grade']))=={'A','B'}:return 'B','兩組同認核心可保留；一組指出目前代表配置較少決策，列B配置候選，不強制增加難度。'
 raise ValueError((l,k,a['grade'],b['grade']))
def issuelevel(i):return i.get('level',i.get('layer',i.get('L','L6')))
def proposal(i):return i.get('recommendation',i.get('proposal',i.get('recommend','見研究者原紀錄')))
results={};stats={};allissues=[];disputes=[]
for l in levels:
 rows=[];stats[l]={}
 for k in sorted(expected[l]):
  a,b=groups['A'][l][k],groups['B'][l][k];f,why=grade(l,k,a,b);dims=[b['dimensions'][0],a['dimensions'][1],(b if f==b['grade'] and f!=a['grade'] else a)['dimensions'][2],(b if f==b['grade'] and f!=a['grade'] else a)['dimensions'][3],a['dimensions'][4],b['dimensions'][5],a['dimensions'][6]]
  row={'key':k,'A':a['grade'],'B':b['grade'],'final':f,'A_dimensions':a['dimensions'],'B_dimensions':b['dimensions'],'dimensions':dims,'A_reason':a.get('reason',a.get('analysis')),'B_reason':b.get('reason',b.get('analysis')),'adjudication':why,'A_source':a['line']+'/'+l+'.json#'+k,'B_source':b['line']+'/'+l+'.json#'+k}
  if l=='pairs':
   row['core']=k.split('-')[0];row['version']=k.split(':')[0];row['academy']=k.split(':')[1];row['rngA']=a.get('rngType',a.get('rng'));row['rngB']=b.get('rngType',b.get('rng'));row['rngRuleA']=a.get('rngRules',a.get('rngRule',a.get('rngEvidence')));row['rngRuleB']=b.get('rngRules',b.get('rngRule',b.get('rngEvidence')));row['owner']='src/interaction/challenge/'+owner[row['version']];
   for g,r in [('A',a),('B',b)]:
    for i in r.get('issues',[]):
     code=i.get('code','OTHER');level=str(issuelevel(i));
     # Keep independent discoveries regardless of disposition. Configuration B is separately recorded even if representation issue C.
     disposition='候選採納' if ((f in 'BC' and level!='L6') or (f in 'BC' and code=='DEPTH_CONFIG' and level=='L6')) else '留量產／低風險候選，非現行缺陷'
     if f=='A':disposition='保留證據／量產候選，非現行缺陷'
     if k.startswith(('C07-2','C24-2')) and code=='SEQUENCE_INFO':disposition='留量產／預覽候選，已查首輪可續通'
     if k.startswith(('C37-1','C37-2','C36-1','C40-1')) and f=='A':disposition='公共預覽已存在；非現行缺陷'
     allissues.append({'group':g,'key':k,'core':row['core'],'version':row['version'],'code':code,'level':level,'problem':i.get('problem',i.get('description',r.get('reason'))),'proposal':proposal(i),'priority':i.get('priority',i.get('severity','中')),'disposition':disposition,'evidence':r['line']+'/pairs.json#'+k,'original':i})
  if a['grade']!=b['grade']:disputes.append({'level':l,**row,'major':set((a['grade'],b['grade']))=={'A','C'} or ('D'in(a['grade'],b['grade']))})
  rows.append(row)
 results[l]=rows
 stats[l]={'total':len(rows),'agreement':sum(r['A']==r['B'] for r in rows),'disagreement':sum(r['A']!=r['B'] for r in rows),'major':sum(set((r['A'],r['B']))=={'A','C'} for r in rows),'grades':{g:dict(collections.Counter(r[g] for r in rows)) for g in ['A','B','final']},'dimensionDistribution':{g:[dict(collections.Counter(r[g][i] for r in rows)) for i in range(7)] for g in ['A_dimensions','B_dimensions','dimensions']}}
# Additional verified issue not necessarily scored C by independent reviewers: C03 queue symbols actual user's complaint.
for k in sorted(expected['pairs']):
 if k.startswith('C03-2:'):
  allissues.append({'group':'協調者','key':k,'core':'C03','version':'C03-2','code':'VISUAL_INFO','level':'L2','problem':'固定欄序已在盤底以細小字母顯示；使用者未掌握。不是不存在預覽、更非亂數。','proposal':'把剩餘補件移至各欄上緣，使用相同圖示/色符並保留序列先後。','priority':'P1','disposition':'候選採納','evidence':'coordinator/focus-1.webp、coordinator/coordinator-ui.json、C03規則及序列枚舉'})
# classify current confirmed issues only, distinguish optional proposed norm. Count explicit by per subject; independent raw occurrences retained as separate.
current=[i for i in allissues if i['disposition']=='候選採納'];bycode={}
for code in sorted(set(i['code'] for i in allissues)):
 allx=[i for i in allissues if i['code']==code];cur=[i for i in current if i['code']==code];a={i['key'] for i in allx if i['group']=='A'};b={i['key'] for i in allx if i['group']=='B'};bycode[code]={'rawOccurrences':len(allx),'A_unique':len(a),'B_unique':len(b),'both':len(a&b),'onlyA':len(a-b),'onlyB':len(b-a),'confirmedOccurrences':len(cur),'cores':sorted({i['core'] for i in cur}),'versions':sorted({i['version'] for i in cur}),'pairs':sorted({i['key'] for i in cur}),'levels':sorted({i['level'] for i in cur}),'evidence':[{'key':i['key'],'problem':i['problem'],'proposal':i['proposal'],'group':i['group'],'source':i['evidence']} for i in cur]}
# Candidate merging by problem category, version, proposed level. Each retains affected pair IDs and all original proposals.
cand=collections.defaultdict(list)
for i in current:cand[(i['version'],i['code'],i['level'])].append(i)
# explicit optional candidate scope, L4/L5 only if source specifically requires mechanics change; no blanket authorization.
candidates=[]
for n,((v,code,lev),xs) in enumerate(sorted(cand.items()),1):
 pairs=sorted({x['key'] for x in xs});candidates.append({'id':f'Q{n:03}','version':v,'core':v.split('-')[0],'problemId':code,'level':lev,'pairs':pairs,'problem':list(dict.fromkeys(str(x['problem']) for x in xs)),'proposals':list(dict.fromkeys(str(x['proposal']) for x in xs)),'groups':sorted({x['group'] for x in xs}),'expectedEffect':'配置增加有意義決策或分層' if lev in ('L1','L6') else '降低無謂理解與預判負擔，保留真正決策' if lev in ('L2','L3') else '必要局部規則調整，需再次證明深度及公平','authorityChange':lev in ('L4','L5'),'userDecision':lev in ('L4','L5'),'cost':'低：文字／既有圖元或單配置' if lev in ('L1','L2','L6') else '中：共用模組或局部版本規則與回歸','art':'新增正式美術非預期；現有圖元/標示優先','otherImpact':'同版代表題材；共用模組則核對同契約相依版','regression':'真UI初玩、合法成功/拒絕/失敗、必要離線盤面可達、直橫與桌機；僅受影響版本','priority':'P1' if lev in ('L2','L3','L4') else 'P2/量產','evidence':[x['evidence'] for x in xs]})
for l,rows in results.items():
 (P/(l+'-matrix.json')).write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
 with open(P/(l+'-matrix.tsv'),'w',encoding='utf8',newline='') as f:
  w=csv.writer(f,delimiter='\t');w.writerow(['ID','A','B','統整','A_七維','B_七維','統整_七維','裁決理由','A證據','B證據']);w.writerows([[r['key'],r['A'],r['B'],r['final'],','.join(map(str,r['A_dimensions'])),','.join(map(str,r['B_dimensions'])),','.join(map(str,r['dimensions'])),r['adjudication'],r['A_source'],r['B_source']] for r in rows])
(P/'disagreements.json').write_text(json.dumps(disputes,ensure_ascii=False,indent=2)+'\n');(P/'issue-occurrences.json').write_text(json.dumps(allissues,ensure_ascii=False,separators=(',',':'))+'\n');(P/'cross-issues.json').write_text(json.dumps(bycode,ensure_ascii=False,indent=2)+'\n');(P/'candidates.json').write_text(json.dumps(candidates,ensure_ascii=False,indent=2)+'\n');
stats['issues']={'rawOccurrences':len(allissues),'confirmedOccurrences':len(current),'affectedPairs':len({i['key'] for i in current}),'affectedVersions':len({i['version'] for i in current}),'affectedCores':len({i['core'] for i in current}),'candidates':len(candidates),'levels':dict(collections.Counter(x['level'] for x in candidates)),'problemTypes':len(bycode)}
(P/'statistics.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2)+'\n');print(json.dumps({l:{k:v for k,v in stats[l].items() if k!='dimensionDistribution'} for l in levels+['issues']},ensure_ascii=False,indent=2))
