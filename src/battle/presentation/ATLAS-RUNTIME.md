# 第四階段正式派生圖集與按需載入

## 來源及重建

第三階段 402 種／1,846 張獨立 WebP 是唯一長期美術來源，原資產索引、個別錨點、序列次序及 SHA 不變。正式衍生圖集在 `assets/battle/effects/runtime-atlas/page-NNN.webp`，索引為原 effects/index.json 的 `runtimeAtlas` 欄位；不另納入獨立素材主表筆數。

```
python tools/build-effect-atlas.py
python tools/build-effect-atlas.py --check
node --test src/battle/presentation/atlas-runtime.test.mjs src/battle/presentation/sprite-renderer.test.mjs
CHROME_BIN=<實際 Chromium 路徑> node tools/battle-acceptance/stage4-atlas-browser.mjs <獨立驗收輸出JSON>
```

建置以學院區域性為主、確定性的 MaxRects 四邊分割；同一素材序列全部在同一頁，幀不重排、不旋轉。一般頁面上限1024²、較大型系列按實際需求上限2048²，修去未使用尾端，四周留4px全透明分隔。普通共用效果、魔王登場／擊倒及結算分開頁面，避免普通戰鬥載入整張魔王大頁。WebP無損重新封裝解碼後來源RGBA，不二次有損壓縮；完全透明像素RGB不影響顯示。建置檢查所有來源檔案SHA、尺寸、各頁SHA、矩形、無重複／重疊、錨定來源與完整序列、有效RGBA、Alpha及四邊透明區。

正式數量：110頁／67,512,376 bytes；全圖集解碼展開總量521,478,144 bytes僅為假設一次全部解碼的上限，**並非**實際同時使用量。原1,846張獨立檔案33,075,888 bytes、全解碼385,842,516 bytes；無損派生較大，是為保留原來源每個有效RGBA像素，原圖集並未替代獨立物件。普通global兩頁共8,372,224 bytes decoded，魔王頁另外獨立。

## Runtime

- `EffectAtlasCache` 依正式 frame 路徑定位 page/px source rect；需要才透過 pinned source resolver 載入。每頁一次請求／解碼、並發最多3、低優先預載候列有限；現場事件需求優先。完整場景不一次預載過百頁。正式場景初期可預取玩家少量相關頁，其餘由權威事件觸發；不按預計命中結果虛構效果。
- 已用頁面按LRU及當前幀pin；≤16頁／64 MiB（含解碼預留量），淘汰或清理時釋放Bitmap、通知GPU逐出對應紋理。場景切換清除候列、取消fetch並以generation守門防止舊回應混入。真實載入錯誤明確標示並由既有獨立正式素材fallback；尚未解碼先保留合法已可用真美術提示，不恢復舊幾何佔位。
- Canvas2D以同一source rect cropped draw；WebGL2直接上傳派生頁一次，不再把整張頁面塞入更大的執行圖集。只合批相連同頁sprite，保留透明前後合成順序。四像素安全透明邊使 atlas UV可精確採source pixel邊界，在來源尺寸不產生半像素偏移／鄰格污染。原本獨立圖的少量動態texture fallback仍保留。
- WebGL2及Canvas2D維持既有低密度adaptive策略，WebGL2 context lost或超出當幀texture額度則使用Canvas2D，不丟正式命中事件。GPU配置另限64MiB；CPU及GPU是分別計量，並非全程序峰值的精確測量；角色圖、背景、音訊、瀏覽器解碼暫存及driver另有成本。獨立測試不將真機或完整權威戰鬥的效能混入人工sprite數測試。

## 實測

見 `research/art/battle-av-rebuild/stage4-evidence/atlas-browser.json`（實際110頁）與 `atlas-preload-scope.json`（合法配置靜態映射聯集）。

