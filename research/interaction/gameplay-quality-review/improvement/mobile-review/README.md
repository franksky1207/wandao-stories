# 全校玩法手機介面橫向複檢與缺陷修正

**現行：** 手機介面改善已併入[全校品質正式結案](../../final-quality/README.md)，外審A、使用者接受目前成果。以下為當時的手機獨立技術證據，不代表iPhone/Safari真機已驗。
使用者 2026-12-29 12:50:42 臺灣授權；正式基準 main c613935e9fe8247b47027376afb4c445c7535a98、原公開來源 0d40e82f26507322f4219cbfe22776c56d8276ca、原 gh-pages 6203af495dead99f9d5b2307fc750a9ac63108c3。本次僅介面修正；不重新開啟玩法設計研究、P4、第10／11批、正式關卡量產或美術。

## 1. 全校掃描與分級
300題材由 A（102）、B（104）、C（94）三線先於實際工作室390×844快速掃描，另外已知C07四題、C32六題專項含基準幾何與畫面。合併70核心／158版本／310題材無缺漏重複；各工作線以真圖、矩形、玩法操作循環及風險抽樣定級，非只比較總頁高、DOM或橫溢。基準個別掃描是在整合工作線進行期間，owner級基準畫面各線各自保全；共用頁首原版另由獨立研究攔截原CSS比較。直接修改的玩法做四視口代表定點，選取原有合法見證另行操作；沒有全310重通關。
- [完整矩陣](matrix.tsv)、[統計與22個問題群](statistics.json)；核心及版本採所屬題材最嚴重等級，不將前次設計品質評級混用。
- 本地直接改善18核心／36版本／71題材（包含有成本效益的B級）。確認C級45題材／25版本／14核心，其中預覽缺漏C07 4題／2版本／1核心；其餘顯著分離/堆疊41題／23版本／13核心。共用頁首在所有310挑戰題材生效，不與局部修正數相加。
- 題材原 A205/B60/C45/D0 → A212/B98/C0/D0；版本 A103/B30/C25/D0 → A106/B52/C0/D0；核心 A41/B15/C14/D0 → A42/B28/C0/D0。B代表較小屏幕合理初次定位或階段觀察、細節面板較長，並非追求全A；初態掃描不是未知所有操作的完整驗收或真人裁決。

## 2. 根因和直接修正
- [C07](c07/README.md)：在實際Linux Playwright WebKit 26.5重現舊SVG只有 viewBox、缺明確內在寬高且被flex收縮，四題下一件矩形0×0、實際顏色像素0；萬形原野第二塊T消失，後面I／L正常，權威序列未漏。明確SVG尺寸與不收縮排版，依實際piece.index遞補，棋盤及預覽並列。WebKit四題初態實際像素均非0，指定題材完整合法序列+暫停/重試；獨立 Chromium四題×四視口16/16真實合法成功，68/68個實際SVG像素可見。WebKit的完整通關以DOM按鈕操作避免擁擠環境觸控驅動延遲，不冒稱實體觸控。
- [C32](c32/README.md)：原三部詳細卡片都展開，觀察與控制相距遠；現在使用三台切換、當前光線真實目標與目前格相鄰，零件、方向、試作、共享庫存與其他兩部摘要同工作區。375×667相機整體1346→720px，實際14次操作階段無反覆捲動；390×844 1322→727px，844×390 899→482px。門的同一共用架構也修，C32-1／3合理調整。六題×四視口Chromium 24/24，WebKit兩C32-2題材×兩直向4/4真通關。資源不因切換扣除，正式判定不變。
- [A線](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/mobile-review/a/README.md)：C05/C11/C19/C22/C24，22組。診斷／即時結果貼近盤面，橋層並列、流向與閘門控制整合、訪客事件按鈕前置、拼片回饋優先。C22-3初版前進按鈕由y653→567/552（390）；獨立375同一次定位24個真實操作，SVG y5–207、控制y392–555持續可見且合法成功。
- [B線](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/mobile-review/b/README.md)：C28/C31/C33/C37/C39/C41/C42，25組，分組保留物件與舞台觀察；複雜時序24拍資料仍保留，獨立發現C31-3選相位與預演跨區，修後375/390所有操作捲動保持一致。375最後約38px時間軸可小幅查看，控制仍在頂端。
- [C線](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/mobile-review/c/README.md)：C53/C57/C61/C62，14組。交易行囊／成交回饋、探碼階段狀態、防護路線／控制、表決提案與偏好改為操作相鄰。不同流程可合理一次定位；保留公開規則、資訊及策略，不縮小核心物件或切換免費重試規則。
- 全校沒有另外確認到具有與C07相同0×0缺漏的序列；對預覽以真截圖及高風險操作抽驗，非每種動畫每一幀逐像素遍歷。C32目标卡堆疊、其他22群具體現象及範圍見統計，群與視口可重疊。
- 共用頁首：手機挑戰遊玩時不固定60px頂列，保留導覽與H1，進入一次觀察區後不被長期遮擋；不全域縮小按鈕和棋盤，問答劇情不受影響。

