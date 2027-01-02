# U3 C｜AVG有限演出／局部分支、同一正式支點

使用者第三批裁決：同節點可切背景、最多同時兩位核心NPC單張立繪、人物進退場、短局部選項匯合；不新增故事額度，不代表實際移動；無永久分岔、另一種結局、額外獎勵或進度；不強迫每段有選項。第九批探索音樂連續：AVG/Q/C不建立情緒配樂庫、沒有新音樂及每段BGM選曲。E正式創作留待授權。

## 1. 一個支點、一個結算；背景是投影而非世界權威

現行 `src/tasks/domain.mjs:narrativeFromData` 僅接受單一 `sceneId`、平行 `npcNames/npcIds`、逐段 `speaker/text/visibleNpcIndices/speakerIndex`；`validateTaskDefinitions` 檢查 scene與現行實際trigger相同、所屬院、NPC索引。UI `src/exploration/activity-view.mjs:renderNarrative` 固定每段sceneId、只有next；已有 `src/story/scene-view.mjs` 共用view實際支援合法不同scene/選項、alpha身高比例、最多兩人、cache、取消及WebGL fallback（U2已查核，舊studio自有邏輯不回復）。

研究保留trigger、authority與目前位置綁定，將**初始舞台入口 reference**與**後續render-only場景ID**分開。首節沿原正式實際情境；其後可以展示他處、異時、夢境等合法資產，只是演出。候選 `{version:1, entranceSceneId, beats:[...]}` 目前為純隔離且與現行N舊格式不同；正式U4宜用明確版本承接v1舊資料投影，避免含糊覆蓋既有資料。每節 `{id,sceneId,npcIds,speakerId,text,cue?}`，依catalog白名單與唯一ID檢查。一般段按序下一段；有選擇的段只附2～3個不巢狀、各一個局部回應的 `choices:[{id,label,response}]`。回應亦是一個合法場景與演員節拍，回應後走原串列下一節，同一共同結尾。若某正式情節需要兩句以上局部回應才有趣，可後續擴為**有限順序response陣列**，依作者實際需求及回歸而非抽象任意goto、跳線、狀態程式或新玩法。沒有任何額外變數、條件跳轉、探索位置、reward、task進度、音樂檔案或可執行script欄位。角色名由既有catalog ID取，不重複手寫speaker及index造成矛盾。

由原 `createSession` 持有演出進度及唯一success (completed once)，由原 `controller/finishActivity/taskDomain` 接手真合法故事扣點／回執；view不修改玩家資料。每次點擊比對當前beatId、sessionId及index，避免局部回應仍同index時舊click跨節。換景先載入原圖/環景/NPC，畫面原子提交，未成功不得跳過；重要原圖／NPC失敗必須可重試、可離開不扣，環景可使用原圖備援。切快、取消及回到探索沿既有權威與位置，原request取消/serial/cache守門；本地劇情未完成退出不可把局部選擇留下永久差異。正式存檔／關閉重載沿現行N未完成不結算，U4由E跨線實測真收據。
 
## 2. U3實作：原共用正式美術與兩條真不同回應

使用早期已存在的 **隔離STORY_FIXTURES** 的午餐笑點與原有 `choices.nextText`，不是新增正式故事。除了用既有兩段回應實際播放，初始場景、三段人物出場、按兩個選項、各自原有不同回應，再回共同「立證萬物館」下一段。原本U2 view只顯示選項並都跳固定後文，本次真正驗到玩家點選後不同台詞，兩者匯合且無新進度路徑。音量、人物、場景畫面保留真素材，不創建新音訊或立繪；只用既有可取消180ms CSS淡入新人物，「退場」實際移除舊人而非第三張重疊或拉伸。最終局部淡冷色測試只用既有背景合成，非正式情節設定；通常不需要任何濾鏡。U3仍以畫面可讀、人形自然比例為主，局部濾鏡可完全取消，不能讓美術變形或每次強調。如果作者日後想更自然的慢退場，建議在已有圖準備期間對退者淡出或用極短可取消動畫，在任何幀最多兩人且不增加固定等待；本輪沒有驗慢退場動畫，未宣稱已完成全部感情鏡頭。

[主要測試](evidence/browser-results.json)：六視口各跑原N共用view，390兩個分支所以7個完整流程；每個6節（含局部回應）、完成1次，終局後story view DOM清掉，另一次退出無completion。各分支顯示不同文本、同beat4/sceneId、皆同一NPC，無非法script／獎勵欄位。真背景ID 01-01→01-02，場景已解碼、人物 0→1→2→1，兩人共同縮放不拉伸。觀察view提供的cache統計峰值6筆／37,751,344 bytes（約36MiB decoded估計，非GPU或手機RAM），不用全量預載80立繪/120場景。一般單／雙人、各螢幕比例維持現有合宜畫面，窄短視口臉與對話框不擋，沒有增加常駐大標題。需要真正新劇情才依情境選一次背景、演員與局部反應，不先把所有故事塞效果。

