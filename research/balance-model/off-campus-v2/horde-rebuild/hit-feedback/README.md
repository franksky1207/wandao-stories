# 校外對戰｜打擊感、震動與音訊補強正式結案

**歷史資料精簡定位（2026-12-30）：** 本報告中的既有評級與實驗證據不變；大量歷史輸出已精簡，正式輸入及直接共用工具相依仍保留。若下列重現步驟、證據名稱或檔案路徑屬已退役輸出，請從[精簡前固定 Git 歷史](https://github.com/franksky1207/wandao-stories/tree/6089c00ab97469adff054b4efbb82d3979616618/research/balance-model/off-campus-v2/horde-rebuild/hit-feedback)取回完整研究工作樹再執行，禁止將歷史結果誤當作現行正式配置。


2026-12-28（臺灣時間）；程式、素材與正式數值的讀取基準：`2e4147ea656158dfa3b545be0035f73e5db40ab1`。前置研究歷史部分（本節以下原候選研究保留；2026-12-28 06:14:45 使用者裁決外部 A 級通過，正式授權施工、驗收及發布。實際施工參數與驗收以文末第7節為準）。新版200關**不重新研究**：使用者桌機實測198、200關遊戲／實際時間僅差0.0幾秒，權威時間同步A，流暢度、大量清怪、節奏與魔王搭配可接受；是使用者實測裁決，不是本次重測。保留原軟體GPU C級及手機真機、Safari限制。[原新版成果及證據](../README.md)。

## 1. 現況：打擊感不是從零開始

下表以 [renderer](../../../../../src/battle/presentation/renderer.mjs)、[actor-motion](../../../../../src/battle/presentation/actor-motion.mjs)、[bridge](../../../../../src/battle/runtime/presentation-bridge.mjs)、[呈現契約](../../../../../src/battle/presentation/CONTRACT.md) 為準。檔案位置也可直接從 repo 根目錄進入；行號以讀取基準為準。

|項目|狀態|實際依據與缺口|
|---|---|---|
|受擊閃白、受擊形變|已有、可強化|actor-motion 27：0.18秒正弦縮放（X+6%、Y−7.5%）、旋轉−.045 rad、brightness +.38線性衰減；renderer 205、280把每次真hit寫入 _lastHit、用 Canvas filter brightness畫原立繪。不是獨立白色覆蓋或染色，也未依來源方向後仰。每次命中（包括tick）刷新時間，可能反覆從零開始，密集命中反而看不見完整後仰。|
|施法、移動、受傷、消亡|完整承接|actor-motion 16–30有待機、地面/浮空移動、施法0.28s、硬控、位移及死亡；地錨、陰影、血條不隨姿態改變。施法起點是真root，不預演虛構技能。|
|命中素材|完整承接，時間及強弱層次有改善空間|renderer 75–86、110–166：296映射、既有真材質序列、一般/重裝/浮空 fallback，實際命中位置、實際段；預設hit .34秒。正式 _spriteDraw 未如舊幾何 _effect 的critical/major 1.30倍率直接區分命中大小；prototypeDisplayEdge另含強度/階級等因素，不能說完全沒差。保留每段、實際命中、透明素材、投射體、圖集。|
|爆擊、重擊、DoT|已有部分／差異不足|bridge 145–150攜帶 actual、hpAfter、maxHp、critical、kind、family、rootId。數字爆擊獨立色與字重，但目前局部pose不收critical/type；沒有一個通用權威「重擊」布林，勿虛構。DoT須依真正kind/正式段落/family共同辨別，不能單以階級、特效大小、family T判斷。|
|死亡|完整承接|renderer 78、204、274：普通灰塵／浮空光、魔王專用 fx-global-boss-defeat；普通 .37s、Boss .65s軀體變形淡出；bridge保留死者外殼至.9s後移除；結算尾動畫最多.75s。|
|傷害數字|完整承接、可選極小修|renderer 260–265、334：全量／合併／精簡／關閉；同目標同型別、.15s真時間窗合併，.72s浮動消退，暴擊金色、治療綠，字體有描邊。合併會延長結束時間；先保留，僅可對真critical給.10s輕微彈跳，非必要，不增加新數字或改金額。|
|畫面震動|已有但觸發過少及無預算|renderer 62、173、206、267：預設true、bossEnter或major（非cueOnly）、Boss death才設定 _shakeAt；線性.19s，X .004、Y .003場寬、sin/cos 110/117 rad/s。一般真hit未被 bridge 轉為major，critical也不直接觸發。無強度層、全局冷卻、聚合；clear()未明確清 _shakeAt，重試/關閉再開需防殘留。|
|密集命中合併|完整承接|_mergeDenseContact：正式高密≥96效果，同來源/目標/root/段/素材，115ms、相距<.0015才合併普通命中/治療裝飾；不合併暴擊/major/Boss或玩家受擊。 _refreshContinuousStatus 只對03D合法同點slow及 _mergeCommittedFlight合併合法連續軌跡；保留每筆事件、HP、數字、音訊路由。|

**最小改善**：不要重畫1,846張、不新增圖集、不新增引擎。局部姿態以接觸方向（point-sourcePoint，可用則用）微後仰，固定腳點；首次直接有效命中快起（~25–40ms）後在~130–180ms回復；一般仍輕，critical或真重擊亮度峰值可先試1.55、縮放約8–10%、旋轉≤.065 rad。DoT以更短更柔的1.08–1.15亮度、無強後仰；同一演出期間用最大強度/有限補充而非每個hit重置起始，強度衰減，幾何與受控狀態不變。別新增每角色多重filter/pass；現有brightness用一次即可。正式素材命中可只改現有尺寸/速度小幅層次（主接觸動畫約1.10–1.20倍普通視覺尺寸，絕不可放大真有效範圍）。先驗證強擊差異與死亡既有感受再決定數字微彈，數字合併不改。

## 2. 震動候選（不是已採用參數）

沿用 renderer 既有 host Canvas translate：背景、角色、WebGL SpriteBatch flush合成回同一Canvas、數字及戰場內世界血條一致平移；外部 DOM操作、Boss頂部血條、結算、選單不動。不改 P(p)/碰撞座標/世界時間；先確認 clip在固定戰場邊界（現行是先translate再clip，可能露邊），可先clip再平移世界層，接受1–3px邊緣短暫裁切或平移背景有安全溢出，不需額外每幀離屏或新增GPU紋理。不要整個容器晃動而帶動按鈕，也不要全畫面Hit Stop。

|級|候選觸發（只真事件）|水平幅度上限、建議持續|
|---|---|---|
|0|單普通命中、DoT、持續治療、重複控制、飛行步段、空揮|0|
|1|同一已提交root/段的100ms內打≥5個**不同**合法目標，或100ms內≥4個普通敵人真死亡|場寬 .20–.30%，90–120ms|
|2|100ms內≥10個不同合法目標或≥8個敵人真死亡；玩家單次有效承傷≥自身最大HP的8%（含Boss來源，普通大傷與真正Boss重擊可分別標記）；Boss初登場|.35–.45%，130–165ms|
|3|Boss真正死亡（保留原專用聲畫）或Boss造成玩家單次有效傷害≥15%最大HP|.50–.60%，160–200ms；不頻繁|

- 任一普通單擊critical僅強化局部，不讓它獨自晃場；強力技能依真正有效群體命中、合法擊殺/傷害門檻，不按所有IV或所有cast給震動。區分玩家召物／道具合法根與敵人來源，死亡以targetTeam/kind、唯一事件/targetId辨別；DoT/續發可貢獻擊殺，不能以密集tick本身刷門檻。只在合併窗口評估、每個root一次或短冷卻；Boss事件允許立即升級，但不疊加幅度。
- 以實際呈現秒/單調時鐘調節而非遊戲倍速。100ms窗、全局最短間距約350ms（Boss急事件例外以max升級）、候選上限每秒2次、無限密度不累加；優先更強者，沒有新較強項就不續命；每1秒活動震動合計≤250ms（Boss死亡可單次例外）；採quadratic衰減或 .08s exponential，方向簡潔、約12–16 Hz、非隨機每幀抖動。以固定小容量窗口/每root有界Set收集，超過最高門檻即停止計數，不掃全部actors；對切出背景/掉幀批次勿把過期採樣排隊補播，渲染前合併到一次。pause/resume/clear/retry/dispose重置或凍結且不因時鐘倒退激活舊震。
- 預設「輕微」倍率1、垂直.65–.75水平；320–720 CSS px寬的場景，1級約0.6–2.2 CSS px，3級約1.6–4.3，最後 clamp 至1級2px、2級3px、3級4px（按DPR一次轉換）。完全關閉=0；可提供關閉／輕微／較明顯（1.25倍但仍不超上限），遵守 prefers-reduced-motion 預設關閉而允許使用者明確覆寫。尺寸及裝置只改視覺幅度。不要加全場白閃。
- 最小驗收：孤立普通/DoT無shake，5/10群命中、4/8群死亡、Boss登場與死亡、受強傷、同刻重複、持續高頻、pause/retry/clear/off、mobile/desktop DPR；確認傷害/座標/事件與原同輸入一致。既有 198高密固定摘要與小量合成事件足以檢查成本和上限，不重跑整場。

## 3. 音訊實證：主要問題是聲音生命週期與 ducking

讀取全部123聲音正式索引、10首BGM（11實體檔、含intro/loop）、正式映射296，保留正式原音與授權。以 ffmpeg 將專案既有音源只解碼到記憶體為22.05kHz mono，計算全檔RMS dBFS、mono peak、100ms最大RMS、平方能量（integral x²dt）、1024點Hann功率頻譜2.5–8kHz、<250Hz占比，123音檔SHA與正式索引全一致。此為客觀指標，非LUFS、非stereo true-peak、非聽感，頻帶高亦不等於不合格。全134筆可追溯見 [evidence.json](evidence.json)。BGM現有授權專案原音僅分析，不重新取得或製作。

- SFX RMS中位−21.30dB、範圍−31.16～−13.51；BGM檔案中位−15.99，範圍−17.58～−15.19。高頻高占比候選 AV-CRYSTAL-HIT 96.8%、P-S15-a 95.9%、AV-GLASS-CRACK 94.7%、P-S18-a 93.4%、AV-SHARP-VERTICAL 90.8%、P-S16-a 90.7%、AV-COPPER-HEAVY 90.0%。是需注意的顆粒/尖銳聲系候選，不表示它們均為使用者抱怨源。
- audio-engine.mjs 16、25：引擎缺省 music=.70、sfx=.75（與測試中心不同）；battle-workshop 242、721實際均55%。目前BGM bus=.55（−5.19dB），一般SFX bus=.55×.40=.22（−13.15dB），再乘 priority 0/.85、1/.69、2/.43、3/.25，以及enemy .92；結算另走 .55×.92=.506（−5.92dB），auditionGain只在試聽路徑使用。master有−7dB threshold、12:1 compressor，非音量均衡器。BGM每個P0/P1成功播放便duck −4.5dB，至少.30秒、回復tau .08；結算duck −12dB及.12s淡出。即使單聲本來較小，24聲疊加與連續duck/高頻瞬態仍可讓音樂退後。
- 198完整既有真瀏覽器資料 `presentation/actual198-isolated-final.json`（非本次重跑）：253,467請求、5,667播、233,538合併、14,262丟棄、0失敗，峰值24聲、2,528次 duck。遊戲120.2125s、實際167.82s（舊軟GPU環境），~21.0 duck/遊戲秒、~15.1/牆鐘秒，並非同樣裝置播放密度的保證。私人原始 `horde-presentation-proof.zip` 的 `actual198-isolated-final/browser-result.json`，有播放中的31個取樣，30個 ducking=true（96.8%取樣，**不是精確時間佔比**）；穩態多在17–24聲。
- 200既有真瀏覽器 `ui/stage200-browser.json`「desktop 真實權威終局」：414,700請求、11,187播、380,979合併、22,534丟棄、0失敗、24聲、5,481 duck；終局樣本仍duck true。與198不同軟環境/時間，勿將播放率當使用者桌機測值。
- 原12秒固定198真事件回放 `presentation/final-protected-replay.json`：43,238音訊事件、38,673 cue路由，並非實際播放；03D只合併視覺（`candidate198-03d-final-frame.json` 5,407次刷新），音訊仍完整路由。既有第三階段16組隔離混音控制0削波，不能否定此新版高密遮蔽；原證據的16聲與舊生成模型不是現行24聲實戰。

### 具體來源定位與優先級

198原始結算 contributions 為**真正有效事件數**，可判斷候選觸發壓力，但沒有 per-cue 播放成功/實際時間簿，無法還原每音檔最終播放次數與實際累積聲能。下表為已取回的真來源計數、原 mapper 可重現的路由與原音客觀特性，不把候選聲源當唯一吵雜來源。

|來源及真事件數（198）|對應SFX／證據|建議|
|---|---|---|
|裝備自然回復 regen 39,365，onkill 343 正療；38D 3,538正療|無所屬effect的有效heal→S17-a，P1。S17-a .43s、−16.75dB、低頻為主；38D→AV-CLOTH-WHIP .429s、−21.39dB，P1。model present白名單未帶 source，須區分非技能回復；確認現有實際route時不能把regen猜成特定學院。|最高優先：自然小額regen/onkill僅保留視覺數字，或壓成每角色每~0.5–0.8s一個極輕提示（預設建議自然回復不播）。主動治療仍有聲，不觸發普通duck。未來若精確區分需要在唯讀事件投影加入既有source字串，及修改route cache key；**不改權威trace/digest/結算**，可先用安全的明確無skill/effect分類但不誤殺未知明示治療。|
|03D合法slow 20,109次（約167/遊戲秒）|正式映射 AV-SAND-CLOCK P1，0.37s／RMS−28.84／mono peak−1.78／高頻69.5%；既有真視覺刷新19,820次；mapper同點刷新仍派音。|同一合法root/target連續slow不重播，只在真正施加、轉換或首個狀態群短聲；03D同根可再按群合併。取消普通refresh duck，保留權威事件及精緻時鐘標記。|
|25D 2,777、34D 546 命中|兩者共用 P-S14-a（.184s、−27.37dB、高頻66.6%），同asset/side 80ms，跨技能共用同bucket。|同根／短窗群組一次；普通tick降至背景或短窗合併；不要整類禁音。|
|19D 1,909命中|S13-a mark與 AV-DARK-BLAST fog（.409s、−18.98dB、69%高頻）；注意 itemBindings(hit)選最後匹配段，不可拿總量當實際兩者播放量。|保留霧爆合法實擊，短窗合併與衰減；標記與爆炸依真事件區別。|
|01D 1,697、24D 1,209、37D 1,105、31D 846 命中|AV-COPPER-HIT（.521s、−21.08、64.3%高頻）、P-S05-a（.662s、−28.97）、AV-BOW-LAUNCH（.121s）、AV-COPPER-HEAVY（.477s、90%高頻）；這些全是合法來源計數，非等同聲音數。|銅擊與重銅先限整聲系、按真impact/擊殺權重保留高潮；減少反射、溢傷與接續道具的重複聲。|
|40D 634、33D 437、26D 423控制|P-S07-b、AV-PAPER-RIP、AV-WOOD-CLICK（.207s、73.8%高頻）；mapper控制P1。|持續同root控制一群合併；硬控初次和免疫結果仍可提示，免疫G06避免每次duck。|
|1,486普通擊殺、106合法召物、104退場（198總數與stats）；13A已施放33次及35A有控制／召物|P-G02 ground（.722s、−18.99）、AV-BEAST-EXIT（.414s、69.8%高頻），13A-IV 的P-S16-a轉向、AV-ETHEREAL-HIT命中、AV-LOW-CUT切線；35A-IV summon用AV-CLOTH-WHIP，其他飛行段亦可反覆route。|群死亡合成一個既有強/輕聲，不刪死亡演出；持續飛行、召物存在、步態只在起始/合法轉向/低頻存在節拍發聲，而非每個sweep或每個actor。真命中聲優先於破空/走路。|
|Boss登場、死亡、勝敗、玩家低血|G03、AV-BOSS-DEATH、G04/G05、G01；原結算清場/淡出/高優先已存在。|保留，G01非terminal低血可加全域0.8–1.2s節流不繞過；BGM正常戰鬥只為極少Boss/重要低血短duck。結算原機制不重製，SFX 0及mute仍尊重使用者。|

舊有真mapper的微型隔離測試（20個不同target、03D合法slow，每90ms，mock AudioContext/0.37s decode）：requested20、played12、dropped8、peak3、duck12、最後gain=.59566、延後.30秒才返1，停止後voices0/duck false。證實同聲系3上限與80ms合併仍會造成連續duck；非真實音訊播放或人耳驗收。實際觸發各路由由 `src/audio/formal-event-audio.mjs` 34–98；cache由120附近管理，類型/實際傷害/控制成立等既有合法判斷不能放寬。沒有保存每次 voice start、gain、family 的日誌，無法計算特定ID實際播放能量，避免捏造。下一次施工可在**有界**診斷計數器記 requested/accepted/merged/dropped/played、每ID/聲系秒數與post-gain能量估計（不存完整音訊/逐筆log）；在短隔離事件樣本即可比較。

### 混音候選（優先不更換音檔）

1. 把「重要P0/P1＝一定duck」解耦：Boss登場／死亡、結算、必要低血警示才允許有界duck。普通治療、控場、暴擊不duck；保留它們在SFX內的優先級。非terminal候選−2～−3dB、0.12–0.22s、每0.8s至多一次、必要時升級；結算−12dB與.12s淡出保留。不要通過duck提高打擊感。
2. 間隔按角色分層：瞬時直接hit同asset/side先80–120ms；群命中按root/段/短窗聚合，隨真受害數小增音量至原音最大1.2倍，不新增播放；持續DoT/控場刷新150–300ms或只在首次／相位變化；治療自然回復500–800ms或無聲；步態330ms actor 再加全聲系約200–350ms；死亡群150–200ms，重擊/真正Boss單次可保留。合併同一音效不跨聲系亂刪、異質重要機制不合併。不要刻意將所有命中改用同一音檔。
3. 總聲道先保留現行桌機24／mobile16，普通最多cap−4，原同family≤3；實際資料顯示飽和，優先把連續低價值音效限到較小預算（背景類同family1–2，普通2–3、重要保留至少4席）；不用先全面降低cap。P0原本繞過80ms，除單次終局及Boss尊重唯一性外也須有G01等防刷。保留禁止過期普通decode、快取、pause/exit/finish清場、BGM不變速。必要時再以既有聲源逐ID少量調 −2至−4dB，例如高頻重銅或破空，不能用頻帶排行直接全體砍高頻。
4. 音量預設候選 **BGM 70%、SFX 35%**（亦可40%比較），維持原 .4 匯流排比例與原cue gain；70%較55%+2.10dB，35%普通SFX bus=.14，比.22−3.93dB、40%=.16比.22−2.77dB。BGM去長期duck後再高約4.5dB；預設一次試35、40，不先重製聲音。結算另走 .92，35%會使終局 gain=.322（較現行.506−3.93dB），但戰鬥音已停、BGM淡出，應加短隔離勝敗辨識比較，若不足可調**受同一SFX slider控制**的終局相對乘數，0永遠0，不能繞過mute。以實際聲音測試擇優，不聲稱音質已主觀改善。

## 4. 既有獨立音量底座與 UI

`src/audio/audio-engine.mjs` 25、27、81–83、末尾目前已有 musicGain→duckGain→master / sfxGain及settlementGain→master，`setMusicVolume`、`setSfxVolume`、`setMuted`、`getStatus`，15ms漸變；完全不必另建音訊系統。戰鬥頁 `web/development-center/battle-workshop.mjs` 238–244：音樂及音效range都已接、在收合的「呈現與音訊設定（不影響權威）」旁欄，只有全域mute在常用transport；699 oninput即時、721初始化、703 module記憶。現行sessionStorage（705）只存關卡、模式、profile、造型；音量只存 module可跨工作室路由、完整頁面重新載入不持久。音訊工作室 `audio-workshop.mjs` 47–55有兩滑桿、百分比、mute，獨立engine實例及55/55預設。使用者找不到並非音訊能力不存在。

**最小UI**：在戰鬥常用transport置「音量」短按鈕／緊湊可展開小面板，保留全域mute（手機不要讓兩條長滑桿常駐擠壓戰場）；打開即顯音樂%／音效%、即時range、恢復70/35候選預設、關閉；也可同處放震動「關／輕微／較明顯」。桌機與手機共用一組資料/控制，不保留重複滑桿造成狀態分歧；鍵盤及可讀label、0%與100%、全域mute不覆寫兩音量。以單一小型 preference 契約（可選 `src/audio/preferences.mjs`）使用具名版本化 localStorage 例如 `wandao.development-center.audio.v1`，驗證範圍、失敗安全fallback，oninput即時改gain、change或短debounce持久化；跨重載、切工作室及重試，測試中心儲存與正式玩家存檔完全隔離。未來正式介面可承接同一schema/API但由正式偏好層決定key；本次不接正式存檔。音訊工作室同步讀寫相同測試偏好，保留單音、混音進階。

## 5. 一次施工可行，不必重跑200關

|優先|具體工作及最小涉及檔案|估算（非實測）|
|---|---|---|
|P1|修音量可見性/偏好：battle-workshop.mjs/.css、audio-workshop.mjs（必要時audio-workshop.css）、共用preferences或既有模組；保留API/資料|小，15–25分鐘|
|P1|靜音/duck/節流/同聲系/voice priority：audio-engine.mjs、formal-event-audio.mjs、對應測試；必要才加source唯讀事件投影(model.mjs present 白名單及 bridge/cache對應)，不改權威數學。|中，25–45分鐘|
|P2|沿用震動與局部回饋：renderer.mjs、actor-motion.mjs、小型有界聚合 helper 或 renderer內部；必要小介面接線；現有死亡、圖集、粒子、擇靶、時間、數字承接。|中，20–35分鐘|
|驗收|現有小型測試、代表性短事件、手機/桌機尺寸、音量設定、真短試鬥或隔離播放、權威不變、獨立複核、文件及按既有流程提交發布（需後續授權）。|20–35分鐘|

可同一批施工，並行UI與混音/動態，集中整合；粗估合計80–140人分鐘、平行牆鐘約45–90分鐘，不含不可預測部署等待與真機。實際若僅需移出滑桿與duck gate更快。**優先不做**：重製素材（0）、改敵軍、正式數值、傷害機制、碰撞、/200、完整生涯、大型效能驗收、全戰場Hit Stop、另建renderer/音訊系統。先用小型隔離真素材和6–12秒代表事件就能判斷是否值得追加。

### 最小必要驗收清單（後續才做）
- 現有 audio-engine、formal-event-audio、actor-motion、renderer、sprite-renderer、presentation-bridge、presentation-audio-metadata、runtime projector及相應UI定點測試。保持296路由及所有合法事件觀測；只更改音訊**裝飾播放決策**，不漏權威命中、控制、死亡，重要顯示仍完整。
- 有界合成密集事件：一般/DoT/critical/重擊、同根5/10群命中、4/8死亡、Boss進退、控制刷新、自然回復與主動治療、連鎖飛行、召喚、低血與兩種結算；比對原/新計數、每音系播放與能量代理、duck占比及最大voice，不用模擬整關。採真正專案素材、同seed及同事件，記擇優理由，不用偽造權威事件冒充實戰。
- 兩種真增益及70/35 vs70/40短隔離混音比較；無削波、重要提示相對清楚、0%/mute、恢復預設、重新導覽/重載、pause、返回與重試清理。技術分析不能冒充人耳聽感；最後使用者可直接遊玩比較，不要求逐項測試。
- 若需實戰僅小關/少量短時間片段或舊固定記錄，正常同輸入權威摘要不變；dense短演出只看額外成本、每幀只一個矩陣偏移/現有一次filter、不新增逐角色昂貴繪圖；保留昨晚198/200和使用者桌機驗收，除非真發現核心變更風險且另獲授權，不重跑大型關卡。桌機/手機瀏覽器尺寸與DPR可測、實體手機/Safari仍不假冒。
- 正式assets、formal-200、enemy能力、技能／道具模型、權威配置不應變；若唯一需要source只讀投影，對相同短合法輸入驗權威結果/事件指紋、不改正式判定；source欄不加入權威digest。完成後才依下一次授權發布同一 /test/。

## 6. 本次實際界線

完整讀取現行相關程式與合約、123音效＋11BGM實體的客觀分析、既有198完整瀏覽器原始結算及200已存結果，執行20事件的微型mock測試；0次戰鬥模擬、0次大關重跑、0生圖／音效製作、0部署。沒有主觀試聽能力，未宣稱真實聽感通過。未得到分ID真正成功播放事件簿，列明來源風險及可追加的小型檢查。推薦方案不是正式施工裁決。本次僅新增前置報告及分析證據，更新交接索引；此為前置研究當時之停止點；外部A與授權其後於06:14完成，正式施工結果及結案見第7、8節。

## 7. 2026-12-28 正式施工與定點驗收（現行）

本次外部A級通過後依使用者正式授權一次完成A/B/C補強，不改新版正式數值、敵軍、技能道具、主圖、特效或音訊素材，不重跑198、200、其他大型完整戰鬥或生涯。修改僅呈現、UI、音訊播放決策與既有唯讀事件投影。2026-12-28 使用者真桌機198／200時間差僅0.0幾秒，權威同步A，流暢與節奏接受；保留歷史軟體GPU C/P1、手機真機Safari及主觀聽感限制。正式新版本已發布；2026-12-28 06:37:23（臺灣時間） ChatGPT外部複核A級、使用者實遊確認沒有問題，接受下列現行實作並正式結案。原客觀測試不是主觀聽感的歷史限制仍保留，使用者實聽驗收為另行裁決。

### A. 音量及偏好
- 共用 `src/audio/preferences.mjs`，測試中心獨立 localStorage key `wandao.development-center.audio.v1`。音樂70%、音效35%、不靜音、輕微震動（系統 prefers-reduced-motion 預設關閉但可明確覆寫）；三段off/light/strong，恢復預設（包含靜音及震動）。數值正規化0–100；儲存禁用可退回記憶。全域靜音不覆蓋原百分比。音量變動直接更新既有gain，SFX 0取消待解碼、清聲道；mute清聲道及殘留fade。
- 戰鬥開始前的音量／震動折疊面板，開戰後同一DOM控制移入常用transport、結算／退出保持可取用；百分比即時顯示，手機收合不擠壓戰場。音訊工作室同一契約設定，切換、重載、重試保留偏好。不接入正式玩家存檔；保留試聽、原BGM、完整技能。

### B. 降噪混音參數
- BGM70%、SFX35%，一般bus仍 .40（故.14），結算仍 .92（故.322）。P0/1/2/3既有cue基準 .85/.69/.43/.25，敵方.92；只依事件類型調整相對優先及trim，不改原音與聲系。桌機24/mobile16總聲道、普通保留4席預算、背景同family 1、一般2、重要3。首次decode仍非阻塞、180ms遲到普通丟棄。
- 普通P1不再duck；僅G01低血、G03 Boss登場、AV-BOSS-DEATH短暫−3dB、200ms、800ms冷卻；勝敗維持原−12dB、.12s淡出；G01全域1000ms。真正結算單次、最高優先，0%/mute均無繞過。主動治療200ms、trim .82、不duck。自然regen及onkill無音，數字、實際療量、權威紀錄不變。
- 03D同合法owner/root開始或首次有效緩速只播一次，刷新全抑制，無root才450ms；其他控制240ms trim .66，DoT 180ms .70（終端碎裂不是DoT），死亡180ms .85/重要P1，飛行/召物150ms .78、走路260ms .65、施法120ms .90、直接命中100ms，爆擊／真重擊提升相對優先。同音檔/side/感知角色區分合併；不把不同聲音任意換成同一個。低血、Boss、勝敗仍有獨立槽語義。有限最近事件、zone roots≤1024，統計只累計次數/排定秒/平方gain秒數，不存逐筆紀錄。
- `model.mjs` 唯一變動為 present() 的 `heal.source` 只在既有regen/onkill加入唯讀投影；權威trace/digest計算未改。由正式compiler重建 runtime code fingerprint 及開發用不死projection，輸入指紋因程式SHA自然更新，而不是將歷史驗證虛改成新跑結果。原正式配置、快配資料歷史證據與來源編譯結果一致。
- [10秒固定隔離比較](implementation-audio-comparison.json)：同5841筆合成合法類型事件，假AudioContext依索引原始時長排程，非主觀聽感或實戰。549→262安排播放（−52.3%），155→3 duck（−98.1%），100/100→6/100 duck取樣，峰聲21→13，排定聲音秒154.687→83.238，gain²×秒代理2.231946→.479402（單純將舊policy改70/35=.903846）；不是實際波形/RMS或人耳。自然來源3300抑制，03D 60→1、同根刷新1699抑制；仍保留S17-b主動療、P-G02擊殺、G03/Boss death/G01及G04/G05。重現：抽取基準 `c9cfed5` 的 `src/audio` 相關模組至暫存目錄，以 `BASELINE_AUDIO=/absolute/previous/audio-engine.mjs node src/audio/hit-feedback.test.mjs` 比較。

### C. 打擊感和震動
- 新 `impact-feedback.mjs` 小型呈現輔助，直接/DoT/爆擊/真重擊的135/170/180/180ms，亮度峰增 .12/.38/.55/.62，使用現有一次brightness、旋轉和縮放，同角色強度升級但不重置、不延伸當前envelope；依真正來源方向，重擊≥25%敵HP或≥8%玩家HP／明示major。明確週期kind與週期道具07D/11D/12D/14D/21D/23D，終端碎裂保留重擊。保留普通死亡、Boss死亡、命中貼圖、傷害數字原本實作。
- 100ms合併不同真合法目標5/10，真普通敵死亡4/8、玩家承傷8%、Boss重傷15%、Boss登場／真正死亡。普通單命中及純DoT不震場；同根/擊殺集合有界、舊請求逾100ms丟棄；最小間隔350ms、滾動每秒最多2開始及≤250ms，真正Boss死亡一次特例，當前震動升級不加長。三級場寬.25/.40/.55%、CSS上限2/3/4px、100/145/190ms、平方衰減、14/13Hz、垂直.7；strong 1.25×仍限cap。固定clip後整個world canvas變換，原背景單次overscan，GL批繪同一Canvas合成；外界DOM介面不動。pause/重試/clear/off/scene替換無殘留。
- 6秒480直接接觸：重置480→35（−92.7%），亮度≥1.3取樣480→105；12秒12,000合成接觸/DPR2高強度：11次、共1.595秒、最大2.19 CSS px，滚動預算通過。現有畫面數字、素材、座標及權威不變；此為隔離演出證據，不是完整實機效能或主觀打擊感評分。

### 定點驗收／獨立複核
[模組測試](implementation-target-tests.txt) 83/83（音訊、呈現、runtime、session/串流摘要，未執行全關）。296/829/369/123音訊映射完整，10,540 cache cases。兩個8秒隔離小型正規權威核心fixture（合成個別敵，不是正式關卡）比對：
- [普通](implementation-authority.json) 245個事件，雙方相同時間8s、HP916.04、0擊殺、digest `ffebca3053fbddaab2a58e7abdcab55d840dacbaa36ba2d59cb6da8416303f4e`。
- [密集造型](implementation-authority-dense.json) 13,056個事件，雙方時間8s、HP2025.625485、1擊殺、digest `b6f3c58381a81545f416c2aa4dc27021c99ab3d8859aca93a9ee949bdc59e477`。事件流除補充唯讀欄位外完全一致。
- [真核心heal→bridge→mapper定點](implementation-source-projection.json)：來源regen/onkill/未知/主動治療，前[1,1,1,1]、後[0,0,1,1]，HP均140，除唯讀來源欄位外相等。
- 正式來源基準 `c9cfed52897dd6ca29333d928897d8d469d45501`，保護正式圖音、配置、能力與研究資料，零次大型戰鬥、零素材變動。所有瀏覽器測試皆用短片段或介面，保留主觀聽感、實體手機/Safari限制。


**獨立複核 A（限本次指定技術範圍）**：[完整獨立驗收](independent-audit.json)。以同一8秒真權威密集事件串回放，13,056權威／13,433視覺／13,055音訊，角色/HP/數字及音訊路由event hash一致，peak554效果、零錯誤；dummy-context三次CPU代理中位439→384ms，非真GPU FPS。另獨立40項定點全通過。實際Chromium Web Audio、相同70/35音量及專案原始合法資源、8秒合成密集事件：requests 2,417→978、播放332→110（−66.9%）、峰聲19→9、duck109→1（−99.1%），duck採樣80/80→3/80，零播放失敗/錯誤；自然回血800、同根refresh639靜音。0%清殘留、最高優先cue在0及mute不播放、保留70/35、解靜音恢復、結算及資源釋放均通過。未以客觀資料取代聽感。

[實際Chromium介面證據](implementation-ui-browser.json) 16/16、JS錯誤0，1366×900桌機/390×844直向/844×390橫向模擬尺寸：共用偏好初始70/35、0%及mute獨立、跨重載/工作室共用、恢復預設、可直接找到音量震動、無橫向溢出、戰場正方形；僅第1關實際短片段1.1125秒、11生成6擊殺，場中live調25%/0%及shake off即時生效、暫停退出正常。未完成任何整關。UI測試 `web/development-center/tests/presentation-preferences-browser.cjs`，preferences單元3/3。發布僅沿用同庫gh-pages /test/ 白名單，入口及來源SHA以實際 `release-info.json` 為準。

## 8. 正式裁決與結案（2026-12-28 06:37:23（臺灣時間））

新版前200關（BplusMicro）敵軍規模、數值、戰鬥節奏及打擊感／音訊補強經ChatGPT外部A級、使用者實際遊玩確認無問題，正式結案（2026-12-28 06:37:23（臺灣時間））。現有校外對戰隔離系統八批工作全部結案；非全遊戲正式存檔或真機驗收。使用者桌機198／200關實玩與權威時間僅差0.0幾秒（同步A）、流暢可接受；保留歷史軟體GPU C/P1、實體手機／Safari未驗、既有精度敏感、4倍鎖定及全遊戲存檔接線限制，不據此重啟工程。

- 現行參數正式以第7節實際實作為準：70%音樂／35%音效、獨立音量／全域靜音／持久偏好／恢復預設；自然及擊殺回血靜音、03D同根一次、必要聲音短duck、群組節流與優先權；普通／DoT／爆擊／重擊受擊包絡，三級2／3／4 CSS px上限、100／145／190ms，普通每秒最多2次且≤250ms，真正Boss死亡特例。保留既有死亡演出、傷害數字及正式音圖，不再追加改善。
- 擇優與驗收沿用[模擬混音比較](implementation-audio-comparison.json)、[獨立實際Chromium音訊、權威、震動證據](independent-audit.json)、[模組測試](implementation-target-tests.txt)83/83、[直橫模擬介面](implementation-ui-browser.json)16/16、獨立技術A及本次外部A。隔離實際WebAudio 332→110播放／109→1 duck，不是整關聲音或聽感測試；使用者另實際遊玩無問題。198/200權威時間同步A為使用者桌機紀錄；保留歷史軟體GPU C/P1、實體手機Safari未驗。
- 已驗收[公開測試中心](https://franksky1207.github.io/wandao-stories/test/)來源 main `a937af02b19fb369f00db082c4e82f1f249cd01b`，gh-pages `145bfdd92f0bc58d389643c288c189ada2b6caf8`。公開頁面已確認70/35、調整60/20與較明顯震動、恢復預設；本次純文件結案所以公開來源SHA仍為上述實際發布版本，不重新部署。
- 本次結案無任何程式、正式配置、數值、權威判定、圖音、素材索引異動；測試0、生成0、部署0。前200關、不足養成、快速配置與現行呈現正式結案，不開群魔亂舞或其他工程。等待下一步新指令。
