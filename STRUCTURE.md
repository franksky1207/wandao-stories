# 完整目錄架構與資料權責

## 正式資料責任
| 資料 | 權威位置 | 不可重複存放之處 |
|---|---|---|
| 決策、規則、研究 | docs/17／該項規格／research | 研究不可改寫正式規格；首頁只導覽 |
| 學院名稱與編號 | world/academies/academy-index.json | profile只存指標，素材目錄由登記名稱對應 |
| 共同事實、人物與真相 | world/ | 紀事只引用；公開安全優先 |
| 固定路線、故事、節點 | stories/routes 與各故事檔 | 各院只有歷程索引；不複製文本 |
| 玩家可見紀事 | chronicles/entries 與 reveals | world 仍為共同事實權威；索引重建 |
| 素材主表 | assets/manifest.json | 相同資產只登記並引用，不重複複製 |
| 內容建立約定 | templates/ | 模板不保存正式資料 |

## 完整目錄與權責
- [.github/](.github/README.md)：GitHub 作業與審查管理
- [assets/](assets/README.md)：可用遊戲素材的指標與責任
- [chronicles/](chronicles/README.md)：玩家紀事與開發源資料的橋接目錄
- [docs/](docs/README.md)：正式規格與決策索引
- [research/](research/README.md)：非正式研究與方案驗證
- [scripts/](scripts/README.md)：執行及內容管理腳本
- [src/](src/README.md)：未來遊戲底層及可測讀取邏輯
- [stories/](stories/README.md)：正式故事唯一來源
- [templates/](templates/README.md)：內容草稿、索引映射、研究及驗收模板
- [tests/](tests/README.md)：內容與工程測試契約
- [tools/](tools/README.md)：研究與製作輔助工具
- [web/](web/README.md)：未來玩家網頁入口及展示
- [world/](world/README.md)：正式世界資料的根目錄
- [.github/ISSUE_TEMPLATE/](.github/ISSUE_TEMPLATE/README.md)：任務描述及可驗證證據的填寫規則
- [.github/workflows/](.github/workflows/README.md)：待工程授權的CI／發布設計，現無可執行workflow
- [assets/animations/](assets/animations/README.md)：演出及轉場動態
- [assets/backgrounds/](assets/backgrounds/README.md)：校園與特殊地點背景
- [assets/cg/](assets/cg/README.md)：特定場次插畫
- [assets/characters/](assets/characters/README.md)：人物立繪、表情與服裝
- [assets/emblems/](assets/emblems/README.md)：院徽及學園符號
- [assets/items/](assets/items/README.md)：道具與可讀物件視覺
- [assets/music/](assets/music/README.md)：配樂與音樂控制相關素材
- [assets/sound-effects/](assets/sound-effects/README.md)：音效素材
- [assets/ui/](assets/ui/README.md)：介面視覺資源
- [chronicles/audits/](chronicles/audits/README.md)：防劇透、重複及矛盾核查
- [chronicles/entries/](chronicles/entries/README.md)：已批准的紀事條目本體
- [chronicles/indexes/](chronicles/indexes/README.md)：依權威衍生的查閱索引
- [chronicles/reveals/](chronicles/reveals/README.md)：解鎖來源與條件
- [research/academies/](research/academies/README.md)：40院玩法適用性、內容容量與跨院差異
- [research/art/](research/art/README.md)：既有素材可用性及新增背景成本
- [research/characters/](research/characters/README.md)：人物配對、連續性及視覺方向
- [research/chronicles/](research/chronicles/README.md)：揭露粒度、防劇透與內容關聯
- [research/interaction/](research/interaction/README.md)：閱讀、操作及完成條件原型
- [research/stories/](research/stories/README.md)：故事原型、入口與路由可用性
- [research/technical/](research/technical/README.md)：格式、存檔、發布與部署可行性
- [research/world/](research/world/README.md)：共同法則和世界影響，保密先於入庫
- [scripts/checks/](scripts/checks/README.md)：驗證入口與操作說明
- [scripts/release/](scripts/release/README.md)：未來發布操作位置，未授權
- [src/chronicles/](src/chronicles/README.md)：紀事公開投影
- [src/content/](src/content/README.md)：正式內容載入與驗證
- [src/interaction/](src/interaction/README.md)：共用操作行為
- [src/progress/](src/progress/README.md)：閱讀／進度狀態
- [stories/routes/](stories/routes/README.md)：六循環和未產出的對照表、固定路線預留位置
- [templates/academies/](templates/academies/README.md)：學院與同質性模板
- [templates/assets/](templates/assets/README.md)：美術、聲音、版權與來源模板
- [templates/characters/](templates/characters/README.md)：人物及出場引用模板
- [templates/chronicles/](templates/chronicles/README.md)：紀事條目與揭露模板
- [templates/nodes/](templates/nodes/README.md)：40節點的單篇節點模板
- [templates/research/](templates/research/README.md)：研究報告和證據模板
- [templates/reviews/](templates/reviews/README.md)：驗收、交班與正式決策模板
- [templates/stories/](templates/stories/README.md)：故事、大綱與路線模板
- [templates/world/](templates/world/README.md)：共同世界事實及改動模板
- [tests/acceptance/](tests/acceptance/README.md)：交接、內容及公開前的驗收紀錄
- [tests/content/](tests/content/README.md)：學院、路線、故事與紀事驗證
- [tests/fixtures/](tests/fixtures/README.md)：少量合法待用測資，現無正式資料
- [tests/runtime/](tests/runtime/README.md)：未來可執行的遊戲回歸
- [tools/authoring/](tools/authoring/README.md)：可能的創作工作室與內容工具
- [tools/routes/](tools/routes/README.md)：正式路線生成的工具位置
- [tools/validation/](tools/validation/README.md)：引用、一致性與可見性工具位置
- [web/public/](web/public/README.md)：發布後公開的已核准資源
- [web/styles/](web/styles/README.md)：正式視覺規範及共用樣式
- [web/views/](web/views/README.md)：入口、故事與紀事畫面
- [world/academies/](world/academies/README.md)：依使用者鎖定編號與中文名管理40院
- [world/characters/](world/characters/README.md)：40代表人物及其他角色
- [world/core/](world/core/README.md)：共同世界正式設定
- [world/history/](world/history/README.md)：共同歷史與年代證據
- [world/locations/](world/locations/README.md)：代表場景與研習背景索引
- [world/organizations/](world/organizations/README.md)：共用與跨院組織
- [world/phenomena/](world/phenomena/README.md)：奇幻、技術與特殊現象
- [world/relationships/](world/relationships/README.md)：人物／學院／組織關係
- [world/truths/](world/truths/README.md)：共同真相與局部祕密的管制入口
- [assets/backgrounds/01-數學學院/](assets/backgrounds/01-數學學院/README.md)：數學學院背景資源目錄
- [assets/backgrounds/02-天文學院/](assets/backgrounds/02-天文學院/README.md)：天文學院背景資源目錄
- [assets/backgrounds/03-時間學院/](assets/backgrounds/03-時間學院/README.md)：時間學院背景資源目錄
- [assets/backgrounds/04-空間學院/](assets/backgrounds/04-空間學院/README.md)：空間學院背景資源目錄
- [assets/backgrounds/05-大地學院/](assets/backgrounds/05-大地學院/README.md)：大地學院背景資源目錄
- [assets/backgrounds/06-海洋學院/](assets/backgrounds/06-海洋學院/README.md)：海洋學院背景資源目錄
- [assets/backgrounds/07-氣象學院/](assets/backgrounds/07-氣象學院/README.md)：氣象學院背景資源目錄
- [assets/backgrounds/08-光影學院/](assets/backgrounds/08-光影學院/README.md)：光影學院背景資源目錄
- [assets/backgrounds/09-醫學學院/](assets/backgrounds/09-醫學學院/README.md)：醫學學院背景資源目錄
- [assets/backgrounds/10-幻獸學院/](assets/backgrounds/10-幻獸學院/README.md)：幻獸學院背景資源目錄
- [assets/backgrounds/11-生態學院/](assets/backgrounds/11-生態學院/README.md)：生態學院背景資源目錄
- [assets/backgrounds/12-植物學院/](assets/backgrounds/12-植物學院/README.md)：植物學院背景資源目錄
- [assets/backgrounds/13-靈魂學院/](assets/backgrounds/13-靈魂學院/README.md)：靈魂學院背景資源目錄
- [assets/backgrounds/14-夢境學院/](assets/backgrounds/14-夢境學院/README.md)：夢境學院背景資源目錄
- [assets/backgrounds/15-記憶學院/](assets/backgrounds/15-記憶學院/README.md)：記憶學院背景資源目錄
- [assets/backgrounds/16-命運學院/](assets/backgrounds/16-命運學院/README.md)：命運學院背景資源目錄
- [assets/backgrounds/17-心靈學院/](assets/backgrounds/17-心靈學院/README.md)：心靈學院背景資源目錄
- [assets/backgrounds/18-神話學院/](assets/backgrounds/18-神話學院/README.md)：神話學院背景資源目錄
- [assets/backgrounds/19-怪談學院/](assets/backgrounds/19-怪談學院/README.md)：怪談學院背景資源目錄
- [assets/backgrounds/20-機械學院/](assets/backgrounds/20-機械學院/README.md)：機械學院背景資源目錄
- [assets/backgrounds/21-鍊金學院/](assets/backgrounds/21-鍊金學院/README.md)：鍊金學院背景資源目錄
- [assets/backgrounds/22-魔法學院/](assets/backgrounds/22-魔法學院/README.md)：魔法學院背景資源目錄
- [assets/backgrounds/23-建築學院/](assets/backgrounds/23-建築學院/README.md)：建築學院背景資源目錄
- [assets/backgrounds/24-異界學院/](assets/backgrounds/24-異界學院/README.md)：異界學院背景資源目錄
- [assets/backgrounds/25-資訊學院/](assets/backgrounds/25-資訊學院/README.md)：資訊學院背景資源目錄
- [assets/backgrounds/26-教育學院/](assets/backgrounds/26-教育學院/README.md)：教育學院背景資源目錄
- [assets/backgrounds/27-工藝學院/](assets/backgrounds/27-工藝學院/README.md)：工藝學院背景資源目錄
- [assets/backgrounds/28-歷史學院/](assets/backgrounds/28-歷史學院/README.md)：歷史學院背景資源目錄
- [assets/backgrounds/29-語言學院/](assets/backgrounds/29-語言學院/README.md)：語言學院背景資源目錄
- [assets/backgrounds/30-法律學院/](assets/backgrounds/30-法律學院/README.md)：法律學院背景資源目錄
- [assets/backgrounds/31-經濟學院/](assets/backgrounds/31-經濟學院/README.md)：經濟學院背景資源目錄
- [assets/backgrounds/32-音樂學院/](assets/backgrounds/32-音樂學院/README.md)：音樂學院背景資源目錄
- [assets/backgrounds/33-美術學院/](assets/backgrounds/33-美術學院/README.md)：美術學院背景資源目錄
- [assets/backgrounds/34-文學學院/](assets/backgrounds/34-文學學院/README.md)：文學學院背景資源目錄
- [assets/backgrounds/35-表演學院/](assets/backgrounds/35-表演學院/README.md)：表演學院背景資源目錄
- [assets/backgrounds/36-美食學院/](assets/backgrounds/36-美食學院/README.md)：美食學院背景資源目錄
- [assets/backgrounds/37-競技學院/](assets/backgrounds/37-競技學院/README.md)：競技學院背景資源目錄
- [assets/backgrounds/38-武術學院/](assets/backgrounds/38-武術學院/README.md)：武術學院背景資源目錄
- [assets/backgrounds/39-遺物學院/](assets/backgrounds/39-遺物學院/README.md)：遺物學院背景資源目錄
- [assets/backgrounds/40-創世學院/](assets/backgrounds/40-創世學院/README.md)：創世學院背景資源目錄
- [assets/backgrounds/common/](assets/backgrounds/common/README.md)：多院及多故事共用場景
- [chronicles/entries/academies/](chronicles/entries/academies/README.md)：院文化／制度資料
- [chronicles/entries/characters/](chronicles/entries/characters/README.md)：人物片段與認知
- [chronicles/entries/mysteries/](chronicles/entries/mysteries/README.md)：可重讀的未解現象
- [chronicles/entries/phenomena/](chronicles/entries/phenomena/README.md)：技藝、物件與特殊現象
- [chronicles/entries/stories/](chronicles/entries/stories/README.md)：篇章摘要與已知結局
- [chronicles/entries/world/](chronicles/entries/world/README.md)：共同歷史與世界現象
- [world/academies/01-數學學院/](world/academies/01-數學學院/README.md)：數學學院資料與研究入口
- [world/academies/02-天文學院/](world/academies/02-天文學院/README.md)：天文學院資料與研究入口
- [world/academies/03-時間學院/](world/academies/03-時間學院/README.md)：時間學院資料與研究入口
- [world/academies/04-空間學院/](world/academies/04-空間學院/README.md)：空間學院資料與研究入口
- [world/academies/05-大地學院/](world/academies/05-大地學院/README.md)：大地學院資料與研究入口
- [world/academies/06-海洋學院/](world/academies/06-海洋學院/README.md)：海洋學院資料與研究入口
- [world/academies/07-氣象學院/](world/academies/07-氣象學院/README.md)：氣象學院資料與研究入口
- [world/academies/08-光影學院/](world/academies/08-光影學院/README.md)：光影學院資料與研究入口
- [world/academies/09-醫學學院/](world/academies/09-醫學學院/README.md)：醫學學院資料與研究入口
- [world/academies/10-幻獸學院/](world/academies/10-幻獸學院/README.md)：幻獸學院資料與研究入口
- [world/academies/11-生態學院/](world/academies/11-生態學院/README.md)：生態學院資料與研究入口
- [world/academies/12-植物學院/](world/academies/12-植物學院/README.md)：植物學院資料與研究入口
- [world/academies/13-靈魂學院/](world/academies/13-靈魂學院/README.md)：靈魂學院資料與研究入口
- [world/academies/14-夢境學院/](world/academies/14-夢境學院/README.md)：夢境學院資料與研究入口
- [world/academies/15-記憶學院/](world/academies/15-記憶學院/README.md)：記憶學院資料與研究入口
- [world/academies/16-命運學院/](world/academies/16-命運學院/README.md)：命運學院資料與研究入口
- [world/academies/17-心靈學院/](world/academies/17-心靈學院/README.md)：心靈學院資料與研究入口
- [world/academies/18-神話學院/](world/academies/18-神話學院/README.md)：神話學院資料與研究入口
- [world/academies/19-怪談學院/](world/academies/19-怪談學院/README.md)：怪談學院資料與研究入口
- [world/academies/20-機械學院/](world/academies/20-機械學院/README.md)：機械學院資料與研究入口
- [world/academies/21-鍊金學院/](world/academies/21-鍊金學院/README.md)：鍊金學院資料與研究入口
- [world/academies/22-魔法學院/](world/academies/22-魔法學院/README.md)：魔法學院資料與研究入口
- [world/academies/23-建築學院/](world/academies/23-建築學院/README.md)：建築學院資料與研究入口
- [world/academies/24-異界學院/](world/academies/24-異界學院/README.md)：異界學院資料與研究入口
- [world/academies/25-資訊學院/](world/academies/25-資訊學院/README.md)：資訊學院資料與研究入口
- [world/academies/26-教育學院/](world/academies/26-教育學院/README.md)：教育學院資料與研究入口
- [world/academies/27-工藝學院/](world/academies/27-工藝學院/README.md)：工藝學院資料與研究入口
- [world/academies/28-歷史學院/](world/academies/28-歷史學院/README.md)：歷史學院資料與研究入口
- [world/academies/29-語言學院/](world/academies/29-語言學院/README.md)：語言學院資料與研究入口
- [world/academies/30-法律學院/](world/academies/30-法律學院/README.md)：法律學院資料與研究入口
- [world/academies/31-經濟學院/](world/academies/31-經濟學院/README.md)：經濟學院資料與研究入口
- [world/academies/32-音樂學院/](world/academies/32-音樂學院/README.md)：音樂學院資料與研究入口
- [world/academies/33-美術學院/](world/academies/33-美術學院/README.md)：美術學院資料與研究入口
- [world/academies/34-文學學院/](world/academies/34-文學學院/README.md)：文學學院資料與研究入口
- [world/academies/35-表演學院/](world/academies/35-表演學院/README.md)：表演學院資料與研究入口
- [world/academies/36-美食學院/](world/academies/36-美食學院/README.md)：美食學院資料與研究入口
- [world/academies/37-競技學院/](world/academies/37-競技學院/README.md)：競技學院資料與研究入口
- [world/academies/38-武術學院/](world/academies/38-武術學院/README.md)：武術學院資料與研究入口
- [world/academies/39-遺物學院/](world/academies/39-遺物學院/README.md)：遺物學院資料與研究入口
- [world/academies/40-創世學院/](world/academies/40-創世學院/README.md)：創世學院資料與研究入口

