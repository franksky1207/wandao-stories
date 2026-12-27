// 4B authored visual vocabulary only. No mechanic/target/amount overrides.
export const design01to20 = Object.freeze([
  {
    "id": "01A-I",
    "palette": [
      "#70d8e8"
    ],
    "style": "尺脊銀琺瑯",
    "motif": "尖梭沿刻線掠過，固定折角成對短亮",
    "motifKind": "ruler",
    "tierCue": "直線一擊",
    "decorative": "發射點尺規小粒、光暈、殘影。",
    "description": "起手短尺規刻度，沿實際直線飛出一道尖線；首個合法碰撞以端點短裂與傷害數字提示，投射物消失。",
    "fixtureNote": "不可把整條線瞬時判定成雷鏈；方向由瞄準而非追蹤。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "penetration",
        "geometry": "path",
        "motif": "ruler"
      }
    ]
  },
  {
    "id": "01A-II",
    "palette": [
      "#70d8e8"
    ],
    "style": "尺脊銀琺瑯",
    "motif": "尖梭沿刻線掠過，固定折角成對短亮",
    "motifKind": "ruler",
    "tierCue": "解鎖穿透",
    "decorative": "每個碰點可少量火星，不必逐擊全屏閃。",
    "description": "保留直線與首擊；II解鎖同一穿線彈貫穿，依法保留前進線並在每個實際命中點依序亮短刻，不生新彈。盡射程／到終止才消散。",
    "fixtureNote": "截面碰點非每幀傷，按同彈及序列去重；前階沒有貫穿尾段。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "penetration",
        "geometry": "path",
        "motif": "ruler"
      }
    ]
  },
  {
    "id": "01A-III",
    "palette": [
      "#70d8e8"
    ],
    "style": "尺脊銀琺瑯",
    "motif": "尖梭沿刻線掠過，固定折角成對短亮",
    "motifKind": "ruler",
    "tierCue": "銳角折線切側列",
    "decorative": "尺規輔助格、柔光尾流可取消。",
    "description": "在同一飛彈固定折點以尖銳角尺轉折至側列，折前後的實際線段依序形成，合法穿透點如II。折點不找新靶、不延射程。",
    "fixtureNote": "看成彈射尋敵會誤導；固定角與碰撞順序不可改。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "penetration",
        "geometry": "path",
        "motif": "ruler"
      }
    ]
  },
  {
    "id": "01A-IV",
    "palette": [
      "#70d8e8"
    ],
    "style": "尺脊銀琺瑯",
    "motif": "尖梭沿刻線掠過，固定折角成對短亮",
    "motifKind": "ruler",
    "tierCue": "折返段再穿一遍",
    "decorative": "返程拖尾、兩端光粒。",
    "description": "III折線之後由正式折返段再循另一方向貫穿，視覺用反向箭頭與不同亮暗線序分辨去與返；返段的實際碰撞獨立記錄，完成後尺規收斂。",
    "fixtureNote": "允許正式返段合法重擊，不把III的單彈路徑誤當多根；4倍下兩段仍需方向差。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "penetration",
        "geometry": "path",
        "motif": "ruler"
      },
      {
        "index": 1,
        "kind": "penetration",
        "geometry": "path",
        "motif": "ruler"
      }
    ]
  },
  {
    "id": "01B-I",
    "palette": [
      "#e7a36a"
    ],
    "style": "朱銅遞推印",
    "motif": "底印按同根相疊，重印厚而不散",
    "motifKind": "glyph",
    "tierCue": "落一枚單靶重印",
    "decorative": "刻度章邊框、落墨粒。",
    "description": "目標足下或上方落一枚直達單靶重印，印落／命中同權威事件，消失無外擴。",
    "fixtureNote": "不得把印圖當成區域傷；實際靶非法無落印。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "glyph"
      }
    ]
  },
  {
    "id": "01B-II",
    "palette": [
      "#e7a36a"
    ],
    "style": "朱銅遞推印",
    "motif": "底印按同根相疊，重印厚而不散",
    "motifKind": "glyph",
    "tierCue": "加入下一枚更重的後繼印",
    "decorative": "兩印間輕刻度連線、每印光暈。",
    "description": "同根首印後按預排序加入第二枚較重的後繼印；重擊提示來源一致、有時序區別，印間保留極淡記號僅標示排程而非持傷。",
    "fixtureNote": "原靶倒下後只在預排時依法移交，不因畫面死亡即增加印。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "glyph"
      },
      {
        "index": 1,
        "kind": "direct",
        "geometry": "point",
        "motif": "glyph"
      }
    ]
  },
  {
    "id": "01B-III",
    "palette": [
      "#e7a36a"
    ],
    "style": "朱銅遞推印",
    "motif": "底印按同根相疊，重印厚而不散",
    "motifKind": "glyph",
    "tierCue": "第三印可承接已合法移交的靶",
    "decorative": "細刻點與序列光線。",
    "description": "追加第三印，明確在當前合法移交靶上落印；前靶死亡時舊印淡出，不再連線指向死人，保留前兩印之同根順序。",
    "fixtureNote": "不是自由範圍三靶掃殺，第三印若無靶則不顯示命中。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "glyph"
      },
      {
        "index": 1,
        "kind": "direct",
        "geometry": "point",
        "motif": "glyph"
      },
      {
        "index": 2,
        "kind": "direct",
        "geometry": "point",
        "motif": "glyph"
      }
    ]
  },
  {
    "id": "01B-IV",
    "palette": [
      "#e7a36a"
    ],
    "style": "朱銅遞推印",
    "motif": "底印按同根相疊，重印厚而不散",
    "motifKind": "glyph",
    "tierCue": "終印強化該根前兩次落印已累積的固定專屬傷，不讀別招或全域傷害",
    "decorative": "光刻度把前三個序列視覺連起，但必要機制只強調前兩固定段之關係。",
    "description": "在前三枚依法排程後，末印呈同根收束；用前兩印的固定專屬係數來源提示（非重複讀取實際暴擊／其他招），終印落現合法靶。序列完成即清記號。",
    "fixtureNote": "末印讀取固定內部段值，不讀別技或把先前實傷重算；不因美術放大假造AOE。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "glyph"
      },
      {
        "index": 1,
        "kind": "direct",
        "geometry": "point",
        "motif": "glyph"
      },
      {
        "index": 2,
        "kind": "direct",
        "geometry": "point",
        "motif": "glyph"
      },
      {
        "index": 3,
        "kind": "referenceSegment",
        "geometry": "point",
        "motif": "glyph"
      }
    ]
  },
  {
    "id": "01D",
    "palette": [
      "#9fd9a2"
    ],
    "style": "青銀分證圓規",
    "motif": "合格批次關閉才聚焦單一結算處",
    "motifKind": "ruler",
    "tierCue": "一個可辨識的多靶碰撞結算批次，至少兩個實傷敵，按當前生命上限選一名仍合法的最硬靶，給固定形態的受限分帳傷；不合併同根不同段，原傷不變。",
    "decorative": "印邊銅色小刻度、光點。",
    "description": "同批實際多靶命中後，由淡分格短印收向被選最硬靶，該靶出一枚小圓規形分證與終端追加傷；原技能傷數不改。孤王未構成批次不播；帶兵王合法時才播。",
    "fixtureNote": "只讀實傷且同批完成後才挑一次；分帳為終端，單體根無法假造多靶。",
    "segments": []
  },
  {
    "id": "02A-I",
    "palette": [
      "#e3c5ff"
    ],
    "style": "紫金近星儀",
    "motif": "近軌星核拖橢圓殘絲，出軌改尖銳",
    "motifKind": "orbit",
    "tierCue": "近星起軌即攻，繞行碰觸也有傷",
    "decorative": "星塵、軌邊小點、背景暗細環。",
    "description": "進軌星體先以實際斜掠作起軌攻擊，沿固定環線繞玩家；過軌判定若接觸有效敵才有碰擊光點，軌到期星體淡出。",
    "fixtureNote": "不能每幀撞到即傷；不可新增慢速／保護罩。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "orbitEntry",
        "geometry": "orbit",
        "motif": "orbit"
      },
      {
        "index": 1,
        "kind": "orbitContact",
        "geometry": "orbit",
        "motif": "orbit"
      },
      {
        "index": 2,
        "kind": "orbitContact",
        "geometry": "orbit",
        "motif": "orbit"
      },
      {
        "index": 3,
        "kind": "orbitContact",
        "geometry": "orbit",
        "motif": "orbit"
      },
      {
        "index": 4,
        "kind": "orbitContact",
        "geometry": "orbit",
        "motif": "orbit"
      }
    ]
  },
  {
    "id": "02A-II",
    "palette": [
      "#e3c5ff"
    ],
    "style": "紫金近星儀",
    "motif": "近軌星核拖橢圓殘絲，出軌改尖銳",
    "motifKind": "orbit",
    "tierCue": "過近星點提升單次碰擊基傷",
    "decorative": "近星點細亮弧線、碰點較強短光。",
    "description": "沿用相同起軌、半徑、接觸節點和星體數。近星點過軌提示加重實際碰擊基傷的回饋（強化標示／傷害數字），不增加新彈或碰擊時點。",
    "fixtureNote": "星體運動不因更強碰擊而改快或變多；只有合法礙碰才命中。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "orbitEntry",
        "geometry": "orbit",
        "motif": "orbit"
      },
      {
        "index": 1,
        "kind": "orbitContact",
        "geometry": "orbit",
        "motif": "orbit"
      },
      {
        "index": 2,
        "kind": "orbitContact",
        "geometry": "orbit",
        "motif": "orbit"
      },
      {
        "index": 3,
        "kind": "orbitContact",
        "geometry": "orbit",
        "motif": "orbit"
      },
      {
        "index": 4,
        "kind": "orbitContact",
        "geometry": "orbit",
        "motif": "orbit"
      }
    ]
  },
  {
    "id": "02A-III",
    "palette": [
      "#e3c5ff"
    ],
    "style": "紫金近星儀",
    "motif": "近軌星核拖橢圓殘絲，出軌改尖銳",
    "motifKind": "orbit",
    "tierCue": "星體過遠星點向外甩一發專屬短光",
    "decorative": "遠星刻度粒、短光尾跡。",
    "description": "環上至遠星點時按正式節點朝外甩一次專屬短光；星環繼續其本段生命，短光與星體用細線／不同頭形區別，只有實際碰撞結算。",
    "fixtureNote": "外甩不是增加原生星數、連鎖或追蹤任意遠敵。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "orbitEntry",
        "geometry": "orbit",
        "motif": "orbit"
      },
      {
        "index": 1,
        "kind": "orbitContact",
        "geometry": "orbit",
        "motif": "orbit"
      },
      {
        "index": 2,
        "kind": "orbitContact",
        "geometry": "orbit",
        "motif": "orbit"
      },
      {
        "index": 3,
        "kind": "orbitContact",
        "geometry": "orbit",
        "motif": "orbit"
      },
      {
        "index": 4,
        "kind": "orbitFlare",
        "geometry": "orbit",
        "motif": "orbit"
      },
      {
        "index": 5,
        "kind": "orbitContact",
        "geometry": "orbit",
        "motif": "orbit"
      }
    ]
  },
  {
    "id": "02A-IV",
    "palette": [
      "#e3c5ff"
    ],
    "style": "紫金近星儀",
    "motif": "近軌星核拖橢圓殘絲，出軌改尖銳",
    "motifKind": "orbit",
    "tierCue": "自然解軌朝最近敵放彗尾離場",
    "decorative": "彗尾細星塵、柔光。",
    "description": " III外甩保留；自然解軌時星體脫環朝最近合法敵放出彗尾離場，顯示退出方向和實際射程、有效離場擊後回收。沒有合法靶不得畫成命中。",
    "fixtureNote": "不得把自然解軌等同任意回收／新增射程；不改初生與次數，待驗額外數量以權威實體數。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "orbitEntry",
        "geometry": "orbit",
        "motif": "orbit"
      },
      {
        "index": 1,
        "kind": "orbitContact",
        "geometry": "orbit",
        "motif": "orbit"
      },
      {
        "index": 2,
        "kind": "orbitContact",
        "geometry": "orbit",
        "motif": "orbit"
      },
      {
        "index": 3,
        "kind": "orbitContact",
        "geometry": "orbit",
        "motif": "orbit"
      },
      {
        "index": 4,
        "kind": "orbitFlare",
        "geometry": "orbit",
        "motif": "orbit"
      },
      {
        "index": 5,
        "kind": "orbitContact",
        "geometry": "orbit",
        "motif": "orbit"
      },
      {
        "index": 6,
        "kind": "orbitExit",
        "geometry": "orbit",
        "motif": "orbit"
      }
    ]
  },
  {
    "id": "02D",
    "palette": [
      "#f3a181"
    ],
    "style": "赭金墜星盤",
    "motif": "獨立節拍由上方塌入，中心先亮再散角屑",
    "motifKind": "stone",
    "tierCue": "有合法靶的既有獨立節拍按位置落星，原設計的群碎光與核心直擊照舊。",
    "decorative": "星塵、落星拖影、光暈。",
    "description": "落星於權威作用位置以短星核下落與中心碰撞表示；群碎光只顯示原設計外擴和合法命中點，中心直擊與群碎光層次明確，不經02A玩家星環。 非戰鬥隕晶砂減耗。僅交易／介面回饋，無戰鬥演出。",
    "fixtureNote": "每結算點和目標去重，星碎不再叫星。",
    "segments": []
  },
  {
    "id": "03A-I",
    "palette": [
      "#b7bfd7"
    ],
    "style": "鎳白時差銳刃",
    "motif": "白刃先走、延遲灰色平行冷影後到",
    "motifKind": "blade",
    "tierCue": "斬後回擊",
    "decorative": "淡殘像、墨點、短光。",
    "description": "在鎖定的實際原點作主斬，留細灰刃記號；固定拍差後在原位重現回擊，再一起退場。",
    "fixtureNote": "原敵移走時原位仍是回放點，不能追到移動敵，也不複製敵攻。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "blade"
      },
      {
        "index": 1,
        "kind": "fixedReplay",
        "geometry": "line",
        "motif": "blade"
      }
    ]
  },
  {
    "id": "03A-II",
    "palette": [
      "#b7bfd7"
    ],
    "style": "鎳白時差銳刃",
    "motif": "白刃先走、延遲灰色平行冷影後到",
    "motifKind": "blade",
    "tierCue": "提高主回擊基傷",
    "decorative": "原位殘刃略加亮但不改輪廓面積。",
    "description": "主斬與原位回擊位置／拍差不改，II主回擊基傷提高，以較重命中閃及權威數字表達，不多放一次灰刃。",
    "fixtureNote": "純係數強化不能加延遲段或持續；回擊依原位置實際合法靶。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "blade"
      },
      {
        "index": 1,
        "kind": "fixedReplay",
        "geometry": "line",
        "motif": "blade"
      }
    ]
  },
  {
    "id": "03A-III",
    "palette": [
      "#b7bfd7"
    ],
    "style": "鎳白時差銳刃",
    "motif": "白刃先走、延遲灰色平行冷影後到",
    "motifKind": "blade",
    "tierCue": "原位反向回擊",
    "decorative": "反向殘痕、時間刻度。",
    "description": "沿原位施主斬，拍差後灰刃以反向路徑回擊（用切線頭尾翻轉，不新增一刃），與I/II辨別。",
    "fixtureNote": "反向只改既有一段方向，不增加段數、射程或讓玩家轉身。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "blade"
      },
      {
        "index": 1,
        "kind": "fixedReplay",
        "geometry": "line",
        "motif": "blade"
      }
    ]
  },
  {
    "id": "03A-IV",
    "palette": [
      "#b7bfd7"
    ],
    "style": "鎳白時差銳刃",
    "motif": "白刃先走、延遲灰色平行冷影後到",
    "motifKind": "blade",
    "tierCue": "追加一段逆向橫切",
    "decorative": "橫切殘像、細灰塵。",
    "description": "保留主斬、反向原位回擊，按原排定加入一段逆向横切；用横向短切線與序列標記分辨第三段，最後原點記號清除。",
    "fixtureNote": "不把原位橫切投射成追敵或新施放；避免裝飾變成第二碰撞。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "blade"
      },
      {
        "index": 1,
        "kind": "fixedReplay",
        "geometry": "line",
        "motif": "blade"
      },
      {
        "index": 2,
        "kind": "fixedReplay",
        "geometry": "line",
        "motif": "blade"
      }
    ]
  },
  {
    "id": "03D",
    "palette": [
      "#e5a24f"
    ],
    "style": "黃銅鐘擒輪",
    "motif": "雙缺口鐘環逐拍轉暗，不向敵發光箭",
    "motifKind": "hourglass",
    "tierCue": "獨立選最擠的合法接近帶投時間圓。區內有短緩速，出圈恢復或按共享規則自然消退，不增加攻擊。",
    "decorative": "刻度浮粒與透明淡灰圈內霧。",
    "description": "在合法原區域建立時間圓邊與低頻刻度，真實進圈緩速敵顯示小慢標，出圈或有效期限消退，免控／抗性按權威結果呈現；沒有攻擊、傷害數字或停止時鐘。 非戰鬥定相砂減耗。僅交易／介面回饋，無戰鬥演出。",
    "fixtureNote": "同類慢只取最強，重疊時不堆強度；區不改玩家冷卻、敵絕對停住或遊戲時鐘。",
    "segments": []
  },
  {
    "id": "04A-I",
    "palette": [
      "#76d4c2"
    ],
    "style": "白玉平行門楣",
    "motif": "兩窄門沿平行邊開合，出口方向保留",
    "motifKind": "arch",
    "tierCue": "門轉側擊",
    "decorative": "門框符號、金屬楔微粒。",
    "description": "出發門開啟，劍片進門消失、由既有側門出，連續兩門同記號供辨識；在合法側擊路線上顯示飛刃與實際命中後門合。",
    "fixtureNote": "不得畫直線連穿兩門間全部敵人；門不是對敵位移。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "portal",
        "geometry": "path",
        "motif": "arch"
      }
    ]
  },
  {
    "id": "04A-II",
    "palette": [
      "#76d4c2"
    ],
    "style": "白玉平行門楣",
    "motif": "兩窄門沿平行邊開合，出口方向保留",
    "motifKind": "arch",
    "tierCue": "側擊基傷提高",
    "decorative": "門輪閃亮、出口短尾。",
    "description": "II沿同一對門／側擊路徑，提高側擊基傷；碰擊回饋較沉，不增加門、刀或路程。",
    "fixtureNote": "純數值加強，不要把更亮門畫成第二刀或更大範圍。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "portal",
        "geometry": "path",
        "motif": "arch"
      }
    ]
  },
  {
    "id": "04A-III",
    "palette": [
      "#76d4c2"
    ],
    "style": "白玉平行門楣",
    "motif": "兩窄門沿平行邊開合，出口方向保留",
    "motifKind": "arch",
    "tierCue": "門沿放專屬追加刀",
    "decorative": "門沿小刻痕、追加短光。",
    "description": "同一門路側擊後，門沿按合法追加段釋一枚專屬刀；兩道實體刀路用短長與起點區別，追加刀只從原門沿。",
    "fixtureNote": "追加非基礎投射數、非一枚門再開，不跨射程。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "portal",
        "geometry": "path",
        "motif": "arch"
      },
      {
        "index": 1,
        "kind": "portal",
        "geometry": "path",
        "motif": "arch"
      }
    ]
  },
  {
    "id": "04A-IV",
    "palette": [
      "#76d4c2"
    ],
    "style": "白玉平行門楣",
    "motif": "兩窄門沿平行邊開合，出口方向保留",
    "motifKind": "arch",
    "tierCue": "末端關門軸收斬",
    "decorative": "關門閃光、門框碎粒。",
    "description": "同門側擊與門沿追加刀後，門末端關合沿關門軸收斬，軸線上只按權威收斬合法範圍出現短終端刃，門體消失。",
    "fixtureNote": "不以門面整片當成新傷域或自動再發。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "portal",
        "geometry": "path",
        "motif": "arch"
      },
      {
        "index": 1,
        "kind": "portal",
        "geometry": "path",
        "motif": "arch"
      },
      {
        "index": 2,
        "kind": "portal",
        "geometry": "path",
        "motif": "arch"
      }
    ]
  },
  {
    "id": "04B-I",
    "palette": [
      "#b686ff"
    ],
    "style": "紫黑倒方門",
    "motif": "入口向內抽褶、出口向外吐壓；免移留原點痕",
    "motifKind": "portal",
    "tierCue": "入口實擊及牽移",
    "decorative": "門環、輕扭曲、短拖影。",
    "description": "在實際入口地面出現一圈入口脈衝、按權威命中；顯示合法敵短吸後由有效出口出現，以地面連點／入出輪廓表達位置轉移。免移敵保留原位，只顯示擊中及原點折痕。",
    "fixtureNote": "不移玩家、不跨牆或移出場；圖層依地面位置更新，Boss原位不能假移。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "portal"
      }
    ]
  },
  {
    "id": "04B-II",
    "palette": [
      "#b686ff"
    ],
    "style": "紫黑倒方門",
    "motif": "入口向內抽褶、出口向外吐壓；免移留原點痕",
    "motifKind": "portal",
    "tierCue": "提高入口基傷",
    "decorative": "入口輪廓亮度、吸入薄尾。",
    "description": "II保留入口脈衝、牽移與免移辨識，只提高入口基傷；入口碰擊加重但不增門徑、位移幅度或次數。",
    "fixtureNote": "不因升階而增加額外強制位移或敵數。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "portal"
      }
    ]
  },
  {
    "id": "04B-III",
    "palette": [
      "#b686ff"
    ],
    "style": "紫黑倒方門",
    "motif": "入口向內抽褶、出口向外吐壓；免移留原點痕",
    "motifKind": "portal",
    "tierCue": "出口加入專屬門壓、免移者在原處承受該段",
    "decorative": "兩門間折線、門壓薄光。",
    "description": "III在既有入口實傷牽移後，出口處加入門壓，出口圈以壓縮形態區別入口。免移者於原處承受該合法段，原處表現門壓折痕而非虛構出口移動。",
    "fixtureNote": "出口壓不等於第二次搬移或新門；抗性免位移、不免合法傷。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "portal"
      },
      {
        "index": 1,
        "kind": "exitPressure",
        "geometry": "area",
        "motif": "portal"
      }
    ]
  },
  {
    "id": "04B-IV",
    "palette": [
      "#b686ff"
    ],
    "style": "紫黑倒方門",
    "motif": "入口向內抽褶、出口向外吐壓；免移留原點痕",
    "motifKind": "portal",
    "tierCue": "尾段於出口朝接近軸反推一次可控普通敵",
    "decorative": "尾推氣流、門框餘光。",
    "description": "IV保留入口／出口傷；末段從出口沿接近軸反推一次可控普通敵，顯示實際推出起迄及收門。末段僅控制，不能新增傷害數字；免移保原地。",
    "fixtureNote": "IV候選第三段0%控制，不可畫成爆炸傷；位置以仲裁和合法出口為準。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "portal"
      },
      {
        "index": 1,
        "kind": "exitPressure",
        "geometry": "area",
        "motif": "portal"
      },
      {
        "index": 2,
        "kind": "control",
        "geometry": "point",
        "motif": "portal"
      }
    ]
  },
  {
    "id": "04D",
    "palette": [
      "#badafa"
    ],
    "style": "鉛藍楔片",
    "motif": "從合法出口放出不對稱缺角楔，按實際路折向",
    "motifKind": "blade",
    "tierCue": "04A 原劍片出門或 04B 生成出口壓擊時，另外從該合法出口釋放一枚會側折的實體楔刃；道具楔刃飛向側靶，無旁敵仍按合法原路徑。兩招原段照常。",
    "decorative": "金屬細紋與極短光屑。",
    "description": "沿原合法出口出一枚短互鎖楔形實體投射物，朝合法側靶走側折，無旁敵依原合法路徑；命中出短金屬楔影後消失。原出門與門壓維持，不因道具新增門。",
    "fixtureNote": "起迄合法、原射程不變；同一枚道具楔刃只走一條路，不生成第二道門；不改玩家位置。",
    "segments": []
  },
  {
    "id": "05A-I",
    "palette": [
      "#dfb083"
    ],
    "style": "赭灰抬層岩",
    "motif": "貼地起疊鋸齒板，崩落變扁碎層",
    "motifKind": "stone",
    "tierCue": "單段地脊",
    "decorative": "砂塵、石屑、碎石材質花紋。",
    "description": "地面一條短岩脊由前方沿原軸抬起，顯示地面作用輪廓，合法實擊時岩縫張開、命中短裂；地面恢復，不留下碰撞物。",
    "fixtureNote": "不能把抬岩當抬敵或地圖障礙；05D才依法增加位移。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "stone"
      }
    ]
  },
  {
    "id": "05A-II",
    "palette": [
      "#dfb083"
    ],
    "style": "赭灰抬層岩",
    "motif": "貼地起疊鋸齒板，崩落變扁碎層",
    "motifKind": "stone",
    "tierCue": "中心石柱重擊",
    "decorative": "兩段腳下砂粒、短石柱紋理。",
    "description": "II地脊後中心立柱重擊，按既有中心位置出現明顯短柱與落撞，柱與地脊共用岩材但兩段位置／時間分清。",
    "fixtureNote": "中心重擊按合法段，不由畫面增加攻擊半徑。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "stone"
      },
      {
        "index": 1,
        "kind": "ridgeCenter",
        "geometry": "line",
        "motif": "stone"
      }
    ]
  },
  {
    "id": "05A-III",
    "palette": [
      "#dfb083"
    ],
    "style": "赭灰抬層岩",
    "motif": "貼地起疊鋸齒板，崩落變扁碎層",
    "motifKind": "stone",
    "tierCue": "左右錯步再破土",
    "decorative": "砂塵連續、岩棱邊。",
    "description": "III地脊中心之後按原排定左右錯步升岩，實際段落與方向交替顯示，不把左右整片同時變成新AOE。",
    "fixtureNote": "位置／段數皆權威，不藉高倍改為一個等大覆蓋傷。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "stone"
      },
      {
        "index": 1,
        "kind": "ridgeCenter",
        "geometry": "line",
        "motif": "stone"
      },
      {
        "index": 2,
        "kind": "ridgeCenter",
        "geometry": "line",
        "motif": "stone"
      }
    ]
  },
  {
    "id": "05A-IV",
    "palette": [
      "#dfb083"
    ],
    "style": "赭灰抬層岩",
    "motif": "貼地起疊鋸齒板，崩落變扁碎層",
    "motifKind": "stone",
    "tierCue": "收束為前端崩塌",
    "decorative": "崩石碎粒、落塵影。",
    "description": "IV保留左右逐節推進，前端按既有軸收束崩落，崩落地面圈與實際終端傷清楚；全部岩體回收。",
    "fixtureNote": "末段不是固定岩牆、擊退或阻路；與23A自中心造拱區別。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "stone"
      },
      {
        "index": 1,
        "kind": "ridgeCenter",
        "geometry": "line",
        "motif": "stone"
      },
      {
        "index": 2,
        "kind": "ridgeCenter",
        "geometry": "line",
        "motif": "stone"
      },
      {
        "index": 3,
        "kind": "ridgeCollapse",
        "geometry": "area",
        "motif": "stone"
      }
    ]
  },
  {
    "id": "05D",
    "palette": [
      "#eec598"
    ],
    "style": "砂褐腳刻石",
    "motif": "僅合法抬升處現雙層地刻，位移用實際落點",
    "motifKind": "stone",
    "tierCue": "岩脊既有有效破土撞擊對合法普通敵增加一次短抬升與落點位移。不需等最後崩塌，不新增二次岩傷，免疫者保留原傷。",
    "decorative": "腳下砂塵、足印短紋。",
    "description": "原地脊命中照播；合法位移者實際身位、地影、抬升、落地依仲裁位置表示，免移不抬，照留原岩傷；落地不再補傷。 非戰鬥岩芯鋼減耗。僅交易／介面回饋，無戰鬥演出。",
    "fixtureNote": "位移經共用抗性；不能打浮空永久連段或在動畫每格反覆碰撞，落回現有合格地面。",
    "segments": []
  },
  {
    "id": "06A-I",
    "palette": [
      "#62cde1"
    ],
    "style": "深水雙潮銅",
    "motif": "薄水緣先收回，返浪寬緣反向亮",
    "motifKind": "water",
    "tierCue": "牽引與浪刃",
    "decorative": "浪花粒、泡沫、潮影。",
    "description": "以向心雙水緣標明牽聚目標和原定潮中心；顯示實際位移由原點到合法點，隨後浪刃實擊與命中，水緣退去。免移者留原位。",
    "fixtureNote": "不要把牽引路徑畫成每幀傷；免移者不能被潮線假拉。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "drawWave",
        "geometry": "area",
        "motif": "water"
      }
    ]
  },
  {
    "id": "06A-II",
    "palette": [
      "#62cde1"
    ],
    "style": "深水雙潮銅",
    "motif": "薄水緣先收回，返浪寬緣反向亮",
    "motifKind": "water",
    "tierCue": "解鎖回推後浪",
    "decorative": "前後浪尾霧、泡沫。",
    "description": "II前浪與合法牽引後依既定回推後浪，沿相反波向推展；回波是否實際移位依權威結果而非動畫想像，保留合法傷提示。",
    "fixtureNote": "正式文案II回推後浪，舊研究候選控制效果只明列初牽，需後續幾何原型和權威事件確認，不新增推判。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "drawWave",
        "geometry": "area",
        "motif": "water"
      },
      {
        "index": 1,
        "kind": "returnWave",
        "geometry": "area",
        "motif": "water"
      }
    ]
  },
  {
    "id": "06A-III",
    "palette": [
      "#62cde1"
    ],
    "style": "深水雙潮銅",
    "motif": "薄水緣先收回，返浪寬緣反向亮",
    "motifKind": "water",
    "tierCue": "增加中心沖刷一段",
    "decorative": "中心水花、短細白紋。",
    "description": "III原來兩波後新增中心沖刷段，潮心內以明確的集中水線及合法命中區呈現，不加外圍新浪。",
    "fixtureNote": "沖刷是正式中心一段非未知頻率水柱；不累加位移。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "drawWave",
        "geometry": "area",
        "motif": "water"
      },
      {
        "index": 1,
        "kind": "returnWave",
        "geometry": "area",
        "motif": "water"
      },
      {
        "index": 2,
        "kind": "waveCenter",
        "geometry": "area",
        "motif": "water"
      }
    ]
  },
  {
    "id": "06A-IV",
    "palette": [
      "#62cde1"
    ],
    "style": "深水雙潮銅",
    "motif": "薄水緣先收回，返浪寬緣反向亮",
    "motifKind": "water",
    "tierCue": "末潮反捲成弧切",
    "decorative": "末浪較薄的飛水拖尾、環外水霧。",
    "description": "IV前浪、回波及中心段後，末潮反捲成清楚弧切；合法推出以地面真實軌跡同步，免控仍承受原傷但不滑移，終結後潮退。",
    "fixtureNote": "不可把末潮再召新潮、重發進場或把免移王推出。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "drawWave",
        "geometry": "area",
        "motif": "water"
      },
      {
        "index": 1,
        "kind": "returnWave",
        "geometry": "area",
        "motif": "water"
      },
      {
        "index": 2,
        "kind": "waveCenter",
        "geometry": "area",
        "motif": "water"
      },
      {
        "index": 3,
        "kind": "returnWave",
        "geometry": "area",
        "motif": "water"
      }
    ]
  },
  {
    "id": "06D",
    "palette": [
      "#94f2d4"
    ],
    "style": "翠潮空心浮標",
    "motif": "實際聚撞才由兩弧合成一圈水珠",
    "motifKind": "water",
    "tierCue": "在原有合法位移結算點直接檢查是否同區會合，以潮心聚撞傷及近鄰；沒有有效相撞就沒有撞擊，原回潮仍全效。",
    "decorative": "浮筒紅白小印、水泡。",
    "description": "在權威聚撞潮心位置打一記短水壓，合法相撞及近鄰實傷點以小水環和命中短閃展示；未形成會合，不在水緣上畫撞擊，也不另推敵。孤王可能無觸發。 非戰鬥耐蝕鹽減耗。僅交易／介面回饋，無戰鬥演出。",
    "fixtureNote": "查詢同次潮位的終點候選，非逐幀兩兩物理；碰撞傷不再推出敵或重開潮。",
    "segments": []
  },
  {
    "id": "07A-I",
    "palette": [
      "#b2e7ff"
    ],
    "style": "白藍折枝雷",
    "motif": "只沿實際跳點分節放電，回束較粗",
    "motifKind": "lightning",
    "tierCue": "首雷直接命中並跳一次",
    "decorative": "分枝細電絲、微光。",
    "description": "首靶即時細雷命中，若有唯一合格近鄰再畫短分節跳雷與實傷；孤敵只首擊，沒有虛構第二跳。",
    "fixtureNote": "不是按牆反射，沒有可用鄰靶時無跳線。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "chain",
        "geometry": "path",
        "motif": "lightning"
      }
    ]
  },
  {
    "id": "07A-II",
    "palette": [
      "#b2e7ff"
    ],
    "style": "白藍折枝雷",
    "motif": "只沿實際跳點分節放電，回束較粗",
    "motifKind": "lightning",
    "tierCue": "解鎖額外合法跳段",
    "decorative": "連線邊緣閃電枝、極短尾光。",
    "description": "II增加額外合法跳段，鏈上依真實靶清單依次點亮，每靶同根只出現規格允許的一次，停止即回收。",
    "fixtureNote": "不把圖上的電枝算成子彈或多靶；不可把畫面漏線當漏判。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "chain",
        "geometry": "path",
        "motif": "lightning"
      }
    ]
  },
  {
    "id": "07A-III",
    "palette": [
      "#b2e7ff"
    ],
    "style": "白藍折枝雷",
    "motif": "只沿實際跳點分節放電，回束較粗",
    "motifKind": "lightning",
    "tierCue": "已命中的最後一個支點留一次延時地雷印，不再發新閃電",
    "decorative": "支點餘電細印、地雷印小火星。",
    "description": "III保留合法首雷／跳雷；最後已命中支點留下定時地雷印，按正式延時只發一次地面命中，絕不再生新閃電鏈。",
    "fixtureNote": "孤敵末支點的有效事件依權威，不憑效果造鄰靶。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "chain",
        "geometry": "path",
        "motif": "lightning"
      },
      {
        "index": 1,
        "kind": "chainMark",
        "geometry": "point",
        "motif": "lightning"
      }
    ]
  },
  {
    "id": "07A-IV",
    "palette": [
      "#b2e7ff"
    ],
    "style": "白藍折枝雷",
    "motif": "只沿實際跳點分節放電，回束較粗",
    "motifKind": "lightning",
    "tierCue": "終端向首靶回一記集中回雷，無鄰靶時首靶仍吃回雷",
    "decorative": "末點與首點餘電拖絲。",
    "description": "IV原鏈＋末點印後，終端回首靶集中雷；以同根返向粗束或短首點雷擊表現返首，孤王無鄰亦按合法回雷呈現，不重畫虛假跳段。",
    "fixtureNote": "回首只一次終端，不觸發新鏈；首靶非法則不畫假傷。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "chain",
        "geometry": "path",
        "motif": "lightning"
      },
      {
        "index": 1,
        "kind": "chainMark",
        "geometry": "point",
        "motif": "lightning"
      },
      {
        "index": 2,
        "kind": "returnChain",
        "geometry": "path",
        "motif": "lightning"
      }
    ]
  },
  {
    "id": "07B-I",
    "palette": [
      "#a7dcff"
    ],
    "style": "粉青六瓣冰",
    "motif": "低霧貼地，凍結與免控分用閉晶及落冰",
    "motifKind": "frost",
    "tierCue": "冷域固定頻率實傷，首拍可凍合法普通敵",
    "decorative": "霧、雪粒、冰面材質細節。",
    "description": "密點腳底冷域圈及頭頂降雹，首雹按命中亮冰粒；合法凍住者有薄冰狀態標，免凍者僅落雹傷／免控回饋；域內按固定節點亮短冷擊，期限到消失。",
    "fixtureNote": "不把雲霧造成遮擋血條，不每幀傷或後續每跳重凍；真實狀態才附冰。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "freezeImpact",
        "geometry": "area",
        "motif": "frost"
      },
      {
        "index": 1,
        "kind": "dot",
        "geometry": "point",
        "motif": "frost"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "point",
        "motif": "frost"
      },
      {
        "index": 3,
        "kind": "dot",
        "geometry": "point",
        "motif": "frost"
      }
    ]
  },
  {
    "id": "07B-II",
    "palette": [
      "#a7dcff"
    ],
    "style": "粉青六瓣冰",
    "motif": "低霧貼地，凍結與免控分用閉晶及落冰",
    "motifKind": "frost",
    "tierCue": "加重首拍冰雹",
    "decorative": "首雹落地短高光。",
    "description": "II沿同冷域、同凍控及頻率，首雹基傷提高，首雹命中短強回饋；不增加凍結時間、範圍或新雹波。",
    "fixtureNote": "純首拍傷值提高，不能強化控制、續期或假凍。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "freezeImpact",
        "geometry": "area",
        "motif": "frost"
      },
      {
        "index": 1,
        "kind": "dot",
        "geometry": "point",
        "motif": "frost"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "point",
        "motif": "frost"
      },
      {
        "index": 3,
        "kind": "dot",
        "geometry": "point",
        "motif": "frost"
      }
    ]
  },
  {
    "id": "07B-III",
    "palette": [
      "#a7dcff"
    ],
    "style": "粉青六瓣冰",
    "motif": "低霧貼地，凍結與免控分用閉晶及落冰",
    "motifKind": "frost",
    "tierCue": "凍結解除時可碎冰一次、免凍者在原排定點成為冰雹碎擊",
    "decorative": "碎冰星、淺霧尾。",
    "description": "III維持首雹與冷域；合法凍結解除時一次碎冰實擊，顯示實際狀態解除及碎裂。免凍者在原排定點按規格成冰雹碎擊、無冰封狀態；不重貼凍。",
    "fixtureNote": "凍結解除非擊殺鏈，不由畫面冰塊消失自行新增傷。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "freezeImpact",
        "geometry": "area",
        "motif": "frost"
      },
      {
        "index": 1,
        "kind": "dot",
        "geometry": "point",
        "motif": "frost"
      },
      {
        "index": 2,
        "kind": "shatter",
        "geometry": "area",
        "motif": "frost"
      },
      {
        "index": 3,
        "kind": "dot",
        "geometry": "point",
        "motif": "frost"
      },
      {
        "index": 4,
        "kind": "dot",
        "geometry": "point",
        "motif": "frost"
      }
    ]
  },
  {
    "id": "07B-IV",
    "palette": [
      "#a7dcff"
    ],
    "style": "粉青六瓣冰",
    "motif": "低霧貼地，凍結與免控分用閉晶及落冰",
    "motifKind": "frost",
    "tierCue": "末段合成雪崩推落，免推仍吃傷",
    "decorative": "雪崩細粉、冷煙，群密可完全省略。",
    "description": "IV保留雹域與解除碎裂；末段雪崩按原域合法末波朝推出方向卷過，普通敵依法推離、免推只傷。域圈及霜狀態依正式終止釋放。",
    "fixtureNote": "免控Boss以合法傷或免位移回饋，不假停招也不永久凍。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "freezeImpact",
        "geometry": "area",
        "motif": "frost"
      },
      {
        "index": 1,
        "kind": "dot",
        "geometry": "point",
        "motif": "frost"
      },
      {
        "index": 2,
        "kind": "shatter",
        "geometry": "area",
        "motif": "frost"
      },
      {
        "index": 3,
        "kind": "dot",
        "geometry": "point",
        "motif": "frost"
      },
      {
        "index": 4,
        "kind": "dot",
        "geometry": "point",
        "motif": "frost"
      },
      {
        "index": 5,
        "kind": "endingShatter",
        "geometry": "area",
        "motif": "frost"
      }
    ]
  },
  {
    "id": "07D",
    "palette": [
      "#ffc275"
    ],
    "style": "琥珀編電袋",
    "motif": "單層焦點沿編紋規律閃，刷新不疊環",
    "motifKind": "thread",
    "tierCue": "07A 的正常雷傷與 07B 的正常冰雹均直接附著固定節拍電灼；同靶同件刷新，不把兩技疊成兩套。被凍與否不影響。",
    "decorative": "細電火粒、微光。",
    "description": "合法雷傷、雹傷後在靶身側顯小電灼記號；同一靶單一槽刷新或期限消退，跳傷以權威tick小亮及數字，並非雷鏈、凍結或蝕傷多層。",
    "fixtureNote": "電灼只傷，不引雷鏈或再次凍結；不每跳觸發其他道具。",
    "segments": []
  },
  {
    "id": "08A-I",
    "palette": [
      "#ecacd8"
    ],
    "style": "粉紫鏡稜玻璃",
    "motif": "短白鏡閃標出口，折後用偏光帶",
    "motifKind": "crystal",
    "tierCue": "正面一束",
    "decorative": "光暈、微粒。",
    "description": "正面瞬達一束由玩家射至合法幾何終點，按真實碰撞區顯示短主線，命中點亮後散掉，無飛行延遲。",
    "fixtureNote": "不是飛行投射物，不能以動畫速度使傷延遲。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "crystal"
      }
    ]
  },
  {
    "id": "08A-II",
    "palette": [
      "#ecacd8"
    ],
    "style": "粉紫鏡稜玻璃",
    "motif": "短白鏡閃標出口，折後用偏光帶",
    "motifKind": "crystal",
    "tierCue": "鏡點補側束",
    "decorative": "鏡面亮弧、輔助反光粉。",
    "description": "II主束後於既有鏡點補一側束；小鏡面幾何指示出口，兩束實際方向、終點及有無命中清楚，無虛構轉移敵。",
    "fixtureNote": "不把鏡點當可移敵門，沒有逐像素反射或跨合法距離。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "crystal"
      },
      {
        "index": 1,
        "kind": "splitSide",
        "geometry": "path",
        "motif": "crystal"
      }
    ]
  },
  {
    "id": "08A-III",
    "palette": [
      "#ecacd8"
    ],
    "style": "粉紫鏡稜玻璃",
    "motif": "短白鏡閃標出口，折後用偏光帶",
    "motifKind": "crystal",
    "tierCue": "反光面出反向切線",
    "decorative": "反射面短光斑。",
    "description": "III保留主、側束，反射面按原幾何出反向切線，以清楚鏡面法向和切線方向區別旁束，而非第三條自動雷跳。",
    "fixtureNote": "反向線依原幾何，無任意追敵或鏡面障礙碰撞。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "crystal"
      },
      {
        "index": 1,
        "kind": "splitSide",
        "geometry": "path",
        "motif": "crystal"
      },
      {
        "index": 2,
        "kind": "refraction",
        "geometry": "path",
        "motif": "crystal"
      }
    ]
  },
  {
    "id": "08A-IV",
    "palette": [
      "#ecacd8"
    ],
    "style": "粉紫鏡稜玻璃",
    "motif": "短白鏡閃標出口，折後用偏光帶",
    "motifKind": "crystal",
    "tierCue": "鏡碎釋光刀",
    "decorative": "鏡屑、放射光暈。",
    "description": "IV沿前三種線段後，鏡碎於既定點釋合法光刀終段，顯示碎鏡輪廓、刀線實際作用與命中；自然終止不剩碰撞鏡。",
    "fixtureNote": "鏡屑只是裝飾，終端刀段依權威，不將所有碎片當額外傷。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "crystal"
      },
      {
        "index": 1,
        "kind": "splitSide",
        "geometry": "path",
        "motif": "crystal"
      },
      {
        "index": 2,
        "kind": "refraction",
        "geometry": "path",
        "motif": "crystal"
      },
      {
        "index": 3,
        "kind": "endingLight",
        "geometry": "line",
        "motif": "crystal"
      }
    ]
  },
  {
    "id": "08D",
    "palette": [
      "#7ad5b5"
    ],
    "style": "青瓷照隙鏡",
    "motif": "靶側亮不閉合小角框，刷新不加疊",
    "motifKind": "frame",
    "tierCue": "任一學院玩家直接命中附短易傷，後續合法主動直擊、原生召物直接攻擊和原生持傷可受同一短窗加成；只取有效破綻強度，重複命中刷新但不加層，開窗首擊不回頭增傷。",
    "decorative": "鏡面柔亮弧，刷新不必新特效。",
    "description": "首次原生直擊在靶表面留下亮弧弱點細鏡痕，刷新只續標記期限；按後續合法命中既有傷害顯示（可輔小弱點記號），到期移除，不畫新的傷束或道具第五階。 非戰鬥偏光片減耗。僅交易／介面回饋，無戰鬥演出。",
    "fixtureNote": "同類單槽；派生攻擊只用來源已落定的數值映射，不重吃易傷；複製不攜標記。",
    "segments": []
  },
  {
    "id": "09A-I",
    "palette": [
      "#82f4cb"
    ],
    "style": "白釉茶綠救護",
    "motif": "實回復才向上放回升短光，滿血無幻影",
    "motifKind": "medical",
    "tierCue": "真即療",
    "decorative": "細光粒、輕十字或醫用線條。",
    "description": "玩家自身綠白短回升脈衝，同有效療段生命條與回復數字同步，回復環迅速淡出；沒有攻擊路徑或靶。",
    "fixtureNote": "滿血或致死絕不可演出假療，不以粒子數表示傷害或護盾。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "heal",
        "geometry": "point",
        "motif": "medical"
      }
    ]
  },
  {
    "id": "09A-II",
    "palette": [
      "#82f4cb"
    ],
    "style": "白釉茶綠救護",
    "motif": "實回復才向上放回升短光，滿血無幻影",
    "motifKind": "medical",
    "tierCue": "增加治療量",
    "decorative": "回升亮線、柔光。",
    "description": "II仍單段即療，加回復量以生命條真變動與較重回升脈衝呈現，不增加療段、覆蓋區域或恢復持續。",
    "fixtureNote": "純療值提升，溢出不儲存，不得使生命條超限。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "heal",
        "geometry": "point",
        "motif": "medical"
      }
    ]
  },
  {
    "id": "09A-III",
    "palette": [
      "#82f4cb"
    ],
    "style": "白釉茶綠救護",
    "motif": "實回復才向上放回升短光，滿血無幻影",
    "motifKind": "medical",
    "tierCue": "同次獨立第二療段",
    "decorative": "兩脈間呼吸小光。",
    "description": "III同次預定兩個獨立療段，第一脈衝後保留短標記，第二在權威時點若仍活欠血才顯示下一筆有效回升；再回收。",
    "fixtureNote": "第二段不可救致死或滿血再療出護盾，不能變成兩次施放。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "heal",
        "geometry": "point",
        "motif": "medical"
      },
      {
        "index": 1,
        "kind": "heal",
        "geometry": "point",
        "motif": "medical"
      }
    ]
  },
  {
    "id": "09A-IV",
    "palette": [
      "#82f4cb"
    ],
    "style": "白釉茶綠救護",
    "motif": "實回復才向上放回升短光，滿血無幻影",
    "motifKind": "medical",
    "tierCue": "強化第二段回復、缺口不足不溢補",
    "decorative": "第二段細光暈、醫療印記。",
    "description": "IV保持兩段及合法時序，第二療段回復加強；用實際生命變動與第二次較重綠白脈衝區別，無缺口則不畫虛療。",
    "fixtureNote": "不把第二次療量提高誤成更多段或溢補／新攻擊。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "heal",
        "geometry": "point",
        "motif": "medical"
      },
      {
        "index": 1,
        "kind": "heal",
        "geometry": "point",
        "motif": "medical"
      }
    ]
  },
  {
    "id": "09B-I",
    "palette": [
      "#b4e9f9"
    ],
    "style": "冷瓷外科光刀",
    "motif": "細直白刀線與交點短閃，減低外散暈",
    "motifKind": "blade",
    "tierCue": "單次高精度切割",
    "decorative": "細刀鋒亮點。",
    "description": "在最高當前HP靶身上直接出一線白色精切，命中點短閃即收回；無穿行彈、地面圈或波及他人。",
    "fixtureNote": "單靶直接技，實際HP而非最大HP選靶。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "blade"
      }
    ]
  },
  {
    "id": "09B-II",
    "palette": [
      "#b4e9f9"
    ],
    "style": "冷瓷外科光刀",
    "motif": "細直白刀線與交點短閃，減低外散暈",
    "motifKind": "blade",
    "tierCue": "提升核心傷",
    "decorative": "切點細白光。",
    "description": "II保持同靶單線切割，核心傷提升，實擊點與數字回饋較重；無額外切割或擴展刀面。",
    "fixtureNote": "純主傷強化不能擴範圍或變多靶。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "blade"
      }
    ]
  },
  {
    "id": "09B-III",
    "palette": [
      "#b4e9f9"
    ],
    "style": "冷瓷外科光刀",
    "motif": "細直白刀線與交點短閃，減低外散暈",
    "motifKind": "blade",
    "tierCue": "同靶追加垂直切",
    "decorative": "短切殘線。",
    "description": "III於同一仍合法靶上追加一道垂直精切，前後方向形成簡潔交叉輔助辨識，但兩段分時命中，前靶非法則無假次傷。",
    "fixtureNote": "追加不能移交另一靶或當成區域攻擊。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "blade"
      },
      {
        "index": 1,
        "kind": "sameTarget",
        "geometry": "point",
        "motif": "blade"
      }
    ]
  },
  {
    "id": "09B-IV",
    "palette": [
      "#b4e9f9"
    ],
    "style": "冷瓷外科光刀",
    "motif": "細直白刀線與交點短閃，減低外散暈",
    "motifKind": "blade",
    "tierCue": "交叉刀面收中心手術擊",
    "decorative": "交點細醫療幾何章。",
    "description": "IV在原主切、追加垂直切後，以兩切交點作終端手術擊，中心短收束表現同靶合法額外段，全部線退去。",
    "fixtureNote": "不讓交錯刀線形成額外區域判定；不讀治療或道具額外傷作第二靶。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "blade"
      },
      {
        "index": 1,
        "kind": "sameTarget",
        "geometry": "point",
        "motif": "blade"
      },
      {
        "index": 2,
        "kind": "sameTarget",
        "geometry": "point",
        "motif": "blade"
      }
    ]
  },
  {
    "id": "09D",
    "palette": [
      "#f19e88"
    ],
    "style": "紅藍珐瑯救牌",
    "motif": "越線且生還才翻牌，亮後立即收回",
    "motifKind": "medical",
    "tierCue": "承受實傷後首次從急救線上跌至線下且尚存活，即回復一筆明確生命；再次越線才是新的急救事件，不維持低血自動連抽。",
    "decorative": "短心跳線、牌面高光。",
    "description": "真跨線時，玩家自身短紅藍翻牌辨識道具急救，緊接有效生命回升；未實扣、未跨線、仍維持低血、致死無翻牌與假療。只在新的合法跨線再播。",
    "fixtureNote": "共用治療上限、複合承傷同一事件只判一次；急救本身不得開新一輪。",
    "segments": []
  },
  {
    "id": "10A-I",
    "palette": [
      "#f4a873"
    ],
    "style": "橘皮伴獸爪",
    "motif": "矮長奔影以實際召物位置前進，爪短回勾",
    "motifKind": "beast",
    "tierCue": "召獸追咬",
    "decorative": "毛流、足塵、細爪痕。",
    "description": "召獸由實際出生點顯橙色奔跑獸影；追最近可及靶，按實際路徑、時間及咬擊事件表現咬動、短爪牙命中，生命期到回收。",
    "fixtureNote": "視覺追蹤用權威位置，無穿過合法邊界或額外AOE；召獸數只依合法原生數量。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "summon",
        "geometry": "summon",
        "motif": "beast"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "beast"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "beast"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "beast"
      }
    ]
  },
  {
    "id": "10A-II",
    "palette": [
      "#f4a873"
    ],
    "style": "橘皮伴獸爪",
    "motif": "矮長奔影以實際召物位置前進，爪短回勾",
    "motifKind": "beast",
    "tierCue": "回守路上掃近敵",
    "decorative": "橙色回爪短拖尾。",
    "description": "II原召獸追咬後沿實際回守路徑掃近敵，用低弧爪痕提示回掃段；回程實際碰撞及終了依權威，非每步傷。",
    "fixtureNote": "回守掃是原定追加，不吃召攻速多生一套回掃。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "summon",
        "geometry": "summon",
        "motif": "beast"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "beast"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "beast"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "beast"
      },
      {
        "index": 4,
        "kind": "summonSweep",
        "geometry": "cone",
        "motif": "beast"
      }
    ]
  },
  {
    "id": "10A-III",
    "palette": [
      "#f4a873"
    ],
    "style": "橘皮伴獸爪",
    "motif": "矮長奔影以實際召物位置前進，爪短回勾",
    "motifKind": "beast",
    "tierCue": "躍過前列撲擊",
    "decorative": "空中短爪影、落點塵。",
    "description": "III原回掃後加入躍過前列合法撲擊；顯示實際獸移位軌跡、地面投影及撲擊落點脈衝，非遠程自由追擊。",
    "fixtureNote": "躍過不是新召獸、瞬移無限越界或阻攔敵人。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "summon",
        "geometry": "summon",
        "motif": "beast"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "beast"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "beast"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "beast"
      },
      {
        "index": 4,
        "kind": "summonSweep",
        "geometry": "cone",
        "motif": "beast"
      },
      {
        "index": 5,
        "kind": "summonPounce",
        "geometry": "area",
        "motif": "beast"
      }
    ]
  },
  {
    "id": "10A-IV",
    "palette": [
      "#f4a873"
    ],
    "style": "橘皮伴獸爪",
    "motif": "矮長奔影以實際召物位置前進，爪短回勾",
    "motifKind": "beast",
    "tierCue": "退場返巢追加爪痕",
    "decorative": "歸巢尾光、殘影。",
    "description": "IV保留追咬、回掃、躍撲，退場返巢依原招留下追加爪痕終端，逐真實命中點顯示短痕，完成即回收獸影及投影。",
    "fixtureNote": "退場不能觸發新召喚；10D只讀真咬擊S，退場P與道具爪影不得重開。；以權威事件、實際軌跡及結果播出，無有效靶、未中、免控之差異不得假造。裝飾可降級，判定不能降級。",
    "segments": [
      {
        "index": 0,
        "kind": "summon",
        "geometry": "summon",
        "motif": "beast"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "beast"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "beast"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "beast"
      },
      {
        "index": 4,
        "kind": "summonSweep",
        "geometry": "cone",
        "motif": "beast"
      },
      {
        "index": 5,
        "kind": "summonPounce",
        "geometry": "area",
        "motif": "beast"
      },
      {
        "index": 6,
        "kind": "summonExit",
        "geometry": "summon",
        "motif": "beast"
      }
    ]
  },
  {
    "id": "10D",
    "palette": [
      "#dcbc86"
    ],
    "style": "骨白狩哨側爪",
    "motif": "細椭聲齒收攏成一片爪影，按合法側路",
    "motifKind": "sound",
    "tierCue": "伴獸自己的有效咬擊直接扔單道爪影向合法鄰敵；只剩王時爪影從側邊補擊原靶，原獸擊照常。",
    "decorative": "短橙尾／爪光粒。",
    "description": "原伴獸真咬後從有效咬點放單道爪影，軌跡指向合法鄰靶；孤王則側補原靶；按實際碰撞回饋短爪終端，不要求預留爪痕。退場與原回掃不造額外爪。 非戰鬥幻獸鱗減耗。僅交易／介面回饋，無戰鬥演出。",
    "fixtureNote": "獸原生每筆有效咬擊各可一次，不吃爪影、退場痕或別召物；測試堆召攻速時成本。",
    "segments": []
  },
  {
    "id": "11A-I",
    "palette": [
      "#acda72"
    ],
    "style": "苔綠孢籽絲",
    "motif": "先黏小點，後隨實際段切分亮點",
    "motifKind": "spore",
    "tierCue": "孢核直傷＋固定跳傷",
    "decorative": "可減飄散微孢與菌絲末端亮屑。",
    "description": "由合法近敵接觸點打孢核，命中後在宿主身上留菌絲標記；只於權威固定跳傷點脈動，期限自然消退；Ⅰ為孢核及持傷。 美術語彙：菌絲孢核：半透明青苔、菌脈與孢種，不做地面毒池。",
    "fixtureNote": "勿將未打中的孢核畫成已接種；標記跟宿主，不留可傷地面。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "spore"
      },
      {
        "index": 1,
        "kind": "dot",
        "geometry": "point",
        "motif": "spore"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "point",
        "motif": "spore"
      },
      {
        "index": 3,
        "kind": "dot",
        "geometry": "point",
        "motif": "spore"
      }
    ]
  },
  {
    "id": "11A-II",
    "palette": [
      "#acda72"
    ],
    "style": "苔綠孢籽絲",
    "motif": "先黏小點，後隨實際段切分亮點",
    "motifKind": "spore",
    "tierCue": "加強孢核基傷",
    "decorative": "可減主核爆散短屑。",
    "description": "保持Ⅰ孢核與固定跳傷，Ⅱ僅孢核基傷提高；命中核心更厚實、傷害數字照真值，絕不增加跳傷次數或面積。 美術語彙：菌絲孢核：半透明青苔、菌脈與孢種，不做地面毒池。",
    "fixtureNote": "孢核變強不代表持傷增頻或新增宿主。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "spore"
      },
      {
        "index": 1,
        "kind": "dot",
        "geometry": "point",
        "motif": "spore"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "point",
        "motif": "spore"
      },
      {
        "index": 3,
        "kind": "dot",
        "geometry": "point",
        "motif": "spore"
      }
    ]
  },
  {
    "id": "11A-III",
    "palette": [
      "#acda72"
    ],
    "style": "苔綠孢籽絲",
    "motif": "先黏小點，後隨實際段切分亮點",
    "motifKind": "spore",
    "tierCue": "一次有界移植",
    "decorative": "橋上可減細粒與分叉。",
    "description": "ⅠⅡ效果仍在；權威固定移植節點發現一合法鄰靶時，用唯一菌絲短橋由原宿主移植至鄰敵，清楚標出接種生效位置；不需等死亡。 美術語彙：菌絲孢核：半透明青苔、菌脈與孢種，不做地面毒池。",
    "fixtureNote": "一次有界移植，不反覆跨宿主或複製剩餘次數；無合法鄰靶不畫橋。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "spore"
      },
      {
        "index": 1,
        "kind": "dot",
        "geometry": "point",
        "motif": "spore"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "point",
        "motif": "spore"
      },
      {
        "index": 3,
        "kind": "dotTransfer",
        "geometry": "point",
        "motif": "spore"
      },
      {
        "index": 4,
        "kind": "dot",
        "geometry": "point",
        "motif": "spore"
      },
      {
        "index": 5,
        "kind": "dotTransfer",
        "geometry": "point",
        "motif": "spore"
      },
      {
        "index": 6,
        "kind": "dotTransfer",
        "geometry": "point",
        "motif": "spore"
      }
    ]
  },
  {
    "id": "11A-IV",
    "palette": [
      "#acda72"
    ],
    "style": "苔綠孢籽絲",
    "motif": "先黏小點，後隨實際段切分亮點",
    "motifKind": "spore",
    "tierCue": "移植點釋放同根短孢潮，沒有鄰敵就保留原靶孢潮",
    "decorative": "可減潮外飄霧、散點。",
    "description": "保持既有孢核及跳傷與合法移植；Ⅳ追加同根短孢潮在移植點釋放；無鄰靶則原宿主釋潮。顯示短作用區與實際命中再收束，不把孢潮畫成永續雲。 美術語彙：菌絲孢核：半透明青苔、菌脈與孢種，不做地面毒池。",
    "fixtureNote": "無鄰靶不能空畫鄰敵；每一短潮同根不創造額外接種。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "spore"
      },
      {
        "index": 1,
        "kind": "dot",
        "geometry": "point",
        "motif": "spore"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "point",
        "motif": "spore"
      },
      {
        "index": 3,
        "kind": "dotTransfer",
        "geometry": "point",
        "motif": "spore"
      },
      {
        "index": 4,
        "kind": "dot",
        "geometry": "point",
        "motif": "spore"
      },
      {
        "index": 5,
        "kind": "dotTransfer",
        "geometry": "point",
        "motif": "spore"
      },
      {
        "index": 6,
        "kind": "sporeBurst",
        "geometry": "area",
        "motif": "spore"
      },
      {
        "index": 7,
        "kind": "dotTransfer",
        "geometry": "point",
        "motif": "spore"
      }
    ]
  },
  {
    "id": "11D",
    "palette": [
      "#f3ca65"
    ],
    "style": "琥珀蜂巢蜂牌",
    "motif": "返向來源落蜂巢刻點，只顯單份更新",
    "motifKind": "spore",
    "tierCue": "玩家受到有效直接傷，向合法攻擊來源附一份固定更新的蜂毒，無須等敵在近側或只用每波一次。",
    "decorative": "可減翅影、黃黑飄點與長飛線；遠程來源可直接短連線，不加旅程判定。",
    "description": "被／獨立；有效R後在玩家受到直接實扣的當刻，沿合法攻擊者方向一短刺蜂輪廓，攻擊者身留蜂毒槽標記，後續僅真實毒跳脈動；同件同靶更新原槽，不新增蜂群。非戰鬥護苔絮減耗不作戰場演出。",
    "fixtureNote": "只讀合法敵的直接擊中，毒不是新承傷／反擊來源；多次只更新同件同靶一槽。",
    "segments": []
  },
  {
    "id": "12A-I",
    "palette": [
      "#8ccc7e"
    ],
    "style": "翠根枝脈",
    "motif": "貼地根冠突起，合法束地才收緊根環",
    "motifKind": "leaf",
    "tierCue": "根冠刺傷與束地",
    "decorative": "可減碎葉、草屑。",
    "description": "在最密合法地點立根冠，按權威區域冒刺、實際命中並束地；有控效才於敵足附短根結，免控王僅傷；期限到解除根結。 美術語彙：根冠、分枝木質根尖、折枝脆裂；保持植物自然語彙。",
    "fixtureNote": "不得以根網圖形阻路；硬控共用抗性，顯示真實解除。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "leaf"
      }
    ]
  },
  {
    "id": "12A-II",
    "palette": [
      "#8ccc7e"
    ],
    "style": "翠根枝脈",
    "motif": "貼地根冠突起，合法束地才收緊根環",
    "motifKind": "leaf",
    "tierCue": "收根再刺但不二次禁錮",
    "decorative": "可減二次木屑。",
    "description": "Ⅰ根冠與束地仍在，Ⅱ根冠收根在原地再刺一次，短收攏與實際第二段刺傷，不再次捆敵。 美術語彙：根冠、分枝木質根尖、折枝脆裂；保持植物自然語彙。",
    "fixtureNote": "不因Ⅱ再刺重設或擴張禁錮，無第二次鎖音。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "leaf"
      },
      {
        "index": 1,
        "kind": "branch",
        "geometry": "path",
        "motif": "leaf"
      }
    ]
  },
  {
    "id": "12A-III",
    "palette": [
      "#8ccc7e"
    ],
    "style": "翠根枝脈",
    "motif": "貼地根冠突起，合法束地才收緊根環",
    "motifKind": "leaf",
    "tierCue": "原中心加入重刺",
    "decorative": "可減根尖碎屑。",
    "description": "保持收根再刺，Ⅲ原中心實際重刺以中心突起厚根尖及瞬擊標示；根冠邊緣不擴大，無新增禁錮。 美術語彙：根冠、分枝木質根尖、折枝脆裂；保持植物自然語彙。",
    "fixtureNote": "中心重擊不是全場根網加頻，不按視覺放大判範圍。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "leaf"
      },
      {
        "index": 1,
        "kind": "branch",
        "geometry": "path",
        "motif": "leaf"
      },
      {
        "index": 2,
        "kind": "rootCore",
        "geometry": "area",
        "motif": "leaf"
      }
    ]
  },
  {
    "id": "12A-IV",
    "palette": [
      "#8ccc7e"
    ],
    "style": "翠根枝脈",
    "motif": "貼地根冠突起，合法束地才收緊根環",
    "motifKind": "leaf",
    "tierCue": "由中心依序折碎枝尖造成分段傷害",
    "decorative": "可減破枝飛散粒子。",
    "description": "保持前階傷段，Ⅳ由同中心依權威順序折碎各枝尖，短枝分段折斷與各合法傷擊，完畢清除根冠；控制依原期限。 美術語彙：根冠、分枝木質根尖、折枝脆裂；保持植物自然語彙。",
    "fixtureNote": "固定有限段，不畫成每幀持傷；根結到期與折枝消失不可混淆。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "leaf"
      },
      {
        "index": 1,
        "kind": "branch",
        "geometry": "path",
        "motif": "leaf"
      },
      {
        "index": 2,
        "kind": "rootCore",
        "geometry": "area",
        "motif": "leaf"
      },
      {
        "index": 3,
        "kind": "branch",
        "geometry": "path",
        "motif": "leaf"
      },
      {
        "index": 4,
        "kind": "branch",
        "geometry": "path",
        "motif": "leaf"
      }
    ]
  },
  {
    "id": "12D",
    "palette": [
      "#b6c87b"
    ],
    "style": "灰綠木莢",
    "motif": "原根命中才開莢附點，合法死亡只卸一次",
    "motifKind": "seed",
    "tierCue": "本招正常根傷直接附毒，不等束地解除；合法帶毒者死亡時移走剩餘份額，不複製或再次轉移。免控王也能中毒。",
    "decorative": "可減種莢裂殼粒子及移植細枝。",
    "description": "強／12A；原生根傷有效直擊即可附根毒槽，不等禁錮解除。合法帶毒宿主死亡時由死亡點向唯一授權鄰敵移轉剩餘毒份額，清除舊槽、在新靶顯淡褐根毒續跳；沒有合法移轉即結束。韌藤絲減耗不做戰場特效。",
    "fixtureNote": "剩餘份額唯一所有者；同靶毒刷新不多槽；不加根網範圍、禁錮或頻率。",
    "segments": []
  },
  {
    "id": "13A-I",
    "palette": [
      "#95a9ff"
    ],
    "style": "白藍靈舟薄絹",
    "motif": "去白回藍共用舟脊，回點黑短刃",
    "motifKind": "soul",
    "tierCue": "往返各一合法命中",
    "decorative": "可減舟尾水霧。",
    "description": "從玩家位朝最近合法敵放舟，去程跟實際碰撞路徑、進入回程翻舟首與青白對比，去與回各按合法命中點亮，回到起點消失。 美術語彙：白去藍回的靈舟與渡刃，以舟首輪廓、刻紋、水色折線呈現。",
    "fixtureNote": "是實際去回碰撞，不能在同座標重播或固定假命中。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "outbound",
        "geometry": "line",
        "motif": "soul"
      },
      {
        "index": 1,
        "kind": "return",
        "geometry": "line",
        "motif": "soul"
      }
    ]
  },
  {
    "id": "13A-II",
    "palette": [
      "#95a9ff"
    ],
    "style": "白藍靈舟薄絹",
    "motif": "去白回藍共用舟脊，回點黑短刃",
    "motifKind": "soul",
    "tierCue": "提升返程基傷",
    "decorative": "可減回程亮尾。",
    "description": "保留原舟去回碰撞與回程方向；Ⅱ返程基傷提高，回舟撞擊可加厚短光和低頻擊聲，不增回程距離或新的傷段。 美術語彙：白去藍回的靈舟與渡刃，以舟首輪廓、刻紋、水色折線呈現。",
    "fixtureNote": "強化不增回航或推敵，不把去回連為雙份同段。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "outbound",
        "geometry": "line",
        "motif": "soul"
      },
      {
        "index": 1,
        "kind": "return",
        "geometry": "line",
        "motif": "soul"
      }
    ]
  },
  {
    "id": "13A-III",
    "palette": [
      "#95a9ff"
    ],
    "style": "白藍靈舟薄絹",
    "motif": "去白回藍共用舟脊，回點黑短刃",
    "motifKind": "soul",
    "tierCue": "返程穿透前靶",
    "decorative": "可減穿越軌跡殘影。",
    "description": "ⅠⅡ去回，Ⅲ實際回程穿透前靶；前靶命中標記後舟仍沿合法回路，未經後靶不畫後傷；終止據權威。 美術語彙：白去藍回的靈舟與渡刃，以舟首輪廓、刻紋、水色折線呈現。",
    "fixtureNote": "不得把穿透畫成新索敵或額外基礎舟。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "outbound",
        "geometry": "line",
        "motif": "soul"
      },
      {
        "index": 1,
        "kind": "penetration",
        "geometry": "path",
        "motif": "soul"
      }
    ]
  },
  {
    "id": "13A-IV",
    "palette": [
      "#95a9ff"
    ],
    "style": "白藍靈舟薄絹",
    "motif": "去白回藍共用舟脊，回點黑短刃",
    "motifKind": "soul",
    "tierCue": "回到起點沿回路補一記渡刃",
    "decorative": "可減黑刃外層水光。",
    "description": "既有合法去返後，Ⅳ在回到起點事件沿回路補一記黑色渡刃；以一次獨立短切痕區別實舟，實際命中後全部退場。 美術語彙：白去藍回的靈舟與渡刃，以舟首輪廓、刻紋、水色折線呈現。",
    "fixtureNote": "渡刃只在真實回點觸發，不沿敵位重新起航或延長持續。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "outbound",
        "geometry": "line",
        "motif": "soul"
      },
      {
        "index": 1,
        "kind": "penetration",
        "geometry": "path",
        "motif": "soul"
      },
      {
        "index": 2,
        "kind": "intersection",
        "geometry": "point",
        "motif": "soul"
      }
    ]
  },
  {
    "id": "13D",
    "palette": [
      "#d4aafe"
    ],
    "style": "紫銅魂鈴",
    "motif": "實際合法擊倒後才返鈴波，回復另顯",
    "motifKind": "sound",
    "tierCue": "合法主動直傷、原生召物直傷或原生持傷擊倒時可回復；不把道具斬殺追認為本件的回復來源。沒有敵人死亡就不觸發。",
    "decorative": "可減魂光長尾、鈴影。",
    "description": "被／獨立；合法P/S/T原根擊倒才於死亡點短魂光，向仍活且欠血玩家流入回復，玩家身上有效療量回饋；可用中心鈴紋，無死亡/滿血/致死不呈實療。映靈露減耗不做戰場演出。",
    "fixtureNote": "同死亡只一筆合法擊倒來源，物品派生擊倒不給療；共用有效補量。",
    "segments": []
  },
  {
    "id": "14A-I",
    "palette": [
      "#e4a4ea"
    ],
    "style": "紫粉織夢毯",
    "motif": "格紋隨實際移動滑過，不以投影取代判定",
    "motifKind": "dream",
    "tierCue": "滑移與夢塵",
    "decorative": "可減床邊流蘇與漂粉。",
    "description": "從玩家朝密群沿授權路徑送出床格剪影；顯示隨實際床位平移的區界，各權威固定夢塵跳傷點短亮；離區不亮，結束整區回收。 美術語彙：格紋浮床形及短夢塵，偏軟布與睡夢。",
    "fixtureNote": "同根重疊只取一次跳傷，床影不推敵、不生碰撞。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "dot",
        "geometry": "point",
        "motif": "dream"
      },
      {
        "index": 1,
        "kind": "dot",
        "geometry": "point",
        "motif": "dream"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "point",
        "motif": "dream"
      },
      {
        "index": 3,
        "kind": "dot",
        "geometry": "point",
        "motif": "dream"
      }
    ]
  },
  {
    "id": "14A-II",
    "palette": [
      "#e4a4ea"
    ],
    "style": "紫粉織夢毯",
    "motif": "格紋隨實際移動滑過，不以投影取代判定",
    "motifKind": "dream",
    "tierCue": "到站點爆",
    "decorative": "可減到站亮絮。",
    "description": "Ⅰ移動區沿路跳傷保持；Ⅱ真正到站才在站點顯一次爆點及命中，區結束正常回收，不憑插畫提前爆。 美術語彙：格紋浮床形及短夢塵，偏軟布與睡夢。",
    "fixtureNote": "未到合法站點不補爆；不得把到站爆當新的夢床。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "dot",
        "geometry": "point",
        "motif": "dream"
      },
      {
        "index": 1,
        "kind": "dot",
        "geometry": "point",
        "motif": "dream"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "point",
        "motif": "dream"
      },
      {
        "index": 3,
        "kind": "dot",
        "geometry": "point",
        "motif": "dream"
      },
      {
        "index": 4,
        "kind": "waveStop",
        "geometry": "area",
        "motif": "dream"
      }
    ]
  },
  {
    "id": "14A-III",
    "palette": [
      "#e4a4ea"
    ],
    "style": "紫粉織夢毯",
    "motif": "格紋隨實際移動滑過，不以投影取代判定",
    "motifKind": "dream",
    "tierCue": "提升到站基傷",
    "decorative": "可減到站發光層。",
    "description": "原夢床滑移、固定跳傷、到站點爆；Ⅲ僅提高站點基傷，站點脈衝更實、聲稍重，不加新的滑移、範圍或跳頻。 美術語彙：格紋浮床形及短夢塵，偏軟布與睡夢。",
    "fixtureNote": "站點基傷加強不能以大爆面誤導實際範圍。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "dot",
        "geometry": "point",
        "motif": "dream"
      },
      {
        "index": 1,
        "kind": "dot",
        "geometry": "point",
        "motif": "dream"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "point",
        "motif": "dream"
      },
      {
        "index": 3,
        "kind": "dot",
        "geometry": "point",
        "motif": "dream"
      },
      {
        "index": 4,
        "kind": "waveStop",
        "geometry": "area",
        "motif": "dream"
      }
    ]
  },
  {
    "id": "14A-IV",
    "palette": [
      "#e4a4ea"
    ],
    "style": "紫粉織夢毯",
    "motif": "格紋隨實際移動滑過，不以投影取代判定",
    "motifKind": "dream",
    "tierCue": "反向散出一次醒塵短掃",
    "decorative": "可減醒塵小點和紋帶。",
    "description": "既有到站打擊後，Ⅳ反向散一次醒塵短掃；用回掃方向箭形布紋和一次短傷脈衝區別去程區，掃完消失。 美術語彙：格紋浮床形及短夢塵，偏軟布與睡夢。",
    "fixtureNote": "醒塵非另一路持傷場；不反推敵、重返起點或反覆掃。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "dot",
        "geometry": "point",
        "motif": "dream"
      },
      {
        "index": 1,
        "kind": "dot",
        "geometry": "point",
        "motif": "dream"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "point",
        "motif": "dream"
      },
      {
        "index": 3,
        "kind": "dot",
        "geometry": "point",
        "motif": "dream"
      },
      {
        "index": 4,
        "kind": "waveStop",
        "geometry": "area",
        "motif": "dream"
      },
      {
        "index": 5,
        "kind": "waveExit",
        "geometry": "area",
        "motif": "dream"
      }
    ]
  },
  {
    "id": "14B-I",
    "palette": [
      "#b795e8"
    ],
    "style": "靛紫睡偶殼",
    "motif": "大剪影先進，手掌按權威脈衝輪流顯形",
    "motifKind": "puppet",
    "tierCue": "落擊與手掌週期打擊",
    "decorative": "可減縫線、布塵與身體晃動。",
    "description": "在高血合法敵近側形成一具枕偶並落地重壓，落點影和短壓擊事件；其有效時間內按權威尋靶緩行、每個攻擊節拍伸掌命中；壽命終了退場。 美術語彙：巨枕偶大型布偶剪影、分節手臂和投影，與圖騰石柱、創世一次巨手區別。",
    "fixtureNote": "召物不堵路不嘲諷，初生單大型偶；數量詞綴仍待驗、不得先畫多具。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "summonEntry",
        "geometry": "summon",
        "motif": "puppet"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet"
      },
      {
        "index": 4,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet"
      }
    ]
  },
  {
    "id": "14B-II",
    "palette": [
      "#b795e8"
    ],
    "style": "靛紫睡偶殼",
    "motif": "大剪影先進，手掌按權威脈衝輪流顯形",
    "motifKind": "puppet",
    "tierCue": "提高單掌基傷",
    "decorative": "可減掌外布塵。",
    "description": "保持合法落擊、移動與掌擊，Ⅱ提高單掌基傷；接觸掌形短重壓和真傷數據即可，不提高攻擊節拍、落擊傷或額外手臂。 美術語彙：巨枕偶大型布偶剪影、分節手臂和投影，與圖騰石柱、創世一次巨手區別。",
    "fixtureNote": "基傷升階與召喚攻速參數分離；不把視覺加速當多擊。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "summonEntry",
        "geometry": "summon",
        "motif": "puppet"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet"
      },
      {
        "index": 4,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet"
      }
    ]
  },
  {
    "id": "14B-III",
    "palette": [
      "#b795e8"
    ],
    "style": "靛紫睡偶殼",
    "motif": "大剪影先進，手掌按權威脈衝輪流顯形",
    "motifKind": "puppet",
    "tierCue": "偶身轉向可用另一臂打後排，仍在同一既有攻擊節拍",
    "decorative": "可減動作轉身殘影。",
    "description": "ⅠⅡ巨偶仍依同一攻擊節拍；Ⅲ按權威目標轉身，另一臂打後列，清楚以臂位置與目標接觸區分，不兩臂每拍同時打。 美術語彙：巨枕偶大型布偶剪影、分節手臂和投影，與圖騰石柱、創世一次巨手區別。",
    "fixtureNote": "未有後排靶不臆造出手，不能擋敵或拖王。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "summonEntry",
        "geometry": "summon",
        "motif": "puppet"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet"
      },
      {
        "index": 4,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet"
      }
    ]
  },
  {
    "id": "14B-IV",
    "palette": [
      "#b795e8"
    ],
    "style": "靛紫睡偶殼",
    "motif": "大剪影先進，手掌按權威脈衝輪流顯形",
    "motifKind": "puppet",
    "tierCue": "自然醒散時巨偶打一次終端夢錘",
    "decorative": "可減醒散羽絮及短殘影。",
    "description": "前階存續與合法攻擊維持；Ⅳ自然醒散期限時在巨偶實際退場點/方向打一次終端夢錘，錘影落地後偶身及影回收。 美術語彙：巨枕偶大型布偶剪影、分節手臂和投影，與圖騰石柱、創世一次巨手區別。",
    "fixtureNote": "只自然醒散的合法終了，非每次移動/換靶即觸發；不可續召或補多錘。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "summonEntry",
        "geometry": "summon",
        "motif": "puppet"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet"
      },
      {
        "index": 4,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet"
      },
      {
        "index": 5,
        "kind": "summonExit",
        "geometry": "summon",
        "motif": "puppet"
      }
    ]
  },
  {
    "id": "14D",
    "palette": [
      "#f4b4cc"
    ],
    "style": "粉釉軟枕扣",
    "motif": "有效原生傷附單層織紋，不做多層印",
    "motifKind": "dream",
    "tierCue": "夢床原生傷害或巨偶原生傷害直接附著夢痕，不限定到站、落地第一名敵；同靶刷新不加層。",
    "decorative": "可減夢痕上的布紋流蘇。",
    "description": "強／14A及14B；床/偶的合法原生傷N14、T@14A、S@14B命中後即附黃藍枕扣夢痕槽；床離開/偶移靶仍在原宿主按權威夢痕跳傷與期限，刷新一槽不疊。",
    "fixtureNote": "夢痕自己跳不刷新，不複製巨偶或增加存續、攻速及夢床頻率。",
    "segments": []
  },
  {
    "id": "15A-I",
    "palette": [
      "#c9c0ad"
    ],
    "style": "缺角銀鹽相紙",
    "motif": "缺角沿環界描線，合口視覺與判定分開",
    "motifKind": "frame",
    "tierCue": "一圈描線",
    "decorative": "可減紙角紋理。",
    "description": "取高血合法敵的當時落點，從一側沿固定輪廓一圈掃傷；依實際掃線點亮，走完淡出，靶移走仍保留原幾何。 美術語彙：缺角相紙般描線、輪廓合攏；帶有紙張與攝影痕跡。",
    "fixtureNote": "不每幀跟靶，未碰輪廓不補傷。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "frame"
      }
    ]
  },
  {
    "id": "15A-II",
    "palette": [
      "#c9c0ad"
    ],
    "style": "缺角銀鹽相紙",
    "motif": "缺角沿環界描線，合口視覺與判定分開",
    "motifKind": "frame",
    "tierCue": "閉合時打中心",
    "decorative": "可減中心相紙白光。",
    "description": "原圈描線保持；Ⅱ閉合時在原輪廓中心顯一實中心擊，完成閉合亮一點後消。 美術語彙：缺角相紙般描線、輪廓合攏；帶有紙張與攝影痕跡。",
    "fixtureNote": "中心擊僅閉合一次，不畫成整圈連續領域。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "frame"
      },
      {
        "index": 1,
        "kind": "inner",
        "geometry": "area",
        "motif": "frame"
      }
    ]
  },
  {
    "id": "15A-III",
    "palette": [
      "#c9c0ad"
    ],
    "style": "缺角銀鹽相紙",
    "motif": "缺角沿環界描線，合口視覺與判定分開",
    "motifKind": "frame",
    "tierCue": "去程和回收改走不同路徑",
    "decorative": "可減第二路徑淡影。",
    "description": "ⅠⅡ圈線與中心擊保留；Ⅲ去程與回收採權威不同路徑，用雙線形狀及行進方向辨別，閉合中心合法傷維持。 美術語彙：缺角相紙般描線、輪廓合攏；帶有紙張與攝影痕跡。",
    "fixtureNote": "不同路徑非重新鎖敵、非兩個各自持續圈。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "frame"
      },
      {
        "index": 1,
        "kind": "inner",
        "geometry": "area",
        "motif": "frame"
      }
    ]
  },
  {
    "id": "15A-IV",
    "palette": [
      "#c9c0ad"
    ],
    "style": "缺角銀鹽相紙",
    "motif": "缺角沿環界描線，合口視覺與判定分開",
    "motifKind": "frame",
    "tierCue": "閉合瞬間加一道圈內直切",
    "decorative": "可減切痕後亮屑。",
    "description": "雙路掃與閉合維持，Ⅳ閉合瞬間追加圈內一道權威直切，切痕短亮後整個相框收掉。 美術語彙：缺角相紙般描線、輪廓合攏；帶有紙張與攝影痕跡。",
    "fixtureNote": "直切不等於圈內全填滿或多次跳傷。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "frame"
      },
      {
        "index": 1,
        "kind": "inner",
        "geometry": "area",
        "motif": "frame"
      },
      {
        "index": 2,
        "kind": "heart",
        "geometry": "point",
        "motif": "frame"
      }
    ]
  },
  {
    "id": "15B-I",
    "palette": [
      "#7be5aa"
    ],
    "style": "青玉記憶指掌",
    "motif": "掌根厚印接多根清細指線，依實際段",
    "motifKind": "ribbon",
    "tierCue": "掌根撞擊加指線",
    "decorative": "可減指節印紋。",
    "description": "最近合法敵在接觸位遭掌根撞擊，掌印前方固定指線向後列延伸；按權威指線命中短亮，隨段終了淡出。 美術語彙：青掌根擊、指線逐節亮、末端短指印。",
    "fixtureNote": "不是實際赴返投射，不把指線延伸當再生掌。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "palm",
        "geometry": "cone",
        "motif": "ribbon"
      },
      {
        "index": 1,
        "kind": "finger",
        "geometry": "line",
        "motif": "ribbon"
      }
    ]
  },
  {
    "id": "15B-II",
    "palette": [
      "#7be5aa"
    ],
    "style": "青玉記憶指掌",
    "motif": "掌根厚印接多根清細指線，依實際段",
    "motifKind": "ribbon",
    "tierCue": "指線穿透一敵",
    "decorative": "可減穿透尾光。",
    "description": "保留掌根、指線；Ⅱ沿固定指線穿透一敵，穿過確認靶時保留連續線及後續合法碰點。 美術語彙：青掌根擊、指線逐節亮、末端短指印。",
    "fixtureNote": "只有一敵時照規則結束，不假造穿透後靶。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "palm",
        "geometry": "cone",
        "motif": "ribbon"
      },
      {
        "index": 1,
        "kind": "penetration",
        "geometry": "path",
        "motif": "ribbon"
      }
    ]
  },
  {
    "id": "15B-III",
    "palette": [
      "#7be5aa"
    ],
    "style": "青玉記憶指掌",
    "motif": "掌根厚印接多根清細指線，依實際段",
    "motifKind": "ribbon",
    "tierCue": "掌心集中單體重擊",
    "decorative": "可減掌心亮圈。",
    "description": "前階掌根、穿線保留；Ⅲ主靶掌心位置集中單體重擊，瞬時中心壓痕及傷害回饋，指線不擴。 美術語彙：青掌根擊、指線逐節亮、末端短指印。",
    "fixtureNote": "集中單體不變群面、非另一輪全掌掃。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "palm",
        "geometry": "cone",
        "motif": "ribbon"
      },
      {
        "index": 1,
        "kind": "penetration",
        "geometry": "path",
        "motif": "ribbon"
      },
      {
        "index": 2,
        "kind": "seal",
        "geometry": "point",
        "motif": "ribbon"
      }
    ]
  },
  {
    "id": "15B-IV",
    "palette": [
      "#7be5aa"
    ],
    "style": "青玉記憶指掌",
    "motif": "掌根厚印接多根清細指線，依實際段",
    "motifKind": "ribbon",
    "tierCue": "末端追加反向短指印",
    "decorative": "可減回印殘痕。",
    "description": "保留合法掌心與指線；Ⅳ在指線末端向反方向留下短指印追加傷，短線只按權威長度與命中，隨即回收。 美術語彙：青掌根擊、指線逐節亮、末端短指印。",
    "fixtureNote": "不是13A實舟回航、不使已命中同段靶反覆承傷。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "palm",
        "geometry": "cone",
        "motif": "ribbon"
      },
      {
        "index": 1,
        "kind": "penetration",
        "geometry": "path",
        "motif": "ribbon"
      },
      {
        "index": 2,
        "kind": "seal",
        "geometry": "point",
        "motif": "ribbon"
      },
      {
        "index": 3,
        "kind": "seal",
        "geometry": "point",
        "motif": "ribbon"
      }
    ]
  },
  {
    "id": "15D",
    "palette": [
      "#e8c984"
    ],
    "style": "蜜金追憶相匣",
    "motif": "單段快門短翻，無可錄幾何不重演",
    "motifKind": "relic",
    "tierCue": "獨立節拍取最近一筆原生玩家直擊的單段幾何、合法落點及基礎傷帳，按約定範圍有限重演；無資料不觸發，不錄整根、召物、持傷、死亡或衍生。",
    "decorative": "可減可撕相紙角與泛白殘影。",
    "description": "被／獨立；獨立節拍讀最近一筆合格P單段模板，於原合法幾何和落點顯相片式短記號，重演同合法單段的有限線/區/點，淡紙輪廓明示為相匣衍生；無記錄、期限不合則不播。不追移開敵或回播整根。",
    "fixtureNote": "只讀一份最近原生模板和期限，按根子段去重；不複錄暴擊、易傷、控場、裝備或任何終端。",
    "segments": []
  },
  {
    "id": "16A-I",
    "palette": [
      "#f7ca85"
    ],
    "style": "杏金岔矢標",
    "motif": "兩支定向彩線先共根後分岔，不演尋靶",
    "motifKind": "ruler",
    "tierCue": "到岔點立即分雙路",
    "decorative": "可減岔點碎字/星點。",
    "description": "朝兩相近合法方向或單靶原方向兩側發出起始箭；到固定岔點立即分雙路，先見Y分支再按真實命中，未命中仍可結束。 美術語彙：雙岔判矢、固定Y箭路，比連鎖雷與後命中分裂更易辨識。",
    "fixtureNote": "分岔不依首次命中；單敵也不臆造第二敵。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 1,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      }
    ]
  },
  {
    "id": "16A-II",
    "palette": [
      "#f7ca85"
    ],
    "style": "杏金岔矢標",
    "motif": "兩支定向彩線先共根後分岔，不演尋靶",
    "motifKind": "ruler",
    "tierCue": "主靶路基傷提高",
    "decorative": "可減主箭尾光。",
    "description": "原Y雙路保持；Ⅱ主靶路基傷提高，可用主路輪廓重心和命中回饋，不改支路形狀、路數或分岔時間。 美術語彙：雙岔判矢、固定Y箭路，比連鎖雷與後命中分裂更易辨識。",
    "fixtureNote": "主路較重不代表必中、擴距、追加箭。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 1,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      }
    ]
  },
  {
    "id": "16A-III",
    "palette": [
      "#f7ca85"
    ],
    "style": "杏金岔矢標",
    "motif": "兩支定向彩線先共根後分岔，不演尋靶",
    "motifKind": "ruler",
    "tierCue": "兩路首次命中各發有限穿透子段",
    "decorative": "可減各子段亮絮。",
    "description": "ⅠⅡ預岔不變；Ⅲ兩路首次合法命中各自發有限穿透子段，只有該路首次命中才顯子段起點、路向及後續接觸。 美術語彙：雙岔判矢、固定Y箭路，比連鎖雷與後命中分裂更易辨識。",
    "fixtureNote": "基礎數不增加單箭分支；子段不再生分岔，不畫假命中。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 1,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 2,
        "kind": "branch",
        "geometry": "path",
        "motif": "ruler"
      },
      {
        "index": 3,
        "kind": "branch",
        "geometry": "path",
        "motif": "ruler"
      }
    ]
  },
  {
    "id": "16A-IV",
    "palette": [
      "#f7ca85"
    ],
    "style": "杏金岔矢標",
    "motif": "兩支定向彩線先共根後分岔，不演尋靶",
    "motifKind": "ruler",
    "tierCue": "自岔點加終端中線箭",
    "decorative": "可減中線外框光。",
    "description": "前階兩路及有限子段保留；Ⅳ從原岔點發一次終端中線箭，突出直中線而不是新Y。其合法路及命中、終止均依事件。 美術語彙：雙岔判矢、固定Y箭路，比連鎖雷與後命中分裂更易辨識。",
    "fixtureNote": "終端中線不讀子段創新根、不需等兩路都命中。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 1,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 2,
        "kind": "branch",
        "geometry": "path",
        "motif": "ruler"
      },
      {
        "index": 3,
        "kind": "branch",
        "geometry": "path",
        "motif": "ruler"
      },
      {
        "index": 4,
        "kind": "intersection",
        "geometry": "point",
        "motif": "ruler"
      }
    ]
  },
  {
    "id": "16B-I",
    "palette": [
      "#e8a3ae"
    ],
    "style": "莓銀錯槌",
    "motif": "主槌實芯沉落，偏側槌影用錯開半月",
    "motifKind": "weight",
    "tierCue": "穩定主落槌",
    "decorative": "可減影面紋與小光屑。",
    "description": "鎖高血量合法敵落一次主槌；另一槌影只提示側線，不畫第二個實砸或傷。主槌實擊時短震並退場。 美術語彙：兩個槌影及側線半月，重心位於主槌；合理用幾何槌形。",
    "fixtureNote": "Ⅰ側影是裝飾/預示，不能認作第二落點或硬控。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "weight"
      }
    ]
  },
  {
    "id": "16B-II",
    "palette": [
      "#e8a3ae"
    ],
    "style": "莓銀錯槌",
    "motif": "主槌實芯沉落，偏側槌影用錯開半月",
    "motifKind": "weight",
    "tierCue": "主槌加重",
    "decorative": "可減落點飛屑。",
    "description": "Ⅰ主槌及側影保持；Ⅱ主槌基傷提高，在實落點增強壓痕清晰度與擊聲重量，不擴大範圍或新增落槌。 美術語彙：兩個槌影及側線半月，重心位於主槌；合理用幾何槌形。",
    "fixtureNote": "避免將放大特效誤為更大判定；仍只有合法主槌。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "weight"
      }
    ]
  },
  {
    "id": "16B-III",
    "palette": [
      "#e8a3ae"
    ],
    "style": "莓銀錯槌",
    "motif": "主槌實芯沉落，偏側槌影用錯開半月",
    "motifKind": "weight",
    "tierCue": "旁側槌影補短斬",
    "decorative": "可減側影半月亮邊。",
    "description": "主槌維持；Ⅲ旁側槌影在權威側線補短斬，轉為一次實際方向切痕，清楚與主砸區分。 美術語彙：兩個槌影及側線半月，重心位於主槌；合理用幾何槌形。",
    "fixtureNote": "側斬不是第二主砸、不是所有影子都傷。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "weight"
      },
      {
        "index": 1,
        "kind": "flank",
        "geometry": "cone",
        "motif": "weight"
      }
    ]
  },
  {
    "id": "16B-IV",
    "palette": [
      "#e8a3ae"
    ],
    "style": "莓銀錯槌",
    "motif": "主槌實芯沉落，偏側槌影用錯開半月",
    "motifKind": "weight",
    "tierCue": "向背側放一道橫切片",
    "decorative": "可減背切殘光。",
    "description": "前階主砸與側斬保持；Ⅳ向背側放一道橫切片，用實際背側方向短平刃和命中，完成後清除影子。 美術語彙：兩個槌影及側線半月，重心位於主槌；合理用幾何槌形。",
    "fixtureNote": "背側是權威幾何，不以敵轉頭重定位或畫全向風暴。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "weight"
      },
      {
        "index": 1,
        "kind": "flank",
        "geometry": "cone",
        "motif": "weight"
      },
      {
        "index": 2,
        "kind": "endingFlank",
        "geometry": "cone",
        "motif": "weight"
      }
    ]
  },
  {
    "id": "16D",
    "palette": [
      "#d19ac9"
    ],
    "style": "染紫未選書籤",
    "motif": "兩真岔點確認後反拉短矢，孤王按原背線",
    "motifKind": "book",
    "tierCue": "採第三輪兩個真正已結算分岔點生成反向判矢；單王沿原靶背線合法掃，無需另一技能先打。",
    "decorative": "可減籤片角光和短殘影。",
    "description": "強／16A及16B；只有原招完成合法分岔／主槌落地結算的兩個已結算分岔點才顯空白薄皮籤及反向判矢，沿固定合法路掃；即使單王也照背線合法掃。與16A中線、16B落槌側斬以薄皮籤與反箭區別，不加第五階。",
    "fixtureNote": "附段為終端不回填分支，判矢只沿固定合法路。",
    "segments": []
  },
  {
    "id": "17A-I",
    "palette": [
      "#8199ec"
    ],
    "style": "冷靛壓念骨環",
    "motif": "頭頂瞬縮圈，免控只點實擊符不假停",
    "motifKind": "grid",
    "tierCue": "直接掌壓加短暈",
    "decorative": "可減念波細點。",
    "description": "瞄高生命合法敵，在其接觸位瞬收意念圈並掌壓；成功控時短暈標記循權威期限，免控王用實擊符號不畫暈。 美術語彙：敵頭頂念圈瞬時收攏、實際免控用不同非禁錮符號。",
    "fixtureNote": "硬控共用抗性，不能把頭圈常駐成全場控制。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "grid"
      }
    ]
  },
  {
    "id": "17A-II",
    "palette": [
      "#8199ec"
    ],
    "style": "冷靛壓念骨環",
    "motif": "頭頂瞬縮圈，免控只點實擊符不假停",
    "motifKind": "grid",
    "tierCue": "提升掌壓基傷",
    "decorative": "可減較亮的念圈邊。",
    "description": "保留Ⅰ掌壓、短暈及免控替代實擊；Ⅱ掌壓基傷提高，只加合法撞擊權重，暈期限不變。 美術語彙：敵頭頂念圈瞬時收攏、實際免控用不同非禁錮符號。",
    "fixtureNote": "升階不加控時或壓血額外階。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "grid"
      }
    ]
  },
  {
    "id": "17A-III",
    "palette": [
      "#8199ec"
    ],
    "style": "冷靛壓念骨環",
    "motif": "頭頂瞬縮圈，免控只點實擊符不假停",
    "motifKind": "grid",
    "tierCue": "同根第二個意念短脈衝（不再暈）",
    "decorative": "可減第二念波細點。",
    "description": "前階主傷與短暈；Ⅲ同根安排第二意念短脈衝，以第二個收束瞬擊區分，不再施暈或刷新暈時。 美術語彙：敵頭頂念圈瞬時收攏、實際免控用不同非禁錮符號。",
    "fixtureNote": "免控靶仍按合法傷；第二段非重新施放。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "grid"
      },
      {
        "index": 1,
        "kind": "stunEcho",
        "geometry": "point",
        "motif": "grid"
      }
    ]
  },
  {
    "id": "17A-IV",
    "palette": [
      "#8199ec"
    ],
    "style": "冷靛壓念骨環",
    "motif": "頭頂瞬縮圈，免控只點實擊符不假停",
    "motifKind": "grid",
    "tierCue": "解除硬控或照原排程終點打一記集中點爆",
    "decorative": "可減點爆外圈碎光。",
    "description": "保留兩個合法掌壓脈衝與原短暈；Ⅳ控解除時或原排程終點一次集中點爆，按權威事件取該時實際作用點；免控也照合法排程結束。 美術語彙：敵頭頂念圈瞬時收攏、實際免控用不同非禁錮符號。",
    "fixtureNote": "解除與終點為同一終端，不雙爆、不等王可暈才打。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "grid"
      },
      {
        "index": 1,
        "kind": "stunEcho",
        "geometry": "point",
        "motif": "grid"
      },
      {
        "index": 2,
        "kind": "closing",
        "geometry": "point",
        "motif": "grid"
      }
    ]
  },
  {
    "id": "17B-I",
    "palette": [
      "#b9b1fe"
    ],
    "style": "霧紫念刺針列",
    "motif": "針點逐拍連線，首扇與後續尖點分離",
    "motifKind": "ruler",
    "tierCue": "扇刺首拍",
    "decorative": "可減瞄線殘點。",
    "description": "選最近合法敵方向，依權威首拍發前方扇刺；點陣先亮實際發出的初生針，再沿合法路徑命中，段結束退場。 美術語彙：心念點陣逐拍收線，先扇展再向心，非同時散射。",
    "fixtureNote": "不是同時霰彈或地面持傷；數量詞綴只初生針。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 1,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 2,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      }
    ]
  },
  {
    "id": "17B-II",
    "palette": [
      "#b9b1fe"
    ],
    "style": "霧紫念刺針列",
    "motif": "針點逐拍連線，首扇與後續尖點分離",
    "motifKind": "ruler",
    "tierCue": "增加第二組專屬刺節",
    "decorative": "可減節拍閃點。",
    "description": "前階首拍保持；Ⅱ第二組專屬刺節按固定節拍另亮，用第二拍扇束而非增加第一拍扇寬。 美術語彙：心念點陣逐拍收線，先扇展再向心，非同時散射。",
    "fixtureNote": "專屬刺節不是再次初生抽數或另起施放根。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 1,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 2,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 3,
        "kind": "secondaryProjectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 4,
        "kind": "secondaryProjectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 5,
        "kind": "secondaryProjectile",
        "geometry": "line",
        "motif": "ruler"
      }
    ]
  },
  {
    "id": "17B-III",
    "palette": [
      "#b9b1fe"
    ],
    "style": "霧紫念刺針列",
    "motif": "針點逐拍連線，首扇與後續尖點分離",
    "motifKind": "ruler",
    "tierCue": "末節向心貫針",
    "decorative": "可減收線星點。",
    "description": "保留兩拍；Ⅲ末節向心貫針，以點陣向中心收成針線與真實命中，中心線與前扇區有明顯幾何差異。 美術語彙：心念點陣逐拍收線，先扇展再向心，非同時散射。",
    "fixtureNote": "向心不是聚敵位移；針線不改權威範圍。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 1,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 2,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 3,
        "kind": "secondaryProjectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 4,
        "kind": "secondaryProjectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 5,
        "kind": "secondaryProjectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 6,
        "kind": "needleCore",
        "geometry": "cone",
        "motif": "ruler"
      }
    ]
  },
  {
    "id": "17B-IV",
    "palette": [
      "#b9b1fe"
    ],
    "style": "霧紫念刺針列",
    "motif": "針點逐拍連線，首扇與後續尖點分離",
    "motifKind": "ruler",
    "tierCue": "中心針穿過首敵再刺後列",
    "decorative": "可減穿針線尾。",
    "description": "Ⅰ～Ⅲ扇拍與末貫針保持；Ⅳ中心針穿過第一合法敵延至後列，穿過時仍保連續針路，實際後敵命中才亮，路末清除。 美術語彙：心念點陣逐拍收線，先扇展再向心，非同時散射。",
    "fixtureNote": "無後敵不新增靶；穿透不增額外根、扇針不一律穿透。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 1,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 2,
        "kind": "projectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 3,
        "kind": "secondaryProjectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 4,
        "kind": "secondaryProjectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 5,
        "kind": "secondaryProjectile",
        "geometry": "line",
        "motif": "ruler"
      },
      {
        "index": 6,
        "kind": "needleCore",
        "geometry": "cone",
        "motif": "ruler"
      }
    ]
  },
  {
    "id": "17D",
    "palette": [
      "#92d8ef"
    ],
    "style": "水藍聚念薄鏡",
    "motif": "合格施放根一次塞入記點，滿額沿方向平掃",
    "motifKind": "crystal",
    "tierCue": "延續第三輪按有效原生玩家直擊的施放根記一次進度，滿額往密側發平掃；孤王照打。",
    "decorative": "可減蓄滿亮屑與鏡面反光。",
    "description": "被／獨立；每一有效P原施放根僅一次斜光鏡蓄念指示；滿額才從權威起點向密側發平掃念刃，槽恢復由事件提示。孤王照合法掃；未滿不出刃。",
    "fixtureNote": "每根只進帳一次是讓多段不獨占念力，不是削掉傷害；念刃不能蓄自身。",
    "segments": []
  },
  {
    "id": "18A-I",
    "palette": [
      "#ecb372"
    ],
    "style": "赤陶鳴地圖騰",
    "motif": "圖騰位固定，缺角脈衝由底向外逐次拓印",
    "motifKind": "stone",
    "tierCue": "召物週期脈衝",
    "decorative": "可減石刻光塵。",
    "description": "密群合法位置立石柱召物，保持獨立投影與壽命；權威每週期向近區發一環脈衝，命中點亮；壽命到清掉柱及區界。 美術語彙：石柱圖騰、有空角的週期脈衝，神話地紋而非遍地魔法陣。",
    "fixtureNote": "固定近區不遠索敵，數量只實際原生生成，不當阻路。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "summon",
        "geometry": "summon",
        "motif": "stone"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "stone"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "stone"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "stone"
      }
    ]
  },
  {
    "id": "18A-II",
    "palette": [
      "#ecb372"
    ],
    "style": "赤陶鳴地圖騰",
    "motif": "圖騰位固定，缺角脈衝由底向外逐次拓印",
    "motifKind": "stone",
    "tierCue": "提高每脈衝基傷",
    "decorative": "可減石環外層亮屑。",
    "description": "保留柱壽命、近區週期，Ⅱ每次脈衝基傷提高，環線略更實、擊聲更重；不把脈衝頻率或區半徑視作級差。 美術語彙：石柱圖騰、有空角的週期脈衝，神話地紋而非遍地魔法陣。",
    "fixtureNote": "召喚攻速參數仍獨立；不能用音效每秒節拍推算傷。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "summon",
        "geometry": "summon",
        "motif": "stone"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "stone"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "stone"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "stone"
      }
    ]
  },
  {
    "id": "18A-III",
    "palette": [
      "#ecb372"
    ],
    "style": "赤陶鳴地圖騰",
    "motif": "圖騰位固定，缺角脈衝由底向外逐次拓印",
    "motifKind": "stone",
    "tierCue": "落地帶震擊",
    "decorative": "可減柱落碎砂。",
    "description": "前階固定柱及週期脈衝；Ⅲ真實落地事件另有一次震擊，在柱底落點短震圈，之後才按既有週期，不將落擊誤作重複脈衝。 美術語彙：石柱圖騰、有空角的週期脈衝，神話地紋而非遍地魔法陣。",
    "fixtureNote": "柱位置不變，落擊未命中仍不是追加週期。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "summonEntry",
        "geometry": "summon",
        "motif": "stone"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "stone"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "stone"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "stone"
      },
      {
        "index": 4,
        "kind": "summon",
        "geometry": "summon",
        "motif": "stone"
      }
    ]
  },
  {
    "id": "18A-IV",
    "palette": [
      "#ecb372"
    ],
    "style": "赤陶鳴地圖騰",
    "motif": "圖騰位固定，缺角脈衝由底向外逐次拓印",
    "motifKind": "stone",
    "tierCue": "退場向四角發震尾",
    "decorative": "可減退場碎石粒。",
    "description": "柱壽命及近脈衝、落地震擊同前；Ⅳ自然退場向四角各出一次震尾，按實際角向路/傷段畫短地紋並回收柱影。 美術語彙：石柱圖騰、有空角的週期脈衝，神話地紋而非遍地魔法陣。",
    "fixtureNote": "四角尾段不是四個新圖騰；自然結束而非每次脈衝。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "summonEntry",
        "geometry": "summon",
        "motif": "stone"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "stone"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "stone"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "stone"
      },
      {
        "index": 4,
        "kind": "summon",
        "geometry": "summon",
        "motif": "stone"
      },
      {
        "index": 5,
        "kind": "summonExit",
        "geometry": "summon",
        "motif": "stone"
      }
    ]
  },
  {
    "id": "18B-I",
    "palette": [
      "#ffce73"
    ],
    "style": "鎏金剪影英雄刃",
    "motif": "金短像伴先縱線再橫扇，不以分身追人",
    "motifKind": "blade",
    "tierCue": "切線與終點橫扇",
    "decorative": "可減金色披風影與粒子。",
    "description": "朝高血合法敵投英雄幻像，沿實際切入線掃，再在終點做一次橫扇攻擊，依命中短刃，迅速退場。 美術語彙：金色英雄短像、線切及橫扇，單次切入幻像。",
    "fixtureNote": "不是召喚物或可擋路目標，切入非保證命中靶。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "blade"
      },
      {
        "index": 1,
        "kind": "arc",
        "geometry": "cone",
        "motif": "blade"
      }
    ]
  },
  {
    "id": "18B-II",
    "palette": [
      "#ffce73"
    ],
    "style": "鎏金剪影英雄刃",
    "motif": "金短像伴先縱線再橫扇，不以分身追人",
    "motifKind": "blade",
    "tierCue": "加重終點重斬",
    "decorative": "可減橫刃外亮層。",
    "description": "保留切線及終點扇；Ⅱ終點重斬加重，在同一終點橫扇實擊使用更重短刃和聲，不增加扇角或斬數。 美術語彙：金色英雄短像、線切及橫扇，單次切入幻像。",
    "fixtureNote": "只提升既有終擊，不畫額外幻像。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "blade"
      },
      {
        "index": 1,
        "kind": "arc",
        "geometry": "cone",
        "motif": "blade"
      }
    ]
  },
  {
    "id": "18B-III",
    "palette": [
      "#ffce73"
    ],
    "style": "鎏金剪影英雄刃",
    "motif": "金短像伴先縱線再橫扇，不以分身追人",
    "motifKind": "blade",
    "tierCue": "末端再劈立斬",
    "decorative": "可減立刃殘像。",
    "description": "前階維持，Ⅲ末端再劈一次立斬；用垂直/深向刀線與原橫扇明顯區分，實際段落及退場按權威。 美術語彙：金色英雄短像、線切及橫扇，單次切入幻像。",
    "fixtureNote": "不是兩個英雄並行或橫扇擴大。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "blade"
      },
      {
        "index": 1,
        "kind": "arc",
        "geometry": "cone",
        "motif": "blade"
      },
      {
        "index": 2,
        "kind": "vertical",
        "geometry": "line",
        "motif": "blade"
      }
    ]
  },
  {
    "id": "18B-IV",
    "palette": [
      "#ffce73"
    ],
    "style": "鎏金剪影英雄刃",
    "motif": "金短像伴先縱線再橫扇，不以分身追人",
    "motifKind": "blade",
    "tierCue": "退場沿地放終端刃",
    "decorative": "可減退場金霧。",
    "description": "既有切入、重扇與立斬；Ⅳ英雄幻像退場時沿地放一次終端刃，地刃按路線及命中結束，像體透明退去。 美術語彙：金色英雄短像、線切及橫扇，單次切入幻像。",
    "fixtureNote": "不作存續週期傷、不能讓退場刃牽引敵或延伸至下一根。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "blade"
      },
      {
        "index": 1,
        "kind": "arc",
        "geometry": "cone",
        "motif": "blade"
      },
      {
        "index": 2,
        "kind": "vertical",
        "geometry": "line",
        "motif": "blade"
      },
      {
        "index": 3,
        "kind": "ending",
        "geometry": "line",
        "motif": "blade"
      }
    ]
  },
  {
    "id": "18D",
    "palette": [
      "#f8a46d"
    ],
    "style": "火銅兩面焰幣",
    "motif": "同次合法接觸只出一條矛影，方向用既有判定",
    "motifKind": "coin",
    "tierCue": "圖騰原生脈衝或英雄正常斬擊的有效命中直接生成有方向性矛影。不限定首波或扇斬；同物理接觸只算一筆，孤王可刺本靶。",
    "decorative": "可減幣紋、焰尾裝飾；密度高合併同方向短光但保每段合法傷。",
    "description": "強／18A及18B；兩技有效原生直傷S@18A、N18命中才以雙面焰幣短紋發地向焰矛，沿權威方向由接觸點伸刺，孤王可刺本靶；同物理接觸一次。",
    "fixtureNote": "矛不再立圖騰、召英雄或繁生；以結果單位審查高命中密度。",
    "segments": []
  },
  {
    "id": "19A-I",
    "palette": [
      "#d195da"
    ],
    "style": "墨黑藕紫倒數印",
    "motif": "黏印、預警線、延時裂墨分拍，傳接只按事件",
    "motifKind": "ink",
    "tierCue": "烙印直擊＋延時爆",
    "decorative": "可減黑霧與刻紋。",
    "description": "直接打最近合法敵並烙黑印，印記留宿主、定時倒縮；到權威延時爆事件顯爆點與實際傷，再清除；Ⅰ無擊殺傳爆。 美術語彙：黑印、短倒數暗紋及合法傳爆危險線，與19D門籤怪霧標記形狀區別。",
    "fixtureNote": "19D附印須另型，不以印動畫視作必然死亡；無合法傳爆不畫線。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "ink"
      },
      {
        "index": 1,
        "kind": "blast",
        "geometry": "area",
        "motif": "ink"
      }
    ]
  },
  {
    "id": "19A-II",
    "palette": [
      "#d195da"
    ],
    "style": "墨黑藕紫倒數印",
    "motif": "黏印、預警線、延時裂墨分拍，傳接只按事件",
    "motifKind": "ink",
    "tierCue": "提高烙印自身爆傷",
    "decorative": "可減爆外黑煙。",
    "description": "保留合法直擊、印與延時爆，Ⅱ提高烙印自身爆傷，爆點更清楚但不增範圍/持續/傳鏈。 美術語彙：黑印、短倒數暗紋及合法傳爆危險線，與19D門籤怪霧標記形狀區別。",
    "fixtureNote": "不提前計算或回放更多死亡爆；保持原直擊。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "ink"
      },
      {
        "index": 1,
        "kind": "blast",
        "geometry": "area",
        "motif": "ink"
      }
    ]
  },
  {
    "id": "19A-III",
    "palette": [
      "#d195da"
    ],
    "style": "墨黑藕紫倒數印",
    "motif": "黏印、預警線、延時裂墨分拍，傳接只按事件",
    "motifKind": "ink",
    "tierCue": "解鎖有限擊殺傳爆",
    "decorative": "可減鏈上黑火點。",
    "description": "原印與爆仍在，Ⅲ本次直擊或該烙本身合法擊倒時才向鄰敵送一根有限衍生爆；死亡點至授權鄰靶短危險線與接手爆，無鄰敵停。 美術語彙：黑印、短倒數暗紋及合法傳爆危險線，與19D門籤怪霧標記形狀區別。",
    "fixtureNote": "別招/道具I/召物擊殺不能開此鏈；不與19D咒霧接力混為一根。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "ink"
      },
      {
        "index": 1,
        "kind": "blast",
        "geometry": "area",
        "motif": "ink"
      },
      {
        "index": 2,
        "kind": "killLink",
        "geometry": "point",
        "motif": "ink"
      }
    ]
  },
  {
    "id": "19A-IV",
    "palette": [
      "#d195da"
    ],
    "style": "墨黑藕紫倒數印",
    "motif": "黏印、預警線、延時裂墨分拍，傳接只按事件",
    "motifKind": "ink",
    "tierCue": "傳爆可再移交一個未訪敵但到該次即停止，孤王固有首爆不變",
    "decorative": "可減接手間細霧。",
    "description": "前階有限擊倒傳爆；Ⅳ合法傳爆可再移交一次未訪敵，第二段以獨立短鏈與實際爆點，該次即停止；孤王照原固有首爆。 美術語彙：黑印、短倒數暗紋及合法傳爆危險線，與19D門籤怪霧標記形狀區別。",
    "fixtureNote": "未訪敵、來源及止點必依權威；不得將第二傳爆呈現成無限連鎖。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "ink"
      },
      {
        "index": 1,
        "kind": "blast",
        "geometry": "area",
        "motif": "ink"
      },
      {
        "index": 2,
        "kind": "killLink",
        "geometry": "point",
        "motif": "ink"
      },
      {
        "index": 3,
        "kind": "killLink",
        "geometry": "point",
        "motif": "ink"
      }
    ]
  },
  {
    "id": "19B-I",
    "palette": [
      "#acbdc7"
    ],
    "style": "煙灰椅座怪聲",
    "motif": "外放寬環、短收窄環，不把免推做位移",
    "motifKind": "sound",
    "tierCue": "擴張打擊與擊退",
    "decorative": "可減幽影與音環細紋。",
    "description": "近側真實聲源位置顯空椅剪影並外擴聲環，命中且控制獲准才顯敵員推出，免移王也有聲傷；外環結束回收。 美術語彙：空椅短影與灰粗聲環，椅裂、細環收返區別階段。",
    "fixtureNote": "椅子不堵路，推出僅實際可移靶；聲壓應可靜音視覺辨認。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "sound"
      }
    ]
  },
  {
    "id": "19B-II",
    "palette": [
      "#acbdc7"
    ],
    "style": "煙灰椅座怪聲",
    "motif": "外放寬環、短收窄環，不把免推做位移",
    "motifKind": "sound",
    "tierCue": "增加聲壓基傷",
    "decorative": "可減灰環霧層。",
    "description": "Ⅰ近聲環、合法擊退不變；Ⅱ聲壓基傷提高，厚實環線和命中回饋即可，不增加圈數、範圍或推距。 美術語彙：空椅短影與灰粗聲環，椅裂、細環收返區別階段。",
    "fixtureNote": "傷加重不是第二個聲環或額外位移。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "sound"
      }
    ]
  },
  {
    "id": "19B-III",
    "palette": [
      "#acbdc7"
    ],
    "style": "煙灰椅座怪聲",
    "motif": "外放寬環、短收窄環，不把免推做位移",
    "motifKind": "sound",
    "tierCue": "椅面裂開時中央尖鳴",
    "decorative": "可減椅碎及聲線。",
    "description": "前階外環保持；Ⅲ椅面合法裂開節點顯中央尖鳴一次，用裂椅與中心窄尖波區別原擴環。 美術語彙：空椅短影與灰粗聲環，椅裂、細環收返區別階段。",
    "fixtureNote": "中央尖鳴不等於全場推或真實碎件碰撞。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "sound"
      },
      {
        "index": 1,
        "kind": "returnSound",
        "geometry": "area",
        "motif": "sound"
      }
    ]
  },
  {
    "id": "19B-IV",
    "palette": [
      "#acbdc7"
    ],
    "style": "煙灰椅座怪聲",
    "motif": "外放寬環、短收窄環，不把免推做位移",
    "motifKind": "sound",
    "tierCue": "消散後細內環回擊、不再推",
    "decorative": "可減細內環灰霧。",
    "description": "外環、尖鳴維持；Ⅳ椅消散後細內環回擊，以實際內收方向表示一次追加傷，明確不再次推出；結束清除椅及環。 美術語彙：空椅短影與灰粗聲環，椅裂、細環收返區別階段。",
    "fixtureNote": "內環不牽引，外推及後回擊判定分離。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "sound"
      },
      {
        "index": 1,
        "kind": "returnSound",
        "geometry": "area",
        "motif": "sound"
      },
      {
        "index": 2,
        "kind": "returnSound",
        "geometry": "area",
        "motif": "sound"
      }
    ]
  },
  {
    "id": "19D",
    "palette": [
      "#c9a6c5"
    ],
    "style": "灰紫門籤殘霧",
    "motif": "單咒位，死亡點才攤薄霧，不再傳染",
    "motifKind": "shadow",
    "tierCue": "任院原生玩家直接傷附一槽咒印。帶印者由合法原根擊倒時在死亡點爆一次，咒霧不是新的烙印或傳印。原有 19A 的詛咒及傳爆完全照舊。",
    "decorative": "可減咒霧外黑煙和門籤細字，密集印可簡為邊緣小標。",
    "description": "被／獨立；任院P原生玩家直傷於合法靶留雙面門籤咒印，刷新一槽；帶印者合法原根K擊倒，在死亡點一次咒霧爆，立即消除印和槽。活王不爆；原19A倒數詛咒與自身擊殺鏈另形另帳。",
    "fixtureNote": "同靶唯一印及唯一死亡；咒霧擊倒不能再開道具或主招的連鎖。",
    "segments": []
  },
  {
    "id": "20A-I",
    "palette": [
      "#aabacc"
    ],
    "style": "鐵灰齒炮套筒",
    "motif": "固定炮座施放，沿直炮畫硬質短節",
    "motifKind": "mechanical",
    "tierCue": "固定砲座直砲",
    "decorative": "可減機械齒輪、煙與後座殘影。",
    "description": "玩家側在權威安置位置立固定砲座並顯實際投影；每個原生有效週期按合法直線瞄敵發砲彈，真實路徑及命中、期限結束退場。 美術語彙：鐵灰固定砲座、可讀瞄線與鋼砲彈形。",
    "fixtureNote": "渲染物件限制不減合法子彈；無靶不畫假攻擊。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "summon",
        "geometry": "summon",
        "motif": "mechanical"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "mechanical"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "mechanical"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "mechanical"
      }
    ]
  },
  {
    "id": "20A-II",
    "palette": [
      "#aabacc"
    ],
    "style": "鐵灰齒炮套筒",
    "motif": "固定炮座施放，沿直炮畫硬質短節",
    "motifKind": "mechanical",
    "tierCue": "單砲基傷提高",
    "decorative": "可減砲口煙光。",
    "description": "原砲座、直線合法瞄擊、壽命與週期；Ⅱ單砲基傷提高，實際砲彈接觸短亮及更厚音，不能增加彈數或攻速。 美術語彙：鐵灰固定砲座、可讀瞄線與鋼砲彈形。",
    "fixtureNote": "召喚攻速、數量與飛行速度仍各依合法詞綴；音不當計時。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "summon",
        "geometry": "summon",
        "motif": "mechanical"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "mechanical"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "mechanical"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "mechanical"
      }
    ]
  },
  {
    "id": "20A-III",
    "palette": [
      "#aabacc"
    ],
    "style": "鐵灰齒炮套筒",
    "motif": "固定炮座施放，沿直炮畫硬質短節",
    "motifKind": "mechanical",
    "tierCue": "砲彈穿透首敵",
    "decorative": "可減穿過後的短煙尾。",
    "description": "ⅠⅡ砲座直彈照舊；Ⅲ實際彈頭穿首敵，首碰顯擊點後保持同路繼續走至後靶，按權威穿透及結束。 美術語彙：鐵灰固定砲座、可讀瞄線與鋼砲彈形。",
    "fixtureNote": "不是改派或多射；不能把所有砲都一律穿透多個無界目標。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "summon",
        "geometry": "summon",
        "motif": "mechanical"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "mechanical"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "mechanical"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "mechanical"
      }
    ]
  },
  {
    "id": "20A-IV",
    "palette": [
      "#aabacc"
    ],
    "style": "鐵灰齒炮套筒",
    "motif": "固定炮座施放，沿直炮畫硬質短節",
    "motifKind": "mechanical",
    "tierCue": "收台時固定拆台重砲",
    "decorative": "可減拆台螺栓、煙火。",
    "description": "前階砲座持續合法發射；Ⅳ真正收台時從原砲座點沿規格方向發一次終端重砲，重砲與日常直彈節點區分，回收座體及影。 美術語彙：鐵灰固定砲座、可讀瞄線與鋼砲彈形。",
    "fixtureNote": "不每輪改派就拆台；終端砲不另立砲座、不能因掉幀省略權威碰撞。 高密度及倍速只合併輔助圖音，權威事件不丟失；動作依邏輯時間。",
    "segments": [
      {
        "index": 0,
        "kind": "summon",
        "geometry": "summon",
        "motif": "mechanical"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "mechanical"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "mechanical"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "mechanical"
      },
      {
        "index": 4,
        "kind": "summonExit",
        "geometry": "summon",
        "motif": "mechanical"
      }
    ]
  },
  {
    "id": "20D",
    "palette": [
      "#d7b879"
    ],
    "style": "青銅扳輪碎片",
    "motif": "同砲最後裂片，若合法改派則保留同一根",
    "motifKind": "mechanical",
    "tierCue": "每枚合規砲彈都有一次改派失效原靶的機會，原靶仍合法就照飛；有效命中轉成原砲直傷＋著彈碎片，碎片是彈頭的終端形態，非再射一次。",
    "decorative": "可減齒輪轉動與碎片亮粒；保關鍵改派、著彈區。",
    "description": "強／20A；合規砲彈真正失靶時才以同一彈頭一次改派事件顯路徑彎折和短扳輪記號，原靶仍合法沿原路；每次有效著彈點顯原砲直傷及終端碎片範圍，砲頭仍同源而非再射。武器二選一不做戰場演出。",
    "fixtureNote": "保留原碰撞及合法攻距；改派不續生新彈，碎片不當成召物原生擊中；同點不重算直接命中。",
    "segments": []
  }
]);
