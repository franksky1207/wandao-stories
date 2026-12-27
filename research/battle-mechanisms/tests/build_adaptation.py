import json,re,collections,hashlib
from pathlib import Path
P=Path.cwd() # run from repository root
maps=json.loads(r'''{"skill":{"01A":"施放者實際軸向；固定折點，折返需真正再碰撞，不把同一玩家當作側列。","01B":"高血合法靶（單玩家通常自己）預排同根各印；真死亡才向合法鄰靶移交，無靶止；IV只能讀自身專屬固定前兩段。","02A":"近星錨用施放者而非固定全域玩家；研究推薦以施放者當時位置／其後移動的局部自體中心繞行（待正式幾何驗），接觸按軌節及合法半徑，出口重指不超程；不當召物生命。","03A":"原靶鎖點在施放瞬間確立，施放者移動不把殘斬跟著搬移，玩家固定但不保證任一段必中。","04A":"依caster位置選合法深靶；門換投射出口不移目標/不增程，側刀與軸收斬按真實門沿。","04B":"普通可移目標才可門牽；玩家固定且不屬普通敵、不申請虛構拒控。III原明載免移者原位置門壓仍算；IV純尾控無合法位移無額外傷。","05A":"沿施放者實際前向軸的地脊逐節冒出，若同一玩家遇多合法不同段可傷，不按大型圖重複。","06A":"牽聚/回推需可移且合法；固定玩家沒有位移收益但浪刃、後浪、沖刷、反捲原法定傷不變。II正式回推後浪代理缺位移錄，以權威事件待補驗。","07A":"首雷合法即生效；後跳需未訪鄰靶；III最後實際命中節點留一次地印；IV明載單靶仍有返回首靶回雷，不用虛構第二靶。","07B":"首拍凍依法定普通靶；待裁決可讓玩家接收同一凍結的停施放語義或保持普通守門；沒實效凍仍依原排程碎擊；IV推不可移玩家不假飛，原傷保留。","08A":"依合法鏡點幾何瞬時主束與側、反束、碎光；不按畫面射線碰撞，不保證尾段命中固定目標。","09A":"只有施放者自己活且缺血；不要求有敵靶、不讀受傷史，分療每段重查活和缺口；不得友療或復活。","09B":"鎖當時最高血合法敵，按實際同靶精準四階連段；不變全域多次重複。","10A":"唯一原生伴獸、所屬陣營繼承、S直接咬擊；最近合法敵、回守/躍擊/自然退場痕依階；無靶不咬不改友敵/不新召，壽命有限。","11A":"先合法直接傷、附著現靶；一次移植須另一合法鄰敵，無旁則不虛移；IV明載原靶孢潮保留，固定節拍有限。","12A":"僅首根冠合法束地；玩家固定，束地無移動收益且不新增禁技，除非使用者另裁決既有禁錮含行動鎖。餘段不二次禁錮。","13A":"去與回為不同合法碰撞段、回路軸不追玩家位置；施放者移動時回航終點需明確權威參數（預設起點快照，不作新傳送），IV回到起點才合法補渡刃。","14A":"移動有效持傷區按實際路徑、同根重疊一靶一跳，點爆與醒塵依階；不能拖走玩家。","14B":"原生巨偶依合法高血靶附近生成、同陣營S，短追擊及手臂同節拍；不擋路/嘲諷/拖低玩家或王速，IV自然醒散終段。","15A":"靶施放當時落點描圈；不繞施放者、更不能每幀跟著靶新算，閉合/圈內尾切照原。","15B":"以最近敵掌根撞、後列指線；單靶根撞及實際指線只依合法段，不把固定玩家重複穿成後列。","16A":"固定岔點提前分兩線；單靶按原方向兩側分線；每路第一次合法命中才有子段，不補漏靶。","16B":"主槌鎖定高血靶，旁影只合法側線；IV背側切片按原軸，不把槌影當第二重擊。","17A":"短暈原為普通敵合法；玩家是否適用需新裁決，保守原守門亦保留完整掌壓及IV排定點爆；第二脈衝不得再次暈。","17B":"依實際前向逐拍扇刺、中心針，玩家可能遭多合法獨立段但不能假造後列穿刺。","18A":"圖騰是有期限原生召物、固定座標局部脈衝；離場不再召物，攻擊只近區合法靶；S來源根保留。","18B":"單次英雄幻像不是召物、不增加HP/碰撞/持續擋敵；按切線/扇/終端刃合法段。","19A":"直擊與自身烙印爆才可傳；真原根擊倒且有活合法鄰敵才有限傳，不能依友軍死亡或玩家結束後新靶造鏈。","19B":"近側聲環合法打擊；只合法可移靶可推出，玩家位置不變，內環不再推。","20A":"砲座在施放者側合法初始座標、固定原生S與有限壽命；源亡不新召，既射投射依權威路徑不瞬移，20D改派一次且碎片終端。","21A":"真正主瓶破裂後同根子滴有限分裂，逐滴真接觸，III追合法靶，IV終點爆；不把主瓶/子滴/滴爆混增液。","22A":"同根碰撞後只向可及未訪鄰靶跳，無旁停止，IV原靶終擊依明載，不補全絡。","22B":"四邊合符的實際向心面，非靜態場；同靶終擊一次，不從四邊圖層重算。","23A":"合法靶點固定架虛拱/落砸，無障礙；III/IV可移小怪才推出，玩家原地受法定傷；大型王不因面積多判同段。","24A":"真雙門各獨立生成有效刃，按原中心幾何，不能搬玩家、投射或放大門交會傷；IV第二軸守門。","24B":"固定初生短群彈，單靶可自然會聚；首次轉向後才有明載一次失靶認領，不把認領當新彈。","25A":"圓心由當事施放者實際位置起、行波依掃過節點去重，IV反向帶真接觸；不跟玩家固定座標作假中心。","25B":"預定序列封包，IV明載單敵時回原靶；首／尾按原有段，尾包不開新根。","26A":"導示紙偶及接力只原招模板，非常駐召物，不讀其它技能/暴擊/道具，不依可視紙偶當HP靶。","26B":"固定法定地區和預設書寫節拍，粉塵真區內才中，IV累積只讀自己。","27A":"近靶兩面合榫，接合/反向木楔各實碰撞，沒有因咬合名稱新定身。","28A":"衝列影鋒不是移動施放者、不是召物；真正去回碰撞段和終點裂線，不能因玩家固定判全部。","28B":"低碑固定波階，對角/外沿/末塌按原波，同波同靶一筆，無物理障礙與額外控制。","29A":"合法近敵正劈及後續破字，『重頓號』不是打斷吟唱。","29B":"按原軌跡節點轉形，音波仍是實傷；『封詞』不是沉默，末束點爆有限。","30A":"敵人面向合法近靶單側扇；II以上普通可移靶才推，固定玩家不推、原段傷照算。","30B":"預設合法靶腳下幻箱爆；III以上原本合法普通靶短根束，固定玩家自然無移動效，不附禁技，IV封條實傷。","31A":"施放者自身每根最多一籌，與金錢/他技無關；單敵時III集中回擊明載，IV專屬震擊。","32A":"選密點同心離散帶重拍，無旁靶則單合法靶中心，不按音效多重。","32B":"鎖定實際弦端和直線；施放後不隨敵改點，短弦/尾震是有限段。","33A":"有效邊緣而非中心全部命中，各階外緣刮擊需真接觸；不更改行為。","34A":"固定威脅落點字釘，排程後破字/裂側/筆鋒；無目標即無新根，原排段只保合法位置。","34B":"原接敵軸分列刀線、各列真距空隙，不能併成實心全覆蓋。","35A":"原生替身有期限S，II+僅可換目標的普通敵下一合法動作改靶、王免；玩家不是普通敵且不改自動瞄靶，I階不能誘導。候選段記『玩偶未被擊倒』，具體可攻擊/HP為35A單獨待裁決；無通用召物盾。","35B":"景板為連續有效掃面，停點與折翼依原排段，非召物、不移本體/不阻導航。","36A":"活且缺血的施放者自己，依分段短供餐；每段重查，自身死亡不療，沒有敵靶亦可合法治療，不夥伴互療。","36B":"密點正常灼傷和短熱油地面，沿原油連續表面一次蔓延、尾燙；不是所有接觸再次生油。","37A":"具象跑者沿合法軸不是移施放者，真接觸才中；尾掃有限。","37B":"按固定兩輪散片時序，不需前彈中才下一輪；合鐘只由實際合格尾片合法形成。","38A":"合法可移普通靶才擒擲，玩家不得移；原明載免移原地掌震（不虛構後列事件），不附帶暈眩。","38B":"鎖合法最近威脅，固定序列，不擅自新增擒擲；靶亡後只在原位完成合法尾段。","39A":"舊器近靶扇帶原擺／反擺，按原拓印起訖和末震，不把器物當召物或真物理障礙。","40A":"盒域固定合法節拍、牆槌為傷害表現，沒有原生導航鎖或位移；只有40D另有明文可動靶短移。","40B":"巨掌一次性造物，不是召物/障礙；合法高血敵和幾何依逐段，未到階不增手。"},"item":{"01D":"至少兩名同批真實P實扣敵；單靶不發，不能跨同根不同段湊二靶。","02D":"C獨立節拍合法敵存在才落星，碎光只真碰撞、去重，無靶不積欠。","03D":"空間緩速只減可移者移速，玩家固定本身無收益，不能改玩家CD/時鐘或造另傷。","04D":"必須04A出口或04B合法出口壓；單靶明載合法原路徑，楔刃終端非新門。","05D":"N05正常地脊真傷後僅普通可移靶抬升；玩家無移動、原岩傷仍算，不新增第二岩傷或Q。","06D":"只有真正多靶同潮有效位移聚撞才發，玩家唯一且不可移，不發；不得以重疊畫素假撞。","07D":"N07原正常雷或冰雹傷，無論能否凍都附同owner同item同靶一槽電灼；I不再觸發。","08D":"有合格P才開短易傷，首擊不回算；後續P/S/T受有效最強單槽，I不再乘；不能把B普攻當P。","09D":"直接實扣R後活著首次越線；同事件去重，再次越線才觸發，致死不療；治療不開鏈。","10D":"只有自己10A原生S有效咬；旁無不造靶，原明文孤王側擊若裁決角色泛化可對唯一合法玩家，若保留孤王身份守門則不發副擊；不能新增一般單靶保底。","11D":"R取真實直接承傷排除T/I/自己，合法活來源才附蜂毒；召物不可承傷時不能改毒其owner，終端。","12D":"N12真傷就中毒不需根束；唯一宿主真K且合法可移才移剩份，沒有旁敵則止，不複製。","13D":"只有合格P/S/T唯一K；若只有玩家且玩家死即終局，不保證敵人喝血延命，死者不能療；I擊殺不開。","14D":"N14/T14A/S14B原生合法傷附夢痕，owner+本件+靶刷新；不新增召物或頻率。","15D":"C讀同owner最近合格P單段模板與期限；不讀敵方基本B、S/T、他人根、I或裝備/暴擊/控場，碰撞不保證。","16D":"N16完成指定真分岔/主槌才出判矢；單王背線原明文角色資格待映射，無旁不自行造新矢。","17D":"有效P同一owner同一根只累進一次，滿額密側（單一合法靶可照原軸）；I不蓄自身。","18D":"S18A或N18正常真命中才矛影；單王原明文單靶補線適配按合法靶，不新增圖騰/英雄。","19D":"P附印+合法原根K才爆；玩家終局死亡無後續假靶，終端不再開K；印不等於19A。","20D":"自己20A S砲一次改派失效靶；有效命中原砲+終端碎片同點不再算直接傷；旁無則自然止。","21D":"僅N21真主瓶裂鋪液，子滴不造第二液；同owner同根同靶接觸依實傷，終端。","22D":"N22原技能真正終止一次才向側殘光，無接觸不假補，不要求兩招同時有。","23D":"N23拱座架起即固定帶，區真接觸才傷，同本道具實體重疊去重，不阻路/減傷/攔彈。","24D":"R實扣且來源仍合法受傷才反傷，排除T/I/自傷；源亡不可轉owner，敵方普攻可作玩家的R但反傷不能再開R。","25D":"完成同批P後另有未被擊中的合法近靶才轉送，單玩家無旁則不發。","26D":"N26原紙偶/板書有效傷，僅普通可移靶側移；玩家不移不改原傷/不造新碰撞。","27D":"N27真榫板接合才造一次性留置木屑；原靶同樣可觸，接觸後耗盡，不造新榫不阻敵。","28D":"N28任一原招可立碑並自然期限一碑兌現；真正配對才以同批橫波取代單碑，按owner限定配對，不湊跨敵碑。","29D":"N29有效傷後同owner同靶只一枚待爆、不延期；真死亡舊點按原段，終局不再結算未來爆。","30D":"Q僅合法控制請求被明確抗性/身份免疫拒，固定玩家位移不適用、牆、未中、非法靶、無實效不算；不以普遍免移虛加傷。","31D":"只有P真唯一K與正溢額，且另有合法活靶才轉，不因玩家終局死創旁靶、不讀I/S/T/B。","32D":"N32真正末拍/尾震的音叉真撞才開牆一次，不碰撞即自然落空，牆純傷非障礙。","33D":"N33有效框刮真接觸墨脈衝，合法傷保留、玩家固定無吸攏，不同owner不抹除原生傷。","34D":"保留只有可處決普通/精英合法靶；玩家不是普通/精英，故不處決玩家；免疫/鎖血不附贈傷，I擊倒無K。","35D":"N35正常權威退場一次才拖合法靶及落錘；玩家固定不拖但原明載免拉原地落錘，死亡被擊毀是否等同正常退場按原契約不能假造。","36D":"N36有效餐/鍋完成且有合法靶時才蒸浪，單一傷+原短慢；玩家固定短慢不影響CD/施放；無靶不取消原療。","37D":"合格唯一K才旗矛，真合法後排接觸才中，玩家終局死沒有未來合法靶，終端不製新旗。","38D":"只同owner P真實實扣、本人活且缺血才療；不讀B、S/T/I、溢額，不能復活。","39D":"C獨立合法定時近敵切向滾輪、末碰撞真正分碎，無靶不積欠，不是召物或承印前置。","40D":"N40/T40A有效原傷後只有可動靶合法短移，固定玩家保留原傷但無移動，不從動畫假命中。"}}''')
matrix=P/'research/art/battle-stage4-effects.json'
configs=P/'research/enemy-ability/battle-enemy-ability-candidates.json'
ability=P/'學院能力規模研究.md'
def gitblob(p):
 b=p.read_bytes()
 return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