## 檔案清單（不含 Git 內部資料）

### 根目錄

[.gitignore](.gitignore)；[AGENTS.md](AGENTS.md)；[CHANGELOG.md](CHANGELOG.md)；[HANDOVER.md](HANDOVER.md)；[README.md](README.md)；[STRUCTURE.md](STRUCTURE.md)

### .github

[README.md](.github/README.md)

### .github/ISSUE_TEMPLATE

[README.md](.github/ISSUE_TEMPLATE/README.md)；[任務與驗收.md](.github/ISSUE_TEMPLATE/任務與驗收.md)

### .github/workflows

[README.md](.github/workflows/README.md)

### assets

[README.md](assets/README.md)；[manifest.json](assets/manifest.json)

### assets/animations

[README.md](assets/animations/README.md)

### assets/backgrounds

[README.md](assets/backgrounds/README.md)

### assets/backgrounds/01-數學學院

[README.md](assets/backgrounds/01-數學學院/README.md)

### assets/backgrounds/02-天文學院

[README.md](assets/backgrounds/02-天文學院/README.md)

### assets/backgrounds/03-時間學院

[README.md](assets/backgrounds/03-時間學院/README.md)

### assets/backgrounds/04-空間學院

[README.md](assets/backgrounds/04-空間學院/README.md)

