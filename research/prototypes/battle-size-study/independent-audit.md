# 第1批獨立複核｜顯示尺寸及碰撞半徑

獨立複核工作單元 size_audit；未參與A／B設計、資料生成、選擇推薦或正式規格修改。以研究線完成後主協調者提供的實證為準，實際觀看16份圖板、查閱原prototype、新prototype app.js、dynamic.json、all80-widths.json、collision_geometry.py及其JSON；不重跑完整80圖研究。結論：推薦 **A顯示高度18/9/15/24/36% + M幾何半徑3.2/2.1/3/4/6%** 作為待使用者裁決的研究候選，可交外部複核；下述兩個重要限制必須保留，非正式遊戲驗收。

## 實看證據及取捨

| 實際觀看圖板（A evidence/） | 觀察 |
|---|---|
| mixed-bg11-360.jpg | H1/H2的大型龜與浮空球形生物近玩家等高，A明顯加厚兩者的視覺重量, 中型脈絡仍可分辨，小型仍保持32px級；A/B未含王故相同。 |
| bossAlone-bg01-360.jpg | 寬盤珊瑚Boss14在A獲得約玩家2倍有效高度、醒目完整；B更巨大，但單獨出場也未呈現必須增加到40%的理由。 |
| bossMixed-bg11-360.jpg、bossMixed-bg11-720.jpg | 多足Boss32與大型龜、浮空球明顯疊層，A相對H1/H2的Boss定位充分；B額外高度主要使遮擋更劇烈。360與720保有相同幾何、細節隨像素數自然改善。 |
| dense-bg01-360.jpg、denseBoss-bg11-360.jpg | 48敵與48敵＋王的交錯前群已呈大量遮擋，A/B均不能逐隻清楚分辨；王B更遮蔽中央後群。玩家前場仍留出一定空間。此為人工群集壓力測試，不是同屏上限或正式可讀性通過。 |
| edgeWide-bg01-360.jpg | 同一錨點(.28,.39)時H1/H2未裁，A與B都裁；A約超左.47%、超上2.03%，B約超左3.64%、超上6.59%。不可把裁切當作合格畫面或縮小物理半徑解決。 |
| extra-safeWide-bg01-360.jpg、extra-safeWide-bg11-720.jpg | 補充安全錨點(.37,.50)下，A及B同場重比均完整，畫風、寬度、浮空與人物比例仍維持；確認問題可用呈現／出場空間控制改善。非正式生成座標。 |
| narrowFloat-bg11-360.jpg | 窄人形與浮空小型大型同框，A較清楚，B增高後鄰近小個體遮擋較多；不能從寬盤王單例推定全部王。 |
| approach-bg11-360-t3.2.jpg、overlay-approach-360.jpg | 同一動態時間之四組接近/遮擋；接近玩家時王與大怪有重疊。下兩M圈與上兩歷史圈的 ground marker 位置同等，改半徑只改示意圈，別把圖像遮擋當碰撞重疊。 |
| atlas-360-73-80.jpg | 實看8個後段Boss包括33猛獸、34花形浮空、35四足龜、36人形、37浮空旋盤、38黑盔、39駱駝與40無相花王；A相較H1/H2皆明確具備較高視覺重量，形體本來不同仍保留。 |

以上代表性實看不是全80重審。all80-widths.json確認80份來源SHA檢核記錄及80唯一ID，分類小13、中18、大9、王40；dynamic.json之44筆場景快照含2背景×2顯示尺度的全部9種情境與接近時間序列，無錯誤。逐筆交叉比較四方案的id/x/y/mirror相同。app.js使用原生有效bbox、錨點、鏡像、浮空位移、地面Y排序；呼吸微幅調整不等於改正式高度。所有示意線僅裝飾；無技能判定、AI、正常移動或正式碰撞聯動。

## 獨立幾何複核

實看 collision-anchor-projection.png（地面圓與歷史.54視覺投影）、collision-geometry-comparison.png（四候選同種子、前後重疊）、collision-real-anchor-examples.png（真實男女、四足、多足、浮空與大型；可見點與地面圈不等同）。程式明確以標準化地面歐氏距離 ≤ r1+r2、邊界各軸[r,1-r]、幾何測試EPS 1e-10、投影及反投影獨立實施；.54 僅歷史示意投影，非新增正式投影常數。四候選各有135接觸、30邊界、15幾何範圍/線段、4裝置反投影檢查，總720項接觸/邊界/幾何與16裝置例均通過。各密度固定玩家且地面邊界無違規；不代表完整動作/事件引擎安全。

M的玩家接觸距離為小5.3%／中6.2%／大7.2%／王9.2%。同樣採閉圓判定時可維持大、王更大接觸距離，而顯示高原封版比例無須改動。64一般＋王、3種子的靜態16輪排斥結果：H殘留22/38/25組；C 9/23/14；M 17/39/22；W 30/54/36。128一般＋王M仍有114/146/127組重疊。M並非每個種子都較歷史H好，C較疏但地面接觸圈更緊；W明顯壓縮空間及加重密集群擁擠。推薦M是尺寸、接觸可預測性、擁擠折衷，不宣稱數學最優或保證正式效能。M候選對單一中央Boss的同級可行側向中心通道示例仍達32%寬；未證明任意排布永不阻塞。一般排斥不得抵銷合法技能強制位移、聚集或擊退，魔王免疫與抗性原正式規則維持；研究程式只展示衝突，不裁決順序。