## 3. 獨立複核與保護
[獨立正常入口驗收](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/mobile-review/independent/README.md)，C07 16/16、C32-2 8/8 Chromium與4/4 WebKit；C22、C28兩視口真勝、C37／C53／C61窄直向合法成功，C57拒絕／成功／重試與退出；C31問題由獨立發現後修正並複驗。所有直接修改玩法的合法判定承接具名離線測試及實際正常操作；M11、見證和研究不發布。WebKit是Linux實際引擎而非實機iPhone或Safari；真機仍由使用者驗收。
[權威比較](authority.json)：現行445個原匯出函式文字一致，既有非games匯出資料不變；正式名冊、資產、數值、故事、世界、戰鬥與競賽未改。新增AI生圖0、正式圖片0、音訊0、獨立動畫資產0。原先P4六項未施工。
正式共同介面、開發規劃及量產驗收規範追加手機同屏、可見像素、四視口實操、資訊與即時操作關係契約；不是另一套玩法權威。

整合最終針對受影響模組及共用生命週期單元 **282/282** 通過（integrated-unit.txt）；A線50/50真實合法瀏覽器勝證及35次工作室定點；B線初態104組實圖及所有矩形、合法勝證、四視口重點；C線C53/C62 24/24與C61 8/8合法成功、C57 87實際檢查、14題×四視口56張修正後畫面。各組交叉重疊，不累加成不同題材。施工者全程保留原始失敗的測試驅動／並行瀏覽器崩潰紀錄與後續合法定點複驗。

## 4. 統一公開發布與遠端驗收
- 建置來源 main `1831b0f02321a4db912aef74f79811671f56bef7`，gh-pages `1fdfedfdd6ce47273eae5fa4aed251885d6069da`；同庫/test/既有白名單，139 test檔含清冊自身，24個實際修改發布檔均在/test/，無另外網站或其他頁面修改。公開release-info 2026-12-29 13:09:11（臺灣）已實際讀回新來源。
- [公開版本](https://franksky1207.github.io/wandao-stories/test/web/development-center/?v=1831b0f02321a4db912aef74f79811671f56bef7#interaction)：[310/310可達性及問答、劇情、其他工作室入口](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/mobile-review/public/all-reachable.json)；實際公開定點 [16/16 C07/C32](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/mobile-review/public/mobile-public-focus.json)、[4/4 其他窄屏玩法真勝](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/mobile-review/public/extra-browser.json)，其中C31-3:34公開375×667全部五次操作維持同一捲動距離，C37-3、C53-2、C61-2合法成功；無JS及HTTP異常、無M11或研究下載。未重新測校外200關及競賽性能僅入口。 [實圖](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/mobile-review/public/public-mobile-samples.webp)。
- [遠端逐檔SHA256](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/mobile-review/public/mobile-public-manifest.json)：138/138，10,029,033 bytes，公開清冊自身及source一致；[保護清冊](public/protection.json) 。原70/158/310維持，正式素材與玩法權威0差異。最終只提交驗收文件不再部署。
- 開始12:50:42；全校300+10初態掃描完成約12:56；確認C07 WebKit根因12:57，P2型密集介面逐項修正、獨立發現C31-3後補修；13:04前完成整合驗收，13:09:11實際公開站切換，13:10:49前全部公開可達、定點操作及雜湊讀回通過。從授權至全部公開驗收約20分07秒；最後純文件提交、讀回另計。各工作線重疊，時間為實際主線牆鐘而非累計人時。

## 使用者實玩重點
1. C07-1:01 萬形原野・三層格磚：第一塊I、第二塊T應明顯可見，後續I/L依序；可直接看第二塊遞補，重試恢復。
2. C32-2:40 給照相機一頂偏帽：切換三台、方向、試作、零件與共享庫存，觀察是否不需反覆上下捲。C32-2:32房門亦有相同操作。
3. C31-3:34：週期設定、預演、即時回饋和時間軸；檢查固定決策區。
4. C22-3:05：閘門、前進一拍、流向及結果。
5. C28-3:36：加工控制與目前狀態、目標。
6. C53-2:27、C57-3:25、C61-2:22：成交／探碼結果／護位與圖同區。
7. C41-2:27、C62-2:36：層序與必要接觸、公開偏好及送出結果。合理B級長詳細資訊仍可按階段查看。

當時完成後停止、不進P4；後續P4及最終品質正式結案。第10／11批未授權。
