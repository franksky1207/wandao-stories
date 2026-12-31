// Research only. Based on round2 input snapshot 38538fc1d4ca0b9b3f68de2c3542de113a6acdae.
// Run from this directory: node sim.mjs coarse|coarse2|fine|fine2|final|recovery
import fs from 'node:fs';import {gzipSync} from 'node:zlib';

const INPUT={"school":[["01","數學","推理","感知、時序"],["02","天文","感知","操控、時序"],["03","時間","時序","感知、轉化"],["04","空間","操控","推理、策略"],["05","大地","構造","轉化、生命"],["06","海洋","操控","轉化、感知"],["07","氣象","轉化","感知、協調"],["08","光影","感知","操控、構造"],["09","醫學","生命","感知、操控"],["10","幻獸","協調","生命、感知"],["11","生態","生命","協調、轉化"],["12","植物","生命","構造、操控"],["13","靈魂","精神","操控、生命"],["14","夢境","精神","時序、構造"],["15","記憶","精神","感知、時序"],["16","命運","策略","推理、操控"],["17","心靈","精神","操控、感知"],["18","神話","精神","構造、協調"],["19","怪談","精神","轉化、推理"],["20","機械","構造","感知、策略"],["21","鍊金","轉化","推理、感知"],["22","魔法","構造","轉化、精神"],["23","建築","構造","操控、策略"],["24","異界","轉化","操控、策略"],["25","資訊","推理","時序、策略"],["26","教育","協調","時序、推理"],["27","工藝","構造","操控、感知"],["28","歷史","推理","時序、構造"],["29","語言","時序","推理、轉化"],["30","法律","推理","策略、感知"],["31","經濟","策略","推理、時序"],["32","音樂","時序","協調、感知"],["33","美術","感知","構造、轉化"],["34","文學","時序","精神、推理"],["35","表演","協調","精神、構造"],["36","美食","轉化","生命、時序"],["37","競技","協調","策略、操控"],["38","武術","操控","時序、協調"],["39","遺物","感知","構造、時序"],["40","創世","構造","轉化、協調"]],"skill":[["01A","數學","折線截擊","推理","—","穿線彈先直行，再折進側列，終段折返補穿。固定折點不追靶，推理足以對應切線及折返；不把每條投射方向都當操控課。"],["01B","數學","遞推落印","推理","時序","單靶系列落印；高階可承接換靶並用同根前段加重終印。同一根逐印遞推且可換靶，推理管承接、時序管累進，並非研習瞄準。"],["02A","天文","近星巡軌","感知","時序","近星貼身巡軌接觸打擊，過星點甩光並在解軌時放彗尾。感知用於辨認近、遠星點；時序用於過點及解軌，不需操控另一條路線。"],["02N","天文","隕晶砂生產","感知","—","同一隕晶砂放置產出，供武器；各階只提升產出層級。辨識、篩選同一隕晶砂；四階只開原料的放置產速，不換配方。"],["03A","時間","遲到之刃","時序","—","在原靶位置排一記遲發刃，高階改向回切及補橫斬。鎖住原點只是施展規則，遲發、反向回斬仍由同一拍差安排；取消感知副門檻。"],["03N","時間","定相砂生產","轉化","—","同一定相砂放置產出，供通用洗煉；各階只提升產出層級。固定同種定相砂的可用相態；時間感知是學院背景，不另加拍序門檻。"],["04A","空間","異口換軌","操控","構造","劍片進門後換側門打靶，高階加門沿小刃及關門收斬。核心是指定側門出口重導劍片；構造負責配對門，非飛行速度。"],["04B","空間","對門重排","策略","操控","成對短門牽移合法敵，後續出口門壓及反推；免移仍受傷。折短門重排敵群至可達出口，策略處理落位取捨、操控完成牽移；搭建拱體不是重點。"],["05A","大地","岩脈破土","構造","—","地脊先逐節傷敵，後以石柱、錯步破土與前端崩塌收斂。固定岩脊和柱崩靠形體成立；左右錯步不需另考操控。"],["05N","大地","岩芯鋼生產","轉化","—","同一岩芯鋼放置產出，供武器；各階只提升產出層級。使岩料成為可用岩芯鋼；不把地脊控場強塞成生產條件。"],["06A","海洋","回潮牽引","操控","—","牽聚再劈潮，逐階加推、中心沖刷及逆捲浪。同一批敵人的牽聚、推散及末潮反捲都是位移操控，不是讓多個單位分工。"],["06N","海洋","耐蝕鹽生產","轉化","—","同一耐蝕鹽放置產出，供防具；各階只提升產出層級。以析離方式理解同一耐蝕鹽的放置產出；潮流技能不參與生產。"],["07A","氣象","風雷接枝","推理","—","鄰靶閃電單鏈，往後加入末點雷印及返首雷。推理負責合法鄰接、不重訪及返首；單道雷鏈沒有多位獨立施放者接棒。"],["07B","氣象","寒雲凝霜","轉化","感知","首冰雹與冷域，後加解凍碎冰及終段雪崩。雲霜凝結、解除碎冰及末雪崩是狀態變化，感知辨合法碎裂落點。"],["08A","光影","折鏡流光","感知","推理","瞬達主光束，逐步加入鏡點、反向切線與碎鏡光刀。瞬達反束靠鏡面與固定反射關係，用感知與推理，不視同彈體追蹤操控。"],["08N","光影","偏光片生產","感知","—","同一偏光片放置產出，供飾品；各階只提升產出層級。辨色偏與方向，使偏光片可辨且可用；不要求能操縱戰鬥光束。"],["09A","醫學","戰地急救","生命","—","未滿血且存活即急補，高階加入第二療段及療量。隨生命缺口急補與第二療段，重點是復原，缺口辨識不另設門檻。"],["09B","醫學","外科光刀","操控","感知","對高生命靶切割，後加異向刀面集中手術傷。鎖厚敵後做精密多切面；操控與感知比會不會治療更貼近本招。"],["10A","幻獸","巡獵伴獸","協調","生命","獵獸自行追咬，逐階取得回守掃、跳前列與返巢爪傷。召物自尋、回守與撲擊，重點是人獸分工，其次是在不同狀態維持活體作戰。"],["10N","幻獸","幻獸鱗生產","生命","—","同一幻獸鱗放置產出，供防具；各階只提升產出層級。幻獸鱗来自活體材料的穩定供應，不需要駕馭戰鬥伴獸或打怪。"],["11A","生態","寄生孢潮","生命","轉化","孢核接種持傷，後可移植鄰靶並在移植點放同根孢潮。接種、附著持傷與移植是活體宿主間的生命變化，不要求擊殺或隊形。"],["11N","生態","護苔絮生產","生命","—","同一護苔絮放置產出，供防具；各階只提升產出層級。護苔絮來自維持護苔生長，不拆成另一次物種協作門檻。"],["12A","植物","蔓根束地","生命","—","根網冒刺和禁錮，後續收根再刺、重刺及碎枝。冒刺、收根與碎枝都是活根展開後的連續成果；不因根系呈現網格就另外考構造。"],["12N","植物","韌藤絲生產","生命","—","同一韌藤絲放置產出，供武器；各階只提升產出層級。韌藤的培育以生命為主，採絲槽只是理解，不把裝備工藝當育藤前置。"],["13A","靈魂","靈舟返航","精神","操控","靈舟去回皆能中靶，高階穿透並返程到點補渡刃。需以靈態承載去回舟路，又要控制兩段合法碰撞；不是重播。"],["13N","靈魂","映靈露生產","精神","—","同一映靈露放置產出，供通用洗煉；各階只提升產出層級。操持靈態來源供映靈露；可想像穩定相態，不必再考製程。"],["14A","夢境","浮夢之床","精神","時序","移動夢床撒夢塵，後在到站點爆並反掃醒塵。夢床具現後滑行及醒散，由時序組織到站爆與逆向醒塵。"],["14B","夢境","夢醒巨偶","精神","—","巨偶落下再自尋近靶掌擊，後能轉臂及退場夢錘。精神維持單一夢像巨偶的具現；雙臂及退場終擊是同一召物的動作。"],["15A","記憶","留影環掃","精神","感知","固化敵靶輪廓沿線掃，閉合逐階補中心與圈內切。把敵人在施放瞬間的輪廓固化成心像，再量取線與中心閉合。"],["15B","記憶","青掌穿列","精神","—","掌擊沿指線送進敵列，逐階穿透、集中掌力與反指印。掌印與回指都由同一追憶具現，送往後列不是玩家精度操作；拔掉操控。"],["16A","命運","因果岔箭","推理","策略","提前規畫雙路箭，首次接觸可生穿透子段，末段補中線。先確立 Y 形合法分支，再把有限的主、子段分派給各線；分岔不是初生散彈量。"],["16B","命運","錯身落槌","策略","推理","鎖厚敵落主槌，逐階長出側槌影及背側切片。一主槌和旁側錯位補傷是有限打點配置；推理處理主副位關係，不考經濟收益。"],["17A","心靈","念壓","精神","—","定敵念壓兼短暈，高階同根短脈衝與終段點爆。意念壓擊到點爆放在同一精神核心；不因強控或集中傷再加一條門檻。"],["17B","心靈","逐拍念刺","時序","—","近敵扇刺逐段收線，高階加中心貫針。扇刺開合與中心貫針採固定分拍，以時序為需求；不因針的扇形或方向再加操控。"],["18A","神話","地鳴圖騰","構造","—","固定圖騰自行週期傷，後增落地震與退場尾波。構造是立起固定脈衝圖騰的根據；定期作用不等於多單位協作。"],["18B","神話","英雄幻斬","精神","時序","英雄像切入後橫掃，後段加立斬及退場刃。英雄剪影承載心像；切入、橫掃與退場按序完成，不是持續召物。"],["19A","怪談","黑印倒數","轉化","推理","首烙固定延爆，逐階使自身擊殺可有界傳爆，不必等擊殺才施放。詛咒標記轉爆，有限傳遞有自己的終止邏輯；不靠通用擊殺施放。"],["19B","怪談","空椅怪聲","精神","—","空椅聲環向外推，高階再生中央尖鳴及不推敵的回聲。怪聲在空椅具現後沿規定規則推、收，精神是必要辨識點；不把固定附帶的推敵效果再設成獨立門檻。"],["20A","機械","自動砲座","構造","—","安置固定砲座自瞄，升階加入穿透與拆台重砲。單具砲座自行索敵，不需要多單位協作；安置、穿透與拆台以機件構造為主。"],["20N","機械","武器製作","構造","—","使用武器三料製作，逐階開放對應武器階級。構造對應以既定三料裝配武器及各階製作權限，沒有另一項由玩家操作的辨材驗件門檻。"],["21A","鍊金","裂瓶飛滴","轉化","—","擲瓶先傷，後解鎖子滴分裂、追敵及末端爆裂。碎裂、液滴轉追與末端爆是同一次藥液變化的後續，沒有要另學投擲技巧。"],["21N","鍊金","通用洗煉","轉化","—","用兩種洗煉料更新未鎖詞綴數值，逐階開放對應裝備。轉化對應更新未鎖詞綴數值；鎖定由既有規則保護，不是技能額外要求的推理門檻。"],["22A","魔法","刻石跳折","操控","推理","刻石撞靶後按合法折線彈返，高階附交叉線與終擊。依有效碰撞的後續路線控制彈返，判定合法折線，不等敵人出招。"],["22B","魔法","四面收符","構造","—","相對符邊向心合圍，高階補沿路切割及中央破印。四邊以合陣結構向心組裝；索敵與切入不另要求操控。"],["23A","建築","落拱崩擊","構造","—","架拱砸下，後加兩腳砸、推敵及倒拱地裂。拱頂、腳與崩落是一個承重構造，位移為其中既定效果，取消操控輔助。"],["23N","建築","防具製作","構造","—","使用防具三料製作，逐階開放對應防具階級。既有三料組成防具；只有構作門檻，不把工料分配再設一把鎖。"],["24A","異界","界口交刃","轉化","—","兩端界門各生新刃，高階以交會點傷與第二組門對補剪切。不同出口直接生新刃，無多個獨立單位協作；保留異界媒介轉化，不另考協調。"],["24B","異界","異質尋矢","策略","—","群追彈各自追靶，高階失靶可重配一次並留下落礫。失靶重配才是此招的主題，飛行轉向只是實現分配結果，不設操控第二關。"],["25A","資訊","掃描脈衝","感知","—","掃描波由玩家向外，逐階穿近列、留短痕、反校驗。徑向掃描、定位命中並反校驗，主要是取得空間覆蓋；不添加真假判謎。"],["25B","資訊","分段封包","時序","策略","預排封包逐段打擊，後段貫穿並投向未覆蓋區。先編排封包到達順序，再把終包分給尚未覆蓋的位置；不是任意提高投射數。"],["26A","教育","紙偶接棒","協調","時序","紙偶接棒後同招跟做，高階延伸接力與教具轉交。示範者與紙偶接棒，時序安排既定示範和跟做；不讀他技傷害。"],["26B","教育","重寫板書","時序","轉化","同處按序重寫，後留粉塵且以同招筆畫做總結落擊。同焦點擦寫、粉塵與總結墜擊是練習順序加媒介變換。"],["27A","工藝","咬合卡榫","構造","—","榫板往內咬合，逐階加齒、外散楔及榫心短鑿。齒、楔、榫心是同一個接合結構的作用，不因向外散楔加考操控。"],["27N","工藝","飾品製作","構造","—","使用飾品三料製作，逐階開放對應飾品階級。已解鎖飾品的材料接合是構作；尺寸檢驗留在研習特色，不單開門檻。"],["28A","歷史","回鋒軍影","時序","協調","虛影前鋒直衝，升階折返並補漏，結束留下裂線。回鋒軍影先撞再折返，時序安排去回，協調使陣列同根補漏。"],["28B","歷史","斷代碑震","時序","構造","低碑逐階送波，後加斷層、外沿碎擊與坍塌裂帶。碑紋依固定波階拓落，時序區分各階，構造提供波源。"],["29A","語言","重頓號","操控","—","直劈接字形碎擊，高階穿列並往兩翼分射。操控在於正劈、破字與後續切線；斷句是意象，沒有獨立的時序操作。"],["29B","語言","語彈三變","轉化","時序","詞彈在預定節點變音波及墨束，後加標點裂傷與終爆。封詞、音波、墨束三態變換，時序安排切換節點；不重算飛行距離。"],["30A","法律","界線判槌","操控","—","扇面槌壓，逐階推敵、刻印及震向兩側。合法邊界由自然施展引擎判定，這招是扇面槌壓及推退，不等待識別違規。"],["30B","法律","封箱開庭","構造","—","幻箱閉合先傷，後彈蓋、短禁錮與開箱封條。閉箱、彈蓋、短禁錮及開箱封條都是同一形體的固定作用，故需構造。"],["31A","經濟","累息砝碼","策略","時序","每施放一錘自蓄一籌，滿盤砸擊，高階可轉配次靶及補價差震。每次施放累積有限秤碼，時序安排滿盤釋放，不讀真金錢或既往傷害。"],["31N","經濟","放置收入","策略","—","同一放置額外金錢收入，各階只提升產出層級，不改用途。放置產出純外觀金錢，研習的是資源配置，不把戰鬥秤碼當收益。"],["32A","音樂","重拍共鳴","時序","協調","中心重拍擴到外帶，後以反拍及收拍壓回中心。內外帶與反拍反映時序，不同拍區共鳴交接是協調，不需真人音感。"],["32B","音樂","長音震弦","感知","—","定弦端先擊目標，逐階擴至弦線及靶端支弦、回震。鎖弦端後沿固定弦線震及裂弦，定錨是感知；非持續操控飛行。"],["33A","美術","留白刮刀","構造","感知","刀沿空心畫框生效，高階向外逐邊削切與尾角斜刮。框邊而非中心有效，需配置留白結構並定位靶點。"],["33N","美術","定彩粉生產","轉化","—","同一定彩粉放置產出，供飾品；各階只提升產出層級。把材料成為定彩粉，核心是固色轉化；色差辨識屬同院另一條專長。"],["34A","文學","伏筆應驗","時序","—","字釘先傷後爆，升階裂開雙側並合成筆鋒。字釘、延時破字與終段筆鋒按既定時序推進；變換外形不另成門檻。"],["34B","文學","斷行之刃","時序","—","空出列間距逐列切，高階逆向及交會補斬。分列刀線依序落下、反向補刀後交會，重點是時序，不需操控每條既定軌跡。"],["35A","表演","替身調度","協調","策略","布偶出場、駐場打擊，高階可短暫誘敵及離場再掃。替身自行打擊且可誘導普通敵改靶；協調安排分工，策略處理敵方目標轉移。"],["35B","表演","布景滑台","構造","—","推薄景板打整面，逐階有前緣、停板砸和折翼。大薄景板搭好後平移、停板及展翼，取可重現的造型結構，不為移動本身另設門檻。"],["36A","美食","熱湯上桌","生命","—","固定時序上菜自療，高階加主餐療量與餐間、末餐。各療段作用於仍存活的自己，核心是生命的復原；固定餐序不需額外時序門檻。"],["36B","美食","滾鍋翻面","轉化","—","翻鍋留熱油，後沿油面蔓一次火舌並在關火時收傷。把鍋熱轉成油火，再沿同一油面蔓延，整套是媒介轉化；不把地形視為要另蓋的構造。"],["37A","競技","跑道撞線","操控","—","具象跑者撞入貫穿，後補終點撞擊及橫掃。沿定軸前推、撞線及到站橫掃；主體是動線控制，不額外加拍數門檻。"],["37B","競技","雙響飛片","時序","協調","聲響飛片由兩點接棒，高階第二批穿透、尾片合擊。兩組實體散片接棒、尾片合擊，依序協作不同點位，不考射速。"],["38A","武術","借身落掌","操控","—","將近敵擲向後列，增落點延伸掌印和回捲震波。擒擲及落點位移是真操控；索敵預設最近合法敵，毋需另考感知。"],["38B","武術","四式重手","操控","時序","直拳起手，高階肘、腕與末掌按序攻同靶。拳、肘、腕、掌秩序串接同靶；操控準確，時序維持招式前後。"],["39A","遺物","承印重器","構造","時序","古器雙面回擺，高階在起訖落拓印並合震。古器形體及兩面作用依構造成立，起訖落拓印和終擺合震依固定時序。"],["39N","遺物","承紋坯生產","構造","—","同一承紋坯放置產出，供飾品；各階只提升產出層級。承紋坯是能支撐拓印的載體，構作符合產物；其使用不要求主動技。"],["40A","創世","合牆方域","構造","轉化","盒域固定持傷，逐階加入地磚、雙壁推擊及合牆。先成立域壁與地磚，再由熔界狀態變化造成持傷，並非堵路硬控。"],["40B","創世","造形巨掌","構造","—","巨手一次成形打擊，高階掌背、兩側夾手與手稿終砸。掌形組件成形又解體是完整構作；不另要求它和常駐召物學同一科。"]],"contest":[["1","學術辯論大賽","推理、感知、精神、協調","洗煉"],["2","神射手大賽","感知、操控、精神、策略","武器"],["3","料理大賽","感知、轉化、生命、時序","防具"],["4","商業經營大賽","推理、轉化、協調、策略","洗煉"],["5","音樂演奏大賽","感知、操控、時序、協調","飾品"],["6","機械發明大賽","推理、操控、構造、策略","武器"],["7","棋王爭霸賽","推理、精神、時序、策略","洗煉"],["8","極限救護大賽","推理、操控、生命、精神","防具"],["9","生態造景大賽","感知、構造、生命、協調","飾品"],["10","魔法決鬥大賽","構造、轉化、生命、精神","洗煉"],["11","雕塑創作大賽","感知、操控、構造、轉化","武器"],["12","幻獸競速大賽","操控、生命、時序、策略","防具"],["13","煙火藝術大賽","構造、轉化、時序、協調","飾品"]]};
const axes='推理 感知 操控 構造 轉化 生命 精神 時序 協調 策略'.split(' ');
const schools=INPUT.school.map(([id,name,m,side])=>({id,name,v:axes.map(x=>m===x?3:+side.split('、').includes(x))}));
const req=INPUT.skill.map(([id,a,name,m,b])=>({id,ix:[m,b].filter(x=>axes.includes(x)).map(x=>axes.indexOf(x))}));
const contests=INPUT.contest.map(([id,name,a,mat])=>({id:+id,name,ix:a.split('、').map(x=>axes.indexOf(x)),mat:['武器','防具','飾品','洗煉'].indexOf(mat)}));
const hash=(a)=>{a=Math.imul(a^(a>>>16),0x85ebca6b);a=Math.imul(a^(a>>>13),0xc2b2ae35);return (a^(a>>>16))>>>0};
const mix=(s,w,c,k)=>hash(s^Math.imul(w+17,0x9e3779b1)^Math.imul(c+37,0x85ebca6b)^Math.imul(k+63,0xc2b2ae35));
function rng(s){s=(s>>>0)||142857;return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}}

