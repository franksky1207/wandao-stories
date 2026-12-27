# 第二階段｜渲染與權威Worker基礎驗證（局部）
- `src/battle/presentation/sprite-renderer.mjs`：WebGL2 instanced quads，來源圖透明混合、frame-local球場座標、圖像保持順序。同texture page連續批次，不跨透明畫層調換。atlas按頁管理（預設8頁、64MiB上限，真實必要sprite超出時本幀整批改Canvas2D，無丟效果），LRU回收不再使用的頁面；資產清除與destroy釋放GPU物件。圖集以執行用atlas組織，不是AI母圖，也不改正式素材。此原型使用GL畫層合成至原2D Canvas，HUD／角色排序仍保留，因此不是整體純WebGL或效能完整翻倍。
- `src/battle/runtime/async-session.mjs`＋`session-worker.mjs`：同一正式engine、同seed、同時間戳/順序；每次RPC一批已完成事件、snapshot和terminal result。首啟不可用才fallback直用正式engine；運作中失敗不重跑整場。Worker降低主線阻塞，並不保證更快整場elapsed；現行RPC structured clone成本仍須量測。UI暫停先消費正在執行的一批，再停止推進；重新挑戰/退出銷毀舊worker，無結果寫入正式存檔。
- 既有權威第198歷史fixture seed1498946282、step=.0125：真Headless Chromium151 SwiftShader直接／worker，60Hz 1×邏輯分片1998，均33.3遊戲秒，149/149，11波、70,219bridge輸入、90,657權威事件、HP1992.755698、digest 79c1ec9c5698001c63f693fba34498f305267743bbe428b4767307d679a420ed。實算（無現實時間等待、無UI/SFX/戰鬥圖）：direct wall 6928.8ms / authority6917.6ms；worker wall9799.8ms / authority7507.4ms。Node真thread相同權威 parity，direct 6500.3ms/worker7781.9ms；工作執行環境並行負載及單樣本不能解釋為GPU或主線吞吐優勢。Browser記憶體API數字相同且粒度粗，不能用作heap改善證據；Node RSS包含同process先後執行及GC，不宣稱減少記憶體。
- 實際WebGL2＋Canvas2D同位置/旋轉/alpha，5採樣RGBA點完全一致；100同頁sprite回收後只需1 draw call，texture 65536 bytes，清除後0。Canvas2D另有crop、合成、mirroring、rotation兩個單測。不是全部像素等價宣稱。
- 1780小sprite／幀合成壓測（人工圖像、8種材質在同512²頁、各6暖機+30測量幀、兩端都1pixel readback、Headless Chrome SwiftShader、無權威/真戰鬥圖、無真音效）：360² Canvas2D mean163.16ms/p50 149.80/p95 288.70；WebGL2 mean39.29/p50 41.60/p95 51.70；720² Canvas2D mean424.25/p50 124.80/p95 1696.50；WebGL2 mean137.97/p50 141.90/p95 233.20。每幀 draw calls 1780→1、GL atlas1,048,576 bytes、無fallback。720中位反而較慢，mean/p95有高變異，不能以平均宣稱整體達即時。這是批次可行性的技術證據，不是完整實際戰鬥FPS、手機、Safari或真硬體驗收。
- 重現：`CHROME_BIN=/path/to/chrome-headless-shell node tools/battle-acceptance/stage2-sprite-worker-browser.mjs research/art/battle-8-evidence/dense-results.json /tmp/proof.json`；`node tools/battle-acceptance/stage2-worker-node.mjs research/art/battle-8-evidence/dense-results.json /tmp/worker.json`；`node --test src/battle/presentation/sprite-renderer.test.mjs`。完整原型遊戲場與畫質、1倍速應另用實際測試中心驗證。