assert gitblob(matrix)=='284932b1ffb02759c650beef073396395b318c76'
assert gitblob(configs)=='968ffe6d407f9fec63a61d805730476e6b7a3d7b'
assert gitblob(ability)=='9b1d4e5114d801f3c4d3b1fae2335ff1888b1bc3'
r=json.loads(matrix.read_text())['rows']
a=json.loads(configs.read_text())['rows']
byid={x['id']:x for x in r}
assert len(byid)==296 and len([x for x in r if x['category']=='skill'])==256
assert len({x['id'] for x in a})==80 and sum(len(x['skills'])for x in a)==177 and sum(len(x['items'])for x in a)==23
assert len(maps['skill'])==64 and len(maps['item'])==40
selected=collections.defaultdict(list)
for act in a:
 for x in act['skills']+act['items']:
  f=byid[x['id']]
  assert x['name']==f['name'] and x['formal_effect']==f['formal']['effect']
  selected[x['id']].append(act['id'])
 for it in act['items']:
  f=byid[it['id']]['formal']; labs=re.findall(r'\d\d[AB]', f['type_and_links'])
  if labs: assert set(labs)&{x['id'][:3] for x in act['skills']},(act['id'],it['id'])
rows=[]
for i,x in enumerate(r):
 f=x['formal'];id=x['id']; is_skill=x['category']=='skill'
 key=id[:3] if is_skill else id
 adapt=maps['skill' if is_skill else 'item'][key]
 status='正式語義來源不變／本線敵方適配推薦待裁決'
 row={'id':id,'name':x['name'],'matrix_row_zero_based':i,'status':status,'formal_source':f['source'],'formal_effect':f['effect'],'formal_guard':f['guard'],'used_by':selected.get(id,[]),'enemy_adaptation':adapt}
 if is_skill:
  candidate=x['candidate']
  control=list(candidate['controlEffects'])
  row.update({'tier':x['tier'],'targeting':f['targeting'],'trigger':'自動施放：自身仍活，冷卻就緒，合法目標與原條件均滿足；09A/36A只需自身活且缺血。','candidate_only':{'source':candidate['source'],'segment_count':len(candidate['segments']),'event_families':dict(collections.Counter(z['eventFamily'] for z in candidate['segments'])),'control_effects':control,'timing_geometry_reference':candidate['timing_geometry_reference']}})
  if 'research_gap'in candidate: row['candidate_only']['research_gap']=candidate['research_gap']
  if key in ('12A','30B'):
   row['control_decision']='原普通敵束地守門與玩家固定身分不改；推薦玩家移動無實效、不禁新施放；30B只有III/IV有束地。'
  elif key in ('07B','17A'):
   row['control_decision']='原普通敵守門；方案A保留原守門，玩家不被硬控；推薦方案B僅此兩類暈/凍允許玩家作合法目標並暫停新主動施放，需正式裁決。未採A/B均保留傷與明載免控段。'
  elif control or key=='06A':
   row['control_decision']='固定玩家不移動、不改瞄靶或控制Q；已合法的傷與原明文免移段保留；對可移合法敵照原有效控制。'
  if key in ('10A','14B','18A','20A','35A'):
   row['summon']='原生召物S；owner陣營、有效期間與同根合法段。35A玩偶HP及可承傷獨立待裁決；其它不新增通用HP與預定敵。'
  if key in ('09A','36A'): row['healing']='施放者自療；每療段存活且真缺血；不友療／不復活。'
 else:
  row.update({'trigger':f['trigger'],'type_and_links':f['type_and_links'],'formal_target':f['target'],'link_any_of':re.findall(r'\d\d[AB]',f['type_and_links'])})
 rows.append(row)