const DAY=86400,HOUR=3600,SLEEP=72*HOUR;
const ids=contests.map((e,i)=>i);
const mean=a=>a.reduce((s,n)=>s+n,0)/a.length;
const zeros=n=>Array(n).fill(0);
const strategies=[
 {id:"日常30",sessions:[[780,30]],kind:"balance"},
 {id:"均衡60",sessions:[[0,20],[480,20],[960,20]],kind:"balance"},
 {id:"每日一次80",sessions:[[780,80]],kind:"balance"},
 {id:"頻繁144",sessions:[[0,36],[360,36],[720,36],[1080,36]],kind:"balance"},
 {id:"每日低活10",sessions:[[780,10]],kind:"balance"},
 {id:"隔日40",sessions:[[780,40]],kind:"balance",period:2,on:[0]},
 {id:"每7日兩訪40",sessions:[[780,40]],kind:"balance",period:7,on:[0,3]},
 {id:"固定72/96h離線40",sessions:[[780,40]],kind:"balance",gapCycle:[72*HOUR,96*HOUR]},
 {id:"單項專精60",sessions:[[0,20],[480,20],[960,20]],kind:"single",att:[0]},
 {id:"多項專精60",sessions:[[0,20],[480,20],[960,20]],kind:"multi",att:[0,3,5]},
 {id:"高活單專144",sessions:[[0,36],[360,36],[720,36],[1080,36]],kind:"single",att:[0]},
 {id:"技能優先80",sessions:[[60,40],[780,40]],kind:"skill"},
 {id:"延遲參賽30日",sessions:[[0,20],[480,20],[960,20]],kind:"balance",delay:30},
 ...[7,30,90].map(n=>({id:"均衡60休眠"+n+"日",sessions:[[0,20],[480,20],[960,20]],kind:"balance",offline:[30,30+n]})),
 ...[7,30,90].map(n=>({id:"隔日40休眠"+n+"日",sessions:[[780,40]],kind:"balance",period:2,on:[0],offline:[30,30+n]}))
];
const ladders={close:{m:[1.05,1.10,1.15],w:.01},moderate:{m:[1.08,1.16,1.24],w:.015},close2:{m:[1.04,1.08,1.12],w:.01},compact:{m:[1.10,1.25,1.42],w:.01},strict:{m:[1.15,1.33,1.53],w:.025},broad:{m:[1.20,1.42,1.68],w:.03}};
const check=[7,14,30,90,180,365,730,1460,1825];
const money=[0,3200,6400,12800,25600],matBase=[0,400,800,1600,3200];
function mkClock(initial={}) {
 let state={q:initial.q??100,rest:initial.rest??0,t:initial.t??0,flags:initial.flags??zeros(13),resetAge:initial.resetAge??0,production:0,sleep:0,normalOff:0,online:0};
 function advance(t,online){
   const d=t-state.t;if(d<0)throw Error("time went backwards");
   if(!online&&d>=SLEEP){state.sleep+=d;state.t=t;return 0}
   const resets=Math.floor(t/DAY)-Math.floor(state.t/DAY);
   if(resets){state.flags=zeros(13);state.resetAge+=resets}
   if(state.q<100){let z=state.rest+d,add=Math.floor(z/600);state.q=Math.min(100,state.q+add);state.rest=state.q===100?0:z%600}else state.rest=0;
   if(online){state.online+=d;state.production+=d}else {state.normalOff+=d;state.production+=Math.min(d,12*HOUR)}
   state.t=t;return resets;
 }
 return {s:state,advance};
}
function plan(st,seed,days){
 let x=zeros(10),clock=mkClock(),r=rng(mix(seed,1,0,900)),events=[],used=0,planned=0,objective=0,nextSleep=780*60,gapIndex=0,lastDailyAttempt=-1;
 const first=[...req.filter(r=>r.id==='01A'),...req.filter(r=>r.id.endsWith('N')),...req.filter(r=>r.id!=='01A'&&!r.id.endsWith('N'))];
 const goals=[40,120,360,1080].flatMap(t=>first.map(r=>({t,ix:r.ix})));
 function weights(){
  if(st.kind==="skill"){while(objective<goals.length&&goals[objective].ix.every(i=>x[i]>=goals[objective].t))objective++;
   if(objective<goals.length){let {t,ix}=goals[objective];return x.map((v,i)=>ix.includes(i)&&v<t?1+(t-v)/t:.01)}}
  let f=st.kind==="single"?contests[0].ix:st.kind==="multi"?[...new Set([...contests[0].ix,...contests[3].ix,...contests[5].ix])]:axes.map((_,i)=>i);
  let avg=mean(f.map(i=>x[i]));return x.map((v,i)=>f.includes(i)?1+3*Math.max(0,(avg-v)/(20+avg*.05)):.015)
 }
 function choose(){let w=weights(),best=0,score=-Infinity;
  for(let j=0;j<schools.length;j++){let v=schools[j].v,sc=v.reduce((a,b,i)=>a+b*w[i],0);if(sc>score+1e-10){score=sc;best=j}}
  return schools[best].v;
 }
 function session(t,n,last){
   const beforeAge=clock.s.resetAge,beforeSleep=clock.s.sleep;
   clock.advance(t,false);clock.advance(t+60,true); // fixed one-minute movement/menu overhead
   let remain=n,kTotal=0;planned+=n;
   while(remain>0&&clock.s.q>0){
     const k=Math.min(10,remain,clock.s.q),v=choose();clock.s.q-=k;
     for(let j=0;j<k;j++){let mult=r()<.1?2:1;for(let i=0;i<10;i++)x[i]+=v[i]*mult}
     clock.advance(clock.s.t+k*5,true);remain-=k;kTotal+=k;
   }
   used+=kTotal;const d=Math.floor(clock.s.t/DAY);let attend=[];
   if(last&&d>=(st.delay||0)&&(!st.attEvery||d%st.attEvery===0)){
     attend=(st.att||ids).filter(i=>!clock.s.flags[i]);for(let i of attend)clock.s.flags[i]=1;
     // fixed representative 14 sec per event; true outcomes don't alter schedule
     clock.advance(clock.s.t+attend.length*14,true);
   }
   events.push({t:clock.s.t,day:Math.floor(clock.s.t/DAY)+1,start:t,reset:clock.s.resetAge-beforeAge,age:clock.s.resetAge,
     stats:[...x],attend,quota:clock.s.q,partial:clock.s.rest,study:kTotal,totalStudy:used,planned,production:clock.s.production,sleep:clock.s.sleep,
     slept:clock.s.sleep>beforeSleep,normalOff:clock.s.normalOff,online:clock.s.online});
 }
 if(st.gapCycle){
  while(nextSleep<days*DAY){session(nextSleep,st.sessions[0][1],true);nextSleep=clock.s.t+st.gapCycle[gapIndex++%st.gapCycle.length]}
 }else{
  for(let d=0;d<days;d++){
   if((st.period&&!st.on.includes(d%st.period))||(st.offline&&d>=st.offline[0]&&d<st.offline[1]))continue;
   st.sessions.forEach(([m,n],j)=>session(d*DAY+m*60,st.recover?((d<st.recover.day)?st.recover.before:st.recover.after):st.pause&&d>=st.pause[0]&&d<st.pause[1]?0:n,j===st.sessions.length-1))
  }
 }
 return {events,used,planned,stats:x,age:clock.s.resetAge,production:clock.s.production,sleep:clock.s.sleep,online:clock.s.online,quota:clock.s.q,partial:clock.s.rest}
}
function one(pl,p,seed,days,trace=false){
 let cases=[],prev=Array(13).fill(null),trans=Array.from({length:4},()=>({n:0,pass:0,marginBefore:0,marginAfter:0,addedQ:0}));let bestStage=zeros(13);let Q=Array(13).fill(p.q),baseG=Array(13).fill(p.g),N=zeros(13),C=zeros(13),rank=zeros(5),mat=zeros(4),cash=0,first=null,firstq=null,firstPostQ=null,firstPostC=null,returnDay=null,age=0,daysWin=new Set(),events=0,lateRank=zeros(5),lateMat=zeros(4),lateCash=0,cp=[],traceQ=[];
 let saved={stats:zeros(10),totalStudy:0,production:0,sleep:0,quota:100,partial:0,age:0,day:0};
 const at=(day)=>{cp.push({day,rank:[...rank],Q:mean(Q),qmin:Math.min(...Q),qmax:Math.max(...Q),natural:mean(N),chase:mean(C),study:saved.totalStudy,
   production:saved.production/3600,sleep:saved.sleep/3600,cash,mat:[...mat],quota:saved.quota,age,first,firstq})}
 let cpi=0;
 const L=ladders[p.l],m=L.m,bw=L.w;
 for(let e of pl.events){
  while(cpi<check.length&&check[cpi]<e.day&&check[cpi]<=days)at(check[cpi++]);
  for(let j=0;j<e.reset;j++){
   for(let i=0;i<13;i++){baseG[i]=p.g;Q[i]+=baseG[i];N[i]+=baseG[i]}
   age++
  }
  if(e.slept&&returnDay===null)returnDay=e.day;
  for(let i of e.attend){
   const vs=contests[i].ix.map(j=>e.stats[j]),M=Math.min(...vs),P=mean(vs),q=Q[i];let E=[],grade=0,raw=[],winCount=0;
   if(M>=q){
    grade=1;if(firstq===null)firstq=e.day;if(returnDay!==null&&firstPostQ===null)firstPostQ=e.day-returnDay;
    E.push(M-q);
    for(let j=0;j<3;j++){
     const A=rng(mix(seed,e.day,i,j+20)),B=rng(mix(seed,e.day,i,j+25)),D=rng(mix(seed,e.day,i,j+30));
     let npc=(m[j]-bw+2*bw*(A()+A())/2)*q;
     let a=P*(1+.05*(B()+B()-1)),b=npc*(1+.05*(D()+D()-1));
     if(!(a>b||a===b&&(P>npc||P===npc&&rng(mix(seed,e.day,i,j+35))()<.5)))break;
     grade++;winCount++;E.push(Math.max(0,P-npc)/m[j])
    }
    if(grade===4){daysWin.add(e.day);if(first===null)first=e.day;if(returnDay!==null&&firstPostC===null)firstPostC=e.day-returnDay}
    // Frontier (hardest successfully passed stage) vs uncapped independent inversions.
    const targets=[M*p.h,...Array.from({length:winCount},(_,j)=>Math.min(M,p.theta*P/m[j]))];
    bestStage[i]=Math.max(bestStage[i],winCount);
    const target=p.method==="max"?Math.max(...targets):p.method==="finalcap"?Math.min(targets[targets.length-1],p.theta*P/m[2]):p.method==="nextcenter"?Math.min(targets[targets.length-1],p.theta*P/m[Math.min(winCount,2)]):p.method==="record"?Math.min(targets[targets.length-1],bestStage[i]===0?M*p.h:p.theta*P/m[bestStage[i]-1]):targets[targets.length-1];
    let catchup=Math.max(0,target-p.g-q);
    Q[i]+=catchup;C[i]+=catchup;
   }
   if(prev[i]&&prev[i].grade>0){
     const old=prev[i],a=trans[old.grade-1];a.n++;a.pass+=+(grade>=old.grade);a.marginBefore+=old.grade===1?old.M/old.q:old.P/(m[old.grade-2]*old.q);a.marginAfter+=old.grade===1?M/q:P/(m[old.grade-2]*q);a.addedQ+=old.Qafter-old.q;
   }
   let rec={day:e.day,id:i,grade,P,M,q,Qafter:Q[i],best:bestStage[i],study:e.totalStudy,reset:e.reset};
   prev[i]=rec;if(trace&&i===0&&cases.length<60)cases.push(rec);
   rank[grade]++;events++;cash+=money[grade];mat[contests[i].mat]+=matBase[grade]*(contests[i].mat===3?.25:1);
   if(e.day>days-30){lateRank[grade]++;lateCash+=money[grade];lateMat[contests[i].mat]+=matBase[grade]*(contests[i].mat===3?.25:1)}
  }
  saved=e;
  if(trace)traceQ.push({day:e.day,age,Q:[...Q],rank:[...rank],study:e.totalStudy,quota:e.quota,attempts:e.attend.length,reset:e.reset,prod:e.production,sleep:e.sleep});
 }
 while(cpi<check.length&&check[cpi]<=days)at(check[cpi++]);
 return {rank,cash,mat,events,first,firstq,daysWin:daysWin.size,returnDay,firstPostQ,firstPostC,Q:mean(Q),qmin:Math.min(...Q),qmax:Math.max(...Q),natural:mean(N),chase:mean(C),naturalBy:N,chaseBy:C,Qby:Q,
   age,study:pl.used,planned:pl.planned,quota:pl.quota,partial:pl.partial,production:pl.production/3600,sleep:pl.sleep/3600,online:pl.online/3600,lateRank,lateCash,lateMat,cp,traceQ,cases,trans}
}
function summary(a,days){
 let R=zeros(5),T=zeros(5);a.forEach(x=>{x.rank.forEach((n,i)=>R[i]+=n);x.lateRank.forEach((n,i)=>T[i]+=n)});const total=R.reduce((x,y)=>x+y,0),tail=T.reduce((x,y)=>x+y,0);
 let A=k=>mean(a.map(x=>x[k])), median=k=>{let z=a.map(x=>x[k]).filter(x=>x!==null).sort((a,b)=>a-b);return z.length?z[Math.floor((z.length-1)/2)]:null};
 const trans=Array.from({length:4},(_,j)=>{const v=a.map(x=>x.trans[j]),n=v.reduce((s,x)=>s+x.n,0);return {n,pass:n?v.reduce((s,x)=>s+x.pass,0)/n:null,marginBefore:n?v.reduce((s,x)=>s+x.marginBefore,0)/n:null,marginAfter:n?v.reduce((s,x)=>s+x.marginAfter,0)/n:null,addedQ:n?v.reduce((s,x)=>s+x.addedQ,0)/n:null}});const cps=a[0].cp.map((_,j)=>{let z=a.map(x=>x.cp[j]),cnt=zeros(5);z.forEach(x=>x.rank.forEach((n,i)=>cnt[i]+=n));return {day:z[0].day,rank:cnt.map(x=>x/a.length),pass:cnt.reduce((a,b)=>a+b,0)?1-cnt[0]/cnt.reduce((a,b)=>a+b,0):null,champ:cnt.reduce((a,b)=>a+b,0)?cnt[4]/cnt.reduce((a,b)=>a+b,0):null,Q:mean(z.map(x=>x.Q)),natural:mean(z.map(x=>x.natural)),chase:mean(z.map(x=>x.chase)),study:mean(z.map(x=>x.study)),cash:mean(z.map(x=>x.cash)),mat:zeros(4).map((_,i)=>mean(z.map(x=>x.mat[i]))),age:mean(z.map(x=>x.age))}});
 return {rank:total?R.map(x=>x/total):null,rankN:R,tail:tail?T.map(x=>x/tail):null,attempts:A("events")/days,study:A("study")/days,planned:A("planned")/days,production:A("production")/days,sleep:A("sleep")/days,online:A("online")/days,age:A("age"),quota:A("quota"),
    first:median("first"),firstq:median("firstq"),firstEver:a.filter(x=>x.first!==null).length,qualEver:a.filter(x=>x.firstq!==null).length,N:a.length,daysWin:A("daysWin")/days,
    Q:A("Q"),qmin:A("qmin"),qmax:A("qmax"),natural:A("natural"),chase:A("chase"),natShare:A("natural")+A("chase")?A("natural")/(A("natural")+A("chase")):null,
    cashDay:A("cash")/days,matDay:zeros(4).map((_,i)=>mean(a.map(x=>x.mat[i]))/days),tailCash:A("lateCash")/30,tailMat:zeros(4).map((_,i)=>mean(a.map(x=>x.lateMat[i]))/30),
    trans,returnDay:a.map(x=>x.returnDay),firstPostQ:a.map(x=>x.firstPostQ),firstPostC:a.map(x=>x.firstPostC),cps};
}
function boundary(){
 const cases=[];
 for(let gap of [72*HOUR-1,72*HOUR,72*HOUR+1]){
  let c=mkClock({q:40,rest:599,t:1000,flags:Array(13).fill(1),resetAge:2}),r=c.advance(1000+gap,false);
  let a={gapSeconds:gap,quota:c.s.q,rest:c.s.rest,resets:r,age:c.s.resetAge,flagsUsed:c.s.flags.reduce((a,b)=>a+b,0),productionHours:c.s.production/HOUR,sleepHours:c.s.sleep/HOUR};c.advance(c.s.t+1,true);
  a.afterOneSecond={quota:c.s.q,rest:c.s.rest,flagsUsed:c.s.flags.reduce((a,b)=>a+b,0),age:c.s.resetAge};
  cases.push(a)
 }
 let c=mkClock({q:40,rest:599,t:1000,flags:Array(13).fill(1),resetAge:2});
 c.advance(1000+72*HOUR,false);let t=c.s.t;let b=(Math.floor(t/DAY)+1)*DAY;
 const before=c.advance(b-1,true);const flagsBefore=c.s.flags.reduce((a,b)=>a+b,0);const at=c.advance(b,true);
 return {cases,nextReset:{before,flagsBefore,at,flagsAfter:c.s.flags.reduce((a,b)=>a+b,0),age:c.s.resetAge}}
}
function run(ps,ss,seeds,days){
 let P=ss.map(st=>seeds.map(s=>plan(st,s,days)));return ps.map(p=>({p,summary:P.map((arr,i)=>({strategy:ss[i].id,...summary(arr.map((pl,j)=>one(pl,p,seeds[j],days)),days)}))}))
}
function checkLadders(){return Object.fromEntries(Object.entries(ladders).map(([name,{m,w}])=>[name,{m,w,raw:[m[0]-w>1,m[1]-w>m[0]+w,m[2]-w>m[1]+w],realized:[(m[0]-w)*.95>1,(m[1]-w)*.95>(m[0]+w)*1.05,(m[2]-w)*.95>(m[1]+w)*1.05]}]))}