### assets/backgrounds/05-大地學院

[README.md](assets/backgrounds/05-大地學院/README.md)

### assets/backgrounds/06-海洋學院

[README.md](assets/backgrounds/06-海洋學院/README.md)

### assets/backgrounds/07-氣象學院

[README.md](assets/backgrounds/07-氣象學院/README.md)

### assets/backgrounds/08-光影學院

[README.md](assets/backgrounds/08-光影學院/README.md)

### assets/backgrounds/09-醫學學院

[README.md](assets/backgrounds/09-醫學學院/README.md)

### assets/backgrounds/10-幻獸學院

[README.md](assets/backgrounds/10-幻獸學院/README.md)

### assets/backgrounds/11-生態學院

[README.md](assets/backgrounds/11-生態學院/README.md)

### assets/backgrounds/12-植物學院

[README.md](assets/backgrounds/12-植物學院/README.md)

### assets/backgrounds/13-靈魂學院

[README.md](assets/backgrounds/13-靈魂學院/README.md)

### assets/backgrounds/14-夢境學院

[README.md](assets/backgrounds/14-夢境學院/README.md)

### assets/backgrounds/15-記憶學院

[README.md](assets/backgrounds/15-記憶學院/README.md)

### assets/backgrounds/16-命運學院

[README.md](assets/backgrounds/16-命運學院/README.md)

### assets/backgrounds/17-心靈學院

[README.md](assets/backgrounds/17-心靈學院/README.md)

### assets/backgrounds/18-神話學院

[README.md](assets/backgrounds/18-神話學院/README.md)

### assets/backgrounds/19-怪談學院

[README.md](assets/backgrounds/19-怪談學院/README.md)

### assets/backgrounds/20-機械學院

[README.md](assets/backgrounds/20-機械學院/README.md)

### assets/backgrounds/21-鍊金學院

[README.md](assets/backgrounds/21-鍊金學院/README.md)

### assets/backgrounds/22-魔法學院

[README.md](assets/backgrounds/22-魔法學院/README.md)

### assets/backgrounds/23-建築學院

[README.md](assets/backgrounds/23-建築學院/README.md)

### assets/backgrounds/24-異界學院

[README.md](assets/backgrounds/24-異界學院/README.md)

### assets/backgrounds/25-資訊學院

[README.md](assets/backgrounds/25-資訊學院/README.md)

### assets/backgrounds/26-教育學院

[README.md](assets/backgrounds/26-教育學院/README.md)

### assets/backgrounds/27-工藝學院

[README.md](assets/backgrounds/27-工藝學院/README.md)

### assets/backgrounds/28-歷史學院

[README.md](assets/backgrounds/28-歷史學院/README.md)

### assets/backgrounds/29-語言學院

[README.md](assets/backgrounds/29-語言學院/README.md)

### assets/backgrounds/30-法律學院

[README.md](assets/backgrounds/30-法律學院/README.md)

### assets/backgrounds/31-經濟學院

[README.md](assets/backgrounds/31-經濟學院/README.md)

### assets/backgrounds/32-音樂學院

[README.md](assets/backgrounds/32-音樂學院/README.md)

### assets/backgrounds/33-美術學院

[README.md](assets/backgrounds/33-美術學院/README.md)

### assets/backgrounds/34-文學學院

[README.md](assets/backgrounds/34-文學學院/README.md)

### assets/backgrounds/35-表演學院

[README.md](assets/backgrounds/35-表演學院/README.md)

### assets/backgrounds/36-美食學院

[README.md](assets/backgrounds/36-美食學院/README.md)

### assets/backgrounds/37-競技學院

[README.md](assets/backgrounds/37-競技學院/README.md)

### assets/backgrounds/38-武術學院

[README.md](assets/backgrounds/38-武術學院/README.md)

### assets/backgrounds/39-遺物學院

[README.md](assets/backgrounds/39-遺物學院/README.md)

### assets/backgrounds/40-創世學院

[README.md](assets/backgrounds/40-創世學院/README.md)

### assets/backgrounds/common

[README.md](assets/backgrounds/common/README.md)

### assets/cg

[README.md](assets/cg/README.md)

### assets/characters

[README.md](assets/characters/README.md)

### assets/emblems

[README.md](assets/emblems/README.md)

### assets/items

[README.md](assets/items/README.md)

### assets/music

[README.md](assets/music/README.md)

### assets/sound-effects

[README.md](assets/sound-effects/README.md)

### assets/ui

[README.md](assets/ui/README.md)

### chronicles

[README.md](chronicles/README.md)

### chronicles/audits

[README.md](chronicles/audits/README.md)

### chronicles/entries

[README.md](chronicles/entries/README.md)

### chronicles/entries/academies

[README.md](chronicles/entries/academies/README.md)

### chronicles/entries/characters

[README.md](chronicles/entries/characters/README.md)

### chronicles/entries/mysteries

[README.md](chronicles/entries/mysteries/README.md)

### chronicles/entries/phenomena

[README.md](chronicles/entries/phenomena/README.md)

### chronicles/entries/stories

[README.md](chronicles/entries/stories/README.md)

### chronicles/entries/world

[README.md](chronicles/entries/world/README.md)

### chronicles/indexes

[README.md](chronicles/indexes/README.md)；[chronicle-index.json](chronicles/indexes/chronicle-index.json)

### chronicles/reveals

[README.md](chronicles/reveals/README.md)；[reveal-index.json](chronicles/reveals/reveal-index.json)

### docs

[00-專案總綱.md](docs/00-專案總綱.md)；[01-遊戲核心規格.md](docs/01-遊戲核心規格.md)；[02-世界觀設計規格.md](docs/02-世界觀設計規格.md)；[03-學院設計規格.md](docs/03-學院設計規格.md)；[04-人物設計規格.md](docs/04-人物設計規格.md)；[05-故事設計規格.md](docs/05-故事設計規格.md)；[06-路線與節點規格.md](docs/06-路線與節點規格.md)；[07-互動與演出規格.md](docs/07-互動與演出規格.md)；[08-紀事錄設計規格.md](docs/08-紀事錄設計規格.md)；[09-存檔與完成度規格.md](docs/09-存檔與完成度規格.md)；[10-美術與音樂規格.md](docs/10-美術與音樂規格.md)；[11-介面設計規格.md](docs/11-介面設計規格.md)；[12-技術架構規格.md](docs/12-技術架構規格.md)；[13-內容創作與驗收規範.md](docs/13-內容創作與驗收規範.md)；[14-資料結構與編碼規範.md](docs/14-資料結構與編碼規範.md)；[15-開發計畫與進度.md](docs/15-開發計畫與進度.md)；[16-待研究與未定案事項.md](docs/16-待研究與未定案事項.md)；[17-正式決策紀錄.md](docs/17-正式決策紀錄.md)；[README.md](docs/README.md)

### research

[README.md](research/README.md)

### research/academies

[README.md](research/academies/README.md)；[可用研究摘要.md](research/academies/可用研究摘要.md)；[第02、03批驗收與資料導覽](research/academies/02-03-世界觀與學院驗收.md)

### research/art

[README.md](research/art/README.md)

### research/characters

[README.md](research/characters/README.md)

### research/chronicles

[README.md](research/chronicles/README.md)

### research/interaction

[README.md](research/interaction/README.md)

### research/stories

[README.md](research/stories/README.md)

### research/technical

[README.md](research/technical/README.md)

### research/world

[README.md](research/world/README.md)

### scripts

[README.md](scripts/README.md)

### scripts/checks

[README.md](scripts/checks/README.md)

### scripts/release

[README.md](scripts/release/README.md)

### src

[README.md](src/README.md)

### src/chronicles

[README.md](src/chronicles/README.md)

### src/content

[README.md](src/content/README.md)

### src/interaction

[README.md](src/interaction/README.md)

### src/progress

[README.md](src/progress/README.md)

### stories

[README.md](stories/README.md)；[story-index.json](stories/story-index.json)

### stories/routes

[README.md](stories/routes/README.md)；[academy-permutation.json](stories/routes/academy-permutation.json)；[story-routes.json](stories/routes/story-routes.json)

### templates

[README.md](templates/README.md)

### templates/academies

[README.md](templates/academies/README.md)；[學院同質性審查.md](templates/academies/學院同質性審查.md)；[學院設定.md](templates/academies/學院設定.md)

### templates/assets

[README.md](templates/assets/README.md)；[素材登記.md](templates/assets/素材登記.md)

### templates/characters

[README.md](templates/characters/README.md)；[人物設定.md](templates/characters/人物設定.md)；[出場索引.md](templates/characters/出場索引.md)

### templates/chronicles

[README.md](templates/chronicles/README.md)；[揭露與稽核.md](templates/chronicles/揭露與稽核.md)；[紀事條目.md](templates/chronicles/紀事條目.md)

