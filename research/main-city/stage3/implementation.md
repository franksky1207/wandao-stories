# 收斂與兩項缺陷定點修正

- BGM：舊 `enterFeature` 呼叫 `CityAudio.pause()`，進一步呼叫共享 engine.pause，停止實際 AudioBufferSource；返回才 resume。本次一般功能只 `setCityVisible(false)`，環境噪聲停止但同一 engine、曲目、播放位置保留。scene RAF、動畫與環境時計停。真正離路由才 dispose；背景文件及未來專屬音樂有獨立 pause 原因，不接既有故事/競賽/校外。音量使用共用偏好，靜音音樂 gain=0 保留時計、環境聲停止，腳步事件／來源請求不再存在。預設 BGM 固定次序輪播：Sunny City（MintoDog, 80s）、Bright Eyes（tomcat, 66.461s）、Loop Town（Fupi, 118.469s）再回首曲。皆使用既有正式 contest-light 音檔，不新增或選定正式主城歌曲。手選單曲自然循環；切回自動或選不同曲是使用者主動選曲，不因功能進出重播。
- [真 Chromium 自然曲終隔離證據](evidence/audio-natural-browser.json)：86.939秒（未seek／加速／改時鐘）首曲實際decode，進功能1.080s、功能中3.100s，81.916秒自然曲終下一首Bright Eyes 0.360s；返回0.461s同曲同owner，環境音恢復。手選單曲循環、進功能1.030→3.051s原曲前進；切回auto、靜音時間繼續，steps始終0、engineCreates始終1，0 HTTP/JS錯誤。第三曲及完整三曲輪播由Node共享engine定點可控時鐘驗證，並非真瀏覽器等待三首完整時長。
- 人物：舊 render 每幀只要求當前朝向影格，ImageCache.get在新方向尚未loaded時回null；若新方向idle尚未載入，else直接畫小圓點。切換性別亦清 cache。新 SpriteBank 使用 Image.decode 且預解碼目標四向全部16張後原子切換，保留當前全部影格；同時載入中仍畫舊角色；缺幀保留最後有效圖，不畫圓點。兩款最多32張／2 MiB，進出功能不清、離主城dispose。整合初輪瀏覽器發現修改時 ellipse 漏startAngle，已補成七參數並定點複驗。
- 四面行走循環由9 fps按135/112調至約10.85 fps（原位移節奏等比例），人物顯示沿用80px原候選計算、固定鏡頭0.78、不改圖片。中央放射既有8門，135u/s實際離線128/128有向路線（30/60Hz各64）全適法；平均4.39／4.38s，最快1.13／1.12s，最長7.10／7.08s，非實玩時間最低門檻。
- v3隔離保存鍵，僅舊合法radial位置與性別可承接，其餘皆重置正式已定defaults；v3可保存測試選曲與天氣日夜的使用者手動設定。淘汰mixed runtime，不刪原始候選素材及歷史研究。固定80 px、135 u/s、豐富環境、自動日夜/天氣、route快捷、map尋路、門口返回。原公共地圖點按建築尋路並在近門由使用者確認；快捷/主城點門可自動行至入口後進入。
- 測試設定保留男女、manual time/weather、自動日夜／天氣各勾選、BGM自動／三首選曲、music/sfx音量及全域靜音、重置位置與折疊診斷；移除地圖、人物尺寸、密度、音訊模式／腳步、快捷、地圖模式、返回模式等已裁決候選。HUD與沉浸保留，手機測試設定預設折疊。
- 外觀商店和私人住宅同一索引與展示方法；正式住宅40張、造型120主題240男女full art、初始母體沿用既有資料。商店顯示商品、研究定價、購買條件、示意擁有；購買disabled。住宅顯示住宅場景與當前完整立繪、已擁有收藏及隔離試換；不提供購買，無正式存檔。使用同一目錄讀取Promise及當前項目／左右縮圖按需載入，不過度預載全部商品。正式交易、共用資產生命週期與存檔於第6階段接線。[局部實際三視口記錄](evidence/appearance-ui-browser.txt)及[桌機](evidence/appearance-desktop.jpg)、[直向](evidence/appearance-portrait.jpg)、[橫向](evidence/appearance-landscape.jpg)。獨立UI工作線3/3，無JS錯誤、無對話框橫溢。此為隔離實際DOM素材測試，非正式交易驗收。

Node定點 `node --test tests/main-city/*.test.mjs` 14/14；不重跑已結案互動、戰鬥全關或競賽大驗收。正式美術、音效／音樂、數值及存檔權威零變更。素材生成0。