slotrows=[]
for act in a:
 slots=[]
 for slot in act['skills']+act['items']:
  m=next(x for x in rows if x['id']==slot['id'])
  v={'id':slot['id'],'name':slot['name'],'matrix_row_zero_based':m['matrix_row_zero_based'],'formal_name_effect_match':True,'effect_contract_ref':slot['id']}
  if 'link_any_of'in m:v['linked_skill_slot_ids']=[x['id'] for x in act['skills'] if x['id'][:3] in m['link_any_of']]
  slots.append(v)
 slotrows.append({'id':act['id'],'name':act['name'],'first_stage':act['first_stage'],'basic_attack':act['basic_attack'],'skills_count':len(act['skills']),'items_count':len(act['items']),'slots':slots,'control_slots':[x['id'] for x in act['skills'] if next(z for z in rows if z['id']==x['id']).get('control_decision') and byid[x['id']]['candidate']['controlEffects']],'summon_slots':[x['id'] for x in act['skills'] if x['id'][:3] in ['10A','14B','18A','20A','35A']],'self_heal_slots':[x['id'] for x in act['skills'] if x['id'][:3] in ['09A','36A']]})
counts={'matrix_coverage':len(rows),'skill_tiers':sum('tier'in x for x in rows),'items':sum('tier'not in x for x in rows),'candidate_segments':sum(x.get('candidate_only',{}).get('segment_count',0)for x in rows),'candidate_control_records':sum(len(x.get('candidate_only',{}).get('control_effects',[]))for x in rows),'config_coverage':len(slotrows),'skill_slots':sum(x['skills_count']for x in slotrows),'item_slots':sum(x['items_count']for x in slotrows),'configured_effect_ids':len(selected),'configured_item_ids':len({x['id'] for it in a for x in it['items']}),'configured_control_actors':sum(bool(x['control_slots'])for x in slotrows)}
assert counts['candidate_segments']==829 and counts['candidate_control_records']==41
out={'status':'第2批B線工作05～06研究推薦，待使用者裁決，不改正式技能效果、80配置、296矩陣、數值或程式','base_commit':'30a899b09c13c9cd690142bb88a169ec73b720ae','input_blobs':{str(matrix.relative_to(P)):gitblob(matrix),str(configs.relative_to(P)):gitblob(configs),str(ability.relative_to(P)):gitblob(ability)},'coverage':counts,'rules_reference':'README.md#研究線b工作0506玩家受控及敵方技能適配','effects':rows,'enemy_configuration_crosscheck':slotrows}
# Independent review: family-wide notes cannot grant higher-tier events.
out['tier_gate']='家族共用適配說明並非本階新增事件；只依正式本階與前階合法累進效果及已解鎖實際段（不得靠家族文字或數值候選提前解鎖高階）。'
for row in out['effects']:
 if row.get('tier'):row['tier_gate']='formal_unlocked_tier_segments_only'
(Path('/tmp')/'wandao-b2-effect-adaptation.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(counts,ensure_ascii=False))
