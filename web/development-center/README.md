# 萬道學園｜開發測試中心
本目錄為長期開發工具的唯一正式來源，隨 4A/4B/4C/7/8 分階段擴充。它不是正式玩家入口，也不讀寫正式玩家存檔。

- 4A 戰鬥特效工作室：共用 `src/battle/presentation/` 的 Canvas2D renderer、代表合成權威事件及角色/背景正式配置。合成事件僅測呈現，不是另一套傷害、AI、生成或勝敗引擎。
- 4B、4C、7、8 的開放狀態以[路線圖](../../docs/18-校外對戰後續開發路線圖.md)及每次發布內容為準。4倍只在隔離呈現測試可選，在正式遊戲需正式效能一致性與裁決。
- 本地開發以專案根目錄為靜態伺服器root，開啟 `web/development-center/`；正式圖像依 `assets/battle/battle-index.json` 按需選取，音樂依正式 `assets/music/music-index.json`。正式素材不複製成獨立維護的工作室資產。
- 發布端 **franksky1207/wandao-test** 僅為來源快照的衍生發布物。從已驗收、已讀回的 main commit 執行：
  `node tools/build-development-center.mjs --source-commit <完整SHA> --stage 4A --out <全新空目錄>`。
  白名單產生可公開的 UI／共用程式、公開配置投影、來源commit與hash清冊；圖片與BGM按需從該正式來源commit載入。沒有私人研究證據、原始音樂、秘密或憑證。輸出根 index 進入工作室。更新發布端只來自此建置物，不直接改發布端程式。
- 發布 URL：[開發測試中心](https://franksky1207.github.io/wandao-test/)；需建立對應公開發布repo與Pages後，逐批提交可追溯發布物及遠端驗證。若遠端未成功，路線圖如實註明；不能以本地預覽冒稱已發布。

## 4A內部驗收（2026-12-27）
19正式代表＋2系統、16責任、29文化裝飾語彙；22/22作者程式測試，獨立正式WebP 360/720方場實渲染複驗通過，桌面Chrome同屏控制與真圖載入、方域與暫停實證。詳[驗收摘要](../../research/art/battle-4a-audit.json)。無新特效圖片/圖集，13A/33A淺底辨識改善交4B。指定GitHub發布端尚未建立（404），來源已可建立白名單發布物；不冒稱已上線。4B/4C可繼續，不提前7/8。

## 4B內部驗收
**4A／4B內部驗收通過（第4、5批）：** 16類共用責任；正式256階技能＋40道具全296個呈現配置／829來源段、331分支及隊伍組合；19代表合成、243一般、34條件（其中2僅條件提示）；正式圖像Canvas 296×2實渲染及低對比定點複驗。這是獨立呈現驗收，不等同權威技能判定；4D／真機仍待第7、8批，正式外部結案仍3／8。新增美術圖、獨立單元及執行圖集均0，未犧牲既有正式效果。第6批音訊依授權接續；發布端尚未取得可用repo。
詳 [逐項配置與限制](../../src/battle/presentation/PROFILE-COMPILER.md)、[獨立驗收摘要](../../research/art/battle-4b-audit.json)。工作室搜尋完整296項，依不同合法分支/隊伍做隔離預覽，不顯示假權威結算。

## 4C內部驗收
音訊工作室使用同一共用WebAudio引擎，10曲／42音效按需載入；獨立路由修正後真Chrome六項回歸通過。詳[驗收](../../research/art/battle-4c-audit.json)、[PCM證據](../../research/art/battle-4c-pcm-audit.json)。4D權威接線待第7、8批。

## 第7批正式引擎測試中心
直接使用 [共用權威核心](../../src/battle/engine/ENGINE-MIGRATION.md) 和 [正式關卡／資格介面](../../src/battle/engine/GATE.md)，真實逐時間點結算，不預播預算好的戰鬥；開發任選正式關卡／造型／能力裝備或明示隔離敵方覆寫。正式C安全預設；開發場次無真正玩家存檔。實際Chrome [驗收摘要](../../research/art/battle-7-browser-audit.json)；4倍禁用，真機待驗。

## 第8批整合驗收狀態
[獨立證據與限制](../../research/art/battle-8-evidence/README.md)；所有原正式資料及音圖保護。第一關實際成功、魔王與隔離敵方能力可操作；精度敏感仍未解，4×正式未開放。發布物從已讀回source commit生成，**指定 GitHub Pages 尚無遠端可用發布repo，未公開**。不以本地Chrome、合成小屏幕或headless冒稱真機驗收。