function pressure(p,n=20000,closeCase=false){
 const {m,w}=ladders[p.l], samples=closeCase?[{name:"海選剛過",Q:100,M:104,P:105,s:0,record:0},{name:"海選明顯高於門檻",Q:100,M:107,P:108,s:0,record:0},{name:"八強勝／四強敗",Q:100,M:108,P:113,s:1,record:1},{name:"四強勝／決賽敗",Q:100,M:112,P:117,s:2,record:2},{name:"決賽勝",Q:100,M:124,P:130,s:3,record:3},{name:"前次曾冠軍，本次只過四強",Q:113,M:124,P:130,s:2,record:3},{name:"四軸不均衡",Q:100,M:103,P:115,s:1,record:1},{name:"幸運險冠",Q:100,M:105,P:108,s:3,record:3}]:[
 {name:"剛過海選",Q:100,M:101,P:105,s:0,record:0},
 {name:"八強勝／四強敗",Q:100,M:124,P:128,s:1,record:1},
 {name:"四強勝／決賽敗",Q:100,M:142,P:146,s:2,record:2},
 {name:"決賽勝",Q:100,M:166,P:173,s:3,record:3},
 {name:"前次曾冠軍，本次只過四強",Q:113.07,M:166,P:173,s:2,record:3},
 {name:"四軸不均衡但過八強",Q:100,M:103,P:145,s:1,record:1},
 {name:"抽運氣險過決賽",Q:100,M:145,P:145,s:3,record:3}
 ];
 return samples.map((a,i)=>{
 const {Q,M,P,s,record}=a;
 let ts=[M*p.h,...Array.from({length:s},(_,j)=>Math.min(M,p.theta*P/m[j]))];
 let target=ts[ts.length-1];
 if(p.method==="record"&&record>0)target=Math.min(target,p.theta*P/m[record-1]);
 if(p.method==="finalcap")target=Math.min(target,p.theta*P/m[2]);
 if(p.method==="max")target=Math.max(...ts);
 const qAfter=Math.max(Q,target-p.g),qNext=qAfter+p.g;
 function chance(q,dm){
  let won=0,pre=0,stageWin=0;
  for(let k=0;k<n;k++){
   if(M+dm<q)continue;
   if(s===0){won++;continue}
   let good=true;
   for(let j=0;j<s;j++){
    const A=rng(mix(45673+k*7919,i,0,j+20)),B=rng(mix(45673+k*7919,i,0,j+25)),D=rng(mix(45673+k*7919,i,0,j+30));
    const npc=(m[j]-w+2*w*(A()+A())/2)*q;
    let pass=(P+dm)*(1+.05*(B()+B()-1)) >npc*(1+.05*(D()+D()-1));
    if(j===s-1){stageWin+=+pass;pre++}
    if(!pass){good=false;break}
   }
   won+=+good;
  }
  return {unconditional:won/n,conditionalLast:s&&pre?stageWin/pre:null,pre};
 }
 return {...a,target,qAfter,qNext,withoutCalibration:chance(Q+p.g,0),after:[0,5,20].map(dm=>({dm,...chance(qNext,dm)}))};
 });
}