### templates/nodes

[README.md](templates/nodes/README.md)；[正式節點.md](templates/nodes/正式節點.md)

### templates/research

[README.md](templates/research/README.md)；[研究報告.md](templates/research/研究報告.md)

### templates/reviews

[README.md](templates/reviews/README.md)；[交接與驗收.md](templates/reviews/交接與驗收.md)；[正式決策.md](templates/reviews/正式決策.md)

### templates/stories

[README.md](templates/stories/README.md)；[固定路線驗收.md](templates/stories/固定路線驗收.md)；[故事構想.md](templates/stories/故事構想.md)；[故事驗收.md](templates/stories/故事驗收.md)；[節點大綱.md](templates/stories/節點大綱.md)

### templates/world

[README.md](templates/world/README.md)；[世界事實與變更.md](templates/world/世界事實與變更.md)

### tests

[README.md](tests/README.md)

### tests/acceptance

[README.md](tests/acceptance/README.md)；[初始化驗收.md](tests/acceptance/初始化驗收.md)

### tests/content

[README.md](tests/content/README.md)

### tests/fixtures

[README.md](tests/fixtures/README.md)

### tests/runtime

[README.md](tests/runtime/README.md)

### tools

[README.md](tools/README.md)

### tools/authoring

[README.md](tools/authoring/README.md)

### tools/routes

[README.md](tools/routes/README.md)

### tools/validation

[README.md](tools/validation/README.md)

### web

[README.md](web/README.md)

### web/public

[README.md](web/public/README.md)

### web/styles

[README.md](web/styles/README.md)

### web/views

[README.md](web/views/README.md)

### world

[README.md](world/README.md)

### world/academies

[README.md](world/academies/README.md)；[academy-index.json](world/academies/academy-index.json)

### world/academies/01-數學學院

[README.md](world/academies/01-數學學院/README.md)；[profile.json](world/academies/01-數學學院/profile.json)；[世界觀.md](world/academies/01-數學學院/世界觀.md)；[人物與組織.md](world/academies/01-數學學院/人物與組織.md)；[創作歷程索引.md](world/academies/01-數學學院/創作歷程索引.md)；[對外關係.md](world/academies/01-數學學院/對外關係.md)；[文化與生活.md](world/academies/01-數學學院/文化與生活.md)；[校園與場景.md](world/academies/01-數學學院/校園與場景.md)；[歷史.md](world/academies/01-數學學院/歷史.md)；[研究領域.md](world/academies/01-數學學院/研究領域.md)；[秘密與真相.md](world/academies/01-數學學院/秘密與真相.md)；[美術設定.md](world/academies/01-數學學院/美術設定.md)；[長期創作指引.md](world/academies/01-數學學院/長期創作指引.md)；[題材構想庫.md](world/academies/01-數學學院/題材構想庫.md)

### world/academies/02-天文學院

[README.md](world/academies/02-天文學院/README.md)；[profile.json](world/academies/02-天文學院/profile.json)；[世界觀.md](world/academies/02-天文學院/世界觀.md)；[人物與組織.md](world/academies/02-天文學院/人物與組織.md)；[創作歷程索引.md](world/academies/02-天文學院/創作歷程索引.md)；[對外關係.md](world/academies/02-天文學院/對外關係.md)；[文化與生活.md](world/academies/02-天文學院/文化與生活.md)；[校園與場景.md](world/academies/02-天文學院/校園與場景.md)；[歷史.md](world/academies/02-天文學院/歷史.md)；[研究領域.md](world/academies/02-天文學院/研究領域.md)；[秘密與真相.md](world/academies/02-天文學院/秘密與真相.md)；[美術設定.md](world/academies/02-天文學院/美術設定.md)；[長期創作指引.md](world/academies/02-天文學院/長期創作指引.md)；[題材構想庫.md](world/academies/02-天文學院/題材構想庫.md)

### world/academies/03-時間學院

[README.md](world/academies/03-時間學院/README.md)；[profile.json](world/academies/03-時間學院/profile.json)；[世界觀.md](world/academies/03-時間學院/世界觀.md)；[人物與組織.md](world/academies/03-時間學院/人物與組織.md)；[創作歷程索引.md](world/academies/03-時間學院/創作歷程索引.md)；[對外關係.md](world/academies/03-時間學院/對外關係.md)；[文化與生活.md](world/academies/03-時間學院/文化與生活.md)；[校園與場景.md](world/academies/03-時間學院/校園與場景.md)；[歷史.md](world/academies/03-時間學院/歷史.md)；[研究領域.md](world/academies/03-時間學院/研究領域.md)；[秘密與真相.md](world/academies/03-時間學院/秘密與真相.md)；[美術設定.md](world/academies/03-時間學院/美術設定.md)；[長期創作指引.md](world/academies/03-時間學院/長期創作指引.md)；[題材構想庫.md](world/academies/03-時間學院/題材構想庫.md)

### world/academies/04-空間學院

[README.md](world/academies/04-空間學院/README.md)；[profile.json](world/academies/04-空間學院/profile.json)；[世界觀.md](world/academies/04-空間學院/世界觀.md)；[人物與組織.md](world/academies/04-空間學院/人物與組織.md)；[創作歷程索引.md](world/academies/04-空間學院/創作歷程索引.md)；[對外關係.md](world/academies/04-空間學院/對外關係.md)；[文化與生活.md](world/academies/04-空間學院/文化與生活.md)；[校園與場景.md](world/academies/04-空間學院/校園與場景.md)；[歷史.md](world/academies/04-空間學院/歷史.md)；[研究領域.md](world/academies/04-空間學院/研究領域.md)；[秘密與真相.md](world/academies/04-空間學院/秘密與真相.md)；[美術設定.md](world/academies/04-空間學院/美術設定.md)；[長期創作指引.md](world/academies/04-空間學院/長期創作指引.md)；[題材構想庫.md](world/academies/04-空間學院/題材構想庫.md)

### world/academies/05-大地學院

[README.md](world/academies/05-大地學院/README.md)；[profile.json](world/academies/05-大地學院/profile.json)；[世界觀.md](world/academies/05-大地學院/世界觀.md)；[人物與組織.md](world/academies/05-大地學院/人物與組織.md)；[創作歷程索引.md](world/academies/05-大地學院/創作歷程索引.md)；[對外關係.md](world/academies/05-大地學院/對外關係.md)；[文化與生活.md](world/academies/05-大地學院/文化與生活.md)；[校園與場景.md](world/academies/05-大地學院/校園與場景.md)；[歷史.md](world/academies/05-大地學院/歷史.md)；[研究領域.md](world/academies/05-大地學院/研究領域.md)；[秘密與真相.md](world/academies/05-大地學院/秘密與真相.md)；[美術設定.md](world/academies/05-大地學院/美術設定.md)；[長期創作指引.md](world/academies/05-大地學院/長期創作指引.md)；[題材構想庫.md](world/academies/05-大地學院/題材構想庫.md)

### world/academies/06-海洋學院

[README.md](world/academies/06-海洋學院/README.md)；[profile.json](world/academies/06-海洋學院/profile.json)；[世界觀.md](world/academies/06-海洋學院/世界觀.md)；[人物與組織.md](world/academies/06-海洋學院/人物與組織.md)；[創作歷程索引.md](world/academies/06-海洋學院/創作歷程索引.md)；[對外關係.md](world/academies/06-海洋學院/對外關係.md)；[文化與生活.md](world/academies/06-海洋學院/文化與生活.md)；[校園與場景.md](world/academies/06-海洋學院/校園與場景.md)；[歷史.md](world/academies/06-海洋學院/歷史.md)；[研究領域.md](world/academies/06-海洋學院/研究領域.md)；[秘密與真相.md](world/academies/06-海洋學院/秘密與真相.md)；[美術設定.md](world/academies/06-海洋學院/美術設定.md)；[長期創作指引.md](world/academies/06-海洋學院/長期創作指引.md)；[題材構想庫.md](world/academies/06-海洋學院/題材構想庫.md)

### world/academies/07-氣象學院

[README.md](world/academies/07-氣象學院/README.md)；[profile.json](world/academies/07-氣象學院/profile.json)；[世界觀.md](world/academies/07-氣象學院/世界觀.md)；[人物與組織.md](world/academies/07-氣象學院/人物與組織.md)；[創作歷程索引.md](world/academies/07-氣象學院/創作歷程索引.md)；[對外關係.md](world/academies/07-氣象學院/對外關係.md)；[文化與生活.md](world/academies/07-氣象學院/文化與生活.md)；[校園與場景.md](world/academies/07-氣象學院/校園與場景.md)；[歷史.md](world/academies/07-氣象學院/歷史.md)；[研究領域.md](world/academies/07-氣象學院/研究領域.md)；[秘密與真相.md](world/academies/07-氣象學院/秘密與真相.md)；[美術設定.md](world/academies/07-氣象學院/美術設定.md)；[長期創作指引.md](world/academies/07-氣象學院/長期創作指引.md)；[題材構想庫.md](world/academies/07-氣象學院/題材構想庫.md)

### world/academies/08-光影學院