真實圖板中的多足王32及四足17/34的足點可跨地面圈，浮空王14的圖像及影子與地面圈垂直分離；這是合理的視覺外伸與支撐點差異，既有索引錨點保留，不能作為逐像素判定。242玩家可見接觸點以歷史示意.54反投影參考下235落於3.2%半徑，7例超出；不為每款造型重設碰撞或逼圈包覆每隻鞋。該統計僅供說明3.2%玩家半徑為合理候選，仍待裁決。碰撞中心取權威地面錨點而非畫布底部、浮空形體、影子偏移或可見足點平均；位移及正式技能碰撞須另行驗證。

## 必要限制與補充證據複驗

1. **邊界裁切**：A並非任意位置都完整。實看edgeWide和補充safeWide，能確認相同寬盤王可在更安全位置完整顯示；正式呈現後續需要依原生bbox、鏡像、浮空及呼吸最大偏移計算出場/待機視覺安全餘量；此不可替代[r,1-r]地面物理邊界、不可改技能合法位置或強制位移。極端位置及正式移動時的裁切策略留待第2批及正式引擎處理。已完成針對性補充視覺比較，不必重做尺寸研究。
2. **密集場面**：圖板明確有重疊，幾何高密度排斥仍有殘留，尚需正式生成、AI、自然移動、特效層/命中回饋、實機效能再驗。不得把示意48/64/128當成生成數量或上限；瀏覽器headless CPU draw與Python16輪靜態耗時不可等同手機FPS、4倍速或正式引擎效能。本批已呈報限制，無須擴張研究為引擎開發。
3. **候選狀態**：所有新高度、四級半徑與玩家3.2%都須使用者正式裁決，不能直接標成封版；原尺寸分類、能力與數值、市面素材不改。未決定普攻距離/頻率、追蹤與接近、敵方AI、玩家受控或正式技能數值。不新增敵人上限、不重新排序、不重做296、未啟動200關數值平衡與4A。

## 複核檔案指紋（實際觀看16張，供主協調者交叉核對）
9b50f9cb02bbcbd20823bb437c64796809304c1598ce1cbaab46dc24a7ebc84e  battle-size-a/evidence/mixed-bg11-360.jpg
d8a4017be5157483cc13ec78b236867b9bab1ac73fa629fa26ccac5bc276085d  battle-size-a/evidence/bossAlone-bg01-360.jpg
3e5403d0c28a401ffa72e91af309026c5e486a728e1389589a37396d83cc4403  battle-size-a/evidence/bossMixed-bg11-360.jpg
1f22039bb8a3b2b7886088b68982209edbde82e9acfd8924bd6686eafde30e0a  battle-size-a/evidence/denseBoss-bg11-360.jpg
892ff7ac30bb2bb379148bcf6580fcf089b96ed42682225750457b48d49734d7  battle-size-a/evidence/edgeWide-bg01-360.jpg
bcdc88b36be997df3d66251d9878b3aaf2187ae3c7b03c8d604a80d2243f3d64  battle-size-a/evidence/narrowFloat-bg11-360.jpg
a009ba2a0d2f2805130804f03ace09424c4a327cf830380c9bb793d5826b5ab0  battle-size-a/evidence/approach-bg11-360-t3.2.jpg
844e830b253f178cd5a19eef39899c302a6c4bbab5e79cac8e9def3a23c23daf  battle-size-a/evidence/overlay-approach-360.jpg
697176ec6a7a7f9e8636b286aee2937c12a856cd8aac779d05792e52985b93d3  battle-size-a/evidence/extra-safeWide-bg01-360.jpg
249172b91f3a1abf698e87a44df55c31eaedd93d0a5640f066ef96767e43d6e3  battle-size-a/evidence/extra-safeWide-bg11-720.jpg
a5433a71f0a9d89b1fe4497808c0f04b9fcefac31a743c588cefdba1233de96e  battle-size-a/evidence/atlas-360-73-80.jpg
132a8b1eb3ad4b4603d6f1ca3e59f24178fe33532bc2fcea6101b8979042d3f0  battle-size-a/evidence/bossMixed-bg11-720.jpg
8e9a7f2c4499ab95b6c99bd73b0ee4401d51a38d608e7e1993f4824e4daefc88  battle-size-a/evidence/dense-bg01-360.jpg
44807aca16cca1a827f1ca78a36906926186ea77ced806068b40b2bd6c06622c  battle-size-b/collision-anchor-projection.png
0a7d799a099ab1e4a5ecc03eee743350c9e1612155c50e1c5c0cde07f67afb3e  battle-size-b/collision-geometry-comparison.png
da49be072692962adb624b6b9d18b837a4dedf9fb5b303430f203997faab3e7d  battle-size-b/collision-real-anchor-examples.png
