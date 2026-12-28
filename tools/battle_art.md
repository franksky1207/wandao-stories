# 戰鬥美術離線量產及驗收工具

**戰鬥主體美術正式結案：** 2026-12-27 08:48:22（臺灣時間）ChatGPT外部文件及資料完整性複核A級通過，使用者正式接受全部現行成果。第一階段試作、第二階段輕量原型、第三階段四批量產及全342張橫向改善均正式結案：242玩家、40一般敵人、40Boss、20背景，A272／B70／C0／D0；戰鬥54,740,636 bytes，全校1,188張、232,483,830 bytes。四批首生114、定點補修12、重製2，最終P2補修2，130次成功生成、工具失敗0；連續量產至遠端驗收及排程停用1小時18分03秒（84次提交）。橫向P1=0、P2=1已修正、P3=18低效益已裁決、P4=323。原846＋18圖及其SHA不變。不再追加戰鬥主體生圖、複核或補修；第四階段技能特效、道具演出及戰鬥音效尚未開始，正式戰鬥引擎與真機效能待後續開發，當時校內競賽美術暫停，12-28已另案正式結案。


`battle_art.py` 承接第一階段原生切圖、透明留白、Q95/Q90及靜態戰鬥呈現的實際驗證方法。使用 Python 3.9+、具WebP支援的Pillow；不需NumPy、網路或生圖API。工具只產生**儲存庫外的新暫存檔**、讀取正式索引主表，不覆寫既有檔案、不自動替換或更新正式索引、不負責Git、不重新生成、不執行戰鬥原型，不以數據取代逐張實際看圖。主協調者在獨立美術驗收後另行匯入驗收通過的正式檔。

## 1. 切割與透明人物Q95

~~~sh
mkdir -p /tmp/battle-art
# 同性別三格：按01、02、03格序；以實際學院的來源命名
python tools/battle_art.py split /tmp/battle-art/20-female-master.png \
  --layout 1x3 --ids 20-01-female 20-02-female 20-03-female --output /tmp/battle-art/20-female-cut
# 一般敵人／Boss：四格、雙格或單張
python tools/battle_art.py split /tmp/battle-art/enemies.png \
  --layout 2x2 --ids enemy-05 enemy-06 enemy-07 enemy-08 --output /tmp/battle-art/enemies-cut
python tools/battle_art.py split /tmp/battle-art/boss-pair.png \
  --layout 1x2 --ids boss-05 boss-06 --output /tmp/battle-art/boss-pair-cut
python tools/battle_art.py split /tmp/battle-art/player.png \
  --layout 1x1 --ids player-00-male --output /tmp/battle-art/player-cut
~~~

- 接受原生透明PNG，支援1×1、1×2、2×1、1×3、2×2。先以alpha≥8的真實空白帶量測分界；橫向空帶切排、每排獨立垂直空帶切欄，非盲目等分。找不到安全空帶即停止，必要時先實看再利用自訂裁框；不同格的安全分界可以不同。
- 例如 `--boxes /tmp/battle-art/boxes.json`，JSON陣列依格序填入四整數半開裁框 `[[0,0,570,900],[570,0,1150,900],[1150,0,1774,900]]`（此為示意，必須依原圖替換）；拒絕越界、重疊、空白格、不完整涵蓋全部alpha≥8像素、可見主體碰到分格內側。若可見主體碰原生外框，工具只發警示；補邊不具有修復裁切功能，必須實看裁決。
- 裁框內以alpha≥8可見輪廓為依據，四側預留約2%可見原生高度（`--margin .02`，最少2px）。正確保存來源RGBA內容，不縮放、拉伸、剪掉有效像素或將alpha閾值套入圖像。只有留白範圍外的極低alpha 1～7背景訊號可因裁框被排除；原框不足則補純透明。半透明髮絲、晶體、薄膜與原有邊緣像素留在框內。
- 正式候選PNG及Q95 WebP於同批子目錄一次寫出。Q95固定 `lossless=False, quality=95, method=6, alpha_quality=100, exact=True`；先記憶體重解碼，格式、原生尺寸及alpha逐像素完全一致才輸出。不能從既有WebP再次有損轉檔。各圖的來源/PNG/WebP SHA-256、容量、實際裁框、分隔帶、可見bbox、margin、移除極低alpha數、初始腳底錨點及警示記於`metrics.json`，同時輸出JSON。腳底錨點只是可見框底緣水平中點，主協調者必須依實際站姿、四足接觸或浮游投影修正；不宣稱自動定位精確。
- 同一個輸出目錄已存在即拒絕重跑，使用不同新目錄；已採用試作候選直接依SHA驗證原WebP，不使用此CLI重壓縮。此工具不為原圖補繪地面陰影或修改外觀。