- 110頁及1,846影格全部實際解碼/crop draw，0載入／HTTP／頁面錯誤。快取 / in-flight解碼上限內實際峰值67,054,720 bytes、16頁；清理後cache及GPU記錄0，重新載入成功。JS heap從測試前13.88MB、峰值14.07MB至清理2.96MB，僅是JS heap，非程序RSS或真機GPU記憶體。全部頁依序載入並簡單繪製約6.32秒（本地環境、非網路延遲）。
- 四張真實素材（01B終端、10A長序列、23A拱門、Boss到場）比較 source與atlas canvas pixels完全相同、Alpha完全相同。修正正式派生UV取樣，Canvas2D vs WebGL2平均premultiplied通道差異≤0.0004/255、最大<1/255，非全量逐圖主觀複核；全量像素精確比對由Python工具完成。
- 合法25A-I首關玩家全部可能映射5頁1,964,064 bytes／18.48MB解碼；全合法敵我聯集最多7頁2,810,186 bytes／25.12MB，並非首載承諾。100關與198/200關因高養成大量合法效果，聯集可分別84/107頁，必須限制預載並按當前事件使用需求調度。後期頁面LRU再解碼成本是須在實戰繼續觀察的限制。

真Chrome Headless Shell、ANGLE SwiftShader軟體GPU、640²畫面、6回合（第一回暖機不計），人工合成sprite畫面：

| sprites | Canvas2D提交p95 ms | WebGL2提交p95 ms | Canvas2D含1px readback p95 ms | WebGL2含readback p95 ms |
|---:|---:|---:|---:|---:|
|64|26.5|2.4|30.8|48.8|
|256|2.6|1.8|51.2|44.8|
|512|17.7|9.0|323.8|135.5|
|1000|12.2|2.5|184.1|129.3|

數據含同環境其他施工負載，且完成讀回會等待軟體渲染；小樣本波動大、不能推論裝置保證FPS或正式C規格敵數上限。GL在1000 sprite實際125次draw-call（8個同頁一組），Canvas1000次，無fallback；GPU頁面配置約46.9MB。按1×實戰優先，不為4×另改正式判定。更大規模仍須在未來敵軍數值方案及真機定案後驗證。

## 198實戰暴露的解碼循環改善（第四階段增量）

第一次198正常1×真UI完整戰：33.3遊戲秒／43.712實秒，相同權威digest，90,657事件，112,851真圖及零legacy；但64MiB頁快取反覆1,173頁載入、1,162逐出、2,990候列壓力，按全頁索引累計解碼輸入740,510,168 bytes；不是等量Internet網路傳輸。現合法完全體可觸及107頁，16頁不可能長期容納，保留整張大頁使同時動畫工作集持續碰撞。不得以壓掉合法命中或擴到521MB同時解碼掩蓋。

實作可逆adaptive hybrid：低需求仍採圖集；合法工作集明顯超出配置（>32潛在頁或>128MiB潛在解碼）或運作中重複頁逐出時，未resident頁的必要現場影格依原已封版獨立WebP直接解碼、無降低畫質，普通global小圖集仍共用、已resident頁仍重用。頁與影格共同64MiB（含in-flight預留）＋16頁／384影格上限；熱需求優先，低優先預載不得逐出既有真圖。動態圖集釋放個別來源影格只解除該影格引用，不丟其他共享GPU頁上的圖；剩餘slot由頁級LRU回收。另有32MiB壓縮Blob LRU按需保留，解碼、fetch呼叫、fetch回傳Blob bytes與blob hit分開計，清理時全部釋放。 `bytesFetched` 舊欄是解碼輸入累計，非網路傳輸；實際網路需ResourceTiming transferSize（HTTP cache、瀏覽器跨域限制另註）。

真正式WebP的短Node Native decode人工對照（非權威戰鬥、非Chrome）：24個實際頁、144相同影格請求，頁-only 72頁重解碼52,686,732 bytes、2.213秒；adaptive hybrid 96個獨立正式影格、2,491,386 bytes、0.226秒，全部144/144正確取得來源矩形、無淘汰；峰值decoded 28,936,320 bytes、blob 2,491,386 bytes，源圖未改。Blob LRU定點單測同一組3次decode僅2次fetch、1次compressed-memory hit；8項cache及sprite Node定點測試PASS。證據 `stage4-evidence/atlas-hybrid-pressure.json`、`atlas-unit-tests.txt`。實際198只再執行一次正式等輸入複驗，由獨立線記錄，不以此人工資料宣稱已通過真機或新數值規模流暢度。
