# 萬道學園｜開發測試中心

**2026-12-27 第4～8批補強：** [本期完整證據](../../research/art/battle-8-followup/README.md)。實際新版權威200關200/200勝、摘要200/200一致；串流SHA最佳化新指紋再定點10/10一致。G04/G05原創重製，獨立最高優先結算通路及死亡語義修正。畫面等價最佳化、三大工作室「簡易預設／進階按需」及公開新版390×844 CSS窄屏實際操作通過，手機/Safari真機及密集3×持續效能仍待驗、4×鎖定；精度四旗標及五翻轉保留，完整正式保存底座仍待接入。現行 /test/ 已重新發布並完成公開桌面/窄屏、42音效與第198關實戰核對，不改正式C或遊戲機制；正式結案仍3／8。
**歷史：首次公開發布驗收（2026-12-27）：** [正式入口](https://franksky1207.github.io/wandao-stories/test/)；[Pages 首次成功記錄](https://github.com/franksky1207/wandao-stories/actions/runs/52099594992)，發布分支首版 `7e2c1886bc5ffd1b105cbd9f77bc9dd7d11d5ec3` 的43檔遠端 Git 物件一致。公開桌面 Chrome 實開首頁、296效果＋2系統（40A-IV實際真圖方場）、10 BGM/42 音效（代表曲、音效播放成功、失敗0）、200關6範本，starter/seed42 第1關 14.4遊戲秒真勝、4/4擊殺、第5關魔王及血條實際呈現、4×仍鎖。正式圖音按需載入且無正式玩家存檔接入；手機窄屏公開互動及真機 Safari 未能在本次遠端環境完成，保留待驗。來源與發布版本以 `/test/release-info.json` 完整 SHA 為準，不把首次固定 SHA 誤當後續版本。
本目錄為長期開發工具的唯一正式來源，隨 4A/4B/4C/7/8 分階段擴充。它不是正式玩家入口，也不讀寫正式玩家存檔。

- 4A 戰鬥特效工作室：共用 `src/battle/presentation/` 的 Canvas2D renderer、代表合成權威事件及角色/背景正式配置。合成事件僅測呈現，不是另一套傷害、AI、生成或勝敗引擎。
- 4B、4C、7、8 的開放狀態以[路線圖](../../docs/18-校外對戰後續開發路線圖.md)及每次發布內容為準。4倍只在隔離呈現測試可選，在正式遊戲需正式效能一致性與裁決。
- 本地開發以專案根目錄為靜態伺服器root，開啟 `web/development-center/`；正式圖像依 `assets/battle/battle-index.json` 按需選取，音樂依正式 `assets/music/music-index.json`。正式素材不複製成獨立維護的工作室資產。
- 同庫 **gh-pages** 僅為來源快照的衍生發布物，保留其他網頁。從乾淨、已驗收、已讀回的 main commit 執行：
  `node tools/build-development-center.mjs --source-commit <完整SHA> --stage 8 --out <原始碼外的全新空目錄>`。
  白名單產生可公開的 UI／共用程式、公開配置投影、來源commit與hash清冊；圖片與BGM按需從該正式來源commit載入。沒有私人研究證據、原始音樂、秘密或憑證。輸出根 .nojekyll 與 test/，test/index.html 進入工作室；部署時只替換 test/，保留其他發布路徑。更新發布端只來自此建置物，不直接改發布端程式。
- 正式發布 URL：[開發測試中心](https://franksky1207.github.io/wandao-stories/test/)；Pages 選 Deploy from a branch → gh-pages / (root)。白名單及來源 SHA 校驗後提交 gh-pages，實際公開路由及按需資源通過才標記上線。

## 4A內部驗收（2026-12-27）
19正式代表＋2系統、16責任、29文化裝飾語彙；22/22作者程式測試，獨立正式WebP 360/720方場實渲染複驗通過，桌面Chrome同屏控制與真圖載入、方域與暫停實證。詳[驗收摘要](../../research/art/battle-4a-audit.json)。無新特效圖片/圖集，13A/33A淺底辨識改善交4B。本段為歷史4A內部驗收；現行發布架構見上方。

## 4B內部驗收
**4A／4B內部驗收通過（第4、5批）：** 16類共用責任；正式256階技能＋40道具全296個呈現配置／829來源段、331分支及隊伍組合；19代表合成、243一般、34條件（其中2僅條件提示）；正式圖像Canvas 296×2實渲染及低對比定點複驗。這是獨立呈現驗收，不等同權威技能判定；4D／真機仍待第7、8批，正式外部結案仍3／8。新增美術圖、獨立單元及執行圖集均0，未犧牲既有正式效果。第6批音訊依授權接續；發布採同庫 gh-pages／test/，遠端驗證以本次發布紀錄為準。
詳 [逐項配置與限制](../../src/battle/presentation/PROFILE-COMPILER.md)、[獨立驗收摘要](../../research/art/battle-4b-audit.json)。工作室搜尋完整296項，依不同合法分支/隊伍做隔離預覽，不顯示假權威結算。

## 4C內部驗收
音訊工作室使用同一共用WebAudio引擎，10曲／42音效按需載入；獨立路由修正後真Chrome六項回歸通過。詳[驗收](../../research/art/battle-4c-audit.json)、[PCM證據](../../research/art/battle-4c-pcm-audit.json)。4D權威接線待第7、8批。

## 第7批正式引擎測試中心
直接使用 [共用權威核心](../../src/battle/engine/ENGINE-MIGRATION.md) 和 [正式關卡／資格介面](../../src/battle/engine/GATE.md)，真實逐時間點結算，不預播預算好的戰鬥；開發任選正式關卡／造型／能力裝備或明示隔離敵方覆寫。正式C安全預設；開發場次無真正玩家存檔。實際Chrome [驗收摘要](../../research/art/battle-7-browser-audit.json)；4倍禁用，真機待驗。

## 第8批整合驗收狀態
[獨立證據與限制](../../research/art/battle-8-evidence/README.md)；所有原正式資料及音圖保護。第一關實際成功、魔王與隔離敵方能力可操作；精度敏感仍未解，4×正式未開放。發布物從已讀回source commit生成，**同庫 GitHub Pages／test/ 已首次發布，後續版本以實際遠端驗證為準**。不以本地Chrome、合成小屏幕或headless冒稱真機驗收。