const command=process.argv[2]||'final', outdir=process.argv[3]||'.';
const sweep={
coarse:{"ps":[{"q":12,"g":4,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":4,"theta":0.97,"h":0.99,"method":"max","l":"strict"},{"q":12,"g":4,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":4,"theta":1,"h":0.99,"method":"max","l":"strict"},{"q":12,"g":4,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":4,"theta":1.03,"h":0.99,"method":"max","l":"strict"},{"q":12,"g":8,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":8,"theta":0.97,"h":0.99,"method":"max","l":"strict"},{"q":12,"g":8,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":8,"theta":1,"h":0.99,"method":"max","l":"strict"},{"q":12,"g":8,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":8,"theta":1.03,"h":0.99,"method":"max","l":"strict"},{"q":12,"g":12,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":12,"theta":0.97,"h":0.99,"method":"max","l":"strict"},{"q":12,"g":12,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":12,"theta":1,"h":0.99,"method":"max","l":"strict"},{"q":12,"g":12,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":12,"theta":1.03,"h":0.99,"method":"max","l":"strict"},{"q":12,"g":16,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":16,"theta":0.97,"h":0.99,"method":"max","l":"strict"},{"q":12,"g":16,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":16,"theta":1,"h":0.99,"method":"max","l":"strict"},{"q":12,"g":16,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":16,"theta":1.03,"h":0.99,"method":"max","l":"strict"},{"q":12,"g":22,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":22,"theta":0.97,"h":0.99,"method":"max","l":"strict"},{"q":12,"g":22,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":22,"theta":1,"h":0.99,"method":"max","l":"strict"},{"q":12,"g":22,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":22,"theta":1.03,"h":0.99,"method":"max","l":"strict"},{"q":24,"g":4,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":4,"theta":0.97,"h":0.99,"method":"max","l":"strict"},{"q":24,"g":4,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":4,"theta":1,"h":0.99,"method":"max","l":"strict"},{"q":24,"g":4,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":4,"theta":1.03,"h":0.99,"method":"max","l":"strict"},{"q":24,"g":8,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":8,"theta":0.97,"h":0.99,"method":"max","l":"strict"},{"q":24,"g":8,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":8,"theta":1,"h":0.99,"method":"max","l":"strict"},{"q":24,"g":8,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":8,"theta":1.03,"h":0.99,"method":"max","l":"strict"},{"q":24,"g":12,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":12,"theta":0.97,"h":0.99,"method":"max","l":"strict"},{"q":24,"g":12,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":12,"theta":1,"h":0.99,"method":"max","l":"strict"},{"q":24,"g":12,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":12,"theta":1.03,"h":0.99,"method":"max","l":"strict"},{"q":24,"g":16,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":16,"theta":0.97,"h":0.99,"method":"max","l":"strict"},{"q":24,"g":16,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":16,"theta":1,"h":0.99,"method":"max","l":"strict"},{"q":24,"g":16,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":16,"theta":1.03,"h":0.99,"method":"max","l":"strict"},{"q":24,"g":22,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":22,"theta":0.97,"h":0.99,"method":"max","l":"strict"},{"q":24,"g":22,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":22,"theta":1,"h":0.99,"method":"max","l":"strict"},{"q":24,"g":22,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":22,"theta":1.03,"h":0.99,"method":"max","l":"strict"},{"q":40,"g":4,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":4,"theta":0.97,"h":0.99,"method":"max","l":"strict"},{"q":40,"g":4,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":4,"theta":1,"h":0.99,"method":"max","l":"strict"},{"q":40,"g":4,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":4,"theta":1.03,"h":0.99,"method":"max","l":"strict"},{"q":40,"g":8,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":8,"theta":0.97,"h":0.99,"method":"max","l":"strict"},{"q":40,"g":8,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":8,"theta":1,"h":0.99,"method":"max","l":"strict"},{"q":40,"g":8,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":8,"theta":1.03,"h":0.99,"method":"max","l":"strict"},{"q":40,"g":12,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":12,"theta":0.97,"h":0.99,"method":"max","l":"strict"},{"q":40,"g":12,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":12,"theta":1,"h":0.99,"method":"max","l":"strict"},{"q":40,"g":12,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":12,"theta":1.03,"h":0.99,"method":"max","l":"strict"},{"q":40,"g":16,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":16,"theta":0.97,"h":0.99,"method":"max","l":"strict"},{"q":40,"g":16,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":16,"theta":1,"h":0.99,"method":"max","l":"strict"},{"q":40,"g":16,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":16,"theta":1.03,"h":0.99,"method":"max","l":"strict"},{"q":40,"g":22,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":22,"theta":0.97,"h":0.99,"method":"max","l":"strict"},{"q":40,"g":22,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":22,"theta":1,"h":0.99,"method":"max","l":"strict"},{"q":40,"g":22,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":22,"theta":1.03,"h":0.99,"method":"max","l":"strict"}],"seeds":[210101,217020,223939,230858],"days":90,"si":[0,1,3,4,5,8,9,10,11,12]},
coarse2:{"ps":[{"q":12,"g":4,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":4,"theta":0.97,"h":0.99,"method":"finalcap","l":"strict"},{"q":12,"g":4,"theta":0.97,"h":0.99,"method":"nextcenter","l":"strict"},{"q":12,"g":4,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":4,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":12,"g":4,"theta":1,"h":0.99,"method":"nextcenter","l":"strict"},{"q":12,"g":4,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":4,"theta":1.03,"h":0.99,"method":"finalcap","l":"strict"},{"q":12,"g":4,"theta":1.03,"h":0.99,"method":"nextcenter","l":"strict"},{"q":12,"g":6,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":6,"theta":0.97,"h":0.99,"method":"finalcap","l":"strict"},{"q":12,"g":6,"theta":0.97,"h":0.99,"method":"nextcenter","l":"strict"},{"q":12,"g":6,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":6,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":12,"g":6,"theta":1,"h":0.99,"method":"nextcenter","l":"strict"},{"q":12,"g":6,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":6,"theta":1.03,"h":0.99,"method":"finalcap","l":"strict"},{"q":12,"g":6,"theta":1.03,"h":0.99,"method":"nextcenter","l":"strict"},{"q":12,"g":8,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":8,"theta":0.97,"h":0.99,"method":"finalcap","l":"strict"},{"q":12,"g":8,"theta":0.97,"h":0.99,"method":"nextcenter","l":"strict"},{"q":12,"g":8,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":8,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":12,"g":8,"theta":1,"h":0.99,"method":"nextcenter","l":"strict"},{"q":12,"g":8,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":8,"theta":1.03,"h":0.99,"method":"finalcap","l":"strict"},{"q":12,"g":8,"theta":1.03,"h":0.99,"method":"nextcenter","l":"strict"},{"q":12,"g":10,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":10,"theta":0.97,"h":0.99,"method":"finalcap","l":"strict"},{"q":12,"g":10,"theta":0.97,"h":0.99,"method":"nextcenter","l":"strict"},{"q":12,"g":10,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":10,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":12,"g":10,"theta":1,"h":0.99,"method":"nextcenter","l":"strict"},{"q":12,"g":10,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":10,"theta":1.03,"h":0.99,"method":"finalcap","l":"strict"},{"q":12,"g":10,"theta":1.03,"h":0.99,"method":"nextcenter","l":"strict"},{"q":12,"g":12,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":12,"theta":0.97,"h":0.99,"method":"finalcap","l":"strict"},{"q":12,"g":12,"theta":0.97,"h":0.99,"method":"nextcenter","l":"strict"},{"q":12,"g":12,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":12,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":12,"g":12,"theta":1,"h":0.99,"method":"nextcenter","l":"strict"},{"q":12,"g":12,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":12,"g":12,"theta":1.03,"h":0.99,"method":"finalcap","l":"strict"},{"q":12,"g":12,"theta":1.03,"h":0.99,"method":"nextcenter","l":"strict"},{"q":24,"g":4,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":4,"theta":0.97,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":4,"theta":0.97,"h":0.99,"method":"nextcenter","l":"strict"},{"q":24,"g":4,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":4,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":4,"theta":1,"h":0.99,"method":"nextcenter","l":"strict"},{"q":24,"g":4,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":4,"theta":1.03,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":4,"theta":1.03,"h":0.99,"method":"nextcenter","l":"strict"},{"q":24,"g":6,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":6,"theta":0.97,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":6,"theta":0.97,"h":0.99,"method":"nextcenter","l":"strict"},{"q":24,"g":6,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":6,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":6,"theta":1,"h":0.99,"method":"nextcenter","l":"strict"},{"q":24,"g":6,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":6,"theta":1.03,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":6,"theta":1.03,"h":0.99,"method":"nextcenter","l":"strict"},{"q":24,"g":8,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":8,"theta":0.97,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":8,"theta":0.97,"h":0.99,"method":"nextcenter","l":"strict"},{"q":24,"g":8,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":8,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":8,"theta":1,"h":0.99,"method":"nextcenter","l":"strict"},{"q":24,"g":8,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":8,"theta":1.03,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":8,"theta":1.03,"h":0.99,"method":"nextcenter","l":"strict"},{"q":24,"g":10,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":10,"theta":0.97,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":10,"theta":0.97,"h":0.99,"method":"nextcenter","l":"strict"},{"q":24,"g":10,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":10,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":10,"theta":1,"h":0.99,"method":"nextcenter","l":"strict"},{"q":24,"g":10,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":10,"theta":1.03,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":10,"theta":1.03,"h":0.99,"method":"nextcenter","l":"strict"},{"q":24,"g":12,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":12,"theta":0.97,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":12,"theta":0.97,"h":0.99,"method":"nextcenter","l":"strict"},{"q":24,"g":12,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":12,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":12,"theta":1,"h":0.99,"method":"nextcenter","l":"strict"},{"q":24,"g":12,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":12,"theta":1.03,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":12,"theta":1.03,"h":0.99,"method":"nextcenter","l":"strict"},{"q":40,"g":4,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":4,"theta":0.97,"h":0.99,"method":"finalcap","l":"strict"},{"q":40,"g":4,"theta":0.97,"h":0.99,"method":"nextcenter","l":"strict"},{"q":40,"g":4,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":4,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":40,"g":4,"theta":1,"h":0.99,"method":"nextcenter","l":"strict"},{"q":40,"g":4,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":4,"theta":1.03,"h":0.99,"method":"finalcap","l":"strict"},{"q":40,"g":4,"theta":1.03,"h":0.99,"method":"nextcenter","l":"strict"},{"q":40,"g":6,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":6,"theta":0.97,"h":0.99,"method":"finalcap","l":"strict"},{"q":40,"g":6,"theta":0.97,"h":0.99,"method":"nextcenter","l":"strict"},{"q":40,"g":6,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":6,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":40,"g":6,"theta":1,"h":0.99,"method":"nextcenter","l":"strict"},{"q":40,"g":6,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":6,"theta":1.03,"h":0.99,"method":"finalcap","l":"strict"},{"q":40,"g":6,"theta":1.03,"h":0.99,"method":"nextcenter","l":"strict"},{"q":40,"g":8,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":8,"theta":0.97,"h":0.99,"method":"finalcap","l":"strict"},{"q":40,"g":8,"theta":0.97,"h":0.99,"method":"nextcenter","l":"strict"},{"q":40,"g":8,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":8,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":40,"g":8,"theta":1,"h":0.99,"method":"nextcenter","l":"strict"},{"q":40,"g":8,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":8,"theta":1.03,"h":0.99,"method":"finalcap","l":"strict"},{"q":40,"g":8,"theta":1.03,"h":0.99,"method":"nextcenter","l":"strict"},{"q":40,"g":10,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":10,"theta":0.97,"h":0.99,"method":"finalcap","l":"strict"},{"q":40,"g":10,"theta":0.97,"h":0.99,"method":"nextcenter","l":"strict"},{"q":40,"g":10,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":10,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":40,"g":10,"theta":1,"h":0.99,"method":"nextcenter","l":"strict"},{"q":40,"g":10,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":10,"theta":1.03,"h":0.99,"method":"finalcap","l":"strict"},{"q":40,"g":10,"theta":1.03,"h":0.99,"method":"nextcenter","l":"strict"},{"q":40,"g":12,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":12,"theta":0.97,"h":0.99,"method":"finalcap","l":"strict"},{"q":40,"g":12,"theta":0.97,"h":0.99,"method":"nextcenter","l":"strict"},{"q":40,"g":12,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":12,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":40,"g":12,"theta":1,"h":0.99,"method":"nextcenter","l":"strict"},{"q":40,"g":12,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":12,"theta":1.03,"h":0.99,"method":"finalcap","l":"strict"},{"q":40,"g":12,"theta":1.03,"h":0.99,"method":"nextcenter","l":"strict"}],"seeds":[210101,217020,223939,230858],"days":90,"si":[0,1,3,4,5,8,9,10,11,12]},
fine:{"ps":[{"q":24,"g":4,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":6,"theta":0.97,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":6,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":6,"theta":1.03,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":8,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":24,"g":6,"theta":1,"h":0.99,"method":"max","l":"strict"},{"q":24,"g":6,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":6,"theta":1,"h":0.99,"method":"record","l":"strict"},{"q":24,"g":6,"theta":1,"h":0.99,"method":"frontier","l":"compact"},{"q":24,"g":6,"theta":1,"h":0.99,"method":"frontier","l":"broad"},{"q":12,"g":6,"theta":1,"h":0.99,"method":"frontier","l":"strict"},{"q":40,"g":6,"theta":1,"h":0.99,"method":"frontier","l":"strict"}],"seeds":[230317,246444,262571,278698,294825,310952,327079,343206],"days":365},
fine2:{"ps":[{"q":24,"g":4,"theta":1,"h":0.99,"method":"record","l":"strict"},{"q":24,"g":4,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":5,"theta":1,"h":0.99,"method":"record","l":"strict"},{"q":24,"g":5,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":6,"theta":1,"h":0.99,"method":"record","l":"strict"},{"q":24,"g":6,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":8,"theta":1,"h":0.99,"method":"record","l":"strict"},{"q":24,"g":8,"theta":1,"h":0.99,"method":"finalcap","l":"strict"},{"q":24,"g":5,"theta":0.97,"h":0.99,"method":"record","l":"strict"},{"q":24,"g":5,"theta":1.03,"h":0.99,"method":"record","l":"strict"},{"q":12,"g":5,"theta":1,"h":0.99,"method":"record","l":"strict"},{"q":40,"g":5,"theta":1,"h":0.99,"method":"record","l":"strict"},{"q":24,"g":5,"theta":1,"h":0.99,"method":"record","l":"compact"},{"q":24,"g":5,"theta":1,"h":0.99,"method":"record","l":"broad"}],"seeds":[310317,326444,342571,358698,374825,390952,407079,423206],"days":365}
};
let data;
if(sweep[command]){
 const {ps,seeds,days,si}=sweep[command],ss=si?si.map(i=>strategies[i]):strategies;
 data={params:ps,strategies:ss,seeds,days,results:run(ps,ss,seeds,days),boundary:boundary(),ladder:checkLadders()};
}else if(command==='final'){data=(()=>{const ps=[
{q:24,g:4,theta:1,h:1,method:"record",l:"strict"},
{q:24,g:5,theta:1,h:1,method:"record",l:"strict"},
{q:24,g:6,theta:1,h:1,method:"record",l:"strict"},
{q:24,g:5,theta:1,h:.99,method:"record",l:"strict"},
{q:24,g:5,theta:1,h:1,method:"frontier",l:"strict"},
{q:24,g:5,theta:1,h:1,method:"finalcap",l:"strict"}
];const seeds=Array.from({length:8},(_,i)=>410317+16127*i),days=365;
const fine=run(ps,strategies,seeds,days);const p=ps[1];
const longSeeds=Array.from({length:6},(_,i)=>510113+17497*i),longDays=1825;const long=run([ps[0],p,ps[2],ps[4],ps[5]],strategies.slice(0,13),longSeeds,longDays);
const traces=[strategies[0],strategies[1],strategies[4],strategies[8],strategies[12]].map(st=>({strategy:st.id,...one(plan(st,seeds[0],90),p,seeds[0],90,true)}));
return {fine:{ps,strategies,seeds,days,results:fine},long:{seeds:longSeeds,days:longDays,results:long},pressure:pressure(p),traces,boundary:boundary(),ladder:checkLadders()}})();
}else if(command==='close'){data=(()=>{const ss=[...strategies,{id:'每日低活10專精一項',sessions:[[780,10]],kind:'single',att:[0]},
 {id:'180日低活10後轉80',sessions:[[780,80]],kind:'balance',recover:{day:180,before:10,after:80}},
 {id:'180日零研習後轉80',sessions:[[780,80]],kind:'balance',recover:{day:180,before:0,after:80}},
 {id:'均衡60-停研習30日-恢復60',sessions:[[780,60]],kind:'balance',pause:[180,210]},
 {id:'日常30每3日參賽',sessions:[[780,30]],kind:'balance',attEvery:3}];
const ps=[];for(let l of ["close","moderate","close2"])for(let g of [4,5,6])for(let theta of [1,.99])ps.push({q:24,g,theta,h:1,method:"record",l});
const seeds=Array.from({length:6},(_,i)=>710317+16127*i),days=365;return {ps,ss,seeds,days,results:run(ps,ss,seeds,days),ladder:checkLadders()}})();
}else if(command==='chosen'){
 const p={q:24,g:5,theta:1,h:1,method:"record",l:"close"};
 const ps=[p,{...p,g:4},{...p,g:6},{...p,method:"frontier"},{...p,method:"finalcap"}];
 const ss=[...strategies,{id:'每日低活10專精一項',sessions:[[780,10]],kind:'single',att:[0]},
 {id:'180日低活10後轉80',sessions:[[780,80]],kind:'balance',recover:{day:180,before:10,after:80}},
 {id:'180日零研習後轉80',sessions:[[780,80]],kind:'balance',recover:{day:180,before:0,after:80}},
 {id:'均衡60-停研習30日-恢復60',sessions:[[780,60]],kind:'balance',pause:[180,210]},
 {id:'日常30每3日參賽',sessions:[[780,30]],kind:'balance',attEvery:3}];
 const seeds=Array.from({length:8},(_,i)=>810317+16127*i),days=365,longSeeds=Array.from({length:6},(_,i)=>910113+17497*i),longDays=1825;
 const fine=run(ps,ss,seeds,days),long=run([p],ss,longSeeds,longDays);
 const traces=[ss[0],ss[1],ss[4],ss[8],ss[12],ss[20],ss[21]].map(st=>({strategy:st.id,...one(plan(st,seeds[0],days),p,seeds[0],days,true)}));
 data={params:ps,strategies:ss,seeds,days,results:fine,long:{seeds:longSeeds,days:longDays,results:long},pressure:pressure(p,20000,true),traces,boundary:boundary(),ladder:checkLadders()};
}else if(command==='recovery'){
 const p={q:24,g:5,theta:1,h:1,method:"record",l:"strict"};
 const ss=[{id:'每日低活10專精一項',sessions:[[780,10]],kind:'single',att:[0]},
 {id:'180日低活10後轉80',sessions:[[780,80]],kind:'balance',recover:{day:180,before:10,after:80}},
 {id:'180日零研習後轉80',sessions:[[780,80]],kind:'balance',recover:{day:180,before:0,after:80}},
 {id:'均衡60-停研習30日-恢復60',sessions:[[780,60]],kind:'balance',pause:[180,210]},
 {id:'日常30每3日參賽',sessions:[[780,30]],kind:'balance',attEvery:3}];
 const seeds=Array.from({length:8},(_,i)=>610317+16127*i),days=365;
 data={seeds,days,strategies:ss,results:run([p],ss,seeds,days),traces:ss.map(st=>({strategy:st.id,...one(plan(st,seeds[0],days),p,seeds[0],days,true)}))};
}else throw Error('unknown command');
fs.writeFileSync(outdir+'/'+command+'.json.gz',gzipSync(JSON.stringify(data),{level:9}));
console.log(command+' complete', JSON.stringify(data).length, 'bytes before gzip');