[README.md](world/academies/08-光影學院/README.md)；[profile.json](world/academies/08-光影學院/profile.json)；[世界觀.md](world/academies/08-光影學院/世界觀.md)；[人物與組織.md](world/academies/08-光影學院/人物與組織.md)；[創作歷程索引.md](world/academies/08-光影學院/創作歷程索引.md)；[對外關係.md](world/academies/08-光影學院/對外關係.md)；[文化與生活.md](world/academies/08-光影學院/文化與生活.md)；[校園與場景.md](world/academies/08-光影學院/校園與場景.md)；[歷史.md](world/academies/08-光影學院/歷史.md)；[研究領域.md](world/academies/08-光影學院/研究領域.md)；[秘密與真相.md](world/academies/08-光影學院/秘密與真相.md)；[美術設定.md](world/academies/08-光影學院/美術設定.md)；[長期創作指引.md](world/academies/08-光影學院/長期創作指引.md)；[題材構想庫.md](world/academies/08-光影學院/題材構想庫.md)

### world/academies/09-醫學學院

[README.md](world/academies/09-醫學學院/README.md)；[profile.json](world/academies/09-醫學學院/profile.json)；[世界觀.md](world/academies/09-醫學學院/世界觀.md)；[人物與組織.md](world/academies/09-醫學學院/人物與組織.md)；[創作歷程索引.md](world/academies/09-醫學學院/創作歷程索引.md)；[對外關係.md](world/academies/09-醫學學院/對外關係.md)；[文化與生活.md](world/academies/09-醫學學院/文化與生活.md)；[校園與場景.md](world/academies/09-醫學學院/校園與場景.md)；[歷史.md](world/academies/09-醫學學院/歷史.md)；[研究領域.md](world/academies/09-醫學學院/研究領域.md)；[秘密與真相.md](world/academies/09-醫學學院/秘密與真相.md)；[美術設定.md](world/academies/09-醫學學院/美術設定.md)；[長期創作指引.md](world/academies/09-醫學學院/長期創作指引.md)；[題材構想庫.md](world/academies/09-醫學學院/題材構想庫.md)

### world/academies/10-幻獸學院

[README.md](world/academies/10-幻獸學院/README.md)；[profile.json](world/academies/10-幻獸學院/profile.json)；[世界觀.md](world/academies/10-幻獸學院/世界觀.md)；[人物與組織.md](world/academies/10-幻獸學院/人物與組織.md)；[創作歷程索引.md](world/academies/10-幻獸學院/創作歷程索引.md)；[對外關係.md](world/academies/10-幻獸學院/對外關係.md)；[文化與生活.md](world/academies/10-幻獸學院/文化與生活.md)；[校園與場景.md](world/academies/10-幻獸學院/校園與場景.md)；[歷史.md](world/academies/10-幻獸學院/歷史.md)；[研究領域.md](world/academies/10-幻獸學院/研究領域.md)；[秘密與真相.md](world/academies/10-幻獸學院/秘密與真相.md)；[美術設定.md](world/academies/10-幻獸學院/美術設定.md)；[長期創作指引.md](world/academies/10-幻獸學院/長期創作指引.md)；[題材構想庫.md](world/academies/10-幻獸學院/題材構想庫.md)

### world/academies/11-生態學院

[README.md](world/academies/11-生態學院/README.md)；[profile.json](world/academies/11-生態學院/profile.json)；[世界觀.md](world/academies/11-生態學院/世界觀.md)；[人物與組織.md](world/academies/11-生態學院/人物與組織.md)；[創作歷程索引.md](world/academies/11-生態學院/創作歷程索引.md)；[對外關係.md](world/academies/11-生態學院/對外關係.md)；[文化與生活.md](world/academies/11-生態學院/文化與生活.md)；[校園與場景.md](world/academies/11-生態學院/校園與場景.md)；[歷史.md](world/academies/11-生態學院/歷史.md)；[研究領域.md](world/academies/11-生態學院/研究領域.md)；[秘密與真相.md](world/academies/11-生態學院/秘密與真相.md)；[美術設定.md](world/academies/11-生態學院/美術設定.md)；[長期創作指引.md](world/academies/11-生態學院/長期創作指引.md)；[題材構想庫.md](world/academies/11-生態學院/題材構想庫.md)

### world/academies/12-植物學院

[README.md](world/academies/12-植物學院/README.md)；[profile.json](world/academies/12-植物學院/profile.json)；[世界觀.md](world/academies/12-植物學院/世界觀.md)；[人物與組織.md](world/academies/12-植物學院/人物與組織.md)；[創作歷程索引.md](world/academies/12-植物學院/創作歷程索引.md)；[對外關係.md](world/academies/12-植物學院/對外關係.md)；[文化與生活.md](world/academies/12-植物學院/文化與生活.md)；[校園與場景.md](world/academies/12-植物學院/校園與場景.md)；[歷史.md](world/academies/12-植物學院/歷史.md)；[研究領域.md](world/academies/12-植物學院/研究領域.md)；[秘密與真相.md](world/academies/12-植物學院/秘密與真相.md)；[美術設定.md](world/academies/12-植物學院/美術設定.md)；[長期創作指引.md](world/academies/12-植物學院/長期創作指引.md)；[題材構想庫.md](world/academies/12-植物學院/題材構想庫.md)

### world/academies/13-靈魂學院

[README.md](world/academies/13-靈魂學院/README.md)；[profile.json](world/academies/13-靈魂學院/profile.json)；[世界觀.md](world/academies/13-靈魂學院/世界觀.md)；[人物與組織.md](world/academies/13-靈魂學院/人物與組織.md)；[創作歷程索引.md](world/academies/13-靈魂學院/創作歷程索引.md)；[對外關係.md](world/academies/13-靈魂學院/對外關係.md)；[文化與生活.md](world/academies/13-靈魂學院/文化與生活.md)；[校園與場景.md](world/academies/13-靈魂學院/校園與場景.md)；[歷史.md](world/academies/13-靈魂學院/歷史.md)；[研究領域.md](world/academies/13-靈魂學院/研究領域.md)；[秘密與真相.md](world/academies/13-靈魂學院/秘密與真相.md)；[美術設定.md](world/academies/13-靈魂學院/美術設定.md)；[長期創作指引.md](world/academies/13-靈魂學院/長期創作指引.md)；[題材構想庫.md](world/academies/13-靈魂學院/題材構想庫.md)

### world/academies/14-夢境學院

[README.md](world/academies/14-夢境學院/README.md)；[profile.json](world/academies/14-夢境學院/profile.json)；[世界觀.md](world/academies/14-夢境學院/世界觀.md)；[人物與組織.md](world/academies/14-夢境學院/人物與組織.md)；[創作歷程索引.md](world/academies/14-夢境學院/創作歷程索引.md)；[對外關係.md](world/academies/14-夢境學院/對外關係.md)；[文化與生活.md](world/academies/14-夢境學院/文化與生活.md)；[校園與場景.md](world/academies/14-夢境學院/校園與場景.md)；[歷史.md](world/academies/14-夢境學院/歷史.md)；[研究領域.md](world/academies/14-夢境學院/研究領域.md)；[秘密與真相.md](world/academies/14-夢境學院/秘密與真相.md)；[美術設定.md](world/academies/14-夢境學院/美術設定.md)；[長期創作指引.md](world/academies/14-夢境學院/長期創作指引.md)；[題材構想庫.md](world/academies/14-夢境學院/題材構想庫.md)

### world/academies/15-記憶學院

[README.md](world/academies/15-記憶學院/README.md)；[profile.json](world/academies/15-記憶學院/profile.json)；[世界觀.md](world/academies/15-記憶學院/世界觀.md)；[人物與組織.md](world/academies/15-記憶學院/人物與組織.md)；[創作歷程索引.md](world/academies/15-記憶學院/創作歷程索引.md)；[對外關係.md](world/academies/15-記憶學院/對外關係.md)；[文化與生活.md](world/academies/15-記憶學院/文化與生活.md)；[校園與場景.md](world/academies/15-記憶學院/校園與場景.md)；[歷史.md](world/academies/15-記憶學院/歷史.md)；[研究領域.md](world/academies/15-記憶學院/研究領域.md)；[秘密與真相.md](world/academies/15-記憶學院/秘密與真相.md)；[美術設定.md](world/academies/15-記憶學院/美術設定.md)；[長期創作指引.md](world/academies/15-記憶學院/長期創作指引.md)；[題材構想庫.md](world/academies/15-記憶學院/題材構想庫.md)

### world/academies/16-命運學院

[README.md](world/academies/16-命運學院/README.md)；[profile.json](world/academies/16-命運學院/profile.json)；[世界觀.md](world/academies/16-命運學院/世界觀.md)；[人物與組織.md](world/academies/16-命運學院/人物與組織.md)；[創作歷程索引.md](world/academies/16-命運學院/創作歷程索引.md)；[對外關係.md](world/academies/16-命運學院/對外關係.md)；[文化與生活.md](world/academies/16-命運學院/文化與生活.md)；[校園與場景.md](world/academies/16-命運學院/校園與場景.md)；[歷史.md](world/academies/16-命運學院/歷史.md)；[研究領域.md](world/academies/16-命運學院/研究領域.md)；[秘密與真相.md](world/academies/16-命運學院/秘密與真相.md)；[美術設定.md](world/academies/16-命運學院/美術設定.md)；[長期創作指引.md](world/academies/16-命運學院/長期創作指引.md)；[題材構想庫.md](world/academies/16-命運學院/題材構想庫.md)