## 全校尺寸資源壓力補證
依 `asset-catalog.json` 的48個原研究執行圖集分組、1846個獨立單元的實際planned_output_px，逐組產生等尺寸人工RGBA測試紋理，依序載入並渲染，非生成正式美術、不代表一次把所有正式素材載入。Headless Chromium SwiftShader完成1846/1846單元，8頁峰值、33,554,432 bytes（32MiB純紋理計算）、0次容量fallback；通過預設8頁/64MiB上限。48組之後清理atlas 0頁／0 bytes。只重試末組32張，2頁（8MiB），再清理destroy。精確JS heap讀取初始1,484,410、觀察峰值2,359,976、clear + GC後1,624,004、destroy後1,590,605 bytes，但此數字不包括原圖／Canvas backing store／GPU driver memory，不得當全遊戲記憶體峰值。

額外兩頁／三頁定點溢出：A/B/A半透明依原順序三draw calls、像素[128,0,128,255]（不依texture重排）；2頁限制下第三個素材容量溢出，保持三個sprite皆畫出、Canvas fallback一次、最終像素[0,255,0,255]；下個frame恢復WebGL2，2頁內有效繪製、顏色相同。首次溢出error保留在當時測試後一幀診斷欄位，已定點修正為每個有效GL frame清除舊錯誤；實際fallback及復原行為原驗收皆正確。完整報告 `atlas-resources-browser.json`，重現 `CHROME_BIN=… node tools/battle-acceptance/stage2-atlas-resources-browser.mjs /tmp/atlas.json`。

建議維持1×為優先：上述資源清理和逐頁按需載入有可行性，但720px軟GPU繪製p95、真戰鬥事件壓力不能以微基準替代。預設WebGL2有可用性偵測，容量／context不可用時用同圖Canvas2D，無暗中降低美術品質或權威判定。是否選擇Worker、批次大小、1×持續即時性以實際完整UI 198證據裁決；2×、3×留後續，4×仍鎖定。不得將單組CPU/GL壓測定為真機性能承諾。

Prototype sprite API目前只提供已驗證的普通 source-over 混合及可變透明度／旋轉／裁框／縮放；非中性色乘算與加法混合在透明中間GL畫層上不具有相同Canvas fallback語義，故目前明確禁止，待直接合成或混合順序測試後擴充，不能把GL的加光與不相同的fallback併稱已驗收。

## 第100關中期魔王完整真UI 1×補驗
真Headless Chrome151 SwiftShader（桌面CSS1366×900 DPR1，非真機、並行環境；診斷預設收合至終局），既有合法 career-mid 第100關快照、51個I階＋5個II階主動技能、三件I階裝備，固定既有研究seed890763894、0.0125s、1×、標準／合併浮字、男性母體。實際開啟新版原型（測試當時24素材種類、162 mappings、66種有效果映射／296，不是完整重建）。一場完成，不重跑追求勝利。

結果：正式權威worker勝利、18/18、3波、最大存活敵7、HP1416.701176678178／1473.4520783012665、36.289768768遊戲秒、10,094權威事件，digest 93f2511594f1b829ee29a5ff415991de61d5cfb1ca907eadb8d83a5236dadc01；與原代表性200關第100關歷史六項（digest、時間、勝負、HP、counts、事件數）完全一致。UI實際牆鐘36.47秒，外部開始至偵測終局37.159秒；結束追趕差0.026秒，**但畫面更新流暢度未通過**。79個UI計量幀，含額外render共有81個render測量，80個實際間隔：平均455.76ms／2.19FPS，p50 248.9／p95 1441.1／p99 5924.2ms；render函式本身p50 5.7／p95 44ms。UI累計權威/快照3245.5ms、橋接/Canvas/audio路由2340ms、DOM181.4ms、最大追趕差7.487s；27個主線longtask合計2715ms。實際新圖render累計267個sprite instances，14個素材ID；舊版效果render累計2857，非獨立權威事件總量。終局GL4頁16MiB、無fallback；JS heap11.41→峰22.42→13.22MB（不含Worker/GPU driver）；0 page error、0 asset failure。本機未使用正式部署release-info.json，該source-only 404為可預期 fallback，並非媒體載入失敗。