[額外隔離真畫面試驗](evidence/story-extra-results.json)：
- 在上述故事單一N最後以原隔離cross fixture從數學的館內展示天文 `bg-02-01`、兩位實際NPC；原session未完成前 result=null，結束只有1個success，沒有真正傳送呼叫或世界寫入。[畫面](evidence/N-390-cross.jpg)。正式位置由controller原法律保證，cross prototype無正式存檔，所以沒有聲稱正式接線已實際證明移動守恆。
- 注入既有環景路徑失敗：仍由原view展示原圖，`stats.mode=original`，正確scene ID，無終局。
- 注入必要角色圖失敗：第一節留原背景／無NPC，loadError真出現、當前欲顯示的段落為beat1，按原view重試後才顯示正確立繪、繼續下一節兩人；明確退出仍0完成。這是 view 真故障重試，採用原共用錯誤/取消方式，正式U4要確認 retry action 的世代與回執不產生舊版回呼。

[資料檢查](evidence/contract-results.json)：有限分支接受1；錯入口、未知資產、三人物、隱身speaker、任意goto、巢狀選擇、branch reward、重複beat、未知cue、缺回應等拒絕10。兩分支 reducer 獨立路徑均由普通段→response0/1→beat4→success；choice節不允許直接next、舊choice不能在回應節再次觸發。無本地雙份權威，不將choice序號寫玩家存檔。

### 何時視覺演出值得使用
- 既有場景和立繪已足以承載荒謬日常、對話趣味及局部互動；直式和桌機可不同構圖，不因某人說話就縮放成32%特寫（U2反例）。
- 強情節、空間錯視或回憶可用不同背景、人物換位、適度短聚焦與音效（已正式裁決不加情緒配樂）；由同一有限cue enum控制，沒有新CG或多表情系統要求。正式特殊劇情想增強情緒時須先具體作者需求，不能提前量產800×立繪姿勢。
- 任務戰鬥過渡N只傳任務現有scene參考給D線標準戰鬥活動；實際開始／成功／敵人／時間及回原位置仍由正式battle權威，不在敘事中自訂敵人傷害、任意命中或獎勵。
- 開場的舞台能力可直接沿用，但本次不創作正式開場、初次教學文字或NPC配置，E線研究自由探索及一次方向介紹。普通NPC免費對話與正式N（扣額）保持不同，B的輪替池不是劇情支點分支。

## 3. U4接線順序及最小驗收
1. 在正式規格已定案前提下，先版本化N資料、catalog validator、原 `tools/tasks/authoring.mjs` 逐節查場景與NPC資產 (entry 保留實際trigger，後續允許跨院)；舊版隔離格式轉換保持舊語意，不任意遷移玩家accepted修訂。
2. 用現有共用 `createSession` 及 `createStorySceneView` 接正式controller choice/next，維持 `view.show` 原子載入、出場/退場光影、按鈕與close取消；view只投影有限cue。按選擇的水準是可選的局部交流，沒有任務隱藏條件，回應後自然匯合。不引入另一個作者Script VM。
3. 六視口各單／雙／退場、跨scene與同scene、兩choice共同終點、無choice普通N、網路慢/錯誤、快速雙點、旋轉、重新載入／分頁、退回原位置與合法故事配額 compare；須給真正式前後收據及資源回收，測低端與WebKit可用性，不以此隔離測試冒充。由E音訊owner提供探索原曲續播，靜音與音量偏好保留，不為人物/背景建立獨立BGM。N成功一次與回顧0回執循現有正式權威。
4. 活動外層共同A設計語言，Q/C/N內容自己最佳布局；正式作者預覽只使用同一renderer、終局驗收合法活動，未來E創作與正式篇章資料另案。C作者規範見[作者與問答](authoring-and-quiz.md)，場景/NPC解鎖圖鑑和紀事索引與B/E介面／存檔共同交叉驗證。

本次沒有新劇情、正式題庫、音樂、人物、世界規則或發布。需要使用者再裁決的新核心玩法目前無；具體動畫／視覺調整留U4實作及U5整體品質驗收。若正式整合證明跨院render-only或局部分支與收據/場景權威無法安全兼容，才以證據提出替代方案，不能省略使用者已裁決的功能。
