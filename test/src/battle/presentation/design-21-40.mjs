// 4B visual directions only; source compiler supplies exact contract and segments.
export const design21to40 = [
  {
    "id": "21A-I",
    "palette": [
      "#82deab",
      "#fff2a6"
    ],
    "style": "玻璃與乳化液",
    "motif": "雙色液滴先散再聚",
    "motifKind": "vial",
    "tierCue": "一枚玻璃瓶落地，雙色斷口",
    "decorative": "玻璃細碎、亮泡、蒸氣、拖尾亮塵；不畫未命中的假液傷。",
    "segments": [
      {
        "index": 0,
        "kind": "bottle",
        "geometry": "path",
        "motif": "droplet",
        "conditional": "子滴落點來源及追索由合法事件；僅示意不推導"
      }
    ],
    "fixtureNote": "子滴落點來源及追索由合法事件；僅示意不推導"
  },
  {
    "id": "21A-II",
    "palette": [
      "#82deab",
      "#fff2a6"
    ],
    "style": "玻璃與乳化液",
    "motif": "雙色液滴先散再聚",
    "motifKind": "vial",
    "tierCue": "落點分離子滴",
    "decorative": "玻璃細碎、亮泡、蒸氣、拖尾亮塵；不畫未命中的假液傷。",
    "segments": [
      {
        "index": 0,
        "kind": "bottle",
        "geometry": "path",
        "motif": "droplet",
        "conditional": "子滴落點來源及追索由合法事件；僅示意不推導"
      },
      {
        "index": 1,
        "kind": "splitDrop",
        "geometry": "path",
        "motif": "droplet",
        "conditional": "子滴落點來源及追索由合法事件；僅示意不推導"
      },
      {
        "index": 2,
        "kind": "splitDrop",
        "geometry": "path",
        "motif": "droplet",
        "conditional": "子滴落點來源及追索由合法事件；僅示意不推導"
      },
      {
        "index": 3,
        "kind": "splitDrop",
        "geometry": "path",
        "motif": "droplet",
        "conditional": "子滴落點來源及追索由合法事件；僅示意不推導"
      }
    ],
    "fixtureNote": "子滴落點來源及追索由合法事件；僅示意不推導"
  },
  {
    "id": "21A-III",
    "palette": [
      "#82deab",
      "#fff2a6"
    ],
    "style": "玻璃與乳化液",
    "motif": "雙色液滴先散再聚",
    "motifKind": "vial",
    "tierCue": "子滴各依合法索敵轉向",
    "decorative": "玻璃細碎、亮泡、蒸氣、拖尾亮塵；不畫未命中的假液傷。",
    "segments": [
      {
        "index": 0,
        "kind": "bottle",
        "geometry": "path",
        "motif": "droplet",
        "conditional": "子滴落點來源及追索由合法事件；僅示意不推導"
      },
      {
        "index": 1,
        "kind": "splitDrop",
        "geometry": "path",
        "motif": "droplet",
        "conditional": "子滴落點來源及追索由合法事件；僅示意不推導"
      },
      {
        "index": 2,
        "kind": "splitDrop",
        "geometry": "path",
        "motif": "droplet",
        "conditional": "子滴落點來源及追索由合法事件；僅示意不推導"
      },
      {
        "index": 3,
        "kind": "splitDrop",
        "geometry": "path",
        "motif": "droplet",
        "conditional": "子滴落點來源及追索由合法事件；僅示意不推導"
      }
    ],
    "fixtureNote": "子滴落點來源及追索由合法事件；僅示意不推導"
  },
  {
    "id": "21A-IV",
    "palette": [
      "#82deab",
      "#fff2a6"
    ],
    "style": "玻璃與乳化液",
    "motif": "雙色液滴先散再聚",
    "motifKind": "vial",
    "tierCue": "子滴實終點碎成液珠，非再生子滴",
    "decorative": "玻璃細碎、亮泡、蒸氣、拖尾亮塵；不畫未命中的假液傷。",
    "segments": [
      {
        "index": 0,
        "kind": "bottle",
        "geometry": "path",
        "motif": "droplet",
        "conditional": "子滴落點來源及追索由合法事件；僅示意不推導"
      },
      {
        "index": 1,
        "kind": "splitDrop",
        "geometry": "path",
        "motif": "droplet",
        "conditional": "子滴落點來源及追索由合法事件；僅示意不推導"
      },
      {
        "index": 2,
        "kind": "splitDrop",
        "geometry": "path",
        "motif": "droplet",
        "conditional": "子滴落點來源及追索由合法事件；僅示意不推導"
      },
      {
        "index": 3,
        "kind": "splitDrop",
        "geometry": "path",
        "motif": "droplet",
        "conditional": "子滴落點來源及追索由合法事件；僅示意不推導"
      },
      {
        "index": 4,
        "kind": "splitEndpoint",
        "geometry": "area",
        "motif": "droplet",
        "conditional": "子滴落點來源及追索由合法事件；僅示意不推導"
      },
      {
        "index": 5,
        "kind": "splitEndpoint",
        "geometry": "area",
        "motif": "droplet",
        "conditional": "子滴落點來源及追索由合法事件；僅示意不推導"
      },
      {
        "index": 6,
        "kind": "splitEndpoint",
        "geometry": "area",
        "motif": "droplet",
        "conditional": "子滴落點來源及追索由合法事件；僅示意不推導"
      }
    ],
    "fixtureNote": "子滴落點來源及追索由合法事件；僅示意不推導"
  },
  {
    "id": "21D",
    "palette": [
      "#8ccd52",
      "#f9dc74"
    ],
    "style": "液膜與瓶蓋",
    "motif": "液膜與瓶蓋",
    "motifKind": "water",
    "tierCue": "主瓶落點液膜亮邊；子滴不鋪液，離域撤除",
    "decorative": "液泡、蒸氣、液體內流紋、玻璃瓶蓋小飾圖。",
    "segments": [],
    "fixtureNote": "破瓶、原技分裂、子滴追索與終爆照原樣；液傷不附毒／易傷、不再造瓶。"
  },
  {
    "id": "22A-I",
    "palette": [
      "#b79df8",
      "#f7e6ff"
    ],
    "style": "刻石晶光",
    "motif": "明亮折線分段閃",
    "motifKind": "ruler",
    "tierCue": "石芯第一次碰撞折向",
    "decorative": "刻面小高光、落塵、折線尾光，不以持續全亮線假示持傷。",
    "segments": [
      {
        "index": 0,
        "kind": "bounce",
        "geometry": "path",
        "motif": "zigzag",
        "conditional": "每跳需合法碰撞；無跳末段條件"
      }
    ],
    "fixtureNote": "每跳需合法碰撞；無跳末段條件"
  },
  {
    "id": "22A-II",
    "palette": [
      "#b79df8",
      "#f7e6ff"
    ],
    "style": "刻石晶光",
    "motif": "明亮折線分段閃",
    "motifKind": "ruler",
    "tierCue": "刻痕分段增跳，不由粒子反彈",
    "decorative": "刻面小高光、落塵、折線尾光，不以持續全亮線假示持傷。",
    "segments": [
      {
        "index": 0,
        "kind": "bounce",
        "geometry": "path",
        "motif": "zigzag",
        "conditional": "每跳需合法碰撞；無跳末段條件"
      }
    ],
    "fixtureNote": "每跳需合法碰撞；無跳末段條件"
  },
  {
    "id": "22A-III",
    "palette": [
      "#b79df8",
      "#f7e6ff"
    ],
    "style": "刻石晶光",
    "motif": "明亮折線分段閃",
    "motifKind": "ruler",
    "tierCue": "合法跳段間亮交叉刻線",
    "decorative": "刻面小高光、落塵、折線尾光，不以持續全亮線假示持傷。",
    "segments": [
      {
        "index": 0,
        "kind": "bounce",
        "geometry": "path",
        "motif": "zigzag",
        "conditional": "每跳需合法碰撞；無跳末段條件"
      },
      {
        "index": 1,
        "kind": "betweenBounce",
        "geometry": "line",
        "motif": "zigzag",
        "conditional": "每跳需合法碰撞；無跳末段條件"
      },
      {
        "index": 2,
        "kind": "betweenBounce",
        "geometry": "line",
        "motif": "zigzag",
        "conditional": "每跳需合法碰撞；無跳末段條件"
      },
      {
        "index": 3,
        "kind": "betweenBounce",
        "geometry": "line",
        "motif": "zigzag",
        "conditional": "每跳需合法碰撞；無跳末段條件"
      }
    ],
    "fixtureNote": "每跳需合法碰撞；無跳末段條件"
  },
  {
    "id": "22A-IV",
    "palette": [
      "#b79df8",
      "#f7e6ff"
    ],
    "style": "刻石晶光",
    "motif": "明亮折線分段閃",
    "motifKind": "ruler",
    "tierCue": "末跳或者無跳原靶落終印",
    "decorative": "刻面小高光、落塵、折線尾光，不以持續全亮線假示持傷。",
    "segments": [
      {
        "index": 0,
        "kind": "bounce",
        "geometry": "path",
        "motif": "zigzag",
        "conditional": "每跳需合法碰撞；無跳末段條件"
      },
      {
        "index": 1,
        "kind": "betweenBounce",
        "geometry": "line",
        "motif": "zigzag",
        "conditional": "每跳需合法碰撞；無跳末段條件"
      },
      {
        "index": 2,
        "kind": "betweenBounce",
        "geometry": "line",
        "motif": "zigzag",
        "conditional": "每跳需合法碰撞；無跳末段條件"
      },
      {
        "index": 3,
        "kind": "betweenBounce",
        "geometry": "line",
        "motif": "zigzag",
        "conditional": "每跳需合法碰撞；無跳末段條件"
      },
      {
        "index": 4,
        "kind": "lastBounce",
        "geometry": "point",
        "motif": "zigzag",
        "conditional": "每跳需合法碰撞；無跳末段條件"
      }
    ],
    "fixtureNote": "每跳需合法碰撞；無跳末段條件"
  },
  {
    "id": "22B-I",
    "palette": [
      "#a785ed",
      "#f2baff"
    ],
    "style": "四面透光符尺",
    "motif": "紫框變十字符印",
    "motifKind": "frame",
    "tierCue": "相對兩尺向心合攏",
    "decorative": "符尺邊飾、角點火花、中心光暈；框內不全填色遮敵。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      },
      {
        "index": 1,
        "kind": "direct",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      }
    ],
    "fixtureNote": "向心移動面而非停留域；終擊不按邊數重算"
  },
  {
    "id": "22B-II",
    "palette": [
      "#a785ed",
      "#f2baff"
    ],
    "style": "四面透光符尺",
    "motif": "紫框變十字符印",
    "motifKind": "frame",
    "tierCue": "另一對符尺合入",
    "decorative": "符尺邊飾、角點火花、中心光暈；框內不全填色遮敵。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      },
      {
        "index": 1,
        "kind": "direct",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      },
      {
        "index": 2,
        "kind": "direct",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      },
      {
        "index": 3,
        "kind": "direct",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      }
    ],
    "fixtureNote": "向心移動面而非停留域；終擊不按邊數重算"
  },
  {
    "id": "22B-III",
    "palette": [
      "#a785ed",
      "#f2baff"
    ],
    "style": "四面透光符尺",
    "motif": "紫框變十字符印",
    "motifKind": "frame",
    "tierCue": "沿途切割隨實際尺邊閃動",
    "decorative": "符尺邊飾、角點火花、中心光暈；框內不全填色遮敵。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      },
      {
        "index": 1,
        "kind": "direct",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      },
      {
        "index": 2,
        "kind": "direct",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      },
      {
        "index": 3,
        "kind": "direct",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      },
      {
        "index": 4,
        "kind": "edgeCut",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      },
      {
        "index": 5,
        "kind": "edgeCut",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      },
      {
        "index": 6,
        "kind": "edgeCut",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      },
      {
        "index": 7,
        "kind": "edgeCut",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      }
    ],
    "fixtureNote": "向心移動面而非停留域；終擊不按邊數重算"
  },
  {
    "id": "22B-IV",
    "palette": [
      "#a785ed",
      "#f2baff"
    ],
    "style": "四面透光符尺",
    "motif": "紫框變十字符印",
    "motifKind": "frame",
    "tierCue": "中心十字沿合法兩軸破印後撤",
    "decorative": "符尺邊飾、角點火花、中心光暈；框內不全填色遮敵。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      },
      {
        "index": 1,
        "kind": "direct",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      },
      {
        "index": 2,
        "kind": "direct",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      },
      {
        "index": 3,
        "kind": "direct",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      },
      {
        "index": 4,
        "kind": "edgeCut",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      },
      {
        "index": 5,
        "kind": "edgeCut",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      },
      {
        "index": 6,
        "kind": "edgeCut",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      },
      {
        "index": 7,
        "kind": "edgeCut",
        "geometry": "line",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      },
      {
        "index": 8,
        "kind": "cross",
        "geometry": "path",
        "motif": "frame",
        "conditional": "向心移動面而非停留域；終擊不按邊數重算"
      }
    ],
    "fixtureNote": "向心移動面而非停留域；終擊不按邊數重算"
  },
  {
    "id": "22D",
    "palette": [
      "#d39eff",
      "#fff0cc"
    ],
    "style": "薄紫殘光",
    "motif": "薄紫殘光",
    "motifKind": "spark",
    "tierCue": "原技終止才延時向側留光；不重播原招",
    "decorative": "光扣外形、倒影閃粒、流光拖尾。",
    "segments": [],
    "fixtureNote": "只讀一次終止事件；殘光為終端，不再彈跳、封框或複製。"
  },
  {
    "id": "23A-I",
    "palette": [
      "#c1a289",
      "#fff0ce"
    ],
    "style": "砂岩與灰泥",
    "motif": "頂點、雙腳、倒塌剪影",
    "motifKind": "arch",
    "tierCue": "拱頂輪廓落砸",
    "decorative": "石紋細節、粉塵、碎礫、地面震動；只裝飾碎片不畫新碰撞。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "arch",
        "conditional": "不是沿接近線逐節破土；大型王多部位只算同段一次"
      }
    ],
    "fixtureNote": "不是沿接近線逐節破土；大型王多部位只算同段一次"
  },
  {
    "id": "23A-II",
    "palette": [
      "#c1a289",
      "#fff0ce"
    ],
    "style": "砂岩與灰泥",
    "motif": "頂點、雙腳、倒塌剪影",
    "motifKind": "arch",
    "tierCue": "雙腳各依序落砸",
    "decorative": "石紋細節、粉塵、碎礫、地面震動；只裝飾碎片不畫新碰撞。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "arch",
        "conditional": "不是沿接近線逐節破土；大型王多部位只算同段一次"
      },
      {
        "index": 1,
        "kind": "archLeg",
        "geometry": "point",
        "motif": "arch",
        "conditional": "不是沿接近線逐節破土；大型王多部位只算同段一次"
      },
      {
        "index": 2,
        "kind": "archLeg",
        "geometry": "point",
        "motif": "arch",
        "conditional": "不是沿接近線逐節破土；大型王多部位只算同段一次"
      }
    ],
    "fixtureNote": "不是沿接近線逐節破土；大型王多部位只算同段一次"
  },
  {
    "id": "23A-III",
    "palette": [
      "#c1a289",
      "#fff0ce"
    ],
    "style": "砂岩與灰泥",
    "motif": "頂點、雙腳、倒塌剪影",
    "motifKind": "arch",
    "tierCue": "普通靶合法移動才畫推離箭",
    "decorative": "石紋細節、粉塵、碎礫、地面震動；只裝飾碎片不畫新碰撞。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "arch",
        "conditional": "不是沿接近線逐節破土；大型王多部位只算同段一次"
      },
      {
        "index": 1,
        "kind": "archLeg",
        "geometry": "point",
        "motif": "arch",
        "conditional": "不是沿接近線逐節破土；大型王多部位只算同段一次"
      },
      {
        "index": 2,
        "kind": "archLeg",
        "geometry": "point",
        "motif": "arch",
        "conditional": "不是沿接近線逐節破土；大型王多部位只算同段一次"
      }
    ],
    "fixtureNote": "不是沿接近線逐節破土；大型王多部位只算同段一次"
  },
  {
    "id": "23A-IV",
    "palette": [
      "#c1a289",
      "#fff0ce"
    ],
    "style": "砂岩與灰泥",
    "motif": "頂點、雙腳、倒塌剪影",
    "motifKind": "arch",
    "tierCue": "拱外倒塌，地裂沿真實有效區",
    "decorative": "石紋細節、粉塵、碎礫、地面震動；只裝飾碎片不畫新碰撞。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "arch",
        "conditional": "不是沿接近線逐節破土；大型王多部位只算同段一次"
      },
      {
        "index": 1,
        "kind": "archLeg",
        "geometry": "point",
        "motif": "arch",
        "conditional": "不是沿接近線逐節破土；大型王多部位只算同段一次"
      },
      {
        "index": 2,
        "kind": "archLeg",
        "geometry": "point",
        "motif": "arch",
        "conditional": "不是沿接近線逐節破土；大型王多部位只算同段一次"
      },
      {
        "index": 3,
        "kind": "floorCrack",
        "geometry": "path",
        "motif": "arch",
        "conditional": "不是沿接近線逐節破土；大型王多部位只算同段一次"
      }
    ],
    "fixtureNote": "不是沿接近線逐節破土；大型王多部位只算同段一次"
  },
  {
    "id": "23D",
    "palette": [
      "#bfbeb2",
      "#ffe3b2"
    ],
    "style": "三點受力銅印",
    "motif": "三點受力銅印",
    "motifKind": "ruler",
    "tierCue": "架拱事件三支點與短承重區；只隨合法節拍亮起",
    "decorative": "石紋、壓塵、黃標小圖、震動與壓迫高光。",
    "segments": [],
    "fixtureNote": "不攔任何敵彈、不減傷、不阻路或壓住硬控。每道具區同一跳靶去重，重疊合併自己的測點，不變原拱。"
  },
  {
    "id": "24A-I",
    "palette": [
      "#4d95aa",
      "#f5eaff"
    ],
    "style": "黑白晶質門緣",
    "motif": "黑白出口倒向射線",
    "motifKind": "portal",
    "tierCue": "背門單獨射",
    "decorative": "門口紋飾、異質噪點、刃尾殘影；不畫假傳送門連線。",
    "segments": [
      {
        "index": 0,
        "kind": "portal",
        "geometry": "line",
        "motif": "portal",
        "conditional": "交會及非同軸門依事件；不傳送實體"
      }
    ],
    "fixtureNote": "交會及非同軸門依事件；不傳送實體"
  },
  {
    "id": "24A-II",
    "palette": [
      "#4d95aa",
      "#f5eaff"
    ],
    "style": "黑白晶質門緣",
    "motif": "黑白出口倒向射線",
    "motifKind": "portal",
    "tierCue": "正門獨立發射交叉",
    "decorative": "門口紋飾、異質噪點、刃尾殘影；不畫假傳送門連線。",
    "segments": [
      {
        "index": 0,
        "kind": "portal",
        "geometry": "line",
        "motif": "portal",
        "conditional": "交會及非同軸門依事件；不傳送實體"
      },
      {
        "index": 1,
        "kind": "portal",
        "geometry": "line",
        "motif": "portal",
        "conditional": "交會及非同軸門依事件；不傳送實體"
      }
    ],
    "fixtureNote": "交會及非同軸門依事件；不傳送實體"
  },
  {
    "id": "24A-III",
    "palette": [
      "#4d95aa",
      "#f5eaff"
    ],
    "style": "黑白晶質門緣",
    "motif": "黑白出口倒向射線",
    "motifKind": "portal",
    "tierCue": "實際交會處短點光",
    "decorative": "門口紋飾、異質噪點、刃尾殘影；不畫假傳送門連線。",
    "segments": [
      {
        "index": 0,
        "kind": "portal",
        "geometry": "line",
        "motif": "portal",
        "conditional": "交會及非同軸門依事件；不傳送實體"
      },
      {
        "index": 1,
        "kind": "portal",
        "geometry": "line",
        "motif": "portal",
        "conditional": "交會及非同軸門依事件；不傳送實體"
      },
      {
        "index": 2,
        "kind": "intersection",
        "geometry": "point",
        "motif": "portal",
        "conditional": "交會及非同軸門依事件；不傳送實體"
      }
    ],
    "fixtureNote": "交會及非同軸門依事件；不傳送實體"
  },
  {
    "id": "24A-IV",
    "palette": [
      "#4d95aa",
      "#f5eaff"
    ],
    "style": "黑白晶質門緣",
    "motif": "黑白出口倒向射線",
    "motifKind": "portal",
    "tierCue": "第二非同軸門對斜剪，不移目標",
    "decorative": "門口紋飾、異質噪點、刃尾殘影；不畫假傳送門連線。",
    "segments": [
      {
        "index": 0,
        "kind": "portal",
        "geometry": "line",
        "motif": "portal",
        "conditional": "交會及非同軸門依事件；不傳送實體"
      },
      {
        "index": 1,
        "kind": "portal",
        "geometry": "line",
        "motif": "portal",
        "conditional": "交會及非同軸門依事件；不傳送實體"
      },
      {
        "index": 2,
        "kind": "intersection",
        "geometry": "point",
        "motif": "portal",
        "conditional": "交會及非同軸門依事件；不傳送實體"
      },
      {
        "index": 3,
        "kind": "diagonalPair",
        "geometry": "line",
        "motif": "portal",
        "conditional": "交會及非同軸門依事件；不傳送實體"
      },
      {
        "index": 4,
        "kind": "diagonalPair",
        "geometry": "line",
        "motif": "portal",
        "conditional": "交會及非同軸門依事件；不傳送實體"
      }
    ],
    "fixtureNote": "交會及非同軸門依事件；不傳送實體"
  },
  {
    "id": "24B-I",
    "palette": [
      "#b7a7fb",
      "#dff5ff"
    ],
    "style": "漂浮異質晶簇",
    "motif": "一團出膛再分離，顯示不同鎖航線",
    "motifKind": "crystal",
    "tierCue": "群彈出膛分別鎖向",
    "decorative": "異界霧、每彈長尾、起膛煙、落礫碎粒。",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 1,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 2,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 3,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 4,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      }
    ],
    "fixtureNote": "重新認領限第一次失靶，終點落礫由權威"
  },
  {
    "id": "24B-II",
    "palette": [
      "#b7a7fb",
      "#dff5ff"
    ],
    "style": "漂浮異質晶簇",
    "motif": "一團出膛再分離，顯示不同鎖航線",
    "motifKind": "crystal",
    "tierCue": "原路徑同數，晶身高光增厚",
    "decorative": "異界霧、每彈長尾、起膛煙、落礫碎粒。",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 1,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 2,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 3,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 4,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      }
    ],
    "fixtureNote": "重新認領限第一次失靶，終點落礫由權威"
  },
  {
    "id": "24B-III",
    "palette": [
      "#b7a7fb",
      "#dff5ff"
    ],
    "style": "漂浮異質晶簇",
    "motif": "一團出膛再分離，顯示不同鎖航線",
    "motifKind": "crystal",
    "tierCue": "失靶後唯一合法重新分派才轉索線",
    "decorative": "異界霧、每彈長尾、起膛煙、落礫碎粒。",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 1,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 2,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 3,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 4,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      }
    ],
    "fixtureNote": "重新認領限第一次失靶，終點落礫由權威"
  },
  {
    "id": "24B-IV",
    "palette": [
      "#b7a7fb",
      "#dff5ff"
    ],
    "style": "漂浮異質晶簇",
    "motif": "一團出膛再分離，顯示不同鎖航線",
    "motifKind": "crystal",
    "tierCue": "命中後短礫標記合法落點",
    "decorative": "異界霧、每彈長尾、起膛煙、落礫碎粒。",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 1,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 2,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 3,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 4,
        "kind": "projectile",
        "geometry": "path",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 5,
        "kind": "splitEndpoint",
        "geometry": "point",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 6,
        "kind": "splitEndpoint",
        "geometry": "point",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 7,
        "kind": "splitEndpoint",
        "geometry": "point",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 8,
        "kind": "splitEndpoint",
        "geometry": "point",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      },
      {
        "index": 9,
        "kind": "splitEndpoint",
        "geometry": "point",
        "motif": "shards",
        "conditional": "重新認領限第一次失靶，終點落礫由權威"
      }
    ],
    "fixtureNote": "重新認領限第一次失靶，終點落礫由權威"
  },
  {
    "id": "24D",
    "palette": [
      "#718cac",
      "#f9c0f8"
    ],
    "style": "深晶表面裂紋",
    "motif": "深晶表面裂紋",
    "motifKind": "stone",
    "tierCue": "直接有效承傷後來源上短反傷紋；不反彈、不護盾",
    "decorative": "界石立體飾圖、反射亮粒、受擊震動。",
    "segments": [],
    "fixtureNote": "玩家原傷不減不延，不反射彈體；反傷為終端，不再次當玩家承傷。"
  },
  {
    "id": "25A-I",
    "palette": [
      "#42d5ad",
      "#e8fff1"
    ],
    "style": "發光資料刻度",
    "motif": "同心綠環與白回掃",
    "motifKind": "sound",
    "tierCue": "單掃描環一次掃過",
    "decorative": "網格噪點、刻度裝飾、字塊雨、長發光尾。",
    "segments": [
      {
        "index": 0,
        "kind": "sweep",
        "geometry": "area",
        "motif": "rings",
        "conditional": "不判真假；不每畫格反覆打同一敵"
      }
    ],
    "fixtureNote": "不判真假；不每畫格反覆打同一敵"
  },
  {
    "id": "25A-II",
    "palette": [
      "#42d5ad",
      "#e8fff1"
    ],
    "style": "發光資料刻度",
    "motif": "同心綠環與白回掃",
    "motifKind": "sound",
    "tierCue": "穿近列續掃遠列",
    "decorative": "網格噪點、刻度裝飾、字塊雨、長發光尾。",
    "segments": [
      {
        "index": 0,
        "kind": "sweep",
        "geometry": "area",
        "motif": "rings",
        "conditional": "不判真假；不每畫格反覆打同一敵"
      },
      {
        "index": 1,
        "kind": "outerSweep",
        "geometry": "area",
        "motif": "rings",
        "conditional": "不判真假；不每畫格反覆打同一敵"
      }
    ],
    "fixtureNote": "不判真假；不每畫格反覆打同一敵"
  },
  {
    "id": "25A-III",
    "palette": [
      "#42d5ad",
      "#e8fff1"
    ],
    "style": "發光資料刻度",
    "motif": "同心綠環與白回掃",
    "motifKind": "sound",
    "tierCue": "實際命中點白切痕",
    "decorative": "網格噪點、刻度裝飾、字塊雨、長發光尾。",
    "segments": [
      {
        "index": 0,
        "kind": "sweep",
        "geometry": "area",
        "motif": "rings",
        "conditional": "不判真假；不每畫格反覆打同一敵"
      },
      {
        "index": 1,
        "kind": "outerSweep",
        "geometry": "area",
        "motif": "rings",
        "conditional": "不判真假；不每畫格反覆打同一敵"
      },
      {
        "index": 2,
        "kind": "scar",
        "geometry": "point",
        "motif": "rings",
        "conditional": "不判真假；不每畫格反覆打同一敵"
      }
    ],
    "fixtureNote": "不判真假；不每畫格反覆打同一敵"
  },
  {
    "id": "25A-IV",
    "palette": [
      "#42d5ad",
      "#e8fff1"
    ],
    "style": "發光資料刻度",
    "motif": "同心綠環與白回掃",
    "motifKind": "sound",
    "tierCue": "結束反向校驗弧",
    "decorative": "網格噪點、刻度裝飾、字塊雨、長發光尾。",
    "segments": [
      {
        "index": 0,
        "kind": "sweep",
        "geometry": "area",
        "motif": "rings",
        "conditional": "不判真假；不每畫格反覆打同一敵"
      },
      {
        "index": 1,
        "kind": "outerSweep",
        "geometry": "area",
        "motif": "rings",
        "conditional": "不判真假；不每畫格反覆打同一敵"
      },
      {
        "index": 2,
        "kind": "scar",
        "geometry": "point",
        "motif": "rings",
        "conditional": "不判真假；不每畫格反覆打同一敵"
      },
      {
        "index": 3,
        "kind": "returnSweep",
        "geometry": "area",
        "motif": "rings",
        "conditional": "不判真假；不每畫格反覆打同一敵"
      }
    ],
    "fixtureNote": "不判真假；不每畫格反覆打同一敵"
  },
  {
    "id": "25B-I",
    "palette": [
      "#41b5d7",
      "#e3fffa"
    ],
    "style": "封裝方塊",
    "motif": "方塊虛實變化有節拍",
    "motifKind": "grid",
    "tierCue": "一束實心資料塊",
    "decorative": "細像素噪聲、傳輸文字、立體方框，以短拖尾代替大量粒子。",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "line",
        "motif": "blocks",
        "conditional": "定序而非瓶液同時分裂；尾包不重入發起器"
      }
    ],
    "fixtureNote": "定序而非瓶液同時分裂；尾包不重入發起器"
  },
  {
    "id": "25B-II",
    "palette": [
      "#41b5d7",
      "#e3fffa"
    ],
    "style": "封裝方塊",
    "motif": "方塊虛實變化有節拍",
    "motifKind": "grid",
    "tierCue": "獨立尾包半透輪廓",
    "decorative": "細像素噪聲、傳輸文字、立體方框，以短拖尾代替大量粒子。",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "line",
        "motif": "blocks",
        "conditional": "定序而非瓶液同時分裂；尾包不重入發起器"
      },
      {
        "index": 1,
        "kind": "packetTail",
        "geometry": "line",
        "motif": "blocks",
        "conditional": "定序而非瓶液同時分裂；尾包不重入發起器"
      }
    ],
    "fixtureNote": "定序而非瓶液同時分裂；尾包不重入發起器"
  },
  {
    "id": "25B-III",
    "palette": [
      "#41b5d7",
      "#e3fffa"
    ],
    "style": "封裝方塊",
    "motif": "方塊虛實變化有節拍",
    "motifKind": "grid",
    "tierCue": "尾包直貫後列",
    "decorative": "細像素噪聲、傳輸文字、立體方框，以短拖尾代替大量粒子。",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "line",
        "motif": "blocks",
        "conditional": "定序而非瓶液同時分裂；尾包不重入發起器"
      },
      {
        "index": 1,
        "kind": "penetration",
        "geometry": "line",
        "motif": "blocks",
        "conditional": "定序而非瓶液同時分裂；尾包不重入發起器"
      }
    ],
    "fixtureNote": "定序而非瓶液同時分裂；尾包不重入發起器"
  },
  {
    "id": "25B-IV",
    "palette": [
      "#41b5d7",
      "#e3fffa"
    ],
    "style": "封裝方塊",
    "motif": "方塊虛實變化有節拍",
    "motifKind": "grid",
    "tierCue": "終包只向合法未覆蓋位置",
    "decorative": "細像素噪聲、傳輸文字、立體方框，以短拖尾代替大量粒子。",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "line",
        "motif": "blocks",
        "conditional": "定序而非瓶液同時分裂；尾包不重入發起器"
      },
      {
        "index": 1,
        "kind": "penetration",
        "geometry": "line",
        "motif": "blocks",
        "conditional": "定序而非瓶液同時分裂；尾包不重入發起器"
      },
      {
        "index": 2,
        "kind": "packetEnd",
        "geometry": "line",
        "motif": "blocks",
        "conditional": "定序而非瓶液同時分裂；尾包不重入發起器"
      }
    ],
    "fixtureNote": "定序而非瓶液同時分裂；尾包不重入發起器"
  },
  {
    "id": "25D",
    "palette": [
      "#49caca",
      "#ffdf99"
    ],
    "style": "資料收件章",
    "motif": "資料收件章",
    "motifKind": "verdict",
    "tierCue": "有效批次最高實扣份額指向合法旁敵；無旁敵不發",
    "decorative": "訊號章輪廓、像素雜點、傳輸拖尾。",
    "segments": [],
    "fixtureNote": "一批只登記一次副本，實扣基礎不重新乘暴擊或易傷；副本不能轉送、回血、產擊倒獎。"
  },
  {
    "id": "26A-I",
    "palette": [
      "#efd0a1",
      "#fff5dc"
    ],
    "style": "教具及摺紙",
    "motif": "先教具示範，後紙偶輪流亮、可一眼看出誰接棒",
    "motifKind": "puppet",
    "tierCue": "教具先導，短紙影跟做",
    "decorative": "飛紙屑、紙面花紋、手勢殘影、舞臺式光束。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "puppet",
        "conditional": "短紙影，不生成召物"
      },
      {
        "index": 1,
        "kind": "imitation",
        "geometry": "point",
        "motif": "puppet",
        "conditional": "短紙影，不生成召物"
      }
    ],
    "fixtureNote": "短紙影，不生成召物"
  },
  {
    "id": "26A-II",
    "palette": [
      "#efd0a1",
      "#fff5dc"
    ],
    "style": "教具及摺紙",
    "motif": "先教具示範，後紙偶輪流亮、可一眼看出誰接棒",
    "motifKind": "puppet",
    "tierCue": "同事件數，提高原生導示辨識亮度",
    "decorative": "飛紙屑、紙面花紋、手勢殘影、舞臺式光束。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "puppet",
        "conditional": "短紙影，不生成召物"
      },
      {
        "index": 1,
        "kind": "imitation",
        "geometry": "point",
        "motif": "puppet",
        "conditional": "短紙影，不生成召物"
      }
    ],
    "fixtureNote": "短紙影，不生成召物"
  },
  {
    "id": "26A-III",
    "palette": [
      "#efd0a1",
      "#fff5dc"
    ],
    "style": "教具及摺紙",
    "motif": "先教具示範，後紙偶輪流亮、可一眼看出誰接棒",
    "motifKind": "puppet",
    "tierCue": "紙影延時接棒走近末點",
    "decorative": "飛紙屑、紙面花紋、手勢殘影、舞臺式光束。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "puppet",
        "conditional": "短紙影，不生成召物"
      },
      {
        "index": 1,
        "kind": "imitation",
        "geometry": "point",
        "motif": "puppet",
        "conditional": "短紙影，不生成召物"
      },
      {
        "index": 2,
        "kind": "relay",
        "geometry": "path",
        "motif": "puppet",
        "conditional": "短紙影，不生成召物"
      }
    ],
    "fixtureNote": "短紙影，不生成召物"
  },
  {
    "id": "26A-IV",
    "palette": [
      "#efd0a1",
      "#fff5dc"
    ],
    "style": "教具及摺紙",
    "motif": "先教具示範，後紙偶輪流亮、可一眼看出誰接棒",
    "motifKind": "puppet",
    "tierCue": "未打出教具合法移交下一紙影，不生成召物",
    "decorative": "飛紙屑、紙面花紋、手勢殘影、舞臺式光束。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "puppet",
        "conditional": "短紙影，不生成召物"
      },
      {
        "index": 1,
        "kind": "imitation",
        "geometry": "point",
        "motif": "puppet",
        "conditional": "短紙影，不生成召物"
      },
      {
        "index": 2,
        "kind": "relay",
        "geometry": "path",
        "motif": "puppet",
        "conditional": "短紙影，不生成召物"
      },
      {
        "index": 3,
        "kind": "teachingPiece",
        "geometry": "line",
        "motif": "puppet",
        "conditional": "短紙影，不生成召物"
      }
    ],
    "fixtureNote": "短紙影，不生成召物"
  },
  {
    "id": "26B-I",
    "palette": [
      "#dcdcc4",
      "#fff9cf"
    ],
    "style": "深板粉筆",
    "motif": "同一點板書擦掉後再重記，末筆大圈",
    "motifKind": "ink",
    "tierCue": "首筆落擊",
    "decorative": "粉塵雲、粉筆粒子、板書飾線、厚光暈。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "chalk",
        "conditional": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
      }
    ],
    "fixtureNote": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
  },
  {
    "id": "26B-II",
    "palette": [
      "#dcdcc4",
      "#fff9cf"
    ],
    "style": "深板粉筆",
    "motif": "同一點板書擦掉後再重記，末筆大圈",
    "motifKind": "ink",
    "tierCue": "同筆擦淡並重現重擊",
    "decorative": "粉塵雲、粉筆粒子、板書飾線、厚光暈。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "chalk",
        "conditional": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
      },
      {
        "index": 1,
        "kind": "repeat",
        "geometry": "point",
        "motif": "chalk",
        "conditional": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
      }
    ],
    "fixtureNote": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
  },
  {
    "id": "26B-III",
    "palette": [
      "#dcdcc4",
      "#fff9cf"
    ],
    "style": "深板粉筆",
    "motif": "同一點板書擦掉後再重記，末筆大圈",
    "motifKind": "ink",
    "tierCue": "末筆粉塵域顯真實區邊及消失",
    "decorative": "粉塵雲、粉筆粒子、板書飾線、厚光暈。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "chalk",
        "conditional": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
      },
      {
        "index": 1,
        "kind": "repeat",
        "geometry": "point",
        "motif": "chalk",
        "conditional": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "area",
        "motif": "chalk",
        "conditional": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
      },
      {
        "index": 3,
        "kind": "dot",
        "geometry": "area",
        "motif": "chalk",
        "conditional": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
      },
      {
        "index": 4,
        "kind": "dot",
        "geometry": "area",
        "motif": "chalk",
        "conditional": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
      },
      {
        "index": 5,
        "kind": "dot",
        "geometry": "area",
        "motif": "chalk",
        "conditional": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
      }
    ],
    "fixtureNote": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
  },
  {
    "id": "26B-IV",
    "palette": [
      "#dcdcc4",
      "#fff9cf"
    ],
    "style": "深板粉筆",
    "motif": "同一點板書擦掉後再重記，末筆大圈",
    "motifKind": "ink",
    "tierCue": "同招筆畫終點總結下落",
    "decorative": "粉塵雲、粉筆粒子、板書飾線、厚光暈。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "chalk",
        "conditional": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
      },
      {
        "index": 1,
        "kind": "repeat",
        "geometry": "point",
        "motif": "chalk",
        "conditional": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "area",
        "motif": "chalk",
        "conditional": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
      },
      {
        "index": 3,
        "kind": "dot",
        "geometry": "area",
        "motif": "chalk",
        "conditional": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
      },
      {
        "index": 4,
        "kind": "dot",
        "geometry": "area",
        "motif": "chalk",
        "conditional": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
      },
      {
        "index": 5,
        "kind": "dot",
        "geometry": "area",
        "motif": "chalk",
        "conditional": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
      },
      {
        "index": 6,
        "kind": "summary",
        "geometry": "point",
        "motif": "chalk",
        "conditional": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
      }
    ],
    "fixtureNote": "反覆練習的停留收益，不再像斜線礫雨各自鋪別處；不隨機追加新筆"
  },
  {
    "id": "26D",
    "palette": [
      "#fae09a",
      "#fbffff"
    ],
    "style": "板擦邊扣",
    "motif": "板擦邊扣",
    "motifKind": "ruler",
    "tierCue": "原筆或紙偶實擊的合法側移；免控留原位",
    "decorative": "板擦粉塵、教具小光、側移箭頭的飾線。",
    "segments": [],
    "fixtureNote": "不改主技目標或傷；同敵同控制簇合議，同次位移的觸碰不再算命中。"
  },
  {
    "id": "27A-I",
    "palette": [
      "#c6904e",
      "#f8dc84"
    ],
    "style": "榫木與楔邊",
    "motif": "琥珀榫邊與木屑",
    "motifKind": "loom",
    "tierCue": "兩近榫接合一夾",
    "decorative": "木屑、飛塵、金線嵌飾、短震動；除27D真留置外不畫可傷碎屑。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "joints",
        "conditional": "與四邊符尺不同是近榫接合後反向散楔；同相位不堆控"
      }
    ],
    "fixtureNote": "與四邊符尺不同是近榫接合後反向散楔；同相位不堆控"
  },
  {
    "id": "27A-II",
    "palette": [
      "#c6904e",
      "#f8dc84"
    ],
    "style": "榫木與楔邊",
    "motif": "琥珀榫邊與木屑",
    "motifKind": "loom",
    "tierCue": "兩榫各亮接合齒",
    "decorative": "木屑、飛塵、金線嵌飾、短震動；除27D真留置外不畫可傷碎屑。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "joints",
        "conditional": "與四邊符尺不同是近榫接合後反向散楔；同相位不堆控"
      },
      {
        "index": 1,
        "kind": "tooth",
        "geometry": "point",
        "motif": "joints",
        "conditional": "與四邊符尺不同是近榫接合後反向散楔；同相位不堆控"
      },
      {
        "index": 2,
        "kind": "tooth",
        "geometry": "point",
        "motif": "joints",
        "conditional": "與四邊符尺不同是近榫接合後反向散楔；同相位不堆控"
      }
    ],
    "fixtureNote": "與四邊符尺不同是近榫接合後反向散楔；同相位不堆控"
  },
  {
    "id": "27A-III",
    "palette": [
      "#c6904e",
      "#f8dc84"
    ],
    "style": "榫木與楔邊",
    "motif": "琥珀榫邊與木屑",
    "motifKind": "loom",
    "tierCue": "接合後向外吐木楔",
    "decorative": "木屑、飛塵、金線嵌飾、短震動；除27D真留置外不畫可傷碎屑。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "joints",
        "conditional": "與四邊符尺不同是近榫接合後反向散楔；同相位不堆控"
      },
      {
        "index": 1,
        "kind": "tooth",
        "geometry": "point",
        "motif": "joints",
        "conditional": "與四邊符尺不同是近榫接合後反向散楔；同相位不堆控"
      },
      {
        "index": 2,
        "kind": "tooth",
        "geometry": "point",
        "motif": "joints",
        "conditional": "與四邊符尺不同是近榫接合後反向散楔；同相位不堆控"
      },
      {
        "index": 3,
        "kind": "projectile",
        "geometry": "line",
        "motif": "joints",
        "conditional": "與四邊符尺不同是近榫接合後反向散楔；同相位不堆控"
      },
      {
        "index": 4,
        "kind": "projectile",
        "geometry": "line",
        "motif": "joints",
        "conditional": "與四邊符尺不同是近榫接合後反向散楔；同相位不堆控"
      }
    ],
    "fixtureNote": "與四邊符尺不同是近榫接合後反向散楔；同相位不堆控"
  },
  {
    "id": "27A-IV",
    "palette": [
      "#c6904e",
      "#f8dc84"
    ],
    "style": "榫木與楔邊",
    "motif": "琥珀榫邊與木屑",
    "motifKind": "loom",
    "tierCue": "榫心一次短鑿，不另造榫",
    "decorative": "木屑、飛塵、金線嵌飾、短震動；除27D真留置外不畫可傷碎屑。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "joints",
        "conditional": "與四邊符尺不同是近榫接合後反向散楔；同相位不堆控"
      },
      {
        "index": 1,
        "kind": "tooth",
        "geometry": "point",
        "motif": "joints",
        "conditional": "與四邊符尺不同是近榫接合後反向散楔；同相位不堆控"
      },
      {
        "index": 2,
        "kind": "tooth",
        "geometry": "point",
        "motif": "joints",
        "conditional": "與四邊符尺不同是近榫接合後反向散楔；同相位不堆控"
      },
      {
        "index": 3,
        "kind": "projectile",
        "geometry": "line",
        "motif": "joints",
        "conditional": "與四邊符尺不同是近榫接合後反向散楔；同相位不堆控"
      },
      {
        "index": 4,
        "kind": "projectile",
        "geometry": "line",
        "motif": "joints",
        "conditional": "與四邊符尺不同是近榫接合後反向散楔；同相位不堆控"
      },
      {
        "index": 5,
        "kind": "chisel",
        "geometry": "line",
        "motif": "joints",
        "conditional": "與四邊符尺不同是近榫接合後反向散楔；同相位不堆控"
      }
    ],
    "fixtureNote": "與四邊符尺不同是近榫接合後反向散楔；同相位不堆控"
  },
  {
    "id": "27D",
    "palette": [
      "#d99c62",
      "#fff0bd"
    ],
    "style": "薄木屑",
    "motif": "薄木屑",
    "motifKind": "relic",
    "tierCue": "接合後一次短留木屑，實接觸後即撤",
    "decorative": "留置木屑紋理、飛屑粒子、金線小光、受擊震動。",
    "segments": [],
    "fixtureNote": "留置物只觸一次是物件本身耗盡，不是逐波削弱；木屑不長新榫、不阻玩家。"
  },
  {
    "id": "28A-I",
    "palette": [
      "#ac8976",
      "#ffd7a0"
    ],
    "style": "古銅軍陣拓紋",
    "motif": "軍陣剪影去回、路標亮",
    "motifKind": "shadow",
    "tierCue": "寬列影鋒撞擊",
    "decorative": "年代浮塵、旗幟擺動、軍影殘像；行進核心不能以裝飾替換。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "path",
        "motif": "formation",
        "conditional": "寬列衝撞不同於 13A 細舟雙路，碰撞體加大不重複算"
      }
    ],
    "fixtureNote": "寬列衝撞不同於 13A 細舟雙路，碰撞體加大不重複算"
  },
  {
    "id": "28A-II",
    "palette": [
      "#ac8976",
      "#ffd7a0"
    ],
    "style": "古銅軍陣拓紋",
    "motif": "軍陣剪影去回、路標亮",
    "motifKind": "shadow",
    "tierCue": "收尾折返回原路",
    "decorative": "年代浮塵、旗幟擺動、軍影殘像；行進核心不能以裝飾替換。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "path",
        "motif": "formation",
        "conditional": "寬列衝撞不同於 13A 細舟雙路，碰撞體加大不重複算"
      },
      {
        "index": 1,
        "kind": "penetration",
        "geometry": "path",
        "motif": "formation",
        "conditional": "寬列衝撞不同於 13A 細舟雙路，碰撞體加大不重複算"
      }
    ],
    "fixtureNote": "寬列衝撞不同於 13A 細舟雙路，碰撞體加大不重複算"
  },
  {
    "id": "28A-III",
    "palette": [
      "#ac8976",
      "#ffd7a0"
    ],
    "style": "古銅軍陣拓紋",
    "motif": "軍陣剪影去回、路標亮",
    "motifKind": "shadow",
    "tierCue": "回鋒穿越未接觸靶",
    "decorative": "年代浮塵、旗幟擺動、軍影殘像；行進核心不能以裝飾替換。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "path",
        "motif": "formation",
        "conditional": "寬列衝撞不同於 13A 細舟雙路，碰撞體加大不重複算"
      },
      {
        "index": 1,
        "kind": "penetration",
        "geometry": "path",
        "motif": "formation",
        "conditional": "寬列衝撞不同於 13A 細舟雙路，碰撞體加大不重複算"
      }
    ],
    "fixtureNote": "寬列衝撞不同於 13A 細舟雙路，碰撞體加大不重複算"
  },
  {
    "id": "28A-IV",
    "palette": [
      "#ac8976",
      "#ffd7a0"
    ],
    "style": "古銅軍陣拓紋",
    "motif": "軍陣剪影去回、路標亮",
    "motifKind": "shadow",
    "tierCue": "終止接點年代裂紋",
    "decorative": "年代浮塵、旗幟擺動、軍影殘像；行進核心不能以裝飾替換。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "path",
        "motif": "formation",
        "conditional": "寬列衝撞不同於 13A 細舟雙路，碰撞體加大不重複算"
      },
      {
        "index": 1,
        "kind": "penetration",
        "geometry": "path",
        "motif": "formation",
        "conditional": "寬列衝撞不同於 13A 細舟雙路，碰撞體加大不重複算"
      },
      {
        "index": 2,
        "kind": "faultLine",
        "geometry": "line",
        "motif": "formation",
        "conditional": "寬列衝撞不同於 13A 細舟雙路，碰撞體加大不重複算"
      }
    ],
    "fixtureNote": "寬列衝撞不同於 13A 細舟雙路，碰撞體加大不重複算"
  },
  {
    "id": "28B-I",
    "palette": [
      "#aAA096",
      "#f5ddbd"
    ],
    "style": "拓碑與碎石",
    "motif": "碑紋逐層下沉",
    "motifKind": "relic",
    "tierCue": "外拓石紋一波",
    "decorative": "拓紋細節、碎石粉塵、碑字花紋可省，不加實體障礙。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "tablet",
        "conditional": "既定波階而非砸拱；同波同靶一次"
      }
    ],
    "fixtureNote": "既定波階而非砸拱；同波同靶一次"
  },
  {
    "id": "28B-II",
    "palette": [
      "#aAA096",
      "#f5ddbd"
    ],
    "style": "拓碑與碎石",
    "motif": "碑紋逐層下沉",
    "motifKind": "relic",
    "tierCue": "對角斷層增一波",
    "decorative": "拓紋細節、碎石粉塵、碑字花紋可省，不加實體障礙。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "tablet",
        "conditional": "既定波階而非砸拱；同波同靶一次"
      },
      {
        "index": 1,
        "kind": "fault",
        "geometry": "line",
        "motif": "tablet",
        "conditional": "既定波階而非砸拱；同波同靶一次"
      }
    ],
    "fixtureNote": "既定波階而非砸拱；同波同靶一次"
  },
  {
    "id": "28B-III",
    "palette": [
      "#aAA096",
      "#f5ddbd"
    ],
    "style": "拓碑與碎石",
    "motif": "碑紋逐層下沉",
    "motifKind": "relic",
    "tierCue": "外沿掉邊碎落",
    "decorative": "拓紋細節、碎石粉塵、碑字花紋可省，不加實體障礙。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "tablet",
        "conditional": "既定波階而非砸拱；同波同靶一次"
      },
      {
        "index": 1,
        "kind": "fault",
        "geometry": "line",
        "motif": "tablet",
        "conditional": "既定波階而非砸拱；同波同靶一次"
      },
      {
        "index": 2,
        "kind": "splinter",
        "geometry": "point",
        "motif": "tablet",
        "conditional": "既定波階而非砸拱；同波同靶一次"
      }
    ],
    "fixtureNote": "既定波階而非砸拱；同波同靶一次"
  },
  {
    "id": "28B-IV",
    "palette": [
      "#aAA096",
      "#f5ddbd"
    ],
    "style": "拓碑與碎石",
    "motif": "碑紋逐層下沉",
    "motifKind": "relic",
    "tierCue": "碑末向側送裂帶",
    "decorative": "拓紋細節、碎石粉塵、碑字花紋可省，不加實體障礙。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "tablet",
        "conditional": "既定波階而非砸拱；同波同靶一次"
      },
      {
        "index": 1,
        "kind": "fault",
        "geometry": "line",
        "motif": "tablet",
        "conditional": "既定波階而非砸拱；同波同靶一次"
      },
      {
        "index": 2,
        "kind": "splinter",
        "geometry": "point",
        "motif": "tablet",
        "conditional": "既定波階而非砸拱；同波同靶一次"
      },
      {
        "index": 3,
        "kind": "endingFault",
        "geometry": "line",
        "motif": "tablet",
        "conditional": "既定波階而非砸拱；同波同靶一次"
      }
    ],
    "fixtureNote": "既定波階而非砸拱；同波同靶一次"
  },
  {
    "id": "28D",
    "palette": [
      "#b7ad94",
      "#fce5a6"
    ],
    "style": "雙碑刻槽",
    "motif": "雙碑刻槽",
    "motifKind": "relic",
    "tierCue": "合法兩碑相接改成橫波；逾時單碑，不兩者同發",
    "decorative": "碑文飾刻、石縫塵粒、合碑輕微旋光。",
    "segments": [],
    "fixtureNote": "單碑或配對替代不得兩加"
  },
  {
    "id": "29A-I",
    "palette": [
      "#e5e5eb",
      "#ffbf95"
    ],
    "style": "標點白刃",
    "motif": "白頓號砍斷字板",
    "motifKind": "glyph",
    "tierCue": "白頓號正劈",
    "decorative": "墨屑、字板花紋、尾光、章節文字。",
    "segments": [
      {
        "index": 0,
        "kind": "writtenBlade",
        "geometry": "line",
        "motif": "punctuation",
        "conditional": "不是斷吟唱，也非 29B 追射"
      }
    ],
    "fixtureNote": "不是斷吟唱，也非 29B 追射"
  },
  {
    "id": "29A-II",
    "palette": [
      "#e5e5eb",
      "#ffbf95"
    ],
    "style": "標點白刃",
    "motif": "白頓號砍斷字板",
    "motifKind": "glyph",
    "tierCue": "刃端破字",
    "decorative": "墨屑、字板花紋、尾光、章節文字。",
    "segments": [
      {
        "index": 0,
        "kind": "writtenBlade",
        "geometry": "line",
        "motif": "punctuation",
        "conditional": "不是斷吟唱，也非 29B 追射"
      },
      {
        "index": 1,
        "kind": "letterEnd",
        "geometry": "point",
        "motif": "punctuation",
        "conditional": "不是斷吟唱，也非 29B 追射"
      }
    ],
    "fixtureNote": "不是斷吟唱，也非 29B 追射"
  },
  {
    "id": "29A-III",
    "palette": [
      "#e5e5eb",
      "#ffbf95"
    ],
    "style": "標點白刃",
    "motif": "白頓號砍斷字板",
    "motifKind": "glyph",
    "tierCue": "前斬穿透後列",
    "decorative": "墨屑、字板花紋、尾光、章節文字。",
    "segments": [
      {
        "index": 0,
        "kind": "penetration",
        "geometry": "line",
        "motif": "punctuation",
        "conditional": "不是斷吟唱，也非 29B 追射"
      },
      {
        "index": 1,
        "kind": "letterEnd",
        "geometry": "point",
        "motif": "punctuation",
        "conditional": "不是斷吟唱，也非 29B 追射"
      }
    ],
    "fixtureNote": "不是斷吟唱，也非 29B 追射"
  },
  {
    "id": "29A-IV",
    "palette": [
      "#e5e5eb",
      "#ffbf95"
    ],
    "style": "標點白刃",
    "motif": "白頓號砍斷字板",
    "motifKind": "glyph",
    "tierCue": "末端字形刃向兩翼",
    "decorative": "墨屑、字板花紋、尾光、章節文字。",
    "segments": [
      {
        "index": 0,
        "kind": "penetration",
        "geometry": "line",
        "motif": "punctuation",
        "conditional": "不是斷吟唱，也非 29B 追射"
      },
      {
        "index": 1,
        "kind": "letterEnd",
        "geometry": "point",
        "motif": "punctuation",
        "conditional": "不是斷吟唱，也非 29B 追射"
      },
      {
        "index": 2,
        "kind": "letterBlade",
        "geometry": "line",
        "motif": "punctuation",
        "conditional": "不是斷吟唱，也非 29B 追射"
      },
      {
        "index": 3,
        "kind": "letterBlade",
        "geometry": "line",
        "motif": "punctuation",
        "conditional": "不是斷吟唱，也非 29B 追射"
      }
    ],
    "fixtureNote": "不是斷吟唱，也非 29B 追射"
  },
  {
    "id": "29B-I",
    "palette": [
      "#cac2fc",
      "#fff0d0"
    ],
    "style": "字塊與濃墨聲紋",
    "motif": "字塊→可見聲弧→一筆重墨",
    "motifKind": "glyph",
    "tierCue": "封詞字塊接觸",
    "decorative": "字塊飾字、聲波細紋、墨滴、長連續拖尾；不畫附加聲波傷。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "path",
        "motif": "glyph",
        "conditional": "變形節點不是增加飛行距離或等待敵吟唱；轉化不新開攻擊根，每段接觸憑自身去重"
      }
    ],
    "fixtureNote": "變形節點不是增加飛行距離或等待敵吟唱；轉化不新開攻擊根，每段接觸憑自身去重"
  },
  {
    "id": "29B-II",
    "palette": [
      "#cac2fc",
      "#fff0d0"
    ],
    "style": "字塊與濃墨聲紋",
    "motif": "字塊→可見聲弧→一筆重墨",
    "motifKind": "glyph",
    "tierCue": "中段解封成聲弧，過合法前敵",
    "decorative": "字塊飾字、聲波細紋、墨滴、長連續拖尾；不畫附加聲波傷。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "path",
        "motif": "glyph",
        "conditional": "變形節點不是增加飛行距離或等待敵吟唱；轉化不新開攻擊根，每段接觸憑自身去重"
      },
      {
        "index": 1,
        "kind": "voice",
        "geometry": "path",
        "motif": "glyph",
        "conditional": "變形節點不是增加飛行距離或等待敵吟唱；轉化不新開攻擊根，每段接觸憑自身去重"
      }
    ],
    "fixtureNote": "變形節點不是增加飛行距離或等待敵吟唱；轉化不新開攻擊根，每段接觸憑自身去重"
  },
  {
    "id": "29B-III",
    "palette": [
      "#cac2fc",
      "#fff0d0"
    ],
    "style": "字塊與濃墨聲紋",
    "motif": "字塊→可見聲弧→一筆重墨",
    "motifKind": "glyph",
    "tierCue": "末束第一有效接觸短標點裂傷",
    "decorative": "字塊飾字、聲波細紋、墨滴、長連續拖尾；不畫附加聲波傷。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "path",
        "motif": "glyph",
        "conditional": "變形節點不是增加飛行距離或等待敵吟唱；轉化不新開攻擊根，每段接觸憑自身去重"
      },
      {
        "index": 1,
        "kind": "voice",
        "geometry": "path",
        "motif": "glyph",
        "conditional": "變形節點不是增加飛行距離或等待敵吟唱；轉化不新開攻擊根，每段接觸憑自身去重"
      },
      {
        "index": 2,
        "kind": "punctuation",
        "geometry": "point",
        "motif": "glyph",
        "conditional": "變形節點不是增加飛行距離或等待敵吟唱；轉化不新開攻擊根，每段接觸憑自身去重"
      }
    ],
    "fixtureNote": "變形節點不是增加飛行距離或等待敵吟唱；轉化不新開攻擊根，每段接觸憑自身去重"
  },
  {
    "id": "29B-IV",
    "palette": [
      "#cac2fc",
      "#fff0d0"
    ],
    "style": "字塊與濃墨聲紋",
    "motif": "字塊→可見聲弧→一筆重墨",
    "motifKind": "glyph",
    "tierCue": "完成變形墨束收為終點爆",
    "decorative": "字塊飾字、聲波細紋、墨滴、長連續拖尾；不畫附加聲波傷。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "path",
        "motif": "glyph",
        "conditional": "變形節點不是增加飛行距離或等待敵吟唱；轉化不新開攻擊根，每段接觸憑自身去重"
      },
      {
        "index": 1,
        "kind": "voice",
        "geometry": "path",
        "motif": "glyph",
        "conditional": "變形節點不是增加飛行距離或等待敵吟唱；轉化不新開攻擊根，每段接觸憑自身去重"
      },
      {
        "index": 2,
        "kind": "punctuation",
        "geometry": "point",
        "motif": "glyph",
        "conditional": "變形節點不是增加飛行距離或等待敵吟唱；轉化不新開攻擊根，每段接觸憑自身去重"
      },
      {
        "index": 3,
        "kind": "endingBurst",
        "geometry": "point",
        "motif": "glyph",
        "conditional": "變形節點不是增加飛行距離或等待敵吟唱；轉化不新開攻擊根，每段接觸憑自身去重"
      }
    ],
    "fixtureNote": "變形節點不是增加飛行距離或等待敵吟唱；轉化不新開攻擊根，每段接觸憑自身去重"
  },
  {
    "id": "29D",
    "palette": [
      "#ffb697",
      "#fff5d2"
    ],
    "style": "翻字小牌",
    "motif": "翻字小牌",
    "motifKind": "verdict",
    "tierCue": "原傷實際命中貼字；等待自身短延時，在最後合法位置爆",
    "decorative": "文字粒、紙牌翻面、延爆外暈，不顯示擅自估算的倒數數值。",
    "segments": [],
    "fixtureNote": "同靶同一枚待爆字不反覆延期、爆後可再貼；爆傷非本院起始事件。"
  },
  {
    "id": "30A-I",
    "palette": [
      "#a14d62",
      "#fce4bd"
    ],
    "style": "朱砂刻槌",
    "motif": "槌面紅線及落印濺塵",
    "motifKind": "verdict",
    "tierCue": "朝一側扇擊",
    "decorative": "塵粒、印紋、地面震動、槌面厚光；保留方向與邊界。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "cone",
        "motif": "gavel",
        "conditional": "朝一側控壓不同於 19B 近圈；共享位移仲裁"
      }
    ],
    "fixtureNote": "朝一側控壓不同於 19B 近圈；共享位移仲裁"
  },
  {
    "id": "30A-II",
    "palette": [
      "#a14d62",
      "#fce4bd"
    ],
    "style": "朱砂刻槌",
    "motif": "槌面紅線及落印濺塵",
    "motifKind": "verdict",
    "tierCue": "有效普通靶推出才箭示",
    "decorative": "塵粒、印紋、地面震動、槌面厚光；保留方向與邊界。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "cone",
        "motif": "gavel",
        "conditional": "朝一側控壓不同於 19B 近圈；共享位移仲裁"
      }
    ],
    "fixtureNote": "朝一側控壓不同於 19B 近圈；共享位移仲裁"
  },
  {
    "id": "30A-III",
    "palette": [
      "#a14d62",
      "#fce4bd"
    ],
    "style": "朱砂刻槌",
    "motif": "槌面紅線及落印濺塵",
    "motifKind": "verdict",
    "tierCue": "前緣留一段槌印",
    "decorative": "塵粒、印紋、地面震動、槌面厚光；保留方向與邊界。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "cone",
        "motif": "gavel",
        "conditional": "朝一側控壓不同於 19B 近圈；共享位移仲裁"
      },
      {
        "index": 1,
        "kind": "judgmentSeal",
        "geometry": "line",
        "motif": "gavel",
        "conditional": "朝一側控壓不同於 19B 近圈；共享位移仲裁"
      }
    ],
    "fixtureNote": "朝一側控壓不同於 19B 近圈；共享位移仲裁"
  },
  {
    "id": "30A-IV",
    "palette": [
      "#a14d62",
      "#fce4bd"
    ],
    "style": "朱砂刻槌",
    "motif": "槌面紅線及落印濺塵",
    "motifKind": "verdict",
    "tierCue": "末端重槌兩旁震",
    "decorative": "塵粒、印紋、地面震動、槌面厚光；保留方向與邊界。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "cone",
        "motif": "gavel",
        "conditional": "朝一側控壓不同於 19B 近圈；共享位移仲裁"
      },
      {
        "index": 1,
        "kind": "judgmentSeal",
        "geometry": "line",
        "motif": "gavel",
        "conditional": "朝一側控壓不同於 19B 近圈；共享位移仲裁"
      },
      {
        "index": 2,
        "kind": "judgmentShock",
        "geometry": "path",
        "motif": "gavel",
        "conditional": "朝一側控壓不同於 19B 近圈；共享位移仲裁"
      }
    ],
    "fixtureNote": "朝一側控壓不同於 19B 近圈；共享位移仲裁"
  },
  {
    "id": "30B-I",
    "palette": [
      "#b88175",
      "#fff0d6"
    ],
    "style": "印刻封箱",
    "motif": "方形印刻、箱蓋彈開",
    "motifKind": "grid",
    "tierCue": "閉合箱線衝擊",
    "decorative": "箱面印花、光紙細節、粉塵、封條尾光；不可遮敵外觀或血條。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "box",
        "conditional": "不必控住或辨假才炸；封條不另開箱"
      }
    ],
    "fixtureNote": "不必控住或辨假才炸；封條不另開箱"
  },
  {
    "id": "30B-II",
    "palette": [
      "#b88175",
      "#fff0d6"
    ],
    "style": "印刻封箱",
    "motif": "方形印刻、箱蓋彈開",
    "motifKind": "grid",
    "tierCue": "箱蓋上彈撞近旁",
    "decorative": "箱面印花、光紙細節、粉塵、封條尾光；不可遮敵外觀或血條。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "box",
        "conditional": "不必控住或辨假才炸；封條不另開箱"
      },
      {
        "index": 1,
        "kind": "cover",
        "geometry": "area",
        "motif": "box",
        "conditional": "不必控住或辨假才炸；封條不另開箱"
      }
    ],
    "fixtureNote": "不必控住或辨假才炸；封條不另開箱"
  },
  {
    "id": "30B-III",
    "palette": [
      "#b88175",
      "#fff0d6"
    ],
    "style": "印刻封箱",
    "motif": "方形印刻、箱蓋彈開",
    "motifKind": "grid",
    "tierCue": "合法普通靶短禁錮",
    "decorative": "箱面印花、光紙細節、粉塵、封條尾光；不可遮敵外觀或血條。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "box",
        "conditional": "不必控住或辨假才炸；封條不另開箱"
      },
      {
        "index": 1,
        "kind": "cover",
        "geometry": "area",
        "motif": "box",
        "conditional": "不必控住或辨假才炸；封條不另開箱"
      }
    ],
    "fixtureNote": "不必控住或辨假才炸；封條不另開箱"
  },
  {
    "id": "30B-IV",
    "palette": [
      "#b88175",
      "#fff0d6"
    ],
    "style": "印刻封箱",
    "motif": "方形印刻、箱蓋彈開",
    "motifKind": "grid",
    "tierCue": "開箱斜角射出合法實傷封條",
    "decorative": "箱面印花、光紙細節、粉塵、封條尾光；不可遮敵外觀或血條。",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "box",
        "conditional": "不必控住或辨假才炸；封條不另開箱"
      },
      {
        "index": 1,
        "kind": "cover",
        "geometry": "area",
        "motif": "box",
        "conditional": "不必控住或辨假才炸；封條不另開箱"
      },
      {
        "index": 2,
        "kind": "sideSeal",
        "geometry": "line",
        "motif": "box",
        "conditional": "不必控住或辨假才炸；封條不另開箱"
      },
      {
        "index": 3,
        "kind": "sideSeal",
        "geometry": "line",
        "motif": "box",
        "conditional": "不必控住或辨假才炸；封條不另開箱"
      }
    ],
    "fixtureNote": "不必控住或辨假才炸；封條不另開箱"
  },
  {
    "id": "30D",
    "palette": [
      "#dd6a64",
      "#f9dc84"
    ],
    "style": "紅砂裁印",
    "motif": "紅砂裁印",
    "motifKind": "verdict",
    "tierCue": "只有抗性或身份免疫擋合法控請求才落裁印；牆/未中不觸發",
    "decorative": "沙漏輪廓、落砂、淡裁決刻紋，可壓縮為小印。",
    "segments": [],
    "fixtureNote": "同合法控請求對同靶只認一次；不把冰碎／位移碰撞附傷回寫為新拒控。"
  },
  {
    "id": "31A-I",
    "palette": [
      "#c9aa63",
      "#fff3b0"
    ],
    "style": "衡器配重",
    "motif": "秤盤逐格裝滿、滿盤落配重",
    "motifKind": "scale",
    "tierCue": "正常砸擊與合法籌記滿盤重砝碼",
    "decorative": "銅粉、齒紋閃爍",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "scale",
        "conditional": "滿籌才終段，無蓄滿不發"
      },
      {
        "index": 1,
        "kind": "ledgerThreshold",
        "geometry": "point",
        "motif": "scale",
        "conditional": "滿籌才終段，無蓄滿不發"
      }
    ],
    "fixtureNote": "滿籌才終段，無蓄滿不發"
  },
  {
    "id": "31A-II",
    "palette": [
      "#c9aa63",
      "#fff3b0"
    ],
    "style": "衡器配重",
    "motif": "秤盤逐格裝滿、滿盤落配重",
    "motifKind": "scale",
    "tierCue": "基本砸擊加深刻痕，仍依合法籌記",
    "decorative": "較亮銅邊、震動",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "scale",
        "conditional": "滿籌才終段，無蓄滿不發"
      },
      {
        "index": 1,
        "kind": "ledgerThreshold",
        "geometry": "point",
        "motif": "scale",
        "conditional": "滿籌才終段，無蓄滿不發"
      }
    ],
    "fixtureNote": "滿籌才終段，無蓄滿不發"
  },
  {
    "id": "31A-III",
    "palette": [
      "#c9aa63",
      "#fff3b0"
    ],
    "style": "衡器配重",
    "motif": "秤盤逐格裝滿、滿盤落配重",
    "motifKind": "scale",
    "tierCue": "滿盤合法次靶轉傷；單敵集中回擊",
    "decorative": "籌尾散金點",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "scale",
        "conditional": "滿籌才終段，無蓄滿不發"
      },
      {
        "index": 1,
        "kind": "ledgerThreshold",
        "geometry": "point",
        "motif": "scale",
        "conditional": "滿籌才終段，無蓄滿不發"
      },
      {
        "index": 2,
        "kind": "ledgerRebate",
        "geometry": "point",
        "motif": "scale",
        "conditional": "滿籌才終段，無蓄滿不發"
      }
    ],
    "fixtureNote": "滿籌才終段，無蓄滿不發"
  },
  {
    "id": "31A-IV",
    "palette": [
      "#c9aa63",
      "#fff3b0"
    ],
    "style": "衡器配重",
    "motif": "秤盤逐格裝滿、滿盤落配重",
    "motifKind": "scale",
    "tierCue": "差震擊只在正式終端事件",
    "decorative": "銅波細刻線",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "scale",
        "conditional": "滿籌才終段，無蓄滿不發"
      },
      {
        "index": 1,
        "kind": "ledgerThreshold",
        "geometry": "point",
        "motif": "scale",
        "conditional": "滿籌才終段，無蓄滿不發"
      },
      {
        "index": 2,
        "kind": "ledgerRebate",
        "geometry": "point",
        "motif": "scale",
        "conditional": "滿籌才終段，無蓄滿不發"
      },
      {
        "index": 3,
        "kind": "ledgerExit",
        "geometry": "area",
        "motif": "scale",
        "conditional": "滿籌才終段，無蓄滿不發"
      }
    ],
    "fixtureNote": "滿籌才終段，無蓄滿不發"
  },
  {
    "id": "31D",
    "palette": [
      "#ebd281",
      "#fffbce"
    ],
    "style": "黃銅秤片",
    "motif": "黃銅秤片",
    "motifKind": "scale",
    "tierCue": "權威原生直接擊倒正差轉鄰敵一次；不讀金錢或再擴散",
    "decorative": "銅點、硬幣樣裝飾（建議避免混淆真金錢）",
    "segments": [],
    "fixtureNote": "逐唯一權威死亡帳認定餘額；斬殺、複製與道具死亡不生溢額；轉傷不再擴散及回補。"
  },
  {
    "id": "32A-I",
    "palette": [
      "#b68bd5",
      "#f7ddff"
    ],
    "style": "木鼓共鳴環",
    "motif": "鼓點亮邊可靜音讀",
    "motifKind": "sound",
    "tierCue": "中心重拍",
    "decorative": "音符碎屑、地板裝飾",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "rings",
        "conditional": "同心離散帶非掃描行波，畫格數不決定傷害"
      }
    ],
    "fixtureNote": "同心離散帶非掃描行波，畫格數不決定傷害"
  },
  {
    "id": "32A-II",
    "palette": [
      "#b68bd5",
      "#f7ddff"
    ],
    "style": "木鼓共鳴環",
    "motif": "鼓點亮邊可靜音讀",
    "motifKind": "sound",
    "tierCue": "外帶剛拍獨立亮",
    "decorative": "發光譜面",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "rings",
        "conditional": "同心離散帶非掃描行波，畫格數不決定傷害"
      },
      {
        "index": 1,
        "kind": "beatOuter",
        "geometry": "area",
        "motif": "rings",
        "conditional": "同心離散帶非掃描行波，畫格數不決定傷害"
      }
    ],
    "fixtureNote": "同心離散帶非掃描行波，畫格數不決定傷害"
  },
  {
    "id": "32A-III",
    "palette": [
      "#b68bd5",
      "#f7ddff"
    ],
    "style": "木鼓共鳴環",
    "motif": "鼓點亮邊可靜音讀",
    "motifKind": "sound",
    "tierCue": "內外各接反拍",
    "decorative": "尾部音符殘留",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "rings",
        "conditional": "同心離散帶非掃描行波，畫格數不決定傷害"
      },
      {
        "index": 1,
        "kind": "beatOuter",
        "geometry": "area",
        "motif": "rings",
        "conditional": "同心離散帶非掃描行波，畫格數不決定傷害"
      },
      {
        "index": 2,
        "kind": "beatEcho",
        "geometry": "area",
        "motif": "rings",
        "conditional": "同心離散帶非掃描行波，畫格數不決定傷害"
      },
      {
        "index": 3,
        "kind": "beatEcho",
        "geometry": "area",
        "motif": "rings",
        "conditional": "同心離散帶非掃描行波，畫格數不決定傷害"
      }
    ],
    "fixtureNote": "同心離散帶非掃描行波，畫格數不決定傷害"
  },
  {
    "id": "32A-IV",
    "palette": [
      "#b68bd5",
      "#f7ddff"
    ],
    "style": "木鼓共鳴環",
    "motif": "鼓點亮邊可靜音讀",
    "motifKind": "sound",
    "tierCue": "離散收拍向中心合攏，非每幀掃",
    "decorative": "合拍金粉",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "area",
        "motif": "rings",
        "conditional": "同心離散帶非掃描行波，畫格數不決定傷害"
      },
      {
        "index": 1,
        "kind": "beatOuter",
        "geometry": "area",
        "motif": "rings",
        "conditional": "同心離散帶非掃描行波，畫格數不決定傷害"
      },
      {
        "index": 2,
        "kind": "beatEcho",
        "geometry": "area",
        "motif": "rings",
        "conditional": "同心離散帶非掃描行波，畫格數不決定傷害"
      },
      {
        "index": 3,
        "kind": "beatEcho",
        "geometry": "area",
        "motif": "rings",
        "conditional": "同心離散帶非掃描行波，畫格數不決定傷害"
      },
      {
        "index": 4,
        "kind": "beatEnd",
        "geometry": "area",
        "motif": "rings",
        "conditional": "同心離散帶非掃描行波，畫格數不決定傷害"
      }
    ],
    "fixtureNote": "同心離散帶非掃描行波，畫格數不決定傷害"
  },
  {
    "id": "32B-I",
    "palette": [
      "#68d3cd",
      "#fff9db"
    ],
    "style": "繃弦與音叉",
    "motif": "細光弦一抖及叉紋",
    "motifKind": "sound",
    "tierCue": "固定弦端正擊",
    "decorative": "弦絲彩光",
    "segments": [
      {
        "index": 0,
        "kind": "noteEnd",
        "geometry": "point",
        "motif": "strings",
        "conditional": "單錨爆發非 32A 跨同心帶，不隨敵移動重算"
      }
    ],
    "fixtureNote": "單錨爆發非 32A 跨同心帶，不隨敵移動重算"
  },
  {
    "id": "32B-II",
    "palette": [
      "#68d3cd",
      "#fff9db"
    ],
    "style": "繃弦與音叉",
    "motif": "細光弦一抖及叉紋",
    "motifKind": "sound",
    "tierCue": "弦切沿路敵",
    "decorative": "音符拖尾",
    "segments": [
      {
        "index": 0,
        "kind": "noteEnd",
        "geometry": "point",
        "motif": "strings",
        "conditional": "單錨爆發非 32A 跨同心帶，不隨敵移動重算"
      },
      {
        "index": 1,
        "kind": "soundline",
        "geometry": "line",
        "motif": "strings",
        "conditional": "單錨爆發非 32A 跨同心帶，不隨敵移動重算"
      }
    ],
    "fixtureNote": "單錨爆發非 32A 跨同心帶，不隨敵移動重算"
  },
  {
    "id": "32B-III",
    "palette": [
      "#68d3cd",
      "#fff9db"
    ],
    "style": "繃弦與音叉",
    "motif": "細光弦一抖及叉紋",
    "motifKind": "sound",
    "tierCue": "末端分兩條短弦",
    "decorative": "分支火花",
    "segments": [
      {
        "index": 0,
        "kind": "noteEnd",
        "geometry": "point",
        "motif": "strings",
        "conditional": "單錨爆發非 32A 跨同心帶，不隨敵移動重算"
      },
      {
        "index": 1,
        "kind": "soundline",
        "geometry": "line",
        "motif": "strings",
        "conditional": "單錨爆發非 32A 跨同心帶，不隨敵移動重算"
      },
      {
        "index": 2,
        "kind": "splitNote",
        "geometry": "line",
        "motif": "strings",
        "conditional": "單錨爆發非 32A 跨同心帶，不隨敵移動重算"
      },
      {
        "index": 3,
        "kind": "splitNote",
        "geometry": "line",
        "motif": "strings",
        "conditional": "單錨爆發非 32A 跨同心帶，不隨敵移動重算"
      }
    ],
    "fixtureNote": "單錨爆發非 32A 跨同心帶，不隨敵移動重算"
  },
  {
    "id": "32B-IV",
    "palette": [
      "#68d3cd",
      "#fff9db"
    ],
    "style": "繃弦與音叉",
    "motif": "細光弦一抖及叉紋",
    "motifKind": "sound",
    "tierCue": "端點窄回震",
    "decorative": "回波泛光",
    "segments": [
      {
        "index": 0,
        "kind": "noteEnd",
        "geometry": "point",
        "motif": "strings",
        "conditional": "單錨爆發非 32A 跨同心帶，不隨敵移動重算"
      },
      {
        "index": 1,
        "kind": "soundline",
        "geometry": "line",
        "motif": "strings",
        "conditional": "單錨爆發非 32A 跨同心帶，不隨敵移動重算"
      },
      {
        "index": 2,
        "kind": "splitNote",
        "geometry": "line",
        "motif": "strings",
        "conditional": "單錨爆發非 32A 跨同心帶，不隨敵移動重算"
      },
      {
        "index": 3,
        "kind": "splitNote",
        "geometry": "line",
        "motif": "strings",
        "conditional": "單錨爆發非 32A 跨同心帶，不隨敵移動重算"
      },
      {
        "index": 4,
        "kind": "narrowReturn",
        "geometry": "line",
        "motif": "strings",
        "conditional": "單錨爆發非 32A 跨同心帶，不隨敵移動重算"
      }
    ],
    "fixtureNote": "單錨爆發非 32A 跨同心帶，不隨敵移動重算"
  },
  {
    "id": "32D",
    "palette": [
      "#a4dfd8",
      "#fff2ab"
    ],
    "style": "音叉譜夾",
    "motif": "音叉譜夾",
    "motifKind": "sound",
    "tierCue": "末拍音叉合法接敵才出一次牆，不能重播",
    "decorative": "多餘音符、彩光牆",
    "segments": [],
    "fixtureNote": "一次接觸發牆後即終止，不重播重拍或弦線。"
  },
  {
    "id": "33A-I",
    "palette": [
      "#ecb4b3",
      "#fff3e3"
    ],
    "style": "乾刷畫布邊",
    "motif": "乾刷外框保留空心",
    "motifKind": "frame",
    "tierCue": "空心框一邊掃過",
    "decorative": "畫框裝飾、畫布纖維",
    "segments": [
      {
        "index": 0,
        "kind": "frame",
        "geometry": "path",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      }
    ],
    "fixtureNote": "不改敵行為；和 22B 向心填滿相反"
  },
  {
    "id": "33A-II",
    "palette": [
      "#ecb4b3",
      "#fff3e3"
    ],
    "style": "乾刷畫布邊",
    "motif": "乾刷外框保留空心",
    "motifKind": "frame",
    "tierCue": "四角分刮",
    "decorative": "漆點飄散",
    "segments": [
      {
        "index": 0,
        "kind": "frame",
        "geometry": "path",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      },
      {
        "index": 1,
        "kind": "corner",
        "geometry": "point",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      },
      {
        "index": 2,
        "kind": "corner",
        "geometry": "point",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      },
      {
        "index": 3,
        "kind": "corner",
        "geometry": "point",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      },
      {
        "index": 4,
        "kind": "corner",
        "geometry": "point",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      }
    ],
    "fixtureNote": "不改敵行為；和 22B 向心填滿相反"
  },
  {
    "id": "33A-III",
    "palette": [
      "#ecb4b3",
      "#fff3e3"
    ],
    "style": "乾刷畫布邊",
    "motif": "乾刷外框保留空心",
    "motifKind": "frame",
    "tierCue": "兩對邊依次外削",
    "decorative": "刮刷碎墨",
    "segments": [
      {
        "index": 0,
        "kind": "frame",
        "geometry": "path",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      },
      {
        "index": 1,
        "kind": "corner",
        "geometry": "point",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      },
      {
        "index": 2,
        "kind": "corner",
        "geometry": "point",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      },
      {
        "index": 3,
        "kind": "corner",
        "geometry": "point",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      },
      {
        "index": 4,
        "kind": "corner",
        "geometry": "point",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      },
      {
        "index": 5,
        "kind": "edge",
        "geometry": "line",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      },
      {
        "index": 6,
        "kind": "edge",
        "geometry": "line",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      }
    ],
    "fixtureNote": "不改敵行為；和 22B 向心填滿相反"
  },
  {
    "id": "33A-IV",
    "palette": [
      "#ecb4b3",
      "#fff3e3"
    ],
    "style": "乾刷畫布邊",
    "motif": "乾刷外框保留空心",
    "motifKind": "frame",
    "tierCue": "尾角斜切",
    "decorative": "斜線墨星",
    "segments": [
      {
        "index": 0,
        "kind": "frame",
        "geometry": "path",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      },
      {
        "index": 1,
        "kind": "corner",
        "geometry": "point",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      },
      {
        "index": 2,
        "kind": "corner",
        "geometry": "point",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      },
      {
        "index": 3,
        "kind": "corner",
        "geometry": "point",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      },
      {
        "index": 4,
        "kind": "corner",
        "geometry": "point",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      },
      {
        "index": 5,
        "kind": "edge",
        "geometry": "line",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      },
      {
        "index": 6,
        "kind": "edge",
        "geometry": "line",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      },
      {
        "index": 7,
        "kind": "diagonal",
        "geometry": "line",
        "motif": "frame",
        "conditional": "不改敵行為；和 22B 向心填滿相反"
      }
    ],
    "fixtureNote": "不改敵行為；和 22B 向心填滿相反"
  },
  {
    "id": "33D",
    "palette": [
      "#9b82b9",
      "#f7b8b4"
    ],
    "style": "濕墨集中暈",
    "motif": "濕墨集中暈",
    "motifKind": "water",
    "tierCue": "有效框刮落墨後單次實傷脈衝，吸攏依合法事件",
    "decorative": "墨霧、濺點",
    "segments": [],
    "fixtureNote": "區內多次接觸同批可合併成單脈衝，不重開框刮或加原框寬。"
  },
  {
    "id": "34A-I",
    "palette": [
      "#77637d",
      "#f9d8bd"
    ],
    "style": "墨點與書頁纖維",
    "motif": "墨點定地、墨字破地",
    "motifKind": "glyph",
    "tierCue": "窄點字釘與排定破字",
    "decorative": "書法紙屑、空中散字",
    "segments": [
      {
        "index": 0,
        "kind": "wordPin",
        "geometry": "point",
        "motif": "glyph",
        "conditional": "相對 03 重演同一刀，是地面從窄點到裂線"
      },
      {
        "index": 1,
        "kind": "wordBreak",
        "geometry": "point",
        "motif": "glyph",
        "conditional": "相對 03 重演同一刀，是地面從窄點到裂線"
      }
    ],
    "fixtureNote": "相對 03 重演同一刀，是地面從窄點到裂線"
  },
  {
    "id": "34A-II",
    "palette": [
      "#77637d",
      "#f9d8bd"
    ],
    "style": "墨點與書頁纖維",
    "motif": "墨點定地、墨字破地",
    "motifKind": "glyph",
    "tierCue": "同段末擊加重墨色",
    "decorative": "墨霧",
    "segments": [
      {
        "index": 0,
        "kind": "wordPin",
        "geometry": "point",
        "motif": "glyph",
        "conditional": "相對 03 重演同一刀，是地面從窄點到裂線"
      },
      {
        "index": 1,
        "kind": "wordBreak",
        "geometry": "point",
        "motif": "glyph",
        "conditional": "相對 03 重演同一刀，是地面從窄點到裂線"
      }
    ],
    "fixtureNote": "相對 03 重演同一刀，是地面從窄點到裂線"
  },
  {
    "id": "34A-III",
    "palette": [
      "#77637d",
      "#f9d8bd"
    ],
    "style": "墨點與書頁纖維",
    "motif": "墨點定地、墨字破地",
    "motifKind": "glyph",
    "tierCue": "破字向兩側短裂",
    "decorative": "少量紙屑",
    "segments": [
      {
        "index": 0,
        "kind": "wordPin",
        "geometry": "point",
        "motif": "glyph",
        "conditional": "相對 03 重演同一刀，是地面從窄點到裂線"
      },
      {
        "index": 1,
        "kind": "wordBreak",
        "geometry": "point",
        "motif": "glyph",
        "conditional": "相對 03 重演同一刀，是地面從窄點到裂線"
      },
      {
        "index": 2,
        "kind": "splitWord",
        "geometry": "line",
        "motif": "glyph",
        "conditional": "相對 03 重演同一刀，是地面從窄點到裂線"
      },
      {
        "index": 3,
        "kind": "splitWord",
        "geometry": "line",
        "motif": "glyph",
        "conditional": "相對 03 重演同一刀，是地面從窄點到裂線"
      }
    ],
    "fixtureNote": "相對 03 重演同一刀，是地面從窄點到裂線"
  },
  {
    "id": "34A-IV",
    "palette": [
      "#77637d",
      "#f9d8bd"
    ],
    "style": "墨點與書頁纖維",
    "motif": "墨點定地、墨字破地",
    "motifKind": "glyph",
    "tierCue": "沿既有字線合成筆鋒",
    "decorative": "墨點收集",
    "segments": [
      {
        "index": 0,
        "kind": "wordPin",
        "geometry": "point",
        "motif": "glyph",
        "conditional": "相對 03 重演同一刀，是地面從窄點到裂線"
      },
      {
        "index": 1,
        "kind": "wordBreak",
        "geometry": "point",
        "motif": "glyph",
        "conditional": "相對 03 重演同一刀，是地面從窄點到裂線"
      },
      {
        "index": 2,
        "kind": "splitWord",
        "geometry": "line",
        "motif": "glyph",
        "conditional": "相對 03 重演同一刀，是地面從窄點到裂線"
      },
      {
        "index": 3,
        "kind": "splitWord",
        "geometry": "line",
        "motif": "glyph",
        "conditional": "相對 03 重演同一刀，是地面從窄點到裂線"
      },
      {
        "index": 4,
        "kind": "closingWord",
        "geometry": "line",
        "motif": "glyph",
        "conditional": "相對 03 重演同一刀，是地面從窄點到裂線"
      }
    ],
    "fixtureNote": "相對 03 重演同一刀，是地面從窄點到裂線"
  },
  {
    "id": "34B-I",
    "palette": [
      "#cbd7e2",
      "#fff4d8"
    ],
    "style": "紙頁列線",
    "motif": "空白頁列線及亮刃逐列過",
    "motifKind": "blade",
    "tierCue": "一列短橫亮刃",
    "decorative": "白頁角、墨粒",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "lanes",
        "conditional": "不像大面連續滑台，保持兩列實際空隙"
      }
    ],
    "fixtureNote": "不像大面連續滑台，保持兩列實際空隙"
  },
  {
    "id": "34B-II",
    "palette": [
      "#cbd7e2",
      "#fff4d8"
    ],
    "style": "紙頁列線",
    "motif": "空白頁列線及亮刃逐列過",
    "motifKind": "blade",
    "tierCue": "下一列獨立落刀",
    "decorative": "邊線頁紋",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "lanes",
        "conditional": "不像大面連續滑台，保持兩列實際空隙"
      },
      {
        "index": 1,
        "kind": "secondRow",
        "geometry": "line",
        "motif": "lanes",
        "conditional": "不像大面連續滑台，保持兩列實際空隙"
      }
    ],
    "fixtureNote": "不像大面連續滑台，保持兩列實際空隙"
  },
  {
    "id": "34B-III",
    "palette": [
      "#cbd7e2",
      "#fff4d8"
    ],
    "style": "紙頁列線",
    "motif": "空白頁列線及亮刃逐列過",
    "motifKind": "blade",
    "tierCue": "次列逆向直切",
    "decorative": "光拖尾",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "lanes",
        "conditional": "不像大面連續滑台，保持兩列實際空隙"
      },
      {
        "index": 1,
        "kind": "secondRow",
        "geometry": "line",
        "motif": "lanes",
        "conditional": "不像大面連續滑台，保持兩列實際空隙"
      },
      {
        "index": 2,
        "kind": "reverseRow",
        "geometry": "line",
        "motif": "lanes",
        "conditional": "不像大面連續滑台，保持兩列實際空隙"
      }
    ],
    "fixtureNote": "不像大面連續滑台，保持兩列實際空隙"
  },
  {
    "id": "34B-IV",
    "palette": [
      "#cbd7e2",
      "#fff4d8"
    ],
    "style": "紙頁列線",
    "motif": "空白頁列線及亮刃逐列過",
    "motifKind": "blade",
    "tierCue": "交會落一筆，保留列間空隙",
    "decorative": "小型墨滴",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "line",
        "motif": "lanes",
        "conditional": "不像大面連續滑台，保持兩列實際空隙"
      },
      {
        "index": 1,
        "kind": "secondRow",
        "geometry": "line",
        "motif": "lanes",
        "conditional": "不像大面連續滑台，保持兩列實際空隙"
      },
      {
        "index": 2,
        "kind": "reverseRow",
        "geometry": "line",
        "motif": "lanes",
        "conditional": "不像大面連續滑台，保持兩列實際空隙"
      },
      {
        "index": 3,
        "kind": "intersection",
        "geometry": "point",
        "motif": "lanes",
        "conditional": "不像大面連續滑台，保持兩列實際空隙"
      }
    ],
    "fixtureNote": "不像大面連續滑台，保持兩列實際空隙"
  },
  {
    "id": "34D",
    "palette": [
      "#e7d2af",
      "#fff8e4"
    ],
    "style": "句號銅環",
    "motif": "句號銅環",
    "motifKind": "verdict",
    "tierCue": "普通或精英低血合法處決才句號，免疫/鎖血不落",
    "decorative": "句號飛字、輝光",
    "segments": [],
    "fixtureNote": "合法處決及存活低血，拒絕不新增傷"
  },
  {
    "id": "35A-I",
    "palette": [
      "#de95b1",
      "#fff2cd"
    ],
    "style": "面具布偶牽線",
    "motif": "面具牽線卸幕",
    "motifKind": "puppet",
    "tierCue": "出場與權威駐場攻擊",
    "decorative": "幕星、拉線裝飾",
    "segments": [
      {
        "index": 0,
        "kind": "summonEntry",
        "geometry": "point",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      },
      {
        "index": 4,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      }
    ],
    "fixtureNote": "合法召物生命週期，II以上才誘導"
  },
  {
    "id": "35A-II",
    "palette": [
      "#de95b1",
      "#fff2cd"
    ],
    "style": "面具布偶牽線",
    "motif": "面具牽線卸幕",
    "motifKind": "puppet",
    "tierCue": "普通靶合法改靶後牽線才出",
    "decorative": "幕燈、繩頭彩帶",
    "segments": [
      {
        "index": 0,
        "kind": "summonEntry",
        "geometry": "point",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      },
      {
        "index": 4,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      }
    ],
    "fixtureNote": "合法召物生命週期，II以上才誘導"
  },
  {
    "id": "35A-III",
    "palette": [
      "#de95b1",
      "#fff2cd"
    ],
    "style": "面具布偶牽線",
    "motif": "面具牽線卸幕",
    "motifKind": "puppet",
    "tierCue": "退場甩尾實段",
    "decorative": "碎幕布",
    "segments": [
      {
        "index": 0,
        "kind": "summonEntry",
        "geometry": "point",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      },
      {
        "index": 4,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      },
      {
        "index": 5,
        "kind": "summonExit",
        "geometry": "path",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      }
    ],
    "fixtureNote": "合法召物生命週期，II以上才誘導"
  },
  {
    "id": "35A-IV",
    "palette": [
      "#de95b1",
      "#fff2cd"
    ],
    "style": "面具布偶牽線",
    "motif": "面具牽線卸幕",
    "motifKind": "puppet",
    "tierCue": "弧鞭再掃一段，生命週期不增長",
    "decorative": "幕角飄帶",
    "segments": [
      {
        "index": 0,
        "kind": "summonEntry",
        "geometry": "point",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      },
      {
        "index": 1,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      },
      {
        "index": 2,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      },
      {
        "index": 3,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      },
      {
        "index": 4,
        "kind": "summonLash",
        "geometry": "cone",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      },
      {
        "index": 5,
        "kind": "summon",
        "geometry": "summon",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      },
      {
        "index": 6,
        "kind": "summonExit",
        "geometry": "path",
        "motif": "puppet",
        "conditional": "合法召物生命週期，II以上才誘導"
      }
    ],
    "fixtureNote": "合法召物生命週期，II以上才誘導"
  },
  {
    "id": "35B-I",
    "palette": [
      "#bb876c",
      "#fce2b6"
    ],
    "style": "木質布景板",
    "motif": "大矩影移動輪廓與定位刻線",
    "motifKind": "frame",
    "tierCue": "連續大矩影面掃",
    "decorative": "板上布景插畫",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "path",
        "motif": "panel",
        "conditional": "不是多條獨立列刀，也不改地圖導航"
      }
    ],
    "fixtureNote": "不是多條獨立列刀，也不改地圖導航"
  },
  {
    "id": "35B-II",
    "palette": [
      "#bb876c",
      "#fce2b6"
    ],
    "style": "木質布景板",
    "motif": "大矩影移動輪廓與定位刻線",
    "motifKind": "frame",
    "tierCue": "首緣窄刀",
    "decorative": "板紋微亮",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "path",
        "motif": "panel",
        "conditional": "不是多條獨立列刀，也不改地圖導航"
      },
      {
        "index": 1,
        "kind": "edge",
        "geometry": "line",
        "motif": "panel",
        "conditional": "不是多條獨立列刀，也不改地圖導航"
      }
    ],
    "fixtureNote": "不是多條獨立列刀，也不改地圖導航"
  },
  {
    "id": "35B-III",
    "palette": [
      "#bb876c",
      "#fce2b6"
    ],
    "style": "木質布景板",
    "motif": "大矩影移動輪廓與定位刻線",
    "motifKind": "frame",
    "tierCue": "停板中心落砸",
    "decorative": "木屑細粒",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "path",
        "motif": "panel",
        "conditional": "不是多條獨立列刀，也不改地圖導航"
      },
      {
        "index": 1,
        "kind": "edge",
        "geometry": "line",
        "motif": "panel",
        "conditional": "不是多條獨立列刀，也不改地圖導航"
      },
      {
        "index": 2,
        "kind": "center",
        "geometry": "point",
        "motif": "panel",
        "conditional": "不是多條獨立列刀，也不改地圖導航"
      }
    ],
    "fixtureNote": "不是多條獨立列刀，也不改地圖導航"
  },
  {
    "id": "35B-IV",
    "palette": [
      "#bb876c",
      "#fce2b6"
    ],
    "style": "木質布景板",
    "motif": "大矩影移動輪廓與定位刻線",
    "motifKind": "frame",
    "tierCue": "停點兩折翼外落",
    "decorative": "布翼材質線",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "path",
        "motif": "panel",
        "conditional": "不是多條獨立列刀，也不改地圖導航"
      },
      {
        "index": 1,
        "kind": "edge",
        "geometry": "line",
        "motif": "panel",
        "conditional": "不是多條獨立列刀，也不改地圖導航"
      },
      {
        "index": 2,
        "kind": "center",
        "geometry": "point",
        "motif": "panel",
        "conditional": "不是多條獨立列刀，也不改地圖導航"
      },
      {
        "index": 3,
        "kind": "folded",
        "geometry": "line",
        "motif": "panel",
        "conditional": "不是多條獨立列刀，也不改地圖導航"
      },
      {
        "index": 4,
        "kind": "folded",
        "geometry": "line",
        "motif": "panel",
        "conditional": "不是多條獨立列刀，也不改地圖導航"
      }
    ],
    "fixtureNote": "不是多條獨立列刀，也不改地圖導航"
  },
  {
    "id": "35D",
    "palette": [
      "#dc937a",
      "#ffdfb7"
    ],
    "style": "落幕票根",
    "motif": "落幕票根",
    "motifKind": "mask",
    "tierCue": "任一合法退場後拉可動靶，免拉靶原地落錘",
    "decorative": "幕星、繩穗",
    "segments": [],
    "fixtureNote": "退場事件權威唯一；不再召布偶或讓滑台重掃、不強拖免位移靶。"
  },
  {
    "id": "36A-I",
    "palette": [
      "#d9a768",
      "#fff3a5"
    ],
    "style": "湯蒸氣與瓷碗",
    "motif": "湯蒸氣轉成餐盤與對應血條三段",
    "motifKind": "steam",
    "tierCue": "首口急救與主餐延後補",
    "decorative": "盤沿花紋、油煙",
    "segments": [
      {
        "index": 0,
        "kind": "heal",
        "geometry": "point",
        "motif": "bowl",
        "conditional": "有效療量，不作命中"
      },
      {
        "index": 1,
        "kind": "heal",
        "geometry": "point",
        "motif": "bowl",
        "conditional": "有效療量，不作命中"
      }
    ],
    "fixtureNote": "有效療量，不作命中"
  },
  {
    "id": "36A-II",
    "palette": [
      "#d9a768",
      "#fff3a5"
    ],
    "style": "湯蒸氣與瓷碗",
    "motif": "湯蒸氣轉成餐盤與對應血條三段",
    "motifKind": "steam",
    "tierCue": "同段主餐療量提高",
    "decorative": "溫暖光層",
    "segments": [
      {
        "index": 0,
        "kind": "heal",
        "geometry": "point",
        "motif": "bowl",
        "conditional": "有效療量，不作命中"
      },
      {
        "index": 1,
        "kind": "heal",
        "geometry": "point",
        "motif": "bowl",
        "conditional": "有效療量，不作命中"
      }
    ],
    "fixtureNote": "有效療量，不作命中"
  },
  {
    "id": "36A-III",
    "palette": [
      "#d9a768",
      "#fff3a5"
    ],
    "style": "湯蒸氣與瓷碗",
    "motif": "湯蒸氣轉成餐盤與對應血條三段",
    "motifKind": "steam",
    "tierCue": "餐間新增一口",
    "decorative": "蒸氣圈",
    "segments": [
      {
        "index": 0,
        "kind": "heal",
        "geometry": "point",
        "motif": "bowl",
        "conditional": "有效療量，不作命中"
      },
      {
        "index": 1,
        "kind": "heal",
        "geometry": "point",
        "motif": "bowl",
        "conditional": "有效療量，不作命中"
      },
      {
        "index": 2,
        "kind": "heal",
        "geometry": "point",
        "motif": "bowl",
        "conditional": "有效療量，不作命中"
      }
    ],
    "fixtureNote": "有效療量，不作命中"
  },
  {
    "id": "36A-IV",
    "palette": [
      "#d9a768",
      "#fff3a5"
    ],
    "style": "湯蒸氣與瓷碗",
    "motif": "湯蒸氣轉成餐盤與對應血條三段",
    "motifKind": "steam",
    "tierCue": "末餐新增獨立小份",
    "decorative": "餘香細光",
    "segments": [
      {
        "index": 0,
        "kind": "heal",
        "geometry": "point",
        "motif": "bowl",
        "conditional": "有效療量，不作命中"
      },
      {
        "index": 1,
        "kind": "heal",
        "geometry": "point",
        "motif": "bowl",
        "conditional": "有效療量，不作命中"
      },
      {
        "index": 2,
        "kind": "heal",
        "geometry": "point",
        "motif": "bowl",
        "conditional": "有效療量，不作命中"
      },
      {
        "index": 3,
        "kind": "heal",
        "geometry": "point",
        "motif": "bowl",
        "conditional": "有效療量，不作命中"
      }
    ],
    "fixtureNote": "有效療量，不作命中"
  },
  {
    "id": "36B-I",
    "palette": [
      "#e8a958",
      "#ffe3a1"
    ],
    "style": "鍋面熱油",
    "motif": "翻鍋飛油、平地著火再收火",
    "motifKind": "water",
    "tierCue": "翻鍋直傷後油域亮邊",
    "decorative": "火星、鍋具插畫",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "cone",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      },
      {
        "index": 1,
        "kind": "dot",
        "geometry": "area",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "area",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      },
      {
        "index": 3,
        "kind": "dot",
        "geometry": "area",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      },
      {
        "index": 4,
        "kind": "dot",
        "geometry": "area",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      }
    ],
    "fixtureNote": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
  },
  {
    "id": "36B-II",
    "palette": [
      "#e8a958",
      "#ffe3a1"
    ],
    "style": "鍋面熱油",
    "motif": "翻鍋飛油、平地著火再收火",
    "motifKind": "water",
    "tierCue": "同域起鍋直傷加強",
    "decorative": "更多起鍋火點",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "cone",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      },
      {
        "index": 1,
        "kind": "dot",
        "geometry": "area",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "area",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      },
      {
        "index": 3,
        "kind": "dot",
        "geometry": "area",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      },
      {
        "index": 4,
        "kind": "dot",
        "geometry": "area",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      }
    ],
    "fixtureNote": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
  },
  {
    "id": "36B-III",
    "palette": [
      "#e8a958",
      "#ffe3a1"
    ],
    "style": "鍋面熱油",
    "motif": "翻鍋飛油、平地著火再收火",
    "motifKind": "water",
    "tierCue": "固定時點油面短火舌",
    "decorative": "火舌餘星",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "cone",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      },
      {
        "index": 1,
        "kind": "dot",
        "geometry": "area",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "area",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      },
      {
        "index": 3,
        "kind": "dot",
        "geometry": "area",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      },
      {
        "index": 4,
        "kind": "dot",
        "geometry": "area",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      },
      {
        "index": 5,
        "kind": "shortFlame",
        "geometry": "line",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      }
    ],
    "fixtureNote": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
  },
  {
    "id": "36B-IV",
    "palette": [
      "#e8a958",
      "#ffe3a1"
    ],
    "style": "鍋面熱油",
    "motif": "翻鍋飛油、平地著火再收火",
    "motifKind": "water",
    "tierCue": "油域關火前實際收束燙擊",
    "decorative": "熄火氣霧",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "cone",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      },
      {
        "index": 1,
        "kind": "dot",
        "geometry": "area",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "area",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      },
      {
        "index": 3,
        "kind": "dot",
        "geometry": "area",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      },
      {
        "index": 4,
        "kind": "dot",
        "geometry": "area",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      },
      {
        "index": 5,
        "kind": "shortFlame",
        "geometry": "line",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      },
      {
        "index": 6,
        "kind": "flameEnd",
        "geometry": "area",
        "motif": "pool",
        "conditional": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
      }
    ],
    "fixtureNote": "火舌沿地不是孢子附身轉宿，沒有擊殺轉火；不由三、四階改油區大小、長度或頻率"
  },
  {
    "id": "36D",
    "palette": [
      "#fbc17d",
      "#fff5d9"
    ],
    "style": "布巾蒸浪",
    "motif": "布巾蒸浪",
    "motifKind": "steam",
    "tierCue": "合法完成時單蒸浪實擊/短慢，沒有合法靶不出",
    "decorative": "白蒸氣餘霧",
    "segments": [],
    "fixtureNote": "完成只登記一次，不從療效本身重觸；無靶不取消療和原招；不延續熱油。"
  },
  {
    "id": "37A-I",
    "palette": [
      "#79c8b1",
      "#fff1ad"
    ],
    "style": "跑道鞋痕",
    "motif": "鞋痕起跑、綵帶斷裂",
    "motifKind": "blade",
    "tierCue": "向前撞擊",
    "decorative": "綵帶碎屑、足印拖尾",
    "segments": [
      {
        "index": 0,
        "kind": "impact",
        "geometry": "path",
        "motif": "lanes",
        "conditional": "一路向前到站橫掃，非 28A 折返，不移玩家"
      }
    ],
    "fixtureNote": "一路向前到站橫掃，非 28A 折返，不移玩家"
  },
  {
    "id": "37A-II",
    "palette": [
      "#79c8b1",
      "#fff1ad"
    ],
    "style": "跑道鞋痕",
    "motif": "鞋痕起跑、綵帶斷裂",
    "motifKind": "blade",
    "tierCue": "貫穿隊列",
    "decorative": "更多足跡尾影",
    "segments": [
      {
        "index": 0,
        "kind": "penetration",
        "geometry": "path",
        "motif": "lanes",
        "conditional": "一路向前到站橫掃，非 28A 折返，不移玩家"
      }
    ],
    "fixtureNote": "一路向前到站橫掃，非 28A 折返，不移玩家"
  },
  {
    "id": "37A-III",
    "palette": [
      "#79c8b1",
      "#fff1ad"
    ],
    "style": "跑道鞋痕",
    "motif": "鞋痕起跑、綵帶斷裂",
    "motifKind": "blade",
    "tierCue": "穿後收尾撞擊",
    "decorative": "鞋塵",
    "segments": [
      {
        "index": 0,
        "kind": "penetration",
        "geometry": "path",
        "motif": "lanes",
        "conditional": "一路向前到站橫掃，非 28A 折返，不移玩家"
      },
      {
        "index": 1,
        "kind": "tail",
        "geometry": "point",
        "motif": "lanes",
        "conditional": "一路向前到站橫掃，非 28A 折返，不移玩家"
      }
    ],
    "fixtureNote": "一路向前到站橫掃，非 28A 折返，不移玩家"
  },
  {
    "id": "37A-IV",
    "palette": [
      "#79c8b1",
      "#fff1ad"
    ],
    "style": "跑道鞋痕",
    "motif": "鞋痕起跑、綵帶斷裂",
    "motifKind": "blade",
    "tierCue": "終點彩帶橫掃，不返程或移玩家",
    "decorative": "飛散帶條",
    "segments": [
      {
        "index": 0,
        "kind": "penetration",
        "geometry": "path",
        "motif": "lanes",
        "conditional": "一路向前到站橫掃，非 28A 折返，不移玩家"
      },
      {
        "index": 1,
        "kind": "tail",
        "geometry": "point",
        "motif": "lanes",
        "conditional": "一路向前到站橫掃，非 28A 折返，不移玩家"
      },
      {
        "index": 2,
        "kind": "sweep",
        "geometry": "line",
        "motif": "lanes",
        "conditional": "一路向前到站橫掃，非 28A 折返，不移玩家"
      }
    ],
    "fixtureNote": "一路向前到站橫掃，非 28A 折返，不移玩家"
  },
  {
    "id": "37B-I",
    "palette": [
      "#56b9e2",
      "#f8d68a"
    ],
    "style": "雙響飛片",
    "motif": "飛片兩陣扇開，可見中途交棒，不讓特效填滿空隙",
    "motifKind": "crystal",
    "tierCue": "首輪實體飛片散出",
    "decorative": "碎金亮點",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      },
      {
        "index": 1,
        "kind": "projectile",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      },
      {
        "index": 2,
        "kind": "projectile",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      }
    ],
    "fixtureNote": "終段僅完成飛行尾片"
  },
  {
    "id": "37B-II",
    "palette": [
      "#56b9e2",
      "#f8d68a"
    ],
    "style": "雙響飛片",
    "motif": "飛片兩陣扇開，可見中途交棒，不讓特效填滿空隙",
    "motifKind": "crystal",
    "tierCue": "固定節拍追加副散片",
    "decorative": "副棒殘影",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      },
      {
        "index": 1,
        "kind": "projectile",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      },
      {
        "index": 2,
        "kind": "projectile",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      },
      {
        "index": 3,
        "kind": "relayPiece",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      },
      {
        "index": 4,
        "kind": "relayPiece",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      },
      {
        "index": 5,
        "kind": "relayPiece",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      }
    ],
    "fixtureNote": "終段僅完成飛行尾片"
  },
  {
    "id": "37B-III",
    "palette": [
      "#56b9e2",
      "#f8d68a"
    ],
    "style": "雙響飛片",
    "motif": "飛片兩陣扇開，可見中途交棒，不讓特效填滿空隙",
    "motifKind": "crystal",
    "tierCue": "接棒片可穿合法前敵",
    "decorative": "第二輪光拖尾",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      },
      {
        "index": 1,
        "kind": "projectile",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      },
      {
        "index": 2,
        "kind": "projectile",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      },
      {
        "index": 3,
        "kind": "penetration",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      },
      {
        "index": 4,
        "kind": "penetration",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      },
      {
        "index": 5,
        "kind": "penetration",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      }
    ],
    "fixtureNote": "終段僅完成飛行尾片"
  },
  {
    "id": "37B-IV",
    "palette": [
      "#56b9e2",
      "#f8d68a"
    ],
    "style": "雙響飛片",
    "motif": "飛片兩陣扇開，可見中途交棒，不讓特效填滿空隙",
    "motifKind": "crystal",
    "tierCue": "完成合法飛行才合尾片撞鐘",
    "decorative": "收片亮圈",
    "segments": [
      {
        "index": 0,
        "kind": "projectile",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      },
      {
        "index": 1,
        "kind": "projectile",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      },
      {
        "index": 2,
        "kind": "projectile",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      },
      {
        "index": 3,
        "kind": "penetration",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      },
      {
        "index": 4,
        "kind": "penetration",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      },
      {
        "index": 5,
        "kind": "penetration",
        "geometry": "line",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      },
      {
        "index": 6,
        "kind": "mergeImpact",
        "geometry": "point",
        "motif": "shards",
        "conditional": "終段僅完成飛行尾片"
      }
    ],
    "fixtureNote": "終段僅完成飛行尾片"
  },
  {
    "id": "37D",
    "palette": [
      "#f0b96e",
      "#fff6d6"
    ],
    "style": "交棒標旗",
    "motif": "交棒標旗",
    "motifKind": "ribbon",
    "tierCue": "合法擊倒沿死點方向發旗；空接觸不另尋靶",
    "decorative": "雙色旗末端殘影",
    "segments": [],
    "fixtureNote": "同死亡一次；旗矛終端擊倒不再派旗，不計為 31D 溢額。"
  },
  {
    "id": "38A-I",
    "palette": [
      "#c18a69",
      "#fff0cc"
    ],
    "style": "拳掌餘勢",
    "motif": "掌形抓拍接一條拋物線，抗性時原地爆掌",
    "motifKind": "blade",
    "tierCue": "擒與落點震、拒控原地",
    "decorative": "掌紋氣流",
    "segments": [
      {
        "index": 0,
        "kind": "grapple",
        "geometry": "point",
        "motif": "hand",
        "conditional": "免移靶原地落點，不造假位移"
      },
      {
        "index": 1,
        "kind": "grappleImpact",
        "geometry": "area",
        "motif": "hand",
        "conditional": "免移靶原地落點，不造假位移"
      }
    ],
    "fixtureNote": "免移靶原地落點，不造假位移"
  },
  {
    "id": "38A-II",
    "palette": [
      "#c18a69",
      "#fff0cc"
    ],
    "style": "拳掌餘勢",
    "motif": "掌形抓拍接一條拋物線，抗性時原地爆掌",
    "motifKind": "blade",
    "tierCue": "初掌落點基傷強化",
    "decorative": "較結實接觸灰塵",
    "segments": [
      {
        "index": 0,
        "kind": "grapple",
        "geometry": "point",
        "motif": "hand",
        "conditional": "免移靶原地落點，不造假位移"
      },
      {
        "index": 1,
        "kind": "grappleImpact",
        "geometry": "area",
        "motif": "hand",
        "conditional": "免移靶原地落點，不造假位移"
      }
    ],
    "fixtureNote": "免移靶原地落點，不造假位移"
  },
  {
    "id": "38A-III",
    "palette": [
      "#c18a69",
      "#fff0cc"
    ],
    "style": "拳掌餘勢",
    "motif": "掌形抓拍接一條拋物線，抗性時原地爆掌",
    "motifKind": "blade",
    "tierCue": "後列落點外掌印撞擊",
    "decorative": "掌印邊光",
    "segments": [
      {
        "index": 0,
        "kind": "grapple",
        "geometry": "point",
        "motif": "hand",
        "conditional": "免移靶原地落點，不造假位移"
      },
      {
        "index": 1,
        "kind": "grappleImpact",
        "geometry": "area",
        "motif": "hand",
        "conditional": "免移靶原地落點，不造假位移"
      },
      {
        "index": 2,
        "kind": "palmSeal",
        "geometry": "line",
        "motif": "hand",
        "conditional": "免移靶原地落點，不造假位移"
      }
    ],
    "fixtureNote": "免移靶原地落點，不造假位移"
  },
  {
    "id": "38A-IV",
    "palette": [
      "#c18a69",
      "#fff0cc"
    ],
    "style": "拳掌餘勢",
    "motif": "掌形抓拍接一條拋物線，抗性時原地爆掌",
    "motifKind": "blade",
    "tierCue": "落點回捲震波",
    "decorative": "尾波微塵",
    "segments": [
      {
        "index": 0,
        "kind": "grapple",
        "geometry": "point",
        "motif": "hand",
        "conditional": "免移靶原地落點，不造假位移"
      },
      {
        "index": 1,
        "kind": "grappleImpact",
        "geometry": "area",
        "motif": "hand",
        "conditional": "免移靶原地落點，不造假位移"
      },
      {
        "index": 2,
        "kind": "palmSeal",
        "geometry": "line",
        "motif": "hand",
        "conditional": "免移靶原地落點，不造假位移"
      },
      {
        "index": 3,
        "kind": "finisher",
        "geometry": "area",
        "motif": "hand",
        "conditional": "免移靶原地落點，不造假位移"
      }
    ],
    "fixtureNote": "免移靶原地落點，不造假位移"
  },
  {
    "id": "38B-I",
    "palette": [
      "#ba896f",
      "#fff9de"
    ],
    "style": "拳紋轉腕",
    "motif": "拳紋、橫肘、白重掌框",
    "motifKind": "blade",
    "tierCue": "單靶直拳",
    "decorative": "拳影微風",
    "segments": [
      {
        "index": 0,
        "kind": "sameTarget",
        "geometry": "point",
        "motif": "hand",
        "conditional": "和擒擲不同是單靶力量堆疊；原靶倒下只在原位完成合法尾段"
      }
    ],
    "fixtureNote": "和擒擲不同是單靶力量堆疊；原靶倒下只在原位完成合法尾段"
  },
  {
    "id": "38B-II",
    "palette": [
      "#ba896f",
      "#fff9de"
    ],
    "style": "拳紋轉腕",
    "motif": "拳紋、橫肘、白重掌框",
    "motifKind": "blade",
    "tierCue": "同根短肘",
    "decorative": "肘影",
    "segments": [
      {
        "index": 0,
        "kind": "sameTarget",
        "geometry": "point",
        "motif": "hand",
        "conditional": "和擒擲不同是單靶力量堆疊；原靶倒下只在原位完成合法尾段"
      },
      {
        "index": 1,
        "kind": "sameTarget",
        "geometry": "point",
        "motif": "hand",
        "conditional": "和擒擲不同是單靶力量堆疊；原靶倒下只在原位完成合法尾段"
      }
    ],
    "fixtureNote": "和擒擲不同是單靶力量堆疊；原靶倒下只在原位完成合法尾段"
  },
  {
    "id": "38B-III",
    "palette": [
      "#ba896f",
      "#fff9de"
    ],
    "style": "拳紋轉腕",
    "motif": "拳紋、橫肘、白重掌框",
    "motifKind": "blade",
    "tierCue": "轉腕切",
    "decorative": "腕光殘影",
    "segments": [
      {
        "index": 0,
        "kind": "sameTarget",
        "geometry": "point",
        "motif": "hand",
        "conditional": "和擒擲不同是單靶力量堆疊；原靶倒下只在原位完成合法尾段"
      },
      {
        "index": 1,
        "kind": "sameTarget",
        "geometry": "point",
        "motif": "hand",
        "conditional": "和擒擲不同是單靶力量堆疊；原靶倒下只在原位完成合法尾段"
      },
      {
        "index": 2,
        "kind": "sameTarget",
        "geometry": "point",
        "motif": "hand",
        "conditional": "和擒擲不同是單靶力量堆疊；原靶倒下只在原位完成合法尾段"
      }
    ],
    "fixtureNote": "和擒擲不同是單靶力量堆疊；原靶倒下只在原位完成合法尾段"
  },
  {
    "id": "38B-IV",
    "palette": [
      "#ba896f",
      "#fff9de"
    ],
    "style": "拳紋轉腕",
    "motif": "拳紋、橫肘、白重掌框",
    "motifKind": "blade",
    "tierCue": "尾掌集中砸落，倒靶原位終段",
    "decorative": "掌風、震動",
    "segments": [
      {
        "index": 0,
        "kind": "sameTarget",
        "geometry": "point",
        "motif": "hand",
        "conditional": "和擒擲不同是單靶力量堆疊；原靶倒下只在原位完成合法尾段"
      },
      {
        "index": 1,
        "kind": "sameTarget",
        "geometry": "point",
        "motif": "hand",
        "conditional": "和擒擲不同是單靶力量堆疊；原靶倒下只在原位完成合法尾段"
      },
      {
        "index": 2,
        "kind": "sameTarget",
        "geometry": "point",
        "motif": "hand",
        "conditional": "和擒擲不同是單靶力量堆疊；原靶倒下只在原位完成合法尾段"
      },
      {
        "index": 3,
        "kind": "sameTarget",
        "geometry": "point",
        "motif": "hand",
        "conditional": "和擒擲不同是單靶力量堆疊；原靶倒下只在原位完成合法尾段"
      }
    ],
    "fixtureNote": "和擒擲不同是單靶力量堆疊；原靶倒下只在原位完成合法尾段"
  },
  {
    "id": "38D",
    "palette": [
      "#7bc59e",
      "#e2ffcc"
    ],
    "style": "回勢束帶",
    "motif": "回勢束帶",
    "motifKind": "ribbon",
    "tierCue": "原生直接實扣且玩家存活缺血才把有效療入血條",
    "decorative": "淡回勢光線",
    "segments": [],
    "fixtureNote": "傷先權威結算，濾掉派生與溢傷；有效補量溢出直接丟棄，不讓回血生成攻擊事件。"
  },
  {
    "id": "39A-I",
    "palette": [
      "#9b9686",
      "#f8ddb3"
    ],
    "style": "石器墨拓磨痕",
    "motif": "磨痕石器、關鍵點墨拓",
    "motifKind": "relic",
    "tierCue": "舊器擺向一道實跡",
    "decorative": "磨石粉塵、古紋",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "cone",
        "motif": "tablet",
        "conditional": "刻地立即打，非等敵復刻；與鐘擺定錨掃弧不同，拓印是路徑落點"
      }
    ],
    "fixtureNote": "刻地立即打，非等敵復刻；與鐘擺定錨掃弧不同，拓印是路徑落點"
  },
  {
    "id": "39A-II",
    "palette": [
      "#9b9686",
      "#f8ddb3"
    ],
    "style": "石器墨拓磨痕",
    "motif": "磨痕石器、關鍵點墨拓",
    "motifKind": "relic",
    "tierCue": "反擺靠內掃",
    "decorative": "磨痕光尾",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "cone",
        "motif": "tablet",
        "conditional": "刻地立即打，非等敵復刻；與鐘擺定錨掃弧不同，拓印是路徑落點"
      },
      {
        "index": 1,
        "kind": "return",
        "geometry": "cone",
        "motif": "tablet",
        "conditional": "刻地立即打，非等敵復刻；與鐘擺定錨掃弧不同，拓印是路徑落點"
      }
    ],
    "fixtureNote": "刻地立即打，非等敵復刻；與鐘擺定錨掃弧不同，拓印是路徑落點"
  },
  {
    "id": "39A-III",
    "palette": [
      "#9b9686",
      "#f8ddb3"
    ],
    "style": "石器墨拓磨痕",
    "motif": "磨痕石器、關鍵點墨拓",
    "motifKind": "relic",
    "tierCue": "起訖兩短拓撞",
    "decorative": "拓墨小粒",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "cone",
        "motif": "tablet",
        "conditional": "刻地立即打，非等敵復刻；與鐘擺定錨掃弧不同，拓印是路徑落點"
      },
      {
        "index": 1,
        "kind": "return",
        "geometry": "cone",
        "motif": "tablet",
        "conditional": "刻地立即打，非等敵復刻；與鐘擺定錨掃弧不同，拓印是路徑落點"
      },
      {
        "index": 2,
        "kind": "expand",
        "geometry": "point",
        "motif": "tablet",
        "conditional": "刻地立即打，非等敵復刻；與鐘擺定錨掃弧不同，拓印是路徑落點"
      },
      {
        "index": 3,
        "kind": "expand",
        "geometry": "point",
        "motif": "tablet",
        "conditional": "刻地立即打，非等敵復刻；與鐘擺定錨掃弧不同，拓印是路徑落點"
      }
    ],
    "fixtureNote": "刻地立即打，非等敵復刻；與鐘擺定錨掃弧不同，拓印是路徑落點"
  },
  {
    "id": "39A-IV",
    "palette": [
      "#9b9686",
      "#f8ddb3"
    ],
    "style": "石器墨拓磨痕",
    "motif": "磨痕石器、關鍵點墨拓",
    "motifKind": "relic",
    "tierCue": "終擺合拓印震擊，不延時復刻",
    "decorative": "石紋層次",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "cone",
        "motif": "tablet",
        "conditional": "刻地立即打，非等敵復刻；與鐘擺定錨掃弧不同，拓印是路徑落點"
      },
      {
        "index": 1,
        "kind": "return",
        "geometry": "cone",
        "motif": "tablet",
        "conditional": "刻地立即打，非等敵復刻；與鐘擺定錨掃弧不同，拓印是路徑落點"
      },
      {
        "index": 2,
        "kind": "expand",
        "geometry": "point",
        "motif": "tablet",
        "conditional": "刻地立即打，非等敵復刻；與鐘擺定錨掃弧不同，拓印是路徑落點"
      },
      {
        "index": 3,
        "kind": "expand",
        "geometry": "point",
        "motif": "tablet",
        "conditional": "刻地立即打，非等敵復刻；與鐘擺定錨掃弧不同，拓印是路徑落點"
      },
      {
        "index": 4,
        "kind": "merge",
        "geometry": "area",
        "motif": "tablet",
        "conditional": "刻地立即打，非等敵復刻；與鐘擺定錨掃弧不同，拓印是路徑落點"
      }
    ],
    "fixtureNote": "刻地立即打，非等敵復刻；與鐘擺定錨掃弧不同，拓印是路徑落點"
  },
  {
    "id": "39D",
    "palette": [
      "#baa78b",
      "#f6ddb9"
    ],
    "style": "磨石與裂瓣",
    "motif": "磨石與裂瓣",
    "motifKind": "relic",
    "tierCue": "依獨立節拍合法切線滾，末碰撞裂瓣、不召物",
    "decorative": "石屑細粉",
    "segments": [],
    "fixtureNote": "滾輪非召物，不取裝備基礎數量、召攻速、與另一起落事件不共生。"
  },
  {
    "id": "40A-I",
    "palette": [
      "#87b9d9",
      "#e6fafa"
    ],
    "style": "構造框壁",
    "motif": "盒框內輕點及兩道亮牆",
    "motifKind": "grid",
    "tierCue": "盒域真跳及亮牆",
    "decorative": "薄壁反光、微點",
    "segments": [
      {
        "index": 0,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 1,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 3,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 4,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      }
    ],
    "fixtureNote": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
  },
  {
    "id": "40A-II",
    "palette": [
      "#87b9d9",
      "#e6fafa"
    ],
    "style": "構造框壁",
    "motif": "盒框內輕點及兩道亮牆",
    "motifKind": "grid",
    "tierCue": "首段下沉地磚",
    "decorative": "方格高光",
    "segments": [
      {
        "index": 0,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 1,
        "kind": "floorTile",
        "geometry": "area",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 3,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 4,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 5,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      }
    ],
    "fixtureNote": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
  },
  {
    "id": "40A-III",
    "palette": [
      "#87b9d9",
      "#e6fafa"
    ],
    "style": "構造框壁",
    "motif": "盒框內輕點及兩道亮牆",
    "motifKind": "grid",
    "tierCue": "兩壁各平推重槌",
    "decorative": "薄壁碎邊",
    "segments": [
      {
        "index": 0,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 1,
        "kind": "floorTile",
        "geometry": "area",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 3,
        "kind": "wall",
        "geometry": "line",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 4,
        "kind": "wall",
        "geometry": "line",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 5,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 6,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 7,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      }
    ],
    "fixtureNote": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
  },
  {
    "id": "40A-IV",
    "palette": [
      "#87b9d9",
      "#e6fafa"
    ],
    "style": "構造框壁",
    "motif": "盒框內輕點及兩道亮牆",
    "motifKind": "grid",
    "tierCue": "終止前牆合攏；不限制導航",
    "decorative": "折紙光邊",
    "segments": [
      {
        "index": 0,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 1,
        "kind": "floorTile",
        "geometry": "area",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 2,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 3,
        "kind": "wall",
        "geometry": "line",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 4,
        "kind": "wall",
        "geometry": "line",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 5,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 6,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 7,
        "kind": "dot",
        "geometry": "square",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      },
      {
        "index": 8,
        "kind": "wallMerge",
        "geometry": "line",
        "motif": "box",
        "conditional": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
      }
    ],
    "fixtureNote": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段"
  },
  {
    "id": "40B-I",
    "palette": [
      "#a8d3e4",
      "#ffdcca"
    ],
    "style": "透光線稿構形",
    "motif": "由線稿成實形後解體",
    "motifKind": "blade",
    "tierCue": "線稿巨手砸落解體",
    "decorative": "草稿飛線、造物碎粒",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "hand",
        "conditional": "瞬時構形，非召物"
      }
    ],
    "fixtureNote": "瞬時構形，非召物"
  },
  {
    "id": "40B-II",
    "palette": [
      "#a8d3e4",
      "#ffdcca"
    ],
    "style": "透光線稿構形",
    "motif": "由線稿成實形後解體",
    "motifKind": "blade",
    "tierCue": "掌背回敲",
    "decorative": "掌背光草線",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "hand",
        "conditional": "瞬時構形，非召物"
      },
      {
        "index": 1,
        "kind": "repeat",
        "geometry": "point",
        "motif": "hand",
        "conditional": "瞬時構形，非召物"
      }
    ],
    "fixtureNote": "瞬時構形，非召物"
  },
  {
    "id": "40B-III",
    "palette": [
      "#a8d3e4",
      "#ffdcca"
    ],
    "style": "透光線稿構形",
    "motif": "由線稿成實形後解體",
    "motifKind": "blade",
    "tierCue": "兩側各一手夾拍",
    "decorative": "造物透光",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "hand",
        "conditional": "瞬時構形，非召物"
      },
      {
        "index": 1,
        "kind": "repeat",
        "geometry": "point",
        "motif": "hand",
        "conditional": "瞬時構形，非召物"
      },
      {
        "index": 2,
        "kind": "sidePalm",
        "geometry": "line",
        "motif": "hand",
        "conditional": "瞬時構形，非召物"
      },
      {
        "index": 3,
        "kind": "sidePalm",
        "geometry": "line",
        "motif": "hand",
        "conditional": "瞬時構形，非召物"
      }
    ],
    "fixtureNote": "瞬時構形，非召物"
  },
  {
    "id": "40B-IV",
    "palette": [
      "#a8d3e4",
      "#ffdcca"
    ],
    "style": "透光線稿構形",
    "motif": "由線稿成實形後解體",
    "motifKind": "blade",
    "tierCue": "終端凝成大掌砸腳即解體",
    "decorative": "大形碎片與亮輪廓",
    "segments": [
      {
        "index": 0,
        "kind": "direct",
        "geometry": "point",
        "motif": "hand",
        "conditional": "瞬時構形，非召物"
      },
      {
        "index": 1,
        "kind": "repeat",
        "geometry": "point",
        "motif": "hand",
        "conditional": "瞬時構形，非召物"
      },
      {
        "index": 2,
        "kind": "sidePalm",
        "geometry": "line",
        "motif": "hand",
        "conditional": "瞬時構形，非召物"
      },
      {
        "index": 3,
        "kind": "sidePalm",
        "geometry": "line",
        "motif": "hand",
        "conditional": "瞬時構形，非召物"
      },
      {
        "index": 4,
        "kind": "finishingPalm",
        "geometry": "point",
        "motif": "hand",
        "conditional": "瞬時構形，非召物"
      }
    ],
    "fixtureNote": "瞬時構形，非召物"
  },
  {
    "id": "40D",
    "palette": [
      "#d2c5ec",
      "#f8dbb1"
    ],
    "style": "折稜樣件",
    "motif": "折稜樣件",
    "motifKind": "ruler",
    "tierCue": "有效原傷後順真實塌折方向，免移不顯位移",
    "decorative": "薄棱盒翻光",
    "segments": [],
    "fixtureNote": "沿權威擊中幾何，原傷先完成，不重新產生盒域／巨手，不重開硬控；同事件位移仲裁。"
  }
];