### world/academies/17-心靈學院

[README.md](world/academies/17-心靈學院/README.md)；[profile.json](world/academies/17-心靈學院/profile.json)；[世界觀.md](world/academies/17-心靈學院/世界觀.md)；[人物與組織.md](world/academies/17-心靈學院/人物與組織.md)；[創作歷程索引.md](world/academies/17-心靈學院/創作歷程索引.md)；[對外關係.md](world/academies/17-心靈學院/對外關係.md)；[文化與生活.md](world/academies/17-心靈學院/文化與生活.md)；[校園與場景.md](world/academies/17-心靈學院/校園與場景.md)；[歷史.md](world/academies/17-心靈學院/歷史.md)；[研究領域.md](world/academies/17-心靈學院/研究領域.md)；[秘密與真相.md](world/academies/17-心靈學院/秘密與真相.md)；[美術設定.md](world/academies/17-心靈學院/美術設定.md)；[長期創作指引.md](world/academies/17-心靈學院/長期創作指引.md)；[題材構想庫.md](world/academies/17-心靈學院/題材構想庫.md)

### world/academies/18-神話學院

[README.md](world/academies/18-神話學院/README.md)；[profile.json](world/academies/18-神話學院/profile.json)；[世界觀.md](world/academies/18-神話學院/世界觀.md)；[人物與組織.md](world/academies/18-神話學院/人物與組織.md)；[創作歷程索引.md](world/academies/18-神話學院/創作歷程索引.md)；[對外關係.md](world/academies/18-神話學院/對外關係.md)；[文化與生活.md](world/academies/18-神話學院/文化與生活.md)；[校園與場景.md](world/academies/18-神話學院/校園與場景.md)；[歷史.md](world/academies/18-神話學院/歷史.md)；[研究領域.md](world/academies/18-神話學院/研究領域.md)；[秘密與真相.md](world/academies/18-神話學院/秘密與真相.md)；[美術設定.md](world/academies/18-神話學院/美術設定.md)；[長期創作指引.md](world/academies/18-神話學院/長期創作指引.md)；[題材構想庫.md](world/academies/18-神話學院/題材構想庫.md)

### world/academies/19-怪談學院

[README.md](world/academies/19-怪談學院/README.md)；[profile.json](world/academies/19-怪談學院/profile.json)；[世界觀.md](world/academies/19-怪談學院/世界觀.md)；[人物與組織.md](world/academies/19-怪談學院/人物與組織.md)；[創作歷程索引.md](world/academies/19-怪談學院/創作歷程索引.md)；[對外關係.md](world/academies/19-怪談學院/對外關係.md)；[文化與生活.md](world/academies/19-怪談學院/文化與生活.md)；[校園與場景.md](world/academies/19-怪談學院/校園與場景.md)；[歷史.md](world/academies/19-怪談學院/歷史.md)；[研究領域.md](world/academies/19-怪談學院/研究領域.md)；[秘密與真相.md](world/academies/19-怪談學院/秘密與真相.md)；[美術設定.md](world/academies/19-怪談學院/美術設定.md)；[長期創作指引.md](world/academies/19-怪談學院/長期創作指引.md)；[題材構想庫.md](world/academies/19-怪談學院/題材構想庫.md)

### world/academies/20-機械學院

[README.md](world/academies/20-機械學院/README.md)；[profile.json](world/academies/20-機械學院/profile.json)；[世界觀.md](world/academies/20-機械學院/世界觀.md)；[人物與組織.md](world/academies/20-機械學院/人物與組織.md)；[創作歷程索引.md](world/academies/20-機械學院/創作歷程索引.md)；[對外關係.md](world/academies/20-機械學院/對外關係.md)；[文化與生活.md](world/academies/20-機械學院/文化與生活.md)；[校園與場景.md](world/academies/20-機械學院/校園與場景.md)；[歷史.md](world/academies/20-機械學院/歷史.md)；[研究領域.md](world/academies/20-機械學院/研究領域.md)；[秘密與真相.md](world/academies/20-機械學院/秘密與真相.md)；[美術設定.md](world/academies/20-機械學院/美術設定.md)；[長期創作指引.md](world/academies/20-機械學院/長期創作指引.md)；[題材構想庫.md](world/academies/20-機械學院/題材構想庫.md)

### world/academies/21-鍊金學院

[README.md](world/academies/21-鍊金學院/README.md)；[profile.json](world/academies/21-鍊金學院/profile.json)；[世界觀.md](world/academies/21-鍊金學院/世界觀.md)；[人物與組織.md](world/academies/21-鍊金學院/人物與組織.md)；[創作歷程索引.md](world/academies/21-鍊金學院/創作歷程索引.md)；[對外關係.md](world/academies/21-鍊金學院/對外關係.md)；[文化與生活.md](world/academies/21-鍊金學院/文化與生活.md)；[校園與場景.md](world/academies/21-鍊金學院/校園與場景.md)；[歷史.md](world/academies/21-鍊金學院/歷史.md)；[研究領域.md](world/academies/21-鍊金學院/研究領域.md)；[秘密與真相.md](world/academies/21-鍊金學院/秘密與真相.md)；[美術設定.md](world/academies/21-鍊金學院/美術設定.md)；[長期創作指引.md](world/academies/21-鍊金學院/長期創作指引.md)；[題材構想庫.md](world/academies/21-鍊金學院/題材構想庫.md)

### world/academies/22-魔法學院

[README.md](world/academies/22-魔法學院/README.md)；[profile.json](world/academies/22-魔法學院/profile.json)；[世界觀.md](world/academies/22-魔法學院/世界觀.md)；[人物與組織.md](world/academies/22-魔法學院/人物與組織.md)；[創作歷程索引.md](world/academies/22-魔法學院/創作歷程索引.md)；[對外關係.md](world/academies/22-魔法學院/對外關係.md)；[文化與生活.md](world/academies/22-魔法學院/文化與生活.md)；[校園與場景.md](world/academies/22-魔法學院/校園與場景.md)；[歷史.md](world/academies/22-魔法學院/歷史.md)；[研究領域.md](world/academies/22-魔法學院/研究領域.md)；[秘密與真相.md](world/academies/22-魔法學院/秘密與真相.md)；[美術設定.md](world/academies/22-魔法學院/美術設定.md)；[長期創作指引.md](world/academies/22-魔法學院/長期創作指引.md)；[題材構想庫.md](world/academies/22-魔法學院/題材構想庫.md)

### world/academies/23-建築學院

[README.md](world/academies/23-建築學院/README.md)；[profile.json](world/academies/23-建築學院/profile.json)；[世界觀.md](world/academies/23-建築學院/世界觀.md)；[人物與組織.md](world/academies/23-建築學院/人物與組織.md)；[創作歷程索引.md](world/academies/23-建築學院/創作歷程索引.md)；[對外關係.md](world/academies/23-建築學院/對外關係.md)；[文化與生活.md](world/academies/23-建築學院/文化與生活.md)；[校園與場景.md](world/academies/23-建築學院/校園與場景.md)；[歷史.md](world/academies/23-建築學院/歷史.md)；[研究領域.md](world/academies/23-建築學院/研究領域.md)；[秘密與真相.md](world/academies/23-建築學院/秘密與真相.md)；[美術設定.md](world/academies/23-建築學院/美術設定.md)；[長期創作指引.md](world/academies/23-建築學院/長期創作指引.md)；[題材構想庫.md](world/academies/23-建築學院/題材構想庫.md)

### world/academies/24-異界學院

[README.md](world/academies/24-異界學院/README.md)；[profile.json](world/academies/24-異界學院/profile.json)；[世界觀.md](world/academies/24-異界學院/世界觀.md)；[人物與組織.md](world/academies/24-異界學院/人物與組織.md)；[創作歷程索引.md](world/academies/24-異界學院/創作歷程索引.md)；[對外關係.md](world/academies/24-異界學院/對外關係.md)；[文化與生活.md](world/academies/24-異界學院/文化與生活.md)；[校園與場景.md](world/academies/24-異界學院/校園與場景.md)；[歷史.md](world/academies/24-異界學院/歷史.md)；[研究領域.md](world/academies/24-異界學院/研究領域.md)；[秘密與真相.md](world/academies/24-異界學院/秘密與真相.md)；[美術設定.md](world/academies/24-異界學院/美術設定.md)；[長期創作指引.md](world/academies/24-異界學院/長期創作指引.md)；[題材構想庫.md](world/academies/24-異界學院/題材構想庫.md)

### world/academies/25-資訊學院

