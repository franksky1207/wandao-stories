// 4A selected formal sources; candidate segment timing for synthetic fixtures only.
export const sourceProfiles = [
  {
    "id": "01A-I",
    "skillId": "01A",
    "tier": "I",
    "name": "折線截擊",
    "school": "數學",
    "category": "skill",
    "sourceID": "01A-I",
    "source": "學院能力規模研究.md §4 L69（另§7、9）",
    "moduleIds": [
      "V01",
      "V12",
      "V16"
    ],
    "modules": [
      "V01",
      "V12",
      "V16"
    ],
    "optionalModuleIds": [
      "V15"
    ],
    "description": "直線一擊",
    "motif": "尺規折線逐段亮",
    "tierCue": "直線一擊",
    "guard": "刻度轉向非連鎖尋靶，折點固定不擴距",
    "requiredSequence": "起手短尺規刻度，沿實際直線飛出一道尖線；首個合法碰撞以端點短裂與傷害數字提示，投射物消失。",
    "trigger": "瞄前列最近敵，沿自身刻度折轉的穿線彈",
    "numberSource": "research/balance-model/battle-integrated-candidates.json skills[id=01A].numeric.tiers[0]",
    "segments": [
      {
        "coefficientPct": 110,
        "delaySeconds": 0,
        "kind": "penetration",
        "targetCap": 1,
        "qualifiesForQuantity": false,
        "sameProjectile": true,
        "decay": 0.9,
        "index": 0,
        "eventFamily": "P"
      }
    ],
    "controlEffects": [],
    "reference": {
      "cooldownSeconds": 4.8,
      "range": {
        "reach": 9,
        "areaRadius": 0,
        "distanceUnit": "研究空間單位"
      },
      "durationSeconds": 0,
      "tickSeconds": 0,
      "nominalSegmentIntervalSeconds": 0.24,
      "projectileSpeed": null
    },
    "itemNumeric": null
  },
  {
    "id": "01A-II",
    "skillId": "01A",
    "tier": "II",
    "name": "折線截擊",
    "school": "數學",
    "category": "skill",
    "sourceID": "01A-II",
    "source": "學院能力規模研究.md §4 L69（另§7、9）",
    "moduleIds": [
      "V01",
      "V12",
      "V16"
    ],
    "modules": [
      "V01",
      "V12",
      "V16"
    ],
    "optionalModuleIds": [
      "V15"
    ],
    "description": "解鎖穿透",
    "motif": "尺規折線逐段亮",
    "tierCue": "解鎖穿透",
    "guard": "刻度轉向非連鎖尋靶，折點固定不擴距",
    "requiredSequence": "保留直線與首擊；II解鎖同一穿線彈貫穿，依法保留前進線並在每個實際命中點依序亮短刻，不生新彈。盡射程／到終止才消散。",
    "trigger": "瞄前列最近敵，沿自身刻度折轉的穿線彈",
    "numberSource": "research/balance-model/battle-integrated-candidates.json skills[id=01A].numeric.tiers[1]",
    "segments": [
      {
        "coefficientPct": 165,
        "delaySeconds": 0,
        "kind": "penetration",
        "targetCap": 3,
        "qualifiesForQuantity": false,
        "sameProjectile": true,
        "decay": 0.9,
        "index": 0,
        "eventFamily": "P"
      }
    ],
    "controlEffects": [],
    "reference": {
      "cooldownSeconds": 4.8,
      "range": {
        "reach": 9,
        "areaRadius": 0,
        "distanceUnit": "研究空間單位"
      },
      "durationSeconds": 0,
      "tickSeconds": 0,
      "nominalSegmentIntervalSeconds": 0.24,
      "projectileSpeed": null
    },
    "itemNumeric": null
  },
  {
    "id": "01A-III",
    "skillId": "01A",
    "tier": "III",
    "name": "折線截擊",
    "school": "數學",
    "category": "skill",
    "sourceID": "01A-III",
    "source": "學院能力規模研究.md §4 L69（另§7、9）",
    "moduleIds": [
      "V01",
      "V12",
      "V16"
    ],
    "modules": [
      "V01",
      "V12",
      "V16"
    ],
    "optionalModuleIds": [
      "V15"
    ],
    "description": "銳角折線切側列",
    "motif": "尺規折線逐段亮",
    "tierCue": "銳角折線切側列",
    "guard": "刻度轉向非連鎖尋靶，折點固定不擴距",
    "requiredSequence": "在同一飛彈固定折點以尖銳角尺轉折至側列，折前後的實際線段依序形成，合法穿透點如II。折點不找新靶、不延射程。",
    "trigger": "瞄前列最近敵，沿自身刻度折轉的穿線彈",
    "numberSource": "research/balance-model/battle-integrated-candidates.json skills[id=01A].numeric.tiers[2]",
    "segments": [
      {
        "coefficientPct": 220,
        "delaySeconds": 0,
        "kind": "penetration",
        "targetCap": 3,
        "qualifiesForQuantity": false,
        "sameProjectile": true,
        "decay": 0.9,
        "index": 0,
        "eventFamily": "P"
      }
    ],
    "controlEffects": [],
    "reference": {
      "cooldownSeconds": 4.8,
      "range": {
        "reach": 9,
        "areaRadius": 0,
        "distanceUnit": "研究空間單位"
      },
      "durationSeconds": 0,
      "tickSeconds": 0,
      "nominalSegmentIntervalSeconds": 0.24,
      "projectileSpeed": null
    },
    "itemNumeric": null
  },
  {
    "id": "01A-IV",
    "skillId": "01A",
    "tier": "IV",
    "name": "折線截擊",
    "school": "數學",
    "category": "skill",
    "sourceID": "01A-IV",
    "source": "學院能力規模研究.md §4 L69（另§7、9）",
    "moduleIds": [
      "V01",
      "V12",
      "V16"
    ],
    "modules": [
      "V01",
      "V12",
      "V16"
    ],
    "optionalModuleIds": [
      "V15"
    ],
    "description": "折返段再穿一遍",
    "motif": "尺規折線逐段亮",
    "tierCue": "折返段再穿一遍",
    "guard": "刻度轉向非連鎖尋靶，折點固定不擴距",
    "requiredSequence": "III折線之後由正式折返段再循另一方向貫穿，視覺用反向箭頭與不同亮暗線序分辨去與返；返段的實際碰撞獨立記錄，完成後尺規收斂。",
    "trigger": "瞄前列最近敵，沿自身刻度折轉的穿線彈",
    "numberSource": "research/balance-model/battle-integrated-candidates.json skills[id=01A].numeric.tiers[3]",
    "segments": [
      {
        "coefficientPct": 275,
        "delaySeconds": 0,
        "kind": "penetration",
        "targetCap": 3,
        "qualifiesForQuantity": false,
        "sameProjectile": true,
        "decay": 0.9,
        "index": 0,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 40,
        "delaySeconds": 0.48,
        "kind": "penetration",
        "targetCap": 3,
        "qualifiesForQuantity": false,
        "sameProjectile": true,
        "decay": 0.9,
        "requires": "原生折返合法接受碰撞",
        "index": 1,
        "eventFamily": "P"
      }
    ],
    "controlEffects": [],
    "reference": {
      "cooldownSeconds": 4.8,
      "range": {
        "reach": 9,
        "areaRadius": 0,
        "distanceUnit": "研究空間單位"
      },
      "durationSeconds": 0,
      "tickSeconds": 0,
      "nominalSegmentIntervalSeconds": 0.24,
      "projectileSpeed": null
    },
    "itemNumeric": null
  },
  {
    "id": "04B-IV",
    "skillId": "04B",
    "tier": "IV",
    "name": "對門重排",
    "school": "空間",
    "category": "skill",
    "sourceID": "04B-IV",
    "source": "學院能力規模研究.md §4 L74（另§7、9）",
    "moduleIds": [
      "V04",
      "V06",
      "V07",
      "V11",
      "V12",
      "V13",
      "V16"
    ],
    "modules": [
      "V04",
      "V06",
      "V07",
      "V11",
      "V12",
      "V13",
      "V16"
    ],
    "optionalModuleIds": [
      "V15"
    ],
    "description": "尾段於出口朝接近軸反推一次可控普通敵",
    "motif": "一端抽入、另一端吐出，王以原點折痕標明免移",
    "tierCue": "尾段於出口朝接近軸反推一次可控普通敵",
    "guard": "和 04A 傳射、24A 兩端發射不同；不移玩家、不跨牆、不強制移同敵多次",
    "requiredSequence": "IV保留入口／出口傷；末段從出口沿接近軸反推一次可控普通敵，顯示實際推出起迄及收門。末段僅控制，不能新增傷害數字；免移保原地。",
    "trigger": "朝密群直接開一對短門，入口以脈衝傷打一輪；合法普通敵被門牽移到可到達的同場出口定位點，王留原位吃傷",
    "numberSource": "research/balance-model/battle-integrated-candidates.json skills[id=04B].numeric.tiers[3]",
    "segments": [
      {
        "coefficientPct": 290,
        "delaySeconds": 0,
        "kind": "direct",
        "targetCap": 5,
        "qualifiesForQuantity": false,
        "index": 0,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 66,
        "delaySeconds": 0.24,
        "kind": "exitPressure",
        "targetCap": 5,
        "qualifiesForQuantity": false,
        "index": 1,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 0,
        "delaySeconds": 0.48,
        "kind": "control",
        "targetCap": 5,
        "qualifiesForQuantity": false,
        "control": "push",
        "distance": 1.2,
        "requires": "可強制位移的合法敵",
        "index": 2,
        "eventFamily": "control"
      }
    ],
    "controlEffects": [
      {
        "segmentIndex": 0,
        "effect": "fold",
        "distance": 2
      },
      {
        "segmentKind": "control",
        "effect": "push",
        "distance": 1.2
      }
    ],
    "reference": {
      "cooldownSeconds": 7.5,
      "range": {
        "reach": 7,
        "areaRadius": 1.65,
        "distanceUnit": "研究空間單位"
      },
      "durationSeconds": 0,
      "tickSeconds": 0,
      "nominalSegmentIntervalSeconds": 0.24,
      "projectileSpeed": null
    },
    "itemNumeric": null
  },
  {
    "id": "07A-IV",
    "skillId": "07A",
    "tier": "IV",
    "name": "風雷接枝",
    "school": "氣象",
    "category": "skill",
    "sourceID": "07A-IV",
    "source": "學院能力規模研究.md §4 L77（另§7、9）",
    "moduleIds": [
      "V02",
      "V03",
      "V07",
      "V12",
      "V13",
      "V16"
    ],
    "modules": [
      "V02",
      "V03",
      "V07",
      "V12",
      "V13",
      "V16"
    ],
    "optionalModuleIds": [
      "V15"
    ],
    "description": "終端向首靶回一記集中回雷，無鄰靶時首靶仍吃回雷",
    "motif": "分節亮出實際目標名單,末節回一束粗雷",
    "tierCue": "終端向首靶回一記集中回雷，無鄰靶時首靶仍吃回雷",
    "guard": "不按牆反射、不讀敵招；分支只取唯一靶，返首是終端且只許一次",
    "requiredSequence": "IV原鏈＋末點印後，終端回首靶集中雷；以同根返向粗束或短首點雷擊表現返首，孤王無鄰亦按合法回雷呈現，不重畫虛假跳段。",
    "trigger": "直接電擊最近合法敵；有有效鄰敵便跳至下一個沒在同根名單的鄰敵",
    "numberSource": "research/balance-model/battle-integrated-candidates.json skills[id=07A].numeric.tiers[3]",
    "segments": [
      {
        "coefficientPct": 252.5,
        "delaySeconds": 0,
        "kind": "chain",
        "targetCap": 3,
        "qualifiesForQuantity": false,
        "decay": 0.8,
        "neighborDistance": 2.4,
        "index": 0,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 65,
        "delaySeconds": 0.35,
        "kind": "chainMark",
        "targetCap": 1,
        "qualifiesForQuantity": false,
        "index": 1,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 52.5,
        "delaySeconds": 0.56,
        "kind": "returnChain",
        "targetCap": 1,
        "qualifiesForQuantity": false,
        "requires": "首個仍合法靶",
        "index": 2,
        "eventFamily": "P"
      }
    ],
    "controlEffects": [],
    "reference": {
      "cooldownSeconds": 5.7,
      "range": {
        "reach": 8,
        "areaRadius": 0,
        "distanceUnit": "研究空間單位"
      },
      "durationSeconds": 0,
      "tickSeconds": 0,
      "nominalSegmentIntervalSeconds": 0.18,
      "projectileSpeed": null
    },
    "itemNumeric": null
  },
  {
    "id": "09A-IV",
    "skillId": "09A",
    "tier": "IV",
    "name": "戰地急救",
    "school": "醫學",
    "category": "skill",
    "sourceID": "09A-IV",
    "source": "學院能力規模研究.md §4 L80（另§7、9）",
    "moduleIds": [
      "V07",
      "V12",
      "V16"
    ],
    "modules": [
      "V07",
      "V12",
      "V16"
    ],
    "optionalModuleIds": [
      "V15"
    ],
    "description": "強化第二段回復、缺口不足不溢補",
    "motif": "清楚的綠白回升脈衝",
    "tierCue": "強化第二段回復、缺口不足不溢補",
    "guard": "和防具自然恢復分離；不可救致死",
    "requiredSequence": "IV保持兩段及合法時序，第二療段回復加強；用實際生命變動與第二次較重綠白脈衝區別，無缺口則不畫虛療。",
    "trigger": "自己存活且未滿血便施放，不讀受傷史",
    "numberSource": "research/balance-model/battle-integrated-candidates.json skills[id=09A].numeric.tiers[3]",
    "segments": [
      {
        "coefficientPct": 0,
        "delaySeconds": 0,
        "kind": "heal",
        "targetCap": 0,
        "qualifiesForQuantity": false,
        "healMaxHpPct": 12,
        "index": 0,
        "eventFamily": "heal"
      },
      {
        "coefficientPct": 0,
        "delaySeconds": 0.4,
        "kind": "heal",
        "targetCap": 0,
        "qualifiesForQuantity": false,
        "healMaxHpPct": 8,
        "index": 1,
        "eventFamily": "heal"
      }
    ],
    "controlEffects": [],
    "reference": {
      "cooldownSeconds": 8,
      "range": {
        "reach": 0,
        "areaRadius": 0,
        "distanceUnit": "研究空間單位"
      },
      "durationSeconds": 0,
      "tickSeconds": 0,
      "nominalSegmentIntervalSeconds": 0.24,
      "projectileSpeed": null
    },
    "itemNumeric": null
  },
  {
    "id": "11A-IV",
    "skillId": "11A",
    "tier": "IV",
    "name": "寄生孢潮",
    "school": "生態",
    "category": "skill",
    "sourceID": "11A-IV",
    "source": "學院能力規模研究.md §4 L83（另§7、9）",
    "moduleIds": [
      "V02",
      "V03",
      "V05",
      "V10",
      "V12",
      "V16"
    ],
    "modules": [
      "V02",
      "V03",
      "V05",
      "V10",
      "V12",
      "V16"
    ],
    "optionalModuleIds": [
      "V15"
    ],
    "description": "移植點釋放同根短孢潮，沒有鄰敵就保留原靶孢潮",
    "motif": "菌絲先黏附、固定節點亮一下沿近鄰傳播",
    "tierCue": "移植點釋放同根短孢潮，沒有鄰敵就保留原靶孢潮",
    "guard": "與植物根系禁錮、熱油地面遺留不同，是附著敵身的播種；不複製剩餘次數或反覆跨宿主",
    "requiredSequence": "保持既有孢核及跳傷與合法移植；Ⅳ追加同根短孢潮在移植點釋放；無鄰靶則原宿主釋潮。顯示短作用區與實際命中再收束，不把孢潮畫成永續雲。 美術語彙：菌絲孢核：半透明青苔、菌脈與孢種，不做地面毒池。",
    "trigger": "對最近合法敵打孢核並接種持傷，在固定節點向一名鄰敵移植一次，不需死亡",
    "numberSource": "research/balance-model/battle-integrated-candidates.json skills[id=11A].numeric.tiers[3]",
    "segments": [
      {
        "coefficientPct": 181.5,
        "delaySeconds": 0,
        "kind": "direct",
        "targetCap": 3,
        "qualifiesForQuantity": false,
        "index": 0,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 49.5,
        "delaySeconds": 0.65,
        "kind": "dot",
        "targetCap": 1,
        "qualifiesForQuantity": false,
        "index": 1,
        "eventFamily": "T"
      },
      {
        "coefficientPct": 49.5,
        "delaySeconds": 1.3,
        "kind": "dot",
        "targetCap": 1,
        "qualifiesForQuantity": false,
        "index": 2,
        "eventFamily": "T"
      },
      {
        "coefficientPct": 49.5,
        "delaySeconds": 1.65,
        "kind": "dotTransfer",
        "targetCap": 1,
        "qualifiesForQuantity": false,
        "requires": "本根第1秒僅一次向2u內另一合法宿主轉生",
        "slot": "secondaryHost",
        "index": 3,
        "eventFamily": "T"
      },
      {
        "coefficientPct": 49.5,
        "delaySeconds": 1.9500000000000002,
        "kind": "dot",
        "targetCap": 1,
        "qualifiesForQuantity": false,
        "index": 4,
        "eventFamily": "T"
      },
      {
        "coefficientPct": 49.5,
        "delaySeconds": 2.3,
        "kind": "dotTransfer",
        "targetCap": 1,
        "qualifiesForQuantity": false,
        "requires": "本根第1秒僅一次向2u內另一合法宿主轉生",
        "slot": "secondaryHost",
        "index": 5,
        "eventFamily": "T"
      },
      {
        "coefficientPct": 54,
        "delaySeconds": 2.35,
        "kind": "sporeBurst",
        "targetCap": 3,
        "qualifiesForQuantity": false,
        "index": 6,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 49.5,
        "delaySeconds": 2.95,
        "kind": "dotTransfer",
        "targetCap": 1,
        "qualifiesForQuantity": false,
        "requires": "本根第1秒僅一次向2u內另一合法宿主轉生",
        "slot": "secondaryHost",
        "index": 7,
        "eventFamily": "T"
      }
    ],
    "controlEffects": [],
    "reference": {
      "cooldownSeconds": 6,
      "range": {
        "reach": 8,
        "areaRadius": 0,
        "distanceUnit": "研究空間單位"
      },
      "durationSeconds": 3,
      "tickSeconds": 1,
      "nominalSegmentIntervalSeconds": 1,
      "projectileSpeed": null
    },
    "itemNumeric": null
  },
  {
    "id": "13A-IV",
    "skillId": "13A",
    "tier": "IV",
    "name": "靈舟返航",
    "school": "靈魂",
    "category": "skill",
    "sourceID": "13A-IV",
    "source": "學院能力規模研究.md §4 L85（另§7、9）",
    "moduleIds": [
      "V01",
      "V02",
      "V12",
      "V16"
    ],
    "modules": [
      "V01",
      "V02",
      "V12",
      "V16"
    ],
    "optionalModuleIds": [
      "V15"
    ],
    "description": "回到起點沿回路補一記渡刃",
    "motif": "白去藍回，回點黑刃",
    "tierCue": "回到起點沿回路補一記渡刃",
    "guard": "有實際去回碰撞，不是同座標回放",
    "requiredSequence": "既有合法去返後，Ⅳ在回到起點事件沿回路補一記黑色渡刃；以一次獨立短切痕區別實舟，實際命中後全部退場。 美術語彙：白去藍回的靈舟與渡刃，以舟首輪廓、刻紋、水色折線呈現。",
    "trigger": "朝最近敵射靈舟，回程為另一段",
    "numberSource": "research/balance-model/battle-integrated-candidates.json skills[id=13A].numeric.tiers[3]",
    "segments": [
      {
        "coefficientPct": 116.8,
        "delaySeconds": 0,
        "kind": "outbound",
        "targetCap": 1,
        "qualifiesForQuantity": false,
        "index": 0,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 248.2,
        "delaySeconds": 0.45,
        "kind": "penetration",
        "targetCap": 3,
        "qualifiesForQuantity": false,
        "decay": 0.9,
        "index": 1,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 58,
        "delaySeconds": 0.7,
        "kind": "intersection",
        "targetCap": 3,
        "qualifiesForQuantity": false,
        "index": 2,
        "eventFamily": "P"
      }
    ],
    "controlEffects": [],
    "reference": {
      "cooldownSeconds": 5.2,
      "range": {
        "reach": 8,
        "areaRadius": 0,
        "distanceUnit": "研究空間單位"
      },
      "durationSeconds": 0,
      "tickSeconds": 0,
      "nominalSegmentIntervalSeconds": 0.45,
      "projectileSpeed": 4.5
    },
    "itemNumeric": null
  },
  {
    "id": "14A-IV",
    "skillId": "14A",
    "tier": "IV",
    "name": "浮夢之床",
    "school": "夢境",
    "category": "skill",
    "sourceID": "14A-IV",
    "source": "學院能力規模研究.md §4 L86（另§7、9）",
    "moduleIds": [
      "V05",
      "V06",
      "V12",
      "V16"
    ],
    "modules": [
      "V05",
      "V06",
      "V12",
      "V16"
    ],
    "optionalModuleIds": [
      "V15"
    ],
    "description": "反向散出一次醒塵短掃",
    "motif": "地毯格紋一路滑動",
    "tierCue": "反向散出一次醒塵短掃",
    "guard": "場隨路徑平移、不推敵；同根重疊只取一次跳傷",
    "requiredSequence": "既有到站打擊後，Ⅳ反向散一次醒塵短掃；用回掃方向箭形布紋和一次短傷脈衝區別去程區，掃完消失。 美術語彙：格紋浮床形及短夢塵，偏軟布與睡夢。",
    "trigger": "朝密群滑出夢床，沿途在區內結算固定頻率夢塵",
    "numberSource": "research/balance-model/battle-integrated-candidates.json skills[id=14A].numeric.tiers[3]",
    "segments": [
      {
        "coefficientPct": 40.8,
        "delaySeconds": 0,
        "kind": "dot",
        "targetCap": 4,
        "qualifiesForQuantity": false,
        "index": 0,
        "eventFamily": "T"
      },
      {
        "coefficientPct": 40.8,
        "delaySeconds": 0.75,
        "kind": "dot",
        "targetCap": 4,
        "qualifiesForQuantity": false,
        "index": 1,
        "eventFamily": "T"
      },
      {
        "coefficientPct": 40.8,
        "delaySeconds": 1.5,
        "kind": "dot",
        "targetCap": 4,
        "qualifiesForQuantity": false,
        "index": 2,
        "eventFamily": "T"
      },
      {
        "coefficientPct": 40.8,
        "delaySeconds": 2.25,
        "kind": "dot",
        "targetCap": 4,
        "qualifiesForQuantity": false,
        "index": 3,
        "eventFamily": "T"
      },
      {
        "coefficientPct": 128.8,
        "delaySeconds": 2.4,
        "kind": "waveStop",
        "targetCap": 4,
        "qualifiesForQuantity": false,
        "index": 4,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 65,
        "delaySeconds": 3.1,
        "kind": "waveExit",
        "targetCap": 4,
        "qualifiesForQuantity": false,
        "index": 5,
        "eventFamily": "P"
      }
    ],
    "controlEffects": [],
    "reference": {
      "cooldownSeconds": 6.5,
      "range": {
        "reach": 6,
        "areaRadius": 1.45,
        "distanceUnit": "研究空間單位"
      },
      "durationSeconds": 3,
      "tickSeconds": 0.75,
      "nominalSegmentIntervalSeconds": 0.75,
      "projectileSpeed": null
    },
    "itemNumeric": null
  },
  {
    "id": "20D",
    "skillId": "20D",
    "tier": null,
    "name": "校射扳輪",
    "school": "機械",
    "category": "item",
    "sourceID": "20D",
    "source": "學院能力規模研究.md §6 L370（另§7、8、9）",
    "moduleIds": [
      "V01",
      "V05",
      "V12",
      "V14",
      "V16"
    ],
    "modules": [
      "V01",
      "V05",
      "V12",
      "V14",
      "V16"
    ],
    "optionalModuleIds": [
      "V15"
    ],
    "description": "每枚合規砲彈都有一次改派失效原靶的機會，原靶仍合法就照飛；有效命中轉成原砲直傷＋著彈碎片，碎片是彈頭的終端形態，非再射一次。",
    "motif": "外翻三齒扳輪。",
    "tierCue": "每枚合規砲彈都有一次改派失效原靶的機會，原靶仍合法就照飛；有效命中轉成原砲直傷＋著彈碎片，碎片是彈頭的終端形態，非再射一次。",
    "guard": "保留原碰撞及合法攻距；改派不續生新彈，碎片不當成召物原生擊中；同點不重算直接命中。",
    "requiredSequence": "強／20A；合規砲彈真正失靶時才以同一彈頭一次改派事件顯路徑彎折和短扳輪記號，原靶仍合法沿原路；每次有效著彈點顯原砲直傷及終端碎片範圍，砲頭仍同源而非再射。武器二選一不做戰場演出。",
    "trigger": "S@20A；砲彈失靶／正常命中。",
    "numberSource": "research/balance-model/battle-integrated-candidates.json items[id=20D].numeric",
    "segments": [],
    "controlEffects": [],
    "reference": null,
    "itemNumeric": {
      "candidateNote": "失靶改派至多一次，合法著彈裂片22%攻≤3、r1.1、排除直傷靶",
      "resolution": "retargetAndSplash",
      "maxRetargets": 1,
      "attackPct": 22,
      "targetCap": 3,
      "radius": 1.1,
      "excludePrimary": true,
      "triggerSource": "S@20A砲彈",
      "legalTrigger": "S@20A；砲彈失靶／正常命中。",
      "termination": "保留原碰撞及合法攻距；改派不續生新彈，碎片不當成召物原生擊中；同點不重算直接命中。",
      "allowedLinks": [
        "合格原生召喚物最多一次重新鎖定"
      ],
      "allowGeneralCooldown": false,
      "terminalDamageDoesNotGrantKillOrItemProc": true,
      "noncombat": {
        "kind": "craftChoice",
        "equipmentClass": "武器",
        "options": 2,
        "keepWholeItem": true,
        "chargeOnce": true
      },
      "proxyCoverageBaseline": "幾何／狀態近似，不等同逐規則完整驗證"
    }
  },
  {
    "id": "24B-IV",
    "skillId": "24B",
    "tier": "IV",
    "name": "異質尋矢",
    "school": "異界",
    "category": "skill",
    "sourceID": "24B-IV",
    "source": "學院能力規模研究.md §4 L104（另§7、9）",
    "moduleIds": [
      "V01",
      "V05",
      "V12",
      "V16"
    ],
    "modules": [
      "V01",
      "V05",
      "V12",
      "V16"
    ],
    "optionalModuleIds": [
      "V15"
    ],
    "description": "命中後留下短落礫實擊，靶別有界",
    "motif": "一團出膛再分離，顯示不同鎖航線",
    "tierCue": "命中後留下短落礫實擊，靶別有界",
    "guard": "不同 29B 定序變形、21A 先碰撞才生成子滴；不把瞄靶效率變成裝備投速，防玩家骨牌全追同靶",
    "requiredSequence": "III飛彈行為保留；IV依各合法命中留下短落礫，在實際著點及終端接觸區標記短實擊並回收，不為未命中彈播礫。；不規則雙面短彈形成一團離膛後分離的黑青輪廓；是各飛彈真追靶，不是定序字形或落點分裂。",
    "trigger": "瞄高血敵便射一批同階固定數目的異質短彈，接近後各自轉向合法目標；單王自適應會聚",
    "numberSource": "research/balance-model/battle-integrated-candidates.json skills[id=24B].numeric.tiers[3]",
    "segments": [
      {
        "coefficientPct": 62.4,
        "delaySeconds": 0,
        "kind": "projectile",
        "targetCap": 1,
        "qualifiesForQuantity": true,
        "sharedRootTargetLimit": 3,
        "allowRetargetOnce": true,
        "index": 0,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 62.4,
        "delaySeconds": 0,
        "kind": "projectile",
        "targetCap": 1,
        "qualifiesForQuantity": true,
        "sharedRootTargetLimit": 3,
        "allowRetargetOnce": true,
        "index": 1,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 62.4,
        "delaySeconds": 0,
        "kind": "projectile",
        "targetCap": 1,
        "qualifiesForQuantity": true,
        "sharedRootTargetLimit": 3,
        "allowRetargetOnce": true,
        "index": 2,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 62.4,
        "delaySeconds": 0,
        "kind": "projectile",
        "targetCap": 1,
        "qualifiesForQuantity": true,
        "sharedRootTargetLimit": 3,
        "allowRetargetOnce": true,
        "index": 3,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 62.4,
        "delaySeconds": 0,
        "kind": "projectile",
        "targetCap": 1,
        "qualifiesForQuantity": true,
        "sharedRootTargetLimit": 3,
        "allowRetargetOnce": true,
        "index": 4,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 31.2,
        "delaySeconds": 0.42,
        "kind": "splitEndpoint",
        "targetCap": 2,
        "qualifiesForQuantity": false,
        "sharedRootTargetLimit": 2,
        "index": 5,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 31.2,
        "delaySeconds": 0.42,
        "kind": "splitEndpoint",
        "targetCap": 2,
        "qualifiesForQuantity": false,
        "sharedRootTargetLimit": 2,
        "index": 6,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 31.2,
        "delaySeconds": 0.42,
        "kind": "splitEndpoint",
        "targetCap": 2,
        "qualifiesForQuantity": false,
        "sharedRootTargetLimit": 2,
        "index": 7,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 31.2,
        "delaySeconds": 0.42,
        "kind": "splitEndpoint",
        "targetCap": 2,
        "qualifiesForQuantity": false,
        "sharedRootTargetLimit": 2,
        "index": 8,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 31.2,
        "delaySeconds": 0.42,
        "kind": "splitEndpoint",
        "targetCap": 2,
        "qualifiesForQuantity": false,
        "sharedRootTargetLimit": 2,
        "index": 9,
        "eventFamily": "P"
      }
    ],
    "controlEffects": [],
    "reference": {
      "cooldownSeconds": 6.2,
      "range": {
        "reach": 11,
        "areaRadius": 0.7,
        "distanceUnit": "研究空間單位"
      },
      "durationSeconds": 0,
      "tickSeconds": 0,
      "nominalSegmentIntervalSeconds": 0.15,
      "projectileSpeed": null
    },
    "itemNumeric": null
  },
  {
    "id": "30D",
    "skillId": "30D",
    "tier": null,
    "name": "裁決沙漏",
    "school": "法律",
    "category": "item",
    "sourceID": "30D",
    "source": "學院能力規模研究.md §6 L480（另§7、8、9）",
    "moduleIds": [
      "V11",
      "V12",
      "V14",
      "V16"
    ],
    "modules": [
      "V11",
      "V12",
      "V14",
      "V16"
    ],
    "optionalModuleIds": [
      "V15"
    ],
    "description": "合法原主動提出的硬控或位移因敵的明確控制抗性或身份免疫被拒，對該敵加一筆獨立裁決傷；因牆、未中、目標錯誤不算抗拒。",
    "motif": "紅砂內封一枚裁決印。",
    "tierCue": "合法原主動提出的硬控或位移因敵的明確控制抗性或身份免疫被拒，對該敵加一筆獨立裁決傷；因牆、未中、目標錯誤不算抗拒。",
    "guard": "同合法控請求對同靶只認一次；不把冰碎／位移碰撞附傷回寫為新拒控。",
    "requiredSequence": "僅權威Q表示合法原主動硬控/位移因明確抗性或免疫拒絕；在該敵實際位置呈紅砂印短裁決落擊及真終端傷，免移狀態保持；一般成功控制、牆阻、非法靶及落空皆無裁決印。與30A原揮槌及30B封箱音畫分離。",
    "trigger": "Q；真正拒絕被控制。",
    "numberSource": "research/balance-model/battle-integrated-candidates.json items[id=30D].numeric",
    "segments": [],
    "controlEffects": [],
    "reference": null,
    "itemNumeric": {
      "candidateNote": "同請求／靶35%攻，不以牆阻、不命中、純緩速或道具位移代替",
      "resolution": "rejectedControl",
      "attackPct": 35,
      "targetCap": 1,
      "maxPerRequestPerTarget": 1,
      "wallIsRejection": false,
      "slowIsRejection": false,
      "itemDisplacementIsRejection": false,
      "triggerSource": "Q合法原控被拒",
      "legalTrigger": "Q；真正拒絕被控制。",
      "termination": "同合法控請求對同靶只認一次；不把冰碎／位移碰撞附傷回寫為新拒控。",
      "allowedLinks": [],
      "allowGeneralCooldown": false,
      "terminalDamageDoesNotGrantKillOrItemProc": true,
      "noncombat": {
        "kind": "none"
      },
      "proxyCoverageBaseline": "至少有直接數值代理；實際覆蓋由新代理觸發證據判定"
    }
  },
  {
    "id": "31A-IV",
    "skillId": "31A",
    "tier": "IV",
    "name": "累息砝碼",
    "school": "經濟",
    "category": "skill",
    "sourceID": "31A-IV",
    "source": "學院能力規模研究.md §4 L116（另§7、9）",
    "moduleIds": [
      "V03",
      "V05",
      "V08",
      "V12",
      "V13",
      "V16"
    ],
    "modules": [
      "V03",
      "V05",
      "V08",
      "V12",
      "V13",
      "V16"
    ],
    "optionalModuleIds": [
      "V15"
    ],
    "description": "重砝碼落後於短節點打一次專屬價差震擊",
    "motif": "秤盤逐格裝滿、滿盤落配重",
    "tierCue": "重砝碼落後於短節點打一次專屬價差震擊",
    "guard": "每次施放最多記一枚，冷卻前一律不加，不拿傷害百分比複利、不改真金錢",
    "requiredSequence": "依III滿盤放重砝碼和輕籌；在權威後置短節點，原定價差震擊由合法落點擴地面短波，確認租借盤歸零後清除。",
    "trigger": "每逢冷卻好且有靶直接打一錘並在可見秤盤加一枚戰鬥籌記，滿盤以一枚重砝碼收束；不看金錢、傷害歷史或別招",
    "numberSource": "research/balance-model/battle-integrated-candidates.json skills[id=31A].numeric.tiers[3]",
    "segments": [
      {
        "coefficientPct": 300,
        "delaySeconds": 0,
        "kind": "direct",
        "targetCap": 3,
        "qualifiesForQuantity": false,
        "index": 0,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 315,
        "delaySeconds": 0.24,
        "kind": "ledgerThreshold",
        "targetCap": 3,
        "qualifiesForQuantity": false,
        "requires": "本技能每第三合法根累滿三籌",
        "everyValidRoots": 3,
        "index": 1,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 84,
        "delaySeconds": 0.36,
        "kind": "ledgerRebate",
        "targetCap": 3,
        "qualifiesForQuantity": false,
        "requires": "本技能每第三合法根累滿三籌",
        "everyValidRoots": 3,
        "index": 2,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 144,
        "delaySeconds": 0.54,
        "kind": "ledgerExit",
        "targetCap": 3,
        "qualifiesForQuantity": false,
        "requires": "本技能每第三合法根累滿三籌",
        "everyValidRoots": 3,
        "index": 3,
        "eventFamily": "P"
      }
    ],
    "controlEffects": [],
    "reference": {
      "cooldownSeconds": 5.6,
      "range": {
        "reach": 7,
        "areaRadius": 1.7,
        "distanceUnit": "研究空間單位"
      },
      "durationSeconds": 0,
      "tickSeconds": 0,
      "nominalSegmentIntervalSeconds": 0.24,
      "projectileSpeed": null
    },
    "itemNumeric": null
  },
  {
    "id": "33A-IV",
    "skillId": "33A",
    "tier": "IV",
    "name": "留白刮刀",
    "school": "美術",
    "category": "skill",
    "sourceID": "33A-IV",
    "source": "學院能力規模研究.md §4 L119（另§7、9）",
    "moduleIds": [
      "V02",
      "V05",
      "V12",
      "V16"
    ],
    "modules": [
      "V02",
      "V05",
      "V12",
      "V16"
    ],
    "optionalModuleIds": [
      "V15"
    ],
    "description": "尾角出斜切",
    "motif": "乾刷外框保留空心",
    "tierCue": "尾角出斜切",
    "guard": "不改敵行為；和 22B 向心填滿相反",
    "requiredSequence": "依III全部邊段，末角斜線出最後一切，清楚斜向起訖與命中，空框在最後合法段後撤除。",
    "trigger": "把近敵放在畫框有效邊上，沿框刮擊",
    "numberSource": "research/balance-model/battle-integrated-candidates.json skills[id=33A].numeric.tiers[3]",
    "segments": [
      {
        "coefficientPct": 272.5,
        "delaySeconds": 0,
        "kind": "frame",
        "targetCap": 5,
        "qualifiesForQuantity": false,
        "index": 0,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 43.6,
        "delaySeconds": 0.12,
        "kind": "corner",
        "targetCap": 5,
        "qualifiesForQuantity": false,
        "sharedRootTargetLimitByKind": 1,
        "index": 1,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 43.6,
        "delaySeconds": 0.24,
        "kind": "corner",
        "targetCap": 5,
        "qualifiesForQuantity": false,
        "sharedRootTargetLimitByKind": 1,
        "index": 2,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 43.6,
        "delaySeconds": 0.36,
        "kind": "corner",
        "targetCap": 5,
        "qualifiesForQuantity": false,
        "sharedRootTargetLimitByKind": 1,
        "index": 3,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 43.6,
        "delaySeconds": 0.48,
        "kind": "corner",
        "targetCap": 5,
        "qualifiesForQuantity": false,
        "sharedRootTargetLimitByKind": 1,
        "index": 4,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 65.4,
        "delaySeconds": 0.6,
        "kind": "edge",
        "targetCap": 5,
        "qualifiesForQuantity": false,
        "index": 5,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 65.4,
        "delaySeconds": 0.72,
        "kind": "edge",
        "targetCap": 5,
        "qualifiesForQuantity": false,
        "index": 6,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 114.45,
        "delaySeconds": 0.84,
        "kind": "diagonal",
        "targetCap": 5,
        "qualifiesForQuantity": false,
        "index": 7,
        "eventFamily": "P"
      }
    ],
    "controlEffects": [],
    "reference": {
      "cooldownSeconds": 5.8,
      "range": {
        "reach": 8,
        "areaRadius": 2,
        "distanceUnit": "研究空間單位"
      },
      "durationSeconds": 0,
      "tickSeconds": 0,
      "nominalSegmentIntervalSeconds": 0.24,
      "projectileSpeed": null
    },
    "itemNumeric": null
  },
  {
    "id": "35A-IV",
    "skillId": "35A",
    "tier": "IV",
    "name": "替身調度",
    "school": "表演",
    "category": "skill",
    "sourceID": "35A-IV",
    "source": "學院能力規模研究.md §4 L122（另§7、9）",
    "moduleIds": [
      "V02",
      "V05",
      "V08",
      "V09",
      "V12",
      "V16"
    ],
    "modules": [
      "V02",
      "V05",
      "V08",
      "V09",
      "V12",
      "V16"
    ],
    "optionalModuleIds": [
      "V15"
    ],
    "description": "弧鞭再掃一段",
    "motif": "面具牽線卸幕",
    "tierCue": "弧鞭再掃一段",
    "guard": "非遠距砲塔、不吸收結算成護盾；誘導不續鎖",
    "requiredSequence": "承接前三階，駐場按正式追加段位再弧鞭一掃（不臆定在退場後），必要弧線與近攻分開；正常退場尾鞭如III。",
    "trigger": "近威脅側叫布偶，出場橫鞭、駐場打合法近敵",
    "numberSource": "research/balance-model/battle-integrated-candidates.json skills[id=35A].numeric.tiers[3]",
    "segments": [
      {
        "coefficientPct": 115.2,
        "delaySeconds": 0,
        "kind": "summonEntry",
        "targetCap": 4,
        "qualifiesForQuantity": false,
        "index": 0,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 52.8,
        "delaySeconds": 0.75,
        "kind": "summon",
        "targetCap": 4,
        "qualifiesForQuantity": false,
        "generationGroup": "initialSummon",
        "requires": "玩偶未被擊倒",
        "index": 1,
        "quantityBySummonSpawn": true,
        "eventFamily": "S"
      },
      {
        "coefficientPct": 52.8,
        "delaySeconds": 1.5,
        "kind": "summon",
        "targetCap": 4,
        "qualifiesForQuantity": false,
        "generationGroup": "initialSummon",
        "requires": "玩偶未被擊倒",
        "index": 2,
        "quantityBySummonSpawn": true,
        "eventFamily": "S"
      },
      {
        "coefficientPct": 52.8,
        "delaySeconds": 2.25,
        "kind": "summon",
        "targetCap": 4,
        "qualifiesForQuantity": false,
        "generationGroup": "initialSummon",
        "requires": "玩偶未被擊倒",
        "index": 3,
        "quantityBySummonSpawn": true,
        "eventFamily": "S"
      },
      {
        "coefficientPct": 108,
        "delaySeconds": 2.25,
        "kind": "summonLash",
        "targetCap": 4,
        "qualifiesForQuantity": false,
        "index": 4,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 52.8,
        "delaySeconds": 3,
        "kind": "summon",
        "targetCap": 4,
        "qualifiesForQuantity": false,
        "generationGroup": "initialSummon",
        "requires": "玩偶未被擊倒",
        "index": 5,
        "quantityBySummonSpawn": true,
        "eventFamily": "S"
      },
      {
        "coefficientPct": 100.8,
        "delaySeconds": 3.2,
        "kind": "summonExit",
        "targetCap": 4,
        "qualifiesForQuantity": false,
        "requires": "僅正常離場，不讀擊倒",
        "index": 6,
        "eventFamily": "P"
      }
    ],
    "controlEffects": [
      {
        "segmentIndex": 0,
        "effect": "taunt",
        "seconds": 1.25,
        "requires": "能合法切換目標的敵人，魔王免疫"
      }
    ],
    "reference": {
      "cooldownSeconds": 9.4,
      "range": {
        "reach": 6,
        "areaRadius": 1.8,
        "distanceUnit": "研究空間單位"
      },
      "durationSeconds": 3,
      "tickSeconds": 0.75,
      "nominalSegmentIntervalSeconds": 0.75,
      "projectileSpeed": null
    },
    "itemNumeric": null
  },
  {
    "id": "36A-IV",
    "skillId": "36A",
    "tier": "IV",
    "name": "熱湯上桌",
    "school": "美食",
    "category": "skill",
    "sourceID": "36A-IV",
    "source": "學院能力規模研究.md §4 L124（另§7、9）",
    "moduleIds": [
      "V07",
      "V12",
      "V16"
    ],
    "modules": [
      "V07",
      "V12",
      "V16"
    ],
    "optionalModuleIds": [
      "V15"
    ],
    "description": "末餐新增一個獨立小份",
    "motif": "湯蒸氣轉成餐盤與對應血條三段",
    "tierCue": "末餐新增一個獨立小份",
    "guard": "不像 09A 立刻補主要缺口；序列只由自身排定，不是自然恢復或頻率詞綴",
    "requiredSequence": "依III所有餐序，新增末餐獨立小份，第四療段以小份短符與血條確認；自然完餐一次，無靶時依正式療效不撤。",
    "trigger": "自己存活且未滿血即排定短供餐序列，不等其它招或波次",
    "numberSource": "research/balance-model/battle-integrated-candidates.json skills[id=36A].numeric.tiers[3]",
    "segments": [
      {
        "coefficientPct": 0,
        "delaySeconds": 0,
        "kind": "heal",
        "targetCap": 0,
        "qualifiesForQuantity": false,
        "healMaxHpPct": 3,
        "index": 0,
        "eventFamily": "heal"
      },
      {
        "coefficientPct": 0,
        "delaySeconds": 0.45,
        "kind": "heal",
        "targetCap": 0,
        "qualifiesForQuantity": false,
        "healMaxHpPct": 4,
        "index": 1,
        "eventFamily": "heal"
      },
      {
        "coefficientPct": 0,
        "delaySeconds": 1,
        "kind": "heal",
        "targetCap": 0,
        "qualifiesForQuantity": false,
        "healMaxHpPct": 9,
        "index": 2,
        "eventFamily": "heal"
      },
      {
        "coefficientPct": 0,
        "delaySeconds": 1.4,
        "kind": "heal",
        "targetCap": 0,
        "qualifiesForQuantity": false,
        "healMaxHpPct": 4,
        "index": 3,
        "eventFamily": "heal"
      }
    ],
    "controlEffects": [],
    "reference": {
      "cooldownSeconds": 9,
      "range": {
        "reach": 0,
        "areaRadius": 0,
        "distanceUnit": "研究空間單位"
      },
      "durationSeconds": 0,
      "tickSeconds": 0,
      "nominalSegmentIntervalSeconds": 0.24,
      "projectileSpeed": null
    },
    "itemNumeric": null
  },
  {
    "id": "38D",
    "skillId": "38D",
    "tier": null,
    "name": "回勢結帶",
    "school": "武術",
    "category": "item",
    "sourceID": "38D",
    "source": "學院能力規模研究.md §6 L568（另§7、8、9）",
    "moduleIds": [
      "V12",
      "V14",
      "V16"
    ],
    "modules": [
      "V12",
      "V14",
      "V16"
    ],
    "optionalModuleIds": [
      "V15"
    ],
    "description": "任一學院玩家直接實扣部分按道具比例即療，只在玩家存活缺血時入帳。不計溢出、召物、原生持傷或任何道具終端。",
    "motif": "打結長帶與掌扣。",
    "tierCue": "任一學院玩家直接實扣部分按道具比例即療，只在玩家存活缺血時入帳。不計溢出、召物、原生持傷或任何道具終端。",
    "guard": "傷先權威結算，濾掉派生與溢傷；有效補量溢出直接丟棄，不讓回血生成攻擊事件。",
    "requiredSequence": "任院有效原生P直接實扣後，玩家仍活且欠血時，以一個短回勢結帶紋在玩家錨點顯實際補血HUD；簡化多段回傳，不畫S/T/I或溢傷生療。",
    "trigger": "P；任院有效主動直擊。",
    "numberSource": "research/balance-model/battle-integrated-candidates.json items[id=38D].numeric",
    "segments": [],
    "controlEffects": [],
    "reference": null,
    "itemNumeric": {
      "candidateNote": "存活欠血時恢復min(.025×敵實扣,1.2%H)，不讀S/T/I/溢額",
      "resolution": "heal",
      "actualOutgoingFraction": 0.025,
      "maxHpPercentCap": 1.2,
      "requiresAlive": true,
      "excludes": [
        "S",
        "T",
        "I",
        "overkill"
      ],
      "triggerSource": "P實扣",
      "legalTrigger": "P；任院有效主動直擊。",
      "termination": "傷先權威結算，濾掉派生與溢傷；有效補量溢出直接丟棄，不讓回血生成攻擊事件。",
      "allowedLinks": [],
      "allowGeneralCooldown": false,
      "terminalDamageDoesNotGrantKillOrItemProc": true,
      "noncombat": {
        "kind": "none"
      },
      "proxyCoverageBaseline": "至少有直接數值代理；實際覆蓋由新代理觸發證據判定"
    }
  },
  {
    "id": "40A-IV",
    "skillId": "40A",
    "tier": "IV",
    "name": "合牆方域",
    "school": "創世",
    "category": "skill",
    "sourceID": "40A-IV",
    "source": "學院能力規模研究.md §4 L131（另§7、9）",
    "moduleIds": [
      "V05",
      "V06",
      "V12",
      "V13",
      "V16"
    ],
    "modules": [
      "V05",
      "V06",
      "V12",
      "V13",
      "V16"
    ],
    "optionalModuleIds": [
      "V15"
    ],
    "description": "結束前牆合攏",
    "motif": "盒框內輕點及兩道亮牆",
    "tierCue": "結束前牆合攏",
    "guard": "不同雲雷上方點擊；不鎖敵導航，延長不倍增離散段",
    "requiredSequence": "原持傷/地磚/壁擊保留；期限前合法牆合攏末段，自盒邊向內收束、實際命中，期滿撤整框。",
    "trigger": "在密群落盒域，固定節奏結算內傷",
    "numberSource": "research/balance-model/battle-integrated-candidates.json skills[id=40A].numeric.tiers[3]",
    "segments": [
      {
        "coefficientPct": 70.875,
        "delaySeconds": 0,
        "kind": "dot",
        "targetCap": 6,
        "qualifiesForQuantity": false,
        "index": 0,
        "eventFamily": "T"
      },
      {
        "coefficientPct": 175.5,
        "delaySeconds": 0.3,
        "kind": "floorTile",
        "targetCap": 6,
        "qualifiesForQuantity": false,
        "index": 1,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 70.875,
        "delaySeconds": 0.6,
        "kind": "dot",
        "targetCap": 6,
        "qualifiesForQuantity": false,
        "index": 2,
        "eventFamily": "T"
      },
      {
        "coefficientPct": 121.5,
        "delaySeconds": 0.9,
        "kind": "wall",
        "targetCap": 6,
        "qualifiesForQuantity": false,
        "index": 3,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 121.5,
        "delaySeconds": 0.9,
        "kind": "wall",
        "targetCap": 6,
        "qualifiesForQuantity": false,
        "index": 4,
        "eventFamily": "P"
      },
      {
        "coefficientPct": 70.875,
        "delaySeconds": 1.2,
        "kind": "dot",
        "targetCap": 6,
        "qualifiesForQuantity": false,
        "index": 5,
        "eventFamily": "T"
      },
      {
        "coefficientPct": 70.875,
        "delaySeconds": 1.7999999999999998,
        "kind": "dot",
        "targetCap": 6,
        "qualifiesForQuantity": false,
        "index": 6,
        "eventFamily": "T"
      },
      {
        "coefficientPct": 70.875,
        "delaySeconds": 2.4,
        "kind": "dot",
        "targetCap": 6,
        "qualifiesForQuantity": false,
        "index": 7,
        "eventFamily": "T"
      },
      {
        "coefficientPct": 219.375,
        "delaySeconds": 2.7,
        "kind": "wallMerge",
        "targetCap": 6,
        "qualifiesForQuantity": false,
        "index": 8,
        "eventFamily": "P"
      }
    ],
    "controlEffects": [],
    "reference": {
      "cooldownSeconds": 7.7,
      "range": {
        "reach": 8,
        "areaRadius": 2.2,
        "distanceUnit": "研究空間單位"
      },
      "durationSeconds": 3,
      "tickSeconds": 0.6,
      "nominalSegmentIntervalSeconds": 0.6,
      "projectileSpeed": null
    },
    "itemNumeric": null
  }
];
