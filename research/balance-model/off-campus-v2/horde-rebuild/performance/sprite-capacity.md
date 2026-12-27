# Sprite Batch 容量預檢｜局部真Chrome實測

## 問題與低成本修正
`drawGL` 原本首先對整幀所有命令取得texture entry並上傳，後續才按原順序實行 GL draw。若幀內多頁工作集超過16頁或64MiB時，`_makeRoom` 不能逐出已於本幀碰到的頁，就會先浪費上傳、再整幀Canvas2D重畫。

已增加純metadata shelf預檢：仿照原shelf placement與LRU淘汰次序，只複製索引描述、記錄當幀見過的資產、不變GPU及實資源；全部已resident時直接確定fit。若工作集必然超限，直接沿用既有Canvas2D原真素材及原命令順序。資源上限、混色、透明、裁切、旋轉及權威均不變，真正可fit的GL路徑照舊。新增 `capacityPreflightCanvas` 與 `capacityReason` 診斷，與意外GL fallback分離，避免假稱全場硬體GL正常。

保序GL streaming可於前序批次已draw後再逐出無需的texture，卻涉及driver延遲釋放、反覆上傳及資源峰值，不能僅以同序命令推論真正更快。故本次採已驗證的預檢，不擴大改造引擎、texture array或完整框架。

## 直接證據

`sprite-capacity-original-probe.json` 為未修改正式SpriteBatch原檔與隔離初版原型的對照；
`sprite-capacity-browser.json` 為實際整合後同一SpriteBatch在保留原實作的禁用預檢子類、正式啟用預檢兩條路徑對照。使用24張現有正式無損atlas及12張獨立WebP，480方形戰場、6個短幀。所有來源、crop、alpha、rotation、sprite順序和讀回方法相同；真Chrome SwiftShader而非真機，計時與同時其他任務共用CPU，只描述此案例。

| 場景 | 原實作牆鐘→新實作(ms) | 舊上傳→新上傳 | 視覺結果 |
|---|---:|---:|---|
| 冷fit混合157 sprites | 708.6→397.2 | 8→8 | 像素SHA相同，兩皆GL |
| 暖fit混合157 sprites | 83.3→81.3 | 0→0 | 像素SHA相同，兩皆GL |
| 24頁超限384 sprites | 201.7→36.6 | 13→0 | 像素SHA相同，預檢Canvas |
| 超限重複384 sprites | 129.2→36.5 | 5→0 | 像素SHA相同，預檢Canvas |
| 超限後再fit | 133.3→92.0 | 4→0 | 兩皆GL，18/921600色道有微差，max 2/255 |
| 超限混合457 sprites | 100.5→74.4 | 5→0 | 像素SHA相同，預檢Canvas |

在超限後fit，舊版曾逐出並重排texture shelf，兩版GL不同取樣坐標的浮點插值造成18個色道最低位差異，平均絕對色道差0.00002496/255；沒有改用近似貼圖、改排序、覆蓋或移除原素材。6組全過、兩版全程頁數≤16、紋理會計≤64MiB，超限幀正式版本0次冗餘上傳及0意外fallback；相同溢位幀像素SHA全數相同。測試只證明單幀渲染成本瓶頸改善，不是新200關實戰FPS或真機流暢度證明。

重現：`CHROME_BIN=... node tools/battle-acceptance/horde-sprite-capacity-browser.mjs OUTPUT`（需要24個正式atlas及其原始WebP，與既有白名單一致；不下載額外素材）。