私人截圖已實看：<stage2-midboss-active.png>在2.5565遊戲秒有7名活敵（含魔王重心庭獸・阿勒瑪），新美術投射物實際出現但舊版未覆蓋的幾何仍顯著，魔王初登場靠近上緣暫時被裁，後續需檢查呈現錨點與出場過渡（不改權威位置）；<stage2-midboss-settlement.png> 顯示真實勝利18/18、戰後權威統計、終局保留部分尚待量產的召物占位。實際速度追上邏輯時計不代表視覺流暢。應將本階段視為技術和代表性視聽測試，仍須一倍速的穩定畫面驗收與新素材全量工程；不自動解鎖高倍速、不省略權威事件、不以改C數值掩蓋問題。

資料 `midboss-browser.json`；重現 `CHROME_BIN=… node tools/battle-acceptance/stage2-midboss-browser.mjs /tmp/midboss.json /tmp`。

## 小批次合成門檻補證（不改演出內容）
在同一610×610近似實際UI尺寸，使用原型8個實際透明WebP，4暖機＋10個成對交錯順序，每次畫在同一Canvas並一像素readback。軟GPU Chrome SwiftShader：4 sprites Canvas p50 0.3/p90 0.5ms，GL p50 23.8/p90 28；16 sprites 0.6/0.8 vs 20.1/27.9；64 sprites 1.4/11.5 vs 29.7/78；256 sprites 9.5/21.5 vs 57.5/105.7。與先前1780大批次的GL減少draw calls證據一併考量：原型預設小批次≤256選Canvas2D精確source-over，超出才進GL批次及atlas。純繪製路由選擇，不更動任何圖片畫質、演出參數、命中事件。強制GL的隔離精度／資源壓力測試保留。同實測環境成立的策略不等同真硬體最佳門檻；未宣稱改後已達1×流暢。證據 `sprite-break-even.json`；重現 `CHROME_BIN=… node tools/battle-acceptance/stage2-sprite-break-even-browser.mjs /tmp/break-even.json`。

### 最終鎖定版本：第100同seed一次精簡複驗（不追加其他場）
其餘壓力線停止後，使用最終37類資產／205 mappings／75種效果的原型，同樣career-mid、seed890763894、0.0125s、1×、男性母體、標準／合併浮字；無截圖、無render wrapper、無longtask observer，終局偵測每秒一次。結果再度與歷史六項完全一致：36.289768768遊戲秒／18/18／3波／HP1416.701176678178／10,094權威事件／digest93f251…，實際外部牆鐘39.544秒。369計量幀，366個UI間隔 p50 16.666ms／p95 183.326ms／max3516.526ms（369幀/39.544秒約9.33FPS，p50接近60Hz不代表整體60FPS）；末追趕差2.125s，峰2.218s。權威／快照1583.3ms，Worker往返及排程等待976.6ms，橋接＋Canvas＋音訊路由1948.3ms，DOM262.1ms，RAF回呼間隔及閒置33593.0ms。這次大部分牆鐘屬RAF/瀏覽器排程所涵蓋時間，並非JS權威或已量測Sprite compositor直接耗時；不能精確區分軟GPU、瀏覽器排程、系統或音訊工作所佔份額。

最終實畫1282個新sprite instance、17種實際素材ID（計數含反覆幀，不是獨立權威事件數）；峰值68個活動effects，末幀2個sprite走小批Canvas自適應路線、無容量fallback；0資產失敗／0JS errors。本次精簡測不量測heap峰值，前後JS heap11.98→13.32MB。較前次79計量幀／p95 1441.1ms顯著改善，但素材覆蓋、同時工作及量測干預不同，不可視為單變因效能倍數。**一倍速流暢度仍未通過**；正式性能優化須承接第3階段後完整新美術與真正實體硬體測量，不藉縮略效果或改權威事件通過，且不能提前宣稱2～4×正式達標。精簡重現：`CHROME_BIN=… node tools/battle-acceptance/stage2-midboss-browser.mjs /tmp/final.json /tmp --minimal`，完整數據 `midboss-browser-final.json`。