[README.md](world/academies/25-資訊學院/README.md)；[profile.json](world/academies/25-資訊學院/profile.json)；[世界觀.md](world/academies/25-資訊學院/世界觀.md)；[人物與組織.md](world/academies/25-資訊學院/人物與組織.md)；[創作歷程索引.md](world/academies/25-資訊學院/創作歷程索引.md)；[對外關係.md](world/academies/25-資訊學院/對外關係.md)；[文化與生活.md](world/academies/25-資訊學院/文化與生活.md)；[校園與場景.md](world/academies/25-資訊學院/校園與場景.md)；[歷史.md](world/academies/25-資訊學院/歷史.md)；[研究領域.md](world/academies/25-資訊學院/研究領域.md)；[秘密與真相.md](world/academies/25-資訊學院/秘密與真相.md)；[美術設定.md](world/academies/25-資訊學院/美術設定.md)；[長期創作指引.md](world/academies/25-資訊學院/長期創作指引.md)；[題材構想庫.md](world/academies/25-資訊學院/題材構想庫.md)

### world/academies/26-教育學院

[README.md](world/academies/26-教育學院/README.md)；[profile.json](world/academies/26-教育學院/profile.json)；[世界觀.md](world/academies/26-教育學院/世界觀.md)；[人物與組織.md](world/academies/26-教育學院/人物與組織.md)；[創作歷程索引.md](world/academies/26-教育學院/創作歷程索引.md)；[對外關係.md](world/academies/26-教育學院/對外關係.md)；[文化與生活.md](world/academies/26-教育學院/文化與生活.md)；[校園與場景.md](world/academies/26-教育學院/校園與場景.md)；[歷史.md](world/academies/26-教育學院/歷史.md)；[研究領域.md](world/academies/26-教育學院/研究領域.md)；[秘密與真相.md](world/academies/26-教育學院/秘密與真相.md)；[美術設定.md](world/academies/26-教育學院/美術設定.md)；[長期創作指引.md](world/academies/26-教育學院/長期創作指引.md)；[題材構想庫.md](world/academies/26-教育學院/題材構想庫.md)

### world/academies/27-工藝學院

[README.md](world/academies/27-工藝學院/README.md)；[profile.json](world/academies/27-工藝學院/profile.json)；[世界觀.md](world/academies/27-工藝學院/世界觀.md)；[人物與組織.md](world/academies/27-工藝學院/人物與組織.md)；[創作歷程索引.md](world/academies/27-工藝學院/創作歷程索引.md)；[對外關係.md](world/academies/27-工藝學院/對外關係.md)；[文化與生活.md](world/academies/27-工藝學院/文化與生活.md)；[校園與場景.md](world/academies/27-工藝學院/校園與場景.md)；[歷史.md](world/academies/27-工藝學院/歷史.md)；[研究領域.md](world/academies/27-工藝學院/研究領域.md)；[秘密與真相.md](world/academies/27-工藝學院/秘密與真相.md)；[美術設定.md](world/academies/27-工藝學院/美術設定.md)；[長期創作指引.md](world/academies/27-工藝學院/長期創作指引.md)；[題材構想庫.md](world/academies/27-工藝學院/題材構想庫.md)

### world/academies/28-歷史學院

[README.md](world/academies/28-歷史學院/README.md)；[profile.json](world/academies/28-歷史學院/profile.json)；[世界觀.md](world/academies/28-歷史學院/世界觀.md)；[人物與組織.md](world/academies/28-歷史學院/人物與組織.md)；[創作歷程索引.md](world/academies/28-歷史學院/創作歷程索引.md)；[對外關係.md](world/academies/28-歷史學院/對外關係.md)；[文化與生活.md](world/academies/28-歷史學院/文化與生活.md)；[校園與場景.md](world/academies/28-歷史學院/校園與場景.md)；[歷史.md](world/academies/28-歷史學院/歷史.md)；[研究領域.md](world/academies/28-歷史學院/研究領域.md)；[秘密與真相.md](world/academies/28-歷史學院/秘密與真相.md)；[美術設定.md](world/academies/28-歷史學院/美術設定.md)；[長期創作指引.md](world/academies/28-歷史學院/長期創作指引.md)；[題材構想庫.md](world/academies/28-歷史學院/題材構想庫.md)

### world/academies/29-語言學院

[README.md](world/academies/29-語言學院/README.md)；[profile.json](world/academies/29-語言學院/profile.json)；[世界觀.md](world/academies/29-語言學院/世界觀.md)；[人物與組織.md](world/academies/29-語言學院/人物與組織.md)；[創作歷程索引.md](world/academies/29-語言學院/創作歷程索引.md)；[對外關係.md](world/academies/29-語言學院/對外關係.md)；[文化與生活.md](world/academies/29-語言學院/文化與生活.md)；[校園與場景.md](world/academies/29-語言學院/校園與場景.md)；[歷史.md](world/academies/29-語言學院/歷史.md)；[研究領域.md](world/academies/29-語言學院/研究領域.md)；[秘密與真相.md](world/academies/29-語言學院/秘密與真相.md)；[美術設定.md](world/academies/29-語言學院/美術設定.md)；[長期創作指引.md](world/academies/29-語言學院/長期創作指引.md)；[題材構想庫.md](world/academies/29-語言學院/題材構想庫.md)

### world/academies/30-法律學院

[README.md](world/academies/30-法律學院/README.md)；[profile.json](world/academies/30-法律學院/profile.json)；[世界觀.md](world/academies/30-法律學院/世界觀.md)；[人物與組織.md](world/academies/30-法律學院/人物與組織.md)；[創作歷程索引.md](world/academies/30-法律學院/創作歷程索引.md)；[對外關係.md](world/academies/30-法律學院/對外關係.md)；[文化與生活.md](world/academies/30-法律學院/文化與生活.md)；[校園與場景.md](world/academies/30-法律學院/校園與場景.md)；[歷史.md](world/academies/30-法律學院/歷史.md)；[研究領域.md](world/academies/30-法律學院/研究領域.md)；[秘密與真相.md](world/academies/30-法律學院/秘密與真相.md)；[美術設定.md](world/academies/30-法律學院/美術設定.md)；[長期創作指引.md](world/academies/30-法律學院/長期創作指引.md)；[題材構想庫.md](world/academies/30-法律學院/題材構想庫.md)

### world/academies/31-經濟學院

[README.md](world/academies/31-經濟學院/README.md)；[profile.json](world/academies/31-經濟學院/profile.json)；[世界觀.md](world/academies/31-經濟學院/世界觀.md)；[人物與組織.md](world/academies/31-經濟學院/人物與組織.md)；[創作歷程索引.md](world/academies/31-經濟學院/創作歷程索引.md)；[對外關係.md](world/academies/31-經濟學院/對外關係.md)；[文化與生活.md](world/academies/31-經濟學院/文化與生活.md)；[校園與場景.md](world/academies/31-經濟學院/校園與場景.md)；[歷史.md](world/academies/31-經濟學院/歷史.md)；[研究領域.md](world/academies/31-經濟學院/研究領域.md)；[秘密與真相.md](world/academies/31-經濟學院/秘密與真相.md)；[美術設定.md](world/academies/31-經濟學院/美術設定.md)；[長期創作指引.md](world/academies/31-經濟學院/長期創作指引.md)；[題材構想庫.md](world/academies/31-經濟學院/題材構想庫.md)

### world/academies/32-音樂學院

[README.md](world/academies/32-音樂學院/README.md)；[profile.json](world/academies/32-音樂學院/profile.json)；[世界觀.md](world/academies/32-音樂學院/世界觀.md)；[人物與組織.md](world/academies/32-音樂學院/人物與組織.md)；[創作歷程索引.md](world/academies/32-音樂學院/創作歷程索引.md)；[對外關係.md](world/academies/32-音樂學院/對外關係.md)；[文化與生活.md](world/academies/32-音樂學院/文化與生活.md)；[校園與場景.md](world/academies/32-音樂學院/校園與場景.md)；[歷史.md](world/academies/32-音樂學院/歷史.md)；[研究領域.md](world/academies/32-音樂學院/研究領域.md)；[秘密與真相.md](world/academies/32-音樂學院/秘密與真相.md)；[美術設定.md](world/academies/32-音樂學院/美術設定.md)；[長期創作指引.md](world/academies/32-音樂學院/長期創作指引.md)；[題材構想庫.md](world/academies/32-音樂學院/題材構想庫.md)

### world/academies/33-美術學院

[README.md](world/academies/33-美術學院/README.md)；[profile.json](world/academies/33-美術學院/profile.json)；[世界觀.md](world/academies/33-美術學院/世界觀.md)；[人物與組織.md](world/academies/33-美術學院/人物與組織.md)；[創作歷程索引.md](world/academies/33-美術學院/創作歷程索引.md)；[對外關係.md](world/academies/33-美術學院/對外關係.md)；[文化與生活.md](world/academies/33-美術學院/文化與生活.md)；[校園與場景.md](world/academies/33-美術學院/校園與場景.md)；[歷史.md](world/academies/33-美術學院/歷史.md)；[研究領域.md](world/academies/33-美術學院/研究領域.md)；[秘密與真相.md](world/academies/33-美術學院/秘密與真相.md)；[美術設定.md](world/academies/33-美術學院/美術設定.md)；[長期創作指引.md](world/academies/33-美術學院/長期創作指引.md)；[題材構想庫.md](world/academies/33-美術學院/題材構想庫.md)

