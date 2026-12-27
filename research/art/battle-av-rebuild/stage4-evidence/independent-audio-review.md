# 第四階段獨立交叉複核｜音效／清理

複核者未參與本次音訊正式接線或音檔清理；以共享工作樹的正式索引、程式、原始第三階段清冊與既有瀏覽器證據為準。未新生音效、未執行另一輪Chrome或200關模擬。

## 正式資料與清理（A）

- `tools/build-formal-audio-map.py --check` 直接重建第三階段 `effect-audio-map.json` 對應，產物完全一致：296 effects、829來源段、369唯一音效需求、123正式聲全覆蓋。不以「候選清單存在」替代正式事件路由。
- 123個ID、路徑、檔案SHA皆唯一，總4,469,728 bytes。逐一讀實體檔、SHA及byte長度，並用承接主線 `5e8155d552064581af18d082770b9aab9293b914` 的Git blob byte-for-byte比對，123完全相同；17原聲／30原型／76第三階段取材加工。
- 退役37個實體全部不存在，歷史退役表逐檔對原Git的SHA、bytes一致：25舊正式及12未採原型，合計1,239,130 bytes。正式主表目前只存在123聲，37退役路徑皆不在主表；25原正式移除639,108 bytes，12原候選不重複扣減。保留歷史來源及Git索引，不保留聲音副本。
- 實際runtime、測試中心及現行音索引掃描37退役ID／路徑，僅舊 `all-profile-source.mjs` 候選敘述欄 `audioMapping.candidate_sound_ids` 的G02（歷史前置研究資料）；現行正式聲音引擎不讀此欄，無真正播放路徑、已退役ID亦無來源。歷史原型索引已退役；正式AV4不發布該索引。來源庫保留64筆已查找來源、授權／取材及清理資訊，未發現新增虛構來源或退役路徑。
- `assets/music` 對承接SHA無差異；十首BGM未動。

## 事件真值及生命週期（A－修正後）

獨審前段發現：bridge沒有實際movement取樣、缺targetLocomotion／SizeClass；原音效程式只匹配 `floating`，但正式敵方索引是60 `ground`／20 `float`，造成一般浮空命中、死亡音及腳步／浮動聲失聯。已回報音訊及bridge工作線，修正後實際獨立定點檢查PASS：

- 小型地面／大型地面／浮空敵人在已提交位置的微小合法移動，分別會映射 `AV-STEP-LIGHT`／`AV-STEP-HEAVY`／`P-S18-a`；接受控制位移的同一batch排除普通步聲。無目標假動畫或新增權威移動事件。
- 真有效命中，浮空敵方 `AV-ETHEREAL-HIT`，大型地面 `P-S02-b`；真浮空敵人death `AV-BEAST-EXIT`。metadata取自正式visual resolver及權威snapshot，僅用呈現選音，不影響權威。
- 同一實際權威事件切分geometry只播單次語義聲；不以缺少geometry創造hit。合法來源segment無幾何時，仍可由實際段映射來源聲，不補造命中／治療或虛構目標。橋接定點測試包含合成幾何、缺幾何、控制免疫和召物生命週期。
- 正常有效傷害、治療需>0，控制顯式accepted判定，拒絕事件僅免疫／抗性確證提示，有限召物正常退出、非正常退出不得播正常終端或假命中；道具依事件明確effectId、合法來源段，未自行猜測持有物。真timeout映射loss，重複結算僅一次。獨審stub真bridge route + 正式map實測0 errors：兩有效hit、一控制、一死亡、四移動樣本，控制位移排除，兩terminal事件只一loss。
- 重新執行 `node --test src/audio/audio-engine.test.mjs src/audio/settlement.test.mjs src/audio/formal-event-audio.test.mjs src/battle/runtime/presentation-bridge.test.mjs`：4/4 PASS，正式音訊映射結構事件3,772例、3,483有聲（其餘含合法沉默或守門），並查所有123實體SHA。原BGM倍速固定1，合併同聲/陣營、tier音高、優先權、解鎖、停止、暫停／恢復、重試、快取生命週期均有定點測試。

## 既有真瀏覽器音訊技術證據（A－客觀；主觀未驗）

獨立讀回 `../stage4-audio/browser-audit.json`：HeadlessChrome WebAudio實際解碼、個別播放123/123，全部時長有效；SRC解碼共8,928,632 PCM bytes（mono s16原檔解碼為float32），不是實際程序RSS。1～4×各次終結前11 voices，終結只剩1最高優先勝敗聲，0 decode/play errors；速度不改BGM與結果聲；離開context closed、page errors 0。原作者8組一般/魔王BGM × G04/G05 × 1/4倍速離線PCM合成比較，peak 0.7549–0.7560、0 clipping。勝敗正式採已裁決原G04/G05不做新有損轉碼；BGM淡出0.12秒，停止其他聲，結算獨立音量bus與limiter。這證明技術可播放及客觀混音，不等同人耳認定勝敗的主觀成就感或聽覺疲勞，也非Safari／行動真機。

## 評級

A：音效清冊、退役清理、正式來源可追溯、結構路由、守門及生命週期客觀證據，已修正2項相關接線缺口後定點複驗通過，C／D未決0。B（保留使用者真機驗收）：123聲之主觀聽感、共用音色疲勞、不同裝置音色/混音感受及Safari/手機播放。新的超大規模敵群尚未定案，現C關卡客觀證據不能延伸宣稱未來數百敵人的混音/效能已驗收。本複核沒有更動正式音效檔、BGM或戰鬥規則。