## 2. 戰鬥背景與技術檢查

~~~sh
python tools/battle_art.py background /tmp/battle-art/bg-master.png --output /tmp/battle-art/bg-01.webp
python tools/battle_art.py inspect /tmp/battle-art/20-female-cut/20-01-female.webp \
  --reference /tmp/battle-art/20-female-cut/20-01-female.png
~~~

- 背景只接受原生正方形不透明PNG；Q90 `lossless=False, quality=90, method=6` 原生尺寸、RGB一次轉檔，不發明透明背景資訊。不是視角、構圖或背景畫質的驗收。
- inspect可以同時輸入多張圖，回報實際解碼格式、尺寸、容量、SHA、alpha相關量測、原始非零bbox與alpha≥8 bbox；`--reference`逐像素比對同源PNG，若不同尺寸或alpha不同則回報false。WebP檔本身不能反推出實際Q值，正式索引驗收需以一次轉檔紀錄加SHA對應佐證。

## 3. 當批深淺色總覽與戰鬥合成

~~~sh
python tools/battle_art.py overview /tmp/battle-art/20-female-cut/*.webp \
  --cols 3 --tile 220 --output /tmp/battle-art/20-overview.png
python tools/battle_art.py compose assets/battle/backgrounds/01.webp \
  --actors /tmp/battle-art/actors.json --size 360 --output /tmp/battle-art/battle-360.png
python tools/battle_art.py compose assets/battle/backgrounds/01.webp \
  --actors /tmp/battle-art/actors.json --size 720 --output /tmp/battle-art/battle-720.png
~~~

players/enemies JSON 例（路徑可為候選或正式，實際anchor／shadow請從battle-index的人工驗收值填入，不使用本例假定當正式數據）：

~~~json
[
  {"id":"player","path":"assets/outfits/00/male-battle.webp",
   "x":0.5,"y":0.88,"height":0.18,"anchor":{"x":277.5,"y":1284},
   "mirror":false,"mirror_allowed":false,
   "shadow":{"width":0.72,"height":0.08,"offset_x":0,"offset_y":-0.01}},
  {"id":"enemy","path":"assets/battle/enemies/01.webp",
   "x":0.28,"y":0.45,"height":0.13,"mirror":true,"mirror_allowed":true,
   "shadow":{"width":0.75,"height":0.12,"offset_x":0,"offset_y":0.03}}
]
~~~

- overview 每張圖按實際透明alpha縮放至暫存格，在深淺兩底展示，檔名標籤位於下方。臉、手足、細髮、彩色晶體及原生輪廓仍需回看原圖；總覽不重採樣正式檔。
- compose 在360或720正方形暫存戰場按有效輪廓高度比例縮放，將原生anchor放到x/y正規化地面坐標。玩家常用18%初始可見高（約65／130px），其他種類按尚待原型驗證的候選顯示比例。可覆寫anchor，未填則暫取可見框水平中點與底緣；浮游種須人工填投影錨點／陰影偏移。
- 陰影的width及offset_x是有效框寬比例，height及offset_y是有效框高比例；選填opacity僅供預覽。程式疊影和人物分離，地面y由小到大決定前後疊圖。鏡像必須明確給`mirror_allowed:true`才可翻轉，翻轉同時處理腳底x錨點及影水平偏移；玩家固定朝向不可設為鏡像。實看確認多足接觸、漂浮影、寬輪廓、互相遮擋與前方視角。
- JSON回報每張角色實際可見像素、錨點、剪影bounds、鏡像、陰影中心與大小、越界警示。此為靜態視覺驗收，不是投影/碰撞演算法、動畫、遊戲引擎或手機效能測試。

## 4. battle-index與manifest正式讀回一致性

~~~sh
python tools/battle_art.py verify --index assets/battle/battle-index.json --manifest assets/manifest.json
~~~

- 讀取實際`battle-index.json`的`assets`與`manifest.json`的`items`陣列。檢查完整342個預定ID集合、全部ID與路徑唯一；player的正面來源ID與路徑、初始／學院造型路徑、敵人／Boss／背景正式ID範圍與實體檔名正確；索引type為player/enemy/boss/background，主表相應為battle-player/battle-enemy/battle-boss/battle-background；status complete/planned。planned不得具有正式圖檔、主表登記或虛構尺寸、容量、SHA。
- 已完成項目實際讀檔解碼WebP，兩表尺寸、bytes、SHA-256、格式、來源及轉檔參數一致。人物、敵人及Boss需有真透明背景、可見bbox、原生圖內像素錨點、寬/高及水平/垂直偏移四值的有限數字shadow、ground/float移動標記及明示mirror_allowed；背景應為不透明正方形。玩家不可鏡像。
- 戰鬥主表記錄不得未出現在索引中。可使用`--root`切換至另一個同架構工作樹；`--prefix`可額外核對指定路徑命名空間的未索引主表記錄。本工具驗索引／manifest／實體一致性，不修改任何資料，不宣稱已完成先前846張素材的完整美術驗收或重新計算未變更非戰鬥主表內容。
- 失敗的資料一致性檢查回傳退出碼2，成功輸出JSON清單及計數。所有個別圖的美術評級、真正輪廓完整性、影子接觸、背景遮擋仍由製作者及獨立審查者實看裁決。

## 5. 本輪CLI最小驗證紀錄（2026-12-26）

採第一階段已保存原生試作圖為唯讀輸入；僅將測試輸出寫入儲存庫外暫存，不修改原始PNG、既有正式候選或846+18張正式檔。

| CLI項目 | 實際驗證 |
|---|---|
| split 1×3 | 機械院A女原生1774×887；實測x=578／1158，輸出369×893、394×901、375×900，三張alpha逐像素一致 |
| split 2×2 | 既有Boss原生四格；y=592單像素空帶，上排x=693、下排x=653；649×610、528×605、612×588、621×602四張同源alpha逐像素一致 |
| split 1×1 | 既有女初始戰鬥立繪原生PNG，輸出549×1285、alpha逐像素一致 |
| split 1×2 | 從A女原試作前兩格依已確認安全透明分隔暫存裁出雙格測試來源；x=578，兩張輸出及alpha逐像素一致（非正式新選圖） |
| background | 原試作淺色背景PNG Q90 1254×1254，正常解碼 |
| inspect | A女第一格暫存PNG與WebP同源alpha逐像素一致 |
| overview | A女三格600×424深淺兩色比較板，已實看輸出 |
| compose | 使用已匯入的玩家、Boss與兩種敵人，360/720兩種暫存合成圖無越界警示，實看360px結果；未宣稱影子接觸／實際遊戲原型已封版 |
| verify | 最終真實342個配置，主表864筆，18個complete、324個planned，errors=[]；核對player正式front引用、全342個預定ID集合、兩表來源及轉檔參數 |
| 負向測試 | 把裁框切穿人物、WebP重壓、已存在輸出目錄、未獲允許的玩家鏡像、向正式assets寫出、替planned虛填SHA等六項，全部退出碼2，沒有正式目錄輸出 |

本輪未另生任何圖片、未全面重跑先前試作驗收、未執行部署、也未驗證2×1獨立原生圖的具體美術內容或真正瀏覽器／戰鬥原型；2×1沿用相同透明空帶橫向分排邏輯。程式產生的暫存測試圖不提交Git。