### world/academies/34-文學學院

[README.md](world/academies/34-文學學院/README.md)；[profile.json](world/academies/34-文學學院/profile.json)；[世界觀.md](world/academies/34-文學學院/世界觀.md)；[人物與組織.md](world/academies/34-文學學院/人物與組織.md)；[創作歷程索引.md](world/academies/34-文學學院/創作歷程索引.md)；[對外關係.md](world/academies/34-文學學院/對外關係.md)；[文化與生活.md](world/academies/34-文學學院/文化與生活.md)；[校園與場景.md](world/academies/34-文學學院/校園與場景.md)；[歷史.md](world/academies/34-文學學院/歷史.md)；[研究領域.md](world/academies/34-文學學院/研究領域.md)；[秘密與真相.md](world/academies/34-文學學院/秘密與真相.md)；[美術設定.md](world/academies/34-文學學院/美術設定.md)；[長期創作指引.md](world/academies/34-文學學院/長期創作指引.md)；[題材構想庫.md](world/academies/34-文學學院/題材構想庫.md)

### world/academies/35-表演學院

[README.md](world/academies/35-表演學院/README.md)；[profile.json](world/academies/35-表演學院/profile.json)；[世界觀.md](world/academies/35-表演學院/世界觀.md)；[人物與組織.md](world/academies/35-表演學院/人物與組織.md)；[創作歷程索引.md](world/academies/35-表演學院/創作歷程索引.md)；[對外關係.md](world/academies/35-表演學院/對外關係.md)；[文化與生活.md](world/academies/35-表演學院/文化與生活.md)；[校園與場景.md](world/academies/35-表演學院/校園與場景.md)；[歷史.md](world/academies/35-表演學院/歷史.md)；[研究領域.md](world/academies/35-表演學院/研究領域.md)；[秘密與真相.md](world/academies/35-表演學院/秘密與真相.md)；[美術設定.md](world/academies/35-表演學院/美術設定.md)；[長期創作指引.md](world/academies/35-表演學院/長期創作指引.md)；[題材構想庫.md](world/academies/35-表演學院/題材構想庫.md)

### world/academies/36-美食學院

[README.md](world/academies/36-美食學院/README.md)；[profile.json](world/academies/36-美食學院/profile.json)；[世界觀.md](world/academies/36-美食學院/世界觀.md)；[人物與組織.md](world/academies/36-美食學院/人物與組織.md)；[創作歷程索引.md](world/academies/36-美食學院/創作歷程索引.md)；[對外關係.md](world/academies/36-美食學院/對外關係.md)；[文化與生活.md](world/academies/36-美食學院/文化與生活.md)；[校園與場景.md](world/academies/36-美食學院/校園與場景.md)；[歷史.md](world/academies/36-美食學院/歷史.md)；[研究領域.md](world/academies/36-美食學院/研究領域.md)；[秘密與真相.md](world/academies/36-美食學院/秘密與真相.md)；[美術設定.md](world/academies/36-美食學院/美術設定.md)；[長期創作指引.md](world/academies/36-美食學院/長期創作指引.md)；[題材構想庫.md](world/academies/36-美食學院/題材構想庫.md)

### world/academies/37-競技學院

[README.md](world/academies/37-競技學院/README.md)；[profile.json](world/academies/37-競技學院/profile.json)；[世界觀.md](world/academies/37-競技學院/世界觀.md)；[人物與組織.md](world/academies/37-競技學院/人物與組織.md)；[創作歷程索引.md](world/academies/37-競技學院/創作歷程索引.md)；[對外關係.md](world/academies/37-競技學院/對外關係.md)；[文化與生活.md](world/academies/37-競技學院/文化與生活.md)；[校園與場景.md](world/academies/37-競技學院/校園與場景.md)；[歷史.md](world/academies/37-競技學院/歷史.md)；[研究領域.md](world/academies/37-競技學院/研究領域.md)；[秘密與真相.md](world/academies/37-競技學院/秘密與真相.md)；[美術設定.md](world/academies/37-競技學院/美術設定.md)；[長期創作指引.md](world/academies/37-競技學院/長期創作指引.md)；[題材構想庫.md](world/academies/37-競技學院/題材構想庫.md)

### world/academies/38-武術學院

[README.md](world/academies/38-武術學院/README.md)；[profile.json](world/academies/38-武術學院/profile.json)；[世界觀.md](world/academies/38-武術學院/世界觀.md)；[人物與組織.md](world/academies/38-武術學院/人物與組織.md)；[創作歷程索引.md](world/academies/38-武術學院/創作歷程索引.md)；[對外關係.md](world/academies/38-武術學院/對外關係.md)；[文化與生活.md](world/academies/38-武術學院/文化與生活.md)；[校園與場景.md](world/academies/38-武術學院/校園與場景.md)；[歷史.md](world/academies/38-武術學院/歷史.md)；[研究領域.md](world/academies/38-武術學院/研究領域.md)；[秘密與真相.md](world/academies/38-武術學院/秘密與真相.md)；[美術設定.md](world/academies/38-武術學院/美術設定.md)；[長期創作指引.md](world/academies/38-武術學院/長期創作指引.md)；[題材構想庫.md](world/academies/38-武術學院/題材構想庫.md)

### world/academies/39-遺物學院

[README.md](world/academies/39-遺物學院/README.md)；[profile.json](world/academies/39-遺物學院/profile.json)；[世界觀.md](world/academies/39-遺物學院/世界觀.md)；[人物與組織.md](world/academies/39-遺物學院/人物與組織.md)；[創作歷程索引.md](world/academies/39-遺物學院/創作歷程索引.md)；[對外關係.md](world/academies/39-遺物學院/對外關係.md)；[文化與生活.md](world/academies/39-遺物學院/文化與生活.md)；[校園與場景.md](world/academies/39-遺物學院/校園與場景.md)；[歷史.md](world/academies/39-遺物學院/歷史.md)；[研究領域.md](world/academies/39-遺物學院/研究領域.md)；[秘密與真相.md](world/academies/39-遺物學院/秘密與真相.md)；[美術設定.md](world/academies/39-遺物學院/美術設定.md)；[長期創作指引.md](world/academies/39-遺物學院/長期創作指引.md)；[題材構想庫.md](world/academies/39-遺物學院/題材構想庫.md)

### world/academies/40-創世學院

[README.md](world/academies/40-創世學院/README.md)；[profile.json](world/academies/40-創世學院/profile.json)；[世界觀.md](world/academies/40-創世學院/世界觀.md)；[人物與組織.md](world/academies/40-創世學院/人物與組織.md)；[創作歷程索引.md](world/academies/40-創世學院/創作歷程索引.md)；[對外關係.md](world/academies/40-創世學院/對外關係.md)；[文化與生活.md](world/academies/40-創世學院/文化與生活.md)；[校園與場景.md](world/academies/40-創世學院/校園與場景.md)；[歷史.md](world/academies/40-創世學院/歷史.md)；[研究領域.md](world/academies/40-創世學院/研究領域.md)；[秘密與真相.md](world/academies/40-創世學院/秘密與真相.md)；[美術設定.md](world/academies/40-創世學院/美術設定.md)；[長期創作指引.md](world/academies/40-創世學院/長期創作指引.md)；[題材構想庫.md](world/academies/40-創世學院/題材構想庫.md)

### world/characters

[README.md](world/characters/README.md)；[character-index.json](world/characters/character-index.json)

### world/core

[README.md](world/core/README.md)；[創辦家族與主角](world/core/創辦家族與主角.md)；[學園防衛與核心NPC](world/core/學園防衛與核心NPC.md)；[世界基本法則.md](world/core/世界基本法則.md)；[世界觀總綱.md](world/core/世界觀總綱.md)；[世界觀限制.md](world/core/世界觀限制.md)；[共同教育制度.md](world/core/共同教育制度.md)；[共同文化與生活.md](world/core/共同文化與生活.md)；[地理與空間.md](world/core/地理與空間.md)；[社會與文明.md](world/core/社會與文明.md)；[科技與超自然.md](world/core/科技與超自然.md)

### world/history

[README.md](world/history/README.md)；[history-index.json](world/history/history-index.json)

### world/locations

[README.md](world/locations/README.md)；[location-index.json](world/locations/location-index.json)

### world/organizations

[README.md](world/organizations/README.md)；[organization-index.json](world/organizations/organization-index.json)

### world/phenomena

[README.md](world/phenomena/README.md)；[phenomenon-index.json](world/phenomena/phenomenon-index.json)

### world/relationships

[README.md](world/relationships/README.md)；[relationship-index.json](world/relationships/relationship-index.json)

### world/truths

[README.md](world/truths/README.md)；[truth-index.json](world/truths/truth-index.json)

## 維護
新增、移動或移除檔案後修正此表、所在README與依賴連結；重要裁決更新 [17](docs/17-正式決策紀錄.md)，接續看 [HANDOVER](HANDOVER.md)。
