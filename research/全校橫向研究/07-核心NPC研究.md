# 第07批｜核心NPC研究

**狀態：dot研究完成，等待ChatGPT外部複核（尚未正式結案）。** 固定研究基準 `3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e`，執行前實際核對main完全一致。第01–05批A正式結案且最終讀回通過；06批A正式結案、等待本次結案提交最終讀回；08–16尚未開始。研究完成7／16，外部通過6／16，正式結案6／16。

## 1. 研究目的及判準

依整體規劃第07批，研究80名既有核心NPC的個性、生活真實感、對話辨識、故事與玩家互動潛力，不改人物正典、不創作正式台詞及事件。主規劃第零/三節、故事系統第二節人物與敘事共通原則及正式跨院敘事品質管控居首。既有120條故事獨立完整、每關可有0／1／2本院固定核心NPC、特殊劇情可跨院出場，不強制交辦、不跟隨、不永久移除、不新增人物養成、人口或角色數值。外觀只研究已有辨識點，不設正式立繪與表情需求。

判準：具體姓名、生命型態、職業、生活、關係、語氣示例等若原文有則標明；「可」、「適合」、「待驗」為研究推論或原稿原有創作候選，未明載保留未知。章內少量對話例是原有角色聲音樣例，不是已封版4,800關的正式台詞；相似職業、嗜好、說話長短不等於相同人格，無需固定性格／職業／性別／興趣配額。跨院名前的研究鍵僅01來源定位，不是新遊戲ID。對有天文、光影、念獸、機械生命、契約偶等世界觀的原稿，不以現實常識判其不合理，也不把地方技藝升格為玩家能力。

## 2. 固定來源與方法

從上一輪已驗83份前置來源（82舊＋本輪06報告）以Git差異更新八檔，main對基準compare=identical，全部實際資料重新算Git blob SHA1。來源根皆為上述固定提交。第01批§7給80研究定位鍵、原碼、姓名、性別、種族、職業及起始行；實際依40院七章章界精確定位第三章，核對80起始行含正式姓名，原碼若存在照原欄，無者不補造。甲乙各自完整閱讀第三章，並按實際必要回查§1、2、4、7的人物相關內容及02–06；主協調者機讀全第三章73,972字元及全部80姓名位置，分段實讀各院人物段，重點回查重要案例及兩研究視角差異。不將源資料機讀稱作逐字重審2,400關或完整480里程碑。以下行號、連結固定歷史版本，01數學L75、17心靈L109／141／145授權狀態維護內容不影響本批使用之NPC起始行。

權威共通：AGENTS及README、00、HANDOVER、15、STRUCTURE及相應目錄README；40院名冊、遊戲玩法構想第零節第九節及故事創作原則、故事系統第二六節（敘事品質正式裁決）、整體規劃第07批、學院總覽、能力規模及02法則結案、03地理、04歷史、05文化、06場景。第01批索引的原固定歷史blob仍保留，最新源以本次基準覆核；01批研究結果及CSV不改。T-A／I-A／D-A及H08-1～3仍有效；既有法則的使用不能因NPC特徵擴張。對全部83份來源列出實際核對blob定位，非聲稱每份不相關章節逐字重讀；詳原稿閱讀限制。

|固定來源|Git blob SHA1|
|---|---|
|[AGENTS.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/AGENTS.md)|`b77bf0e3d20abab2f32368e14afb4bf46ee88929`|
|[README.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/README.md)|`e997d55a7ab3b812cff5176fb9a768e635006c3f`|
|[STRUCTURE.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/STRUCTURE.md)|`428d23662bfbdb657badef0da077445b9cba27d7`|
|[docs/00-專案總綱.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/docs/00-%E5%B0%88%E6%A1%88%E7%B8%BD%E7%B6%B1.md)|`8c5509c05c386ba1af1c3f667fdde31f8ec8d94b`|
|[遊戲玩法構想.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/%E9%81%8A%E6%88%B2%E7%8E%A9%E6%B3%95%E6%A7%8B%E6%83%B3.md)|`0e2f53cab6c5e0eae7c72833d0d1fcbd733cbbbd`|
|[故事系統規劃｜關卡類型、互動玩法與數量配置.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/%E6%95%85%E4%BA%8B%E7%B3%BB%E7%B5%B1%E8%A6%8F%E5%8A%83%EF%BD%9C%E9%97%9C%E5%8D%A1%E9%A1%9E%E5%9E%8B%E3%80%81%E4%BA%92%E5%8B%95%E7%8E%A9%E6%B3%95%E8%88%87%E6%95%B8%E9%87%8F%E9%85%8D%E7%BD%AE.md)|`76fb4be5935004b67669907834bdc8ab06ee6389`|
|[學院創作總覽.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/%E5%AD%B8%E9%99%A2%E5%89%B5%E4%BD%9C%E7%B8%BD%E8%A6%BD.md)|`55ae93491aee3e23c758b68ba522066ae6eddaae`|
|[學院能力規模研究.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/%E5%AD%B8%E9%99%A2%E8%83%BD%E5%8A%9B%E8%A6%8F%E6%A8%A1%E7%A0%94%E7%A9%B6.md)|`4c5c384f834142dc1e6aa2f626a0abe162ba89d7`|
|[research/全校橫向研究/01-全校創作成果基礎盤點.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/research/%E5%85%A8%E6%A0%A1%E6%A9%AB%E5%90%91%E7%A0%94%E7%A9%B6/01-%E5%85%A8%E6%A0%A1%E5%89%B5%E4%BD%9C%E6%88%90%E6%9E%9C%E5%9F%BA%E7%A4%8E%E7%9B%A4%E9%BB%9E.md)|`5dc4d570a8c51e9c874c80e1c2aa4aec4fb23bc1`|
|[world/academies/academy-index.json](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/academy-index.json)|`73eee0f5033c9fc791b32a54deb66027e94ace6a`|
|[research/README.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/research/README.md)|`c13e4a58b1eb50485fe4e298210bca079918f29b`|
|[world/README.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/README.md)|`f222c45fde731c7da7b36c5531e1243457aa1387`|
|[docs/17-正式決策紀錄.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/docs/17-%E6%AD%A3%E5%BC%8F%E6%B1%BA%E7%AD%96%E7%B4%80%E9%8C%84.md)|`755391a856e2d545520216b5b051013604485ac2`|
|[docs/16-待研究與未定案事項.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/docs/16-%E5%BE%85%E7%A0%94%E7%A9%B6%E8%88%87%E6%9C%AA%E5%AE%9A%E6%A1%88%E4%BA%8B%E9%A0%85.md)|`2c8183d5178e83afa582b6881a61ece13ee0fe79`|
|[world/academies/01-數學學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/01-%E6%95%B8%E5%AD%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`b821c630f31eb92129332f62e4e25e7b97351ab3`|
|[world/academies/02-天文學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/02-%E5%A4%A9%E6%96%87%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`995163efce0b90ec841ef9803a15e18b6bcfae37`|
|[world/academies/03-時間學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/03-%E6%99%82%E9%96%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`7fc1835beab2536d54a3bcb71afe7575379d7022`|
|[world/academies/04-空間學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/04-%E7%A9%BA%E9%96%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`59b817e34b896b538d67ef882dbf2ed0ec3b4822`|
|[world/academies/05-大地學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/05-%E5%A4%A7%E5%9C%B0%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`d6e21cc45870a106d5782ca44e7215c55c177aa5`|
|[world/academies/06-海洋學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/06-%E6%B5%B7%E6%B4%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`dda2cfeda627e6292b50dc5d3ad10569181feba1`|
|[world/academies/07-氣象學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/07-%E6%B0%A3%E8%B1%A1%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`40146b5d45ed2f1c424dcaa879cc6e0381812ec8`|
|[world/academies/08-光影學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/08-%E5%85%89%E5%BD%B1%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`4be40bf5007b79a137d215b23bb04f2c7fce1e11`|
|[world/academies/09-醫學學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/09-%E9%86%AB%E5%AD%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`001219830b52f91a7dfe00f93fd67f84e64b065b`|
|[world/academies/10-幻獸學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/10-%E5%B9%BB%E7%8D%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`a95dc148da9bf6974d0d11c355e9ed56e459a17c`|
|[world/academies/11-生態學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/11-%E7%94%9F%E6%85%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`a62e3a776584c6555e9637c6a09621ea0a4dee8f`|
|[world/academies/12-植物學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/12-%E6%A4%8D%E7%89%A9%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`443b8b27fdb7caaf5161830c3b45fd4cc1129a6b`|
|[world/academies/13-靈魂學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/13-%E9%9D%88%E9%AD%82%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`d2d6aefcdaf111b2839e21af964791478b64e18b`|
|[world/academies/14-夢境學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/14-%E5%A4%A2%E5%A2%83%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`0509b2966b7028ebfc6080d5cb89793399cacaa7`|
|[world/academies/15-記憶學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/15-%E8%A8%98%E6%86%B6%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`cd3a997a7210101265584321849cbac78073438c`|
|[world/academies/16-命運學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/16-%E5%91%BD%E9%81%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`e80a3848dde33ca335e252d1830f01dfa3bd3007`|
|[world/academies/17-心靈學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/17-%E5%BF%83%E9%9D%88%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`5d2455592dca0c10d408c1a058ef3ef702599bf1`|
|[world/academies/18-神話學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/18-%E7%A5%9E%E8%A9%B1%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`9727f6eccfa4ae703a008ab53845eaa5c41eea75`|
|[world/academies/19-怪談學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/19-%E6%80%AA%E8%AB%87%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`85757c45466eabca04fc6b4c488d958dc9018678`|
|[world/academies/20-機械學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/20-%E6%A9%9F%E6%A2%B0%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`eb776046e565281bdcca0abc33a55683587ce01b`|
|[world/academies/21-鍊金學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/21-%E9%8D%8A%E9%87%91%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`e2f4a318e9ab0424fa85d50460689dff2059500c`|
|[world/academies/22-魔法學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/22-%E9%AD%94%E6%B3%95%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`65a8f1fd30edebd30bf135fb6d49f42ad5748fdb`|
|[world/academies/23-建築學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/23-%E5%BB%BA%E7%AF%89%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`331ea5e0206bff345ed9fa0324a8aacdc3ad7a2e`|
|[world/academies/24-異界學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/24-%E7%95%B0%E7%95%8C%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`33ae128a8fefcce876e46714d9be61eefd118c26`|
|[world/academies/25-資訊學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/25-%E8%B3%87%E8%A8%8A%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`18db08f5750917764e68aa205716bdb939951840`|
|[world/academies/26-教育學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/26-%E6%95%99%E8%82%B2%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`797284b7a594ae15275ba668d0eb8407a908b857`|
|[world/academies/27-工藝學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/27-%E5%B7%A5%E8%97%9D%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`00b9dffff27b3433469d413823b2ba2ecda45717`|
|[world/academies/28-歷史學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/28-%E6%AD%B7%E5%8F%B2%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`c0bd229cadab9c9b17e1ce5c47d21fc6de0a5775`|
|[world/academies/29-語言學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/29-%E8%AA%9E%E8%A8%80%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`904fa88667bf0f597b320387451c5ce2a72d916f`|
|[world/academies/30-法律學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/30-%E6%B3%95%E5%BE%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`4b459e3ba7cc95353ced2e706bca41f952220c89`|
|[world/academies/31-經濟學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/31-%E7%B6%93%E6%BF%9F%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`c09c734305ab4b61d6552a7d10d045b7f553b5e5`|
|[world/academies/32-音樂學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/32-%E9%9F%B3%E6%A8%82%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`2d788ab5086505a94a0294d26a66502d74b9d7e7`|
|[world/academies/33-美術學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/33-%E7%BE%8E%E8%A1%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`fb6f6ac111cf4c4dcad9c1c74415785503b73820`|
|[world/academies/34-文學學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/34-%E6%96%87%E5%AD%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`6f5552d3f98997be52f63bf358910e39a36345ce`|
|[world/academies/35-表演學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/35-%E8%A1%A8%E6%BC%94%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`a43c969df94bb20d9291dce9cccd76e28ed8c023`|
|[world/academies/36-美食學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/36-%E7%BE%8E%E9%A3%9F%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`7c381443b8d805851231a6ede4618f10cf5aba7f`|
|[world/academies/37-競技學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/37-%E7%AB%B6%E6%8A%80%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`64098b14a0af376dc942e6f34a84261157e5a108`|
|[world/academies/38-武術學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/38-%E6%AD%A6%E8%A1%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`8e939f6a176e46508e3ec820b9da6a72c83fcfbf`|
|[world/academies/39-遺物學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/39-%E9%81%BA%E7%89%A9%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`697e3944553360d2870719c3e1168239e11b1161`|
|[world/academies/40-創世學院/完整創作稿.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/40-%E5%89%B5%E4%B8%96%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md)|`220e24f1e794b44e55c9c05557daeacd7ffae33f`|
|[world/academies/README.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/README.md)|`a618f214bf5ca1f37554d0fd6ea340e76694cf92`|
|[world/core/README.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/core/README.md)|`1f82bd015c20d5a3bd1ed1dd27f614a75b934be7`|
|[world/locations/README.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/locations/README.md)|`f5a8eebbdb579b38ce23ac978f4b943700290fea`|
|[docs/02-世界觀設計規格.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/docs/02-%E4%B8%96%E7%95%8C%E8%A7%80%E8%A8%AD%E8%A8%88%E8%A6%8F%E6%A0%BC.md)|`62a60be7fbc859ecff8f34701c0b2ce8c4c25b13`|
|[world/core/地理與空間.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/core/%E5%9C%B0%E7%90%86%E8%88%87%E7%A9%BA%E9%96%93.md)|`4d1d810748e866f4d5df48ba1f4eedd27211993e`|
|[world/core/世界基本法則.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/core/%E4%B8%96%E7%95%8C%E5%9F%BA%E6%9C%AC%E6%B3%95%E5%89%87.md)|`8cb34013f3317a06cf98a2b07d495b0a25ba6278`|
|[world/core/世界觀限制.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/core/%E4%B8%96%E7%95%8C%E8%A7%80%E9%99%90%E5%88%B6.md)|`d6d302a9e1808de7db8a0f1dd2012ce29ceaea20`|
|[world/locations/location-index.json](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/locations/location-index.json)|`d10806bf1578c504eb2b13ec5017fba57cbea3e7`|
|[CHANGELOG.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/CHANGELOG.md)|`2b05f0fa3571d78e7166350f2b46da55c715af13`|
|[HANDOVER.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/HANDOVER.md)|`a3257f151541509e3a1fa971e28ecba23e861c6a`|
|[docs/15-開發計畫與進度.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/docs/15-%E9%96%8B%E7%99%BC%E8%A8%88%E7%95%AB%E8%88%87%E9%80%B2%E5%BA%A6.md)|`553e167ee980e08848873faa11c06e0339a6e53a`|
|[research/全校橫向研究/02-世界觀及特殊法則研究.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/research/%E5%85%A8%E6%A0%A1%E6%A9%AB%E5%90%91%E7%A0%94%E7%A9%B6/02-%E4%B8%96%E7%95%8C%E8%A7%80%E5%8F%8A%E7%89%B9%E6%AE%8A%E6%B3%95%E5%89%87%E7%A0%94%E7%A9%B6.md)|`bb2b5c8db77a00daddcb106d620f14efc59c77bd`|
|[research/全校橫向研究/03-地理自然環境及建築研究.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/research/%E5%85%A8%E6%A0%A1%E6%A9%AB%E5%90%91%E7%A0%94%E7%A9%B6/03-%E5%9C%B0%E7%90%86%E8%87%AA%E7%84%B6%E7%92%B0%E5%A2%83%E5%8F%8A%E5%BB%BA%E7%AF%89%E7%A0%94%E7%A9%B6.md)|`1bbfd7c0112b4aadb9fe0ec6d34f82f8df5085dc`|
|[四十院整體橫向研究規劃.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/%E5%9B%9B%E5%8D%81%E9%99%A2%E6%95%B4%E9%AB%94%E6%A9%AB%E5%90%91%E7%A0%94%E7%A9%B6%E8%A6%8F%E5%8A%83.md)|`8835f6179556a47d5c9e00938f903b53689be44b`|
|[world/history/README.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/history/README.md)|`359557ceed40cf16751deb47ad20f32ea9368acf`|
|[world/core/世界觀總綱.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/core/%E4%B8%96%E7%95%8C%E8%A7%80%E7%B8%BD%E7%B6%B1.md)|`7367b913fefa438310dfafc1fb3c568b31e37887`|
|[world/history/history-index.json](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/history/history-index.json)|`d10806bf1578c504eb2b13ec5017fba57cbea3e7`|
|[chronicles/README.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/chronicles/README.md)|`bb082e846c8e067b2f75bd0eda506cd319d6004c`|
|[research/全校橫向研究/04-歷史及編年史研究.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/research/%E5%85%A8%E6%A0%A1%E6%A9%AB%E5%90%91%E7%A0%94%E7%A9%B6/04-%E6%AD%B7%E5%8F%B2%E5%8F%8A%E7%B7%A8%E5%B9%B4%E5%8F%B2%E7%A0%94%E7%A9%B6.md)|`a5d54377eafc4c14476aeb9d1278774df55dc5c1`|
|[research/全校橫向研究/05-文化習俗及日常生活研究.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/research/%E5%85%A8%E6%A0%A1%E6%A9%AB%E5%90%91%E7%A0%94%E7%A9%B6/05-%E6%96%87%E5%8C%96%E7%BF%92%E4%BF%97%E5%8F%8A%E6%97%A5%E5%B8%B8%E7%94%9F%E6%B4%BB%E7%A0%94%E7%A9%B6.md)|`b79e23f72f3f9a46b73c15a7e2e197cbd6d75a2b`|
|[跨院互動玩法研究.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/%E8%B7%A8%E9%99%A2%E4%BA%92%E5%8B%95%E7%8E%A9%E6%B3%95%E7%A0%94%E7%A9%B6.md)|`9f8c77281cd35294388ee17c14cd5b7ba8feb12f`|
|[docs/10-美術與音樂規格.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/docs/10-%E7%BE%8E%E8%A1%93%E8%88%87%E9%9F%B3%E6%A8%82%E8%A6%8F%E6%A0%BC.md)|`798c4b78ef90db7fc6a6cf928a5aa197a88eb10c`|
|[docs/11-介面設計規格.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/docs/11-%E4%BB%8B%E9%9D%A2%E8%A8%AD%E8%A8%88%E8%A6%8F%E6%A0%BC.md)|`eebb4cd08bcbeb1b2bea5a9be11d8c17a0c7e9a4`|
|[assets/backgrounds/README.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/assets/backgrounds/README.md)|`8a378779e0a5eca5fc36d067611c009824f2f818`|
|[assets/backgrounds/common/README.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/assets/backgrounds/common/README.md)|`962da80213a144e330743f816b5f183c696a2d80`|
|[assets/ui/README.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/assets/ui/README.md)|`c9dd941b6c4681da33cb9f5259f7c00bb628383f`|
|[docs/07-互動與演出規格.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/docs/07-%E4%BA%92%E5%8B%95%E8%88%87%E6%BC%94%E5%87%BA%E8%A6%8F%E6%A0%BC.md)|`ff6eb27742e02bcd46a61501808a5ee769c72cb6`|
|[research/art/README.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/research/art/README.md)|`10a3ee5c9865182fe86e7ec8be4d06473f6498fc`|
|[research/全校橫向研究/06-代表場景研究.md](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/research/%E5%85%A8%E6%A0%A1%E6%A9%AB%E5%90%91%E7%A0%94%E7%A9%B6/06-%E4%BB%A3%E8%A1%A8%E5%A0%B4%E6%99%AF%E7%A0%94%E7%A9%B6.md)|`90a6b883ecf721ccecefe469b5984d4a782466a8`|

## 3. 雙獨立研究實際執行

確認共用工作區可直接寫入後，兩真實獨立上下文平行執行：甲人物本身、生活及反差；乙故事功能、原稿聲音及玩家互動。甲、乙均自行依同一83份固定來源完整讀40院第三章，各自完成80名逐人表、40院雙人互補及具體比較；完成前未參考對方、未看主側整合。各自直接保存原稿，沒有摘要代寫、原稿重生成或截斷傳遞遺失，主協調者完成後分段實讀兩份全文，逐筆核對及取捨。

|獨立原稿|80鍵與姓名比對|規模|SHA256|實際UTC起訖與耗時|
|---|---|---|---|---|
|甲|80唯一，與01索引及實際第三章起點一致|22,462字元、167行、55,374bytes|`346ec909160044bd8869ffbf0608351a74bba4147487723ca0ad6fb83abfcdd6`|06:22:41.505→06:30:14.114，7分32.609秒|
|乙|80唯一，與01索引及實際第三章起點一致|21,591字元、173行、53,254bytes|`ae17b93ac3c4b9b37326d73cb0ccfca554ca2ffdc6d64181993bf3e3d8b9dfb5`|06:22:49→06:30:48，7分59秒|

合計44,053字元、340行；兩原稿以原始位元組完整留在本文件末附錄，直到外部複核、正式授權結案。甲原18組比較、乙15組比較，並非獨立關係數或全面3,160人際配對。主協調者以甲具體外觀人格、生活為主，採乙獨立的原文聲音與故事背景資料、互動方向，個別辨析與回查；雙方原始證據保留但正式整合不只兩稿並排。詳細差異調整見§10。

## 4. 80名核心NPC研究總表

以01原姓名及正式身分欄為原始識別，每院兩人；原角色碼空缺維持「未明載」。除原文身分外的簡述為研究摘取，不新增正典。完整具體人格與生活、故事功能及自然互動在§5；原始資料連結直至本院NPC段，第二人的行範圍也涵蓋關係段。人物原稿未明載確切年齡／性別者不補。表中生活及故事重點各採一個相關辨識入口，不是限制；原稿及逐人證據優先。

|研究鍵|原碼|姓名|性別／生命型態|原有身分|人物核心識別／生活證據（詳§5）|故事素材入口（詳§5）|固定來源|
|---|---|---|---|---|---|---|---|
| 01:1 | 未明載 | 洛芙（Loff） | 女性／人類 | 奇物商人兼冒險家 | 人類奇物商兼冒險家，銀短髮、十戒指、慷慨好勝愛交友，交易未必可靠而危險時值得信任；交友、旅行、保留朋友贈物不賣 | 奇物攤、旅行、朋友贈物有交易以外的情感線 | [L85–92](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/01-%E6%95%B8%E5%AD%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L85-L92) |
| 01:2 | 未明載 | 百面先生 | 無性別／古老活造物 | 自由創作者 | 無性別活造物、自由創作者，瓷般分離關節及懸浮面具；做過多種工作、曾開半天餐廳、天晴提議吃冰 | 古老活造物的多重職業經驗（半天餐廳）、創作與自我部件重排，舊曲欠飯 | [L93–102](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/01-%E6%95%B8%E5%AD%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L93-L102) |
| 02:1 | 未明載 | 許見月 | 女性／人類 | 長期天象觀察研究者 | 人類天象觀察者，三副眼鏡、髮一側亂翹；二手包、醜窗花、恐怖電影 | 白環望臺、黑影舊圖與星礫觀察 | [L133–142](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/02-%E5%A4%A9%E6%96%87%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L133-L142) |
| 02:2 | 未明載 | 羅小石 | 男性／岩裔 | 紀念品店主、展覽展示品及紙剪製作 | 男性岩裔紀念品店店主，岩紋鬍渣、腰掛木盤；彈吉他忘手頭事、燕尾月剪紙、聽旅客形容家鄉石頭 | 紀念品店、燕尾月鹹魚剪紙、展覽照片引出02N，仿深藍盤引出02D | [L143–168](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/02-%E5%A4%A9%E6%96%87%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L143-L168) |
| 03:1 | 未明載 | 林阿川 | 男性／人類 | 說書人、代抓影子跑腿 | 人類酒館說書兼代抓影子，半邊頭髮微濕、空錶殼醒酒木；麵攤看誰比麵先涼，喝麥茶，想縮短冷場 | 酒館說書、代顧先行影子 | [L132–139](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/03-%E6%99%82%E9%96%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L132-L139) |
| 03:2 | 未明載 | 柯鈴 | 女性／雨燕裔 | 採砂師、代喊員 | 雨燕裔採砂兼代喊，耳羽、砂罐、雙網兜，表面俐落卻迷路不承認，慢拍巷尾音拖長；撈雨珠泡烏龍、踩奇腳印、想普通鬧鐘，怕砂罐被混 | 篩砂、代喊及遲收物品，階差山城慢拍巷犯睏，呼聲夾入自言自語 | [L140–171](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/03-%E6%99%82%E9%96%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L140-L171) |
| 04:1 | 未明載 | 黎飛 | 女性／人類 | 特技演員 | 人類特技演員、曾跨面接球高手，金流蘇單側披風、不同手套；愛嚴肅悲劇、看演員拆景、炸蘑菇、訂巨大帽子，不喜被迫搞笑 | 特技錯誤登場，04A三鐘側向戲失誤是既有開場 | [L195–214](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/04-%E7%A9%BA%E9%96%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L195-L214) |
| 04:2 | 未明載 | 白肚 | 男性／布囊裔 | 遠空居民、郵票收藏家 | 布囊裔遠空居民，奶白胸毛、小折凳，恐長程單行卻談價強硬，無奇幻能力；舊郵票信封印刷品，普通水壺午飯，喜收最不值得印之票 | 舊郵票及紙印品、遠空居民卻怕遠 | [L215–254](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/04-%E7%A9%BA%E9%96%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L215-L254) |
| 05:1 | 未明載 | 彭春福 | 男性／人類 | 早餐店老闆 | 人類早餐店主，綠補丁圍裙、小黃錄音器、不同色拖鞋，嘴快愛占熟人便宜、照顧老人小孩座位；老民謠外院搖滾、高音歌、假日試唱，也會只睡覺 | 石廊城早餐店、家中老石片做杯墊，曾在外院工作 | [L194–217](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/05-%E5%A4%A7%E5%9C%B0%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L194-L217) |
| 05:2 | 未明載 | 柯映璧 | 女性／石質身體居民 | 岩色圖、地景寫生及舊圖整理 | 石質身體居民、地景畫者，灰藍膚白紋、腰布石粉，安靜講話似判決，畫小東西入迷；推理小說、老電影、重看爛片、暗愛難聽歌，選靠門席位 | 大山寫生與舊圖，偷偷畫小擔石獸，反手紋不同版本尚未知 | [L218–261](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/05-%E5%A4%A7%E5%9C%B0%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L218-L261) |
| 06:1 | 未明載 | 葉添海 | 男性／人類 | 退休遠洋旅店廚師、茶食攤主 | 人類退休遠洋旅店廚師，鹽白鬢角、大花襯衫、船繩手腕；仙草刻意普通、恐怖海怪片、縫坐墊、望台帶茶不開口 | 退休船廚、港口茶食、舊菜單，06能力背景古槽口牽聚回推、耐蝕鹽與民生鹽區別 | [L211–219](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/06-%E6%B5%B7%E6%B4%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L211-L219) |
| 06:2 | 未明載 | 烏岬 | 男性／鰭裔 | 海路攝影、海床觀察與尋回漂流物 | 男性鰭裔攝影觀測找失物，紫黑長外衣、驚時鰭脊豎起；想拍章魚電影、珍惜古船標圖、旅行茶杯、黑燈海、濕砂黏腳 | 海路攝影、找失物，想拍看電視的章魚 | [L220–232](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/06-%E6%B5%B7%E6%B4%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L220-L232) |
| 07:1 | 未明載 | 夏無晴 | 女性／人類 | 便當及麵館經營者 | 人類便當麵館店主、曾觀察氣象，半朵白雲袖繡、銀匙髮夾，仍習慣觀風但厭吃飯談天氣；外院小吃、地方笑話、粗俗小說、貼歪菜單、看醜雲 | 曾觀風面、現煮麵 | [L245–254](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/07-%E6%B0%A3%E8%B1%A1%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L245-L254) |
| 07:2 | 未明載 | 程啟風 | 男性／長耳山羊裔 | 氣象肖像及樣本觀察記錄 | 山羊裔氣象肖像者，灰黑短角、銅扣帶、磨毛素描紙；畫像烤魚白霧、草圖雞排、想畫今天根本沒什麼的旅行畫，繼續畫普通矮椅 | 氣象肖像、小樣觀察，曾給雷支點取名，不等於預報或天氣操控 | [L255–274](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/07-%E6%B0%A3%E8%B1%A1%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L255-L274) |
| 08:1 | 未明載 | 高碗根 | 男性／人類 | 小食堂店主 | 人類小食堂主，粉筆耳掛、遮光圓板圍裙，豪爽務實、懶長篇解說，對食客看清楚食物很固執；老武打片、賭牌輸了下一局才算、怪燈、陰坡吃外地糕餅，想修平三張飯桌 | 食堂真實採光、小圓遮光板、晃桌與老式武打片，黑潮木牌提醒有地板 | [L170–177](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/08-%E5%85%89%E5%BD%B1%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L170-L177) |
| 08:2 | 未明載 | 翟砂羽 | 女性／晶砂裔 | 薄材辨識及地方光路觀察 | 晶砂裔薄材觀察者，不連續灰白片、藤方袋木馬認作牛，細微反射易興奮，受冷落仍耐心；便條畫、跳舞、淡鹽炸菇、買空木盒、手帳奇幻冒險，生活中找不到鑰匙 | 薄材辨識及地方光路觀察、古海洞弱光傳聞未解 | [L178–191](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/08-%E5%85%89%E5%BD%B1%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L178-L191) |
| 09:1 | 09-NPC01 | 邱雅絃 | 女性／人類 | 修傘、修玩具外套及候膜修補攤主 | 人類修傘修玩具膜框攤主，紅布帶、折票、話快眼毒、荒唐衣物審美、擅小物裂縫接合；岸釣常空袋、買釣竿、眼鏡冰箱、怕暈船又想別院海岸吃飯、與友看爛片、厭潮 | 修傘、非活體玩偶候膜修補、釣魚與看爛片 | [L199–214](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/09-%E9%86%AB%E5%AD%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L199-L214) |
| 09:2 | 09-NPC02 | 紀長橙 | 男性／節環裔 | 荒原測線員、地圖欄繪製 | 節環裔測線兼小報地圖，柔長指節與異色鞋，可靠又愛誇大無聊任務，會精描桌下碎石卻記錯訂餐；荒謬餐評、溪岸水鳥、漂亮普通口味冰品 | 荒原安全測線及小報地圖、著迷普通溪邊水鳥，想畫一百條醜路的私人出版想法 | [L215–243](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/09-%E9%86%AB%E5%AD%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L215-L243) |
| 10:1 | 未明載 | 宋柏宏 | 男性／人類 | 接鱗簷槽修繕師、獸況板整理員 | 人類接鱗簷槽修繕、獸況板，微駝、獸筋繩、牙印短哨，懶散熱心、先嘆氣碎念；小凳看震動盤猜伴獸追豆腐，屋頂凹痕、厭亂餵獸，嫌擋路石皮獸卻備薄荷磨石 | 修簷槽、獸況板、石皮獸磨石 | [L107–114](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/10-%E5%B9%BB%E7%8D%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L107-L114) |
| 10:2 | 未明載 | 阿茸 | 女性／絨耳裔 | 靜態誘鱗架調校師、伴獸跑腿糾紛協調 | 絨耳裔調誘鱗架及伴獸跑腿糾紛，銀舊鱗髮夾、赤腳聽震、多孔短哨，觀察敏銳方向好；合租伴獸、茶攤猜牆蹭痕賭局、熬夜後代睏蛾還雙倍餓意、三碗滷肉飯 | 調誘鱗架及伴獸跑腿協調，住屋、代睏蛾飢餓、茶攤猜牆痕 | [L115–145](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/10-%E5%B9%BB%E7%8D%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L115-L145) |
| 11:1 | 未明載 | 簡佩芝 | 女性／人類 | 理髮店店主 | 人類理髮師，左梳右垂厚髮、月牙梳柄，手藝好、直嘴、護短不愛暖心故事、拒活物置頭；蒐異形瓶蓋卻厭汽水，鹹湯圓、無解說魔術拒拆原理、等魚斑、欲為母剪她喜歡的髮型但嫌剪久 | 真理髮手藝、拒活物放頭上 | [L239–251](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/11-%E7%94%9F%E6%85%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L239-L251) |
| 11:2 | 未明載 | 黎步冬 | 男性／扇耳裔 | 野餐用物及地景樣板借用攤主 | 扇耳裔野餐物借用與有限樣板攤主，茜邊寬耳、縫回腕帶、包扣忘修；襪子阿公醜漫畫八十多回、看晨跑不跑、破小說、怕蟲入食 | 普通野餐品借用、襪子漫畫阿公八十幾回未找到，想完整關店曬太陽又愛多借毯 | [L252–279](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/11-%E7%94%9F%E6%85%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L252-L279) |
| 12:1 | 未明載 | 甘阿雀 | 女性／人類 | 藤屋敲柱巡檢員、多肉代排仲介 | 人類藤屋巡檢兼代排多肉，曬銅色皮膚、棗木槌、薄荷乾枝，精明護短，把藤牆視難搞鄰居；不會種花、無奈苔、賭根、鹹酥雞、想不漏水的午睡陽台 | 活藤屋巡檢、代排多肉與賭根 | [L149–155](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/12-%E6%A4%8D%E7%89%A9%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L149-L155) |
| 12:2 | 未明載 | 季蓬 | 男性／蟬紗裔 | 兼職採絲師傅 | 蟬紗裔採絲，淡銀薄翅、袖纏絲，懶散敷衍怕麻煩，對空雲殼或藤脾氣突然有心得；想睡下午兩點、空雲殼隔音床墊、兩屆廢植栽冠軍卻想輸、想避觀光客 | 採絲及寄錯軟硬絲的12N背景，兩連霸廢植栽卻想輸、收空雲殼做隔音床 | [L156–190](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/12-%E6%A4%8D%E7%89%A9%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L156-L190) |
| 13:1 | 未明載 | 賴圓姨 | 女性／人類 | 老傘舖第二代老闆 | 人類老傘舖二代，蓬捲髮倒竹夾、大口袋、量布尺，談價乾脆，修錯就重做，不自稱理解靈魂；下午歇業半小時交換廉價模型火車，堅持無動力列車能跑，喜作者認真的醜玩具 | 老傘舖普通修傘、相容釉扣，13A在意借去做帽扣的零件 | [L213–224](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/13-%E9%9D%88%E9%AD%82%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L213-L224) |
| 13:2 | 未明載 | 屈沿 | 無指定性別／疏身客 | 自由紙偶劇本配字人 | 疏身客自由紙偶配字人，無指定性別，紅扇扣、窄環、小冊真接觸；郵戳挑來源地、提早散場買米糕、醜小帽不在乎、討厭盒裝玩具難拆 | 疏身客用真接件翻小冊，給紙偶配字，13N印錯樣液標語引出生活趣味 | [L225–239](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/13-%E9%9D%88%E9%AD%82%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L225-L239) |
| 14:1 | 未明載 | 陸秋眉 | 女性／人類 | 戲班後台、木框及真布道具修整 | 人類原戲班後台、真框真布修整，木長夾、捲單袖；喜動物劇、敲小鼓、研究紙鴨屁股生氣、河邊看景 | 後台真布、木框修整、偶演紙戲，夢散與真物可並置 | [L213–224](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/14-%E5%A4%A2%E5%A2%83%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L213-L224) |
| 14:2 | 未明載 | 游小闊 | 男性／壁行裔 | 茶攤主、地方演出短評 | 壁行裔茶攤主、演出短評，橘紅帽、矮寬趾墊、硬帆布包；廉價點心、歪三角坐墊、雜誌、小冊總一頁、挑飲料、厭遲告停演又曾晚到 | 茶攤、短評、未演結尾留白、等三椅四十分鐘 | [L225–266](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/14-%E5%A4%A2%E5%A2%83%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L225-L266) |
| 15:1 | 未明載 | 沈阿沫 | 女性／人類 | 冰品攤車、展演票務 | 人類冰車／偶助展演票務，淺紫挑染、木屐、歪紙旗；剪醜旗、外院買醜紀念旗卻不記字、照顧真貓、盼下午休息但坐不住 | 冰車、露天展票務、醜旗剪紙、照顧果園真貓 | [L177–186](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/15-%E8%A8%98%E6%86%B6%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L177-L186) |
| 15:2 | 未明載 | 阮大環 | 男性／寬顎裔 | 椅座及握柄試用、調整師 | 寬顎裔六肢座具握柄試用調整師，灰綠膚靛紋、短尺片；慢推彈珠不為勝負常輸孩子、冰牙怕冷喜熱麥茶、外院室內電影夜不坐自製矮凳 | 六肢寬顎裔真居民、真座具試用，握柄掌印方向帶出能力背景 | [L187–201](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/15-%E8%A8%98%E6%86%B6%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L187-L201) |
| 16:1 | 未明載 | 姚筱帆 | 女性／人類 | 正常杯子店老闆 | 人類正常杯子店主，短高馬尾、橘小釉夾，實用尺度判杯、水量，客氣又能平口氣笑人；老電影、二手票套、極鹹醃蘿蔔、歪漏湯匙撈罐頭 | 正常杯子店、普通陶釉與電影票，收修槌引出16B | [L145–159](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/16-%E5%91%BD%E9%81%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L145-L159) |
| 16:2 | 未明載 | 唐魯 | 男性／巨耳裔 | 回繩工、岸上漂流物回收 | 巨耳裔回繩工，耳背小袋、濕鞋、手巧判方向，對等待買物無估計力；醜鹹魚磁鐵、小模型繩船、魚排吸引鳥、延回同事卡片，想倒立帆船模型 | 回繩、普通漂流物，寄件地址烏龍與冊頁引出16A/D | [L160–173](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/16-%E5%91%BD%E9%81%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L160-L173) |
| 17:1 | 未明載 | 岑浪 | 女性／潮角族 | 接潮師兼觀潮船船長 | 潮角族接潮師兼船長，珊瑚角、粗辮、修補短槳，愛熱鬧能臨機判斷，不擅守自訂行程；留孩子看台與醜肖像、半心街看戲、偷懶午餐、遠航與返家兩願並存 | 接潮與觀潮船、小孩看海臨時看臺、醜肖像、昔日星際遠航 | [L147–162](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/17-%E5%BF%83%E9%9D%88%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L147-L162) |
| 17:2 | 未明載 | 阿辭 | 無性別／自主念獸 | 職業演員兼臨時舞台監督 | 無性別自主念獸、職業演員兼臨時舞監，墨紫絨、長領巾、單片眼鏡；普通走路練習、搭船會暈不承認、寄念所朋友代班、先問新念獸想吃什麼 | 自主念獸、辭職念頭生成後仍自主選職，半心劇場和前寄念所工作 | [L163–184](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/17-%E5%BF%83%E9%9D%88%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L163-L184) |
| 18:1 | 未明載 | 鍾燕歸 | 女性／人類 | 曾任救援工作者、茶岸小食攤主 | 人類前山區救援、茶岸攤主，半白髮橘筆、保溫壺；普通懸疑小說、窗後小凳茶、想把橋圖換木框，貼不考證的可愛兒童英雄圖 | 前山區救援、茶岸小食、地方救橋圖稿，愛懸疑小說 | [L166–182](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/18-%E7%A5%9E%E8%A9%B1%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L166-L182) |
| 18:2 | 未明載 | 陶果 | 男性／岩耳裔 | 微型工藝攤主 | 岩耳裔微型工藝攤主，短耳似琺瑯片、掌心匙、缺齒帽；爬山選陰涼、想外院看海與風景牆、球技差收攤投籃、愛人拿紀念匙真吃布丁 | 小匙工藝與命名、給小孩做便宜匙，18A展件微震令杯走 | [L183–208](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/18-%E7%A5%9E%E8%A9%B1%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L183-L208) |
| 19:1 | 未明載 | 游晚晴 | 女性／人類 | 地方版畫及風景描畫 | 人類版畫寫生，紅髮帶、歪窗圖樣、墨痕；雨爛糕餅畫掛床頭，未補留白只是睡著 | 版畫寫生，留白因睡著、雨淋爛糕餅畫，19三能力背景的痕跡圖像 | [L139–152](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/19-%E6%80%AA%E8%AB%87%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L139-L152) |
| 19:2 | 未明載 | 杜廣 | 男性／角裔 | 旅店經營者 | 角裔高壯四手旅店主，厚布門匙、紅毛巾角墊、怕樓響、留免費椅，動作輕；槌球、熱麵、奇石窗、普通舞、私下天井練小步 | 旅店及免費看熱鬧椅、4手2腳普通練舞、槌球 | [L153–170](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/19-%E6%80%AA%E8%AB%87%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L153-L170) |
| 20:1 | 未明載 | 鄭阿枝 | 女性／人類 | 小修造攤主 | 人類老修造攤主，灰髮、黃花靛背心、木把手小刷子；普通花小屋、收藏木把玩具、湖邊日出聊天 | 老機械照顧、修造攤、舊木把與普通花，修夕陽椅失敗回藤椅 | [L157–168](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/20-%E6%A9%9F%E6%A2%B0%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L157-L168) |
| 20:2 | 未明載 | 方冬 | 男性／機械生命 | 搬運、送信、暫存道具跑腿 | 男性機械生命，墨綠方盒白瓷面、摺角黃色圍巾，跑腿工整準備、過度認真又會搬錯；門牌圖收藏、安靜地方聽機運轉、醜紙盒送朋友，怕尖叫、喜原方盒不想升級、想看看外院居民用物 | 自主機械生命，送信、小物暫存及門牌畫收藏 | [L169–184](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/20-%E6%A9%9F%E6%A2%B0%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L169-L184) |
| 21:1 | 未明載 | 林若棠 | 女性／人類 | 材料樣品收束師 | 人類樣品收束師，不對稱瓷夾、裂革，終點耐心而找零急，直接承認不可收束及不求完美；單人旅行、舊海報、 故意傳最醜相片、剪貼本、與友看不懂電影走很久喝湯 | 非活體樣品收束，電影海報與蛻質現象，私藏裂革普通回憶、想做片單 | [L181–217](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/21-%E9%8D%8A%E9%87%91%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L181-L217) |
| 21:2 | 未明載 | 方尾 | 男性／蜃頰裔 | 小戲院放映員 | 蜃頰裔放映員、亮藍圍巾、票根、活體頰膜；殼球右向反手偏科、旅行紀錄片卻怕遠行，舊花瓶牙刷杯、父修歪椅、冰品夕陽、想拍戲院但可只拍白狗 | 小戲院放映，殼球業餘右反手，保留父修歪椅 | [L218–264](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/21-%E9%8D%8A%E9%87%91%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L218-L264) |
| 22:1 | 未明載 | 周青霓 | 女性／人類 | 修器攤主 | 人類修器攤主、厚髮銅夾、花手套樣品，直接示範、嫌只說抽象尺寸，擅短接與實支撐；老電影、撕半戲票、怕悲劇主角做蠢事 | 修普通器座與皮箱輪、鍋把 | [L150–162](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/22-%E9%AD%94%E6%B3%95%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L150-L162) |
| 22:2 | 未明載 | 阿湯 | 男性／三掌蜥 | 冰品車主人兼野地速寫者 | 男性三掌蜥冰車速寫者，乳白額角、紅鼻眼鏡反而看不清，甜嘴慢半拍、拒免費加料；畫馬鈴薯樣魚人、想辦不太像畫展、厭冷晨、陪誤車者坐湖邊 | 柳岸冰車與馬鈴薯速寫，擠果汁失敗改用普通壓器、陪錯過末班車者聊天 | [L163–172](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/22-%E9%AD%94%E6%B3%95%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L163-L172) |
| 23:1 | 未明載 | 秦有簷 | 男性／人類 | 門牌及室外展掛設計作坊主人 | 人類門牌展掛工坊主，缺角紅帽簷、空門牌圈，商業頭腦與搞趣味少賺錢並存，難直安慰；泡芙、猜誰晚起、醜公仔、屋頂看夜 | 做小店門牌與室外展掛，欲為老店做無名回憶牌 | [L256–274](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/23-%E5%BB%BA%E7%AF%89%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L256-L274) |
| 23:2 | 未明載 | 沙小澄 | 女性／潮耳裔 | 寄放處夜班值班員 | 潮耳裔夜班寄放處值班，兩耳異尺寸布套、橢圓硬殼包，善記提袋鳥數卻忘吃飯，怕高；怪布旗私人接龍、紙偶戲看至人散、小演出、碗海玉米草照片，厭劇透 | 夜間寄放處、偶拍曬白形體、怪布旗及私下紙偶演出 | [L275–301](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/23-%E5%BB%BA%E7%AF%89%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L275-L301) |
| 24:1 | 未明載 | 田珊 | 女性／人類 | 二手桌遊及舊電影票攤主 | 人類乾側舊桌遊電影票攤主，歪銅匙耳飾、黃外套，快語比喻，記電影末句卻忘鑰匙；帶茶圓墊去灘、拍普通狗尷尬照，想無奇觀展，愛蠢劇情好配角 | 乾側二手桌遊電影票、記電影末句忘鑰匙 | [L146–153](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/24-%E7%95%B0%E7%95%8C%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L146-L153) |
| 24:2 | 未明載 | 樊寬 | 男性／環腹客 | 岸口搬收、回流架檢查 | 環腹客岸口搬收回流檢查，實環六足三腕臂、橙黃襯環；舊帽、自己戴不了的黑帽用腕舉、看片尾時誰留下、輸牌散步 | 環腹客岸口搬收、局部回流架及舊帽，24A改錯來源標示、24D見空托座 | [L154–177](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/24-%E7%95%B0%E7%95%8C%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L154-L177) |
| 25:1 | 未明載 | 唐映秋 | 女性／人類 | 坡車修補攤主人 | 人類坡車修補接架，魚形扳柄、橘補布、護膝，直響不代決，嫌花俏偏裝四色魚鰭；桌邊彈珠、花生舊珠、鹽漬果、木魚玩具、斜坡轉彎，曾被拱變魔術紙花卡護膝但非長期嗜好 | 修坡車、真接架，魚鰭車及桌邊彈珠，早年大型展演後自選普通修車，偶然紙花卡護膝 | [L186–195](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/25-%E8%B3%87%E8%A8%8A%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L186-L195) |
| 25:2 | 未明載 | 闕米洛 | 男性／窄鰭裔 | 木模型、拓樣及插圖家居圖牌製作 | 窄鰭裔木模型拓樣家居圖牌，黃大圍巾、粗細異木耳掛、重漂亮輪廓比例，回家才想起笑點；柑橘醃蘿蔔、紅葉菜、巨大無用帽、微桌大鍋模型、帶食物直接敲朋友門 | 木製小模、圖牌、醃蘿蔔及窗紅葉菜、超大帽及小桌巨鍋模型 | [L196–235](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/25-%E8%B3%87%E8%A8%8A%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L196-L235) |
| 26:1 | 未明載 | 林冬匙 | 女性／人類 | 烤麵糰店晚班櫃台兼二手說明圖攤主 | 人類烤麵糰晚班兼二手說明圖，莓紫圍裙、逆彎木匙，定價直白、厭問可摸門把，對孩子醜紙偶耐心；四人桌戲一椅置物、拙劣紙鳥徽章、想漂亮未必要實用的杯托、怕玻璃罐接雨、想準時晚餐 | 麵糰店晚班、二手說明圖、醜紙鳥徽章、桌戲置物椅，原有26故事背景的紙偶接球短劇評論 | [L155–164](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/26-%E6%95%99%E8%82%B2%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L155-L164) |
| 26:2 | 未明載 | 裘望浦 | 男性／彎殼裔 | 長凳及公共小器具試用修整工 | 彎殼裔長凳公共器具試用修整，赭甲白緣軟扇鰭、腳布套、短木柄，慢吞吞冷笑話，工作拒不合件；養小腹足獸、陶瓷小鳥、電影，厭被問親戚或民俗紀念照，想側躺看江的凳卻愛普通木凳 | 修長凳與公共小件、普通小腹足獸、陶瓷小鳥與電影，喜窄長凳看江但也愛普通凳 | [L165–177](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/26-%E6%95%99%E8%82%B2%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L165-L177) |
| 27:1 | 未明載 | 沈春枝 | 女性／人類 | 小型器物工藝者 | 人類小器物工藝者，雙銅簪似蝦鳥、墨綠袖黃花、推眼鏡忘位置，端莊固執審美又可玩怪件；武俠小說、想超醜扇柄俠客、鳥偷芝麻餅卻留巢、想送友近看層紋耳飾（友身分留白） | 百孔庭工藝、兩層細亮耳飾待送未命名老友，武俠小說及鳥偷芝麻餅 | [L274–293](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/27-%E5%B7%A5%E8%97%9D%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L274-L293) |
| 27:2 | 未明載 | 竇尾 | 男性／鹿耳尾生族 | 二手小說及小吃共桌店主 | 鹿耳尾生族二手小說與小吃共桌店主，真尾敏感、小木翹尾飾、末扣錯；水鳥、木頭似臉放原處、滑稽戲、大耳試帽、閱讀、留不舒服椅供笑、憶海岸雨 | 二手小說共桌小店、看水鳥與怪座具，真尾巴敏感 | [L294–332](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/27-%E5%B7%A5%E8%97%9D%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L294-L332) |
| 28:1 | H28-N1 | 彭映河 | 女性／人類 | 地方小刊物、舊物影像整理及拓樣 | 人類地方小刊物及舊物影像拓樣，異色鏡腳、梳髮夾，話少觀察準卻不愛給完整答案、錯猜會笑；奇門照片、無特色商店、桌上球、過量便條紙、想低人氣城市散步刊，逛海岸拍鳥 | 地方刊物、舊物影像拓樣，印反城照兩右把、願做不紅散步刊 | [L163–180](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/28-%E6%AD%B7%E5%8F%B2%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L163-L180) |
| 28:2 | H28-N2 | 阿拓 | 男性／角盤裔 | 普通座具及民生樣架製作 | 角盤裔民生樣架座具製作者，兩扁角、窄橘帽掛一角，熱衷試坐、大方自尊，愛作品但直接鋸不適處；重口味魚湯、吃冰、不合理房舍、家中保留不舒適紀念椅 | 普通民生樣架座具、量錯店門、保留不舒適紀念椅 | [L181–208](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/28-%E6%AD%B7%E5%8F%B2%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L181-L208) |
| 29:1 | 未明載 | 蔡阿宜 | 女性／人類 | 大件寄送工作者 | 人類大件寄送工，紅褐短外套、彩夾袋、手心記事，直膽先答應搬後悔，馱獸繞物經驗；烤鹽草魚、船員下棋耍賴、等連續劇冷門感情戲三下午，想海洋魚宴，留下軟空卷給馱獸睡 | 大件寄送、馱獸及誤送賀詞地址變門牌，愛連續劇感情戲、下棋與烤魚、外掛布 | [L209–221](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/29-%E8%AA%9E%E8%A8%80%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L209-L221) |
| 29:2 | 未明載 | 圓生 | 男性／翅裔 | 形貌工匠兼修牌師 | 翅裔形貌工匠修牌，淡杏短翼、左臂翻片架，安靜非溫柔，厭重複示範又能對細物做到天黑；醜無用失敗件收藏、做甜食常錯鹽、記遠友左手動作、拒不喜物 | 私人工坊修牌、滿房失敗品、做錯甜食、遠友動作不解 | [L222–240](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/29-%E8%AA%9E%E8%A8%80%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L222-L240) |
| 30:1 | 未明載 | 陳阿滿 | 女性／人類 | 找漏洞代寫接案、廢約封箱販子 | 人類找漏洞代寫兼廢約箱販，異長袖西裝、咬筆盤髮、免責章，嘴快心軟精算，手卻笨封條歪；存錢想無畫線鐵皮屋睡到飽、盲拍神秘箱賠光、雞排、替喀噠買熱茶 | 漏洞代寫、廢箱夜市盲拍、三百箱爛約定與合不攏箱子 | [L161–175](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/30-%E6%B3%95%E5%BE%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L161-L175) |
| 30:2 | 未明載 | 喀噠 | 無性別／契約偶 | 代管處夜間巡查、場地維護 | 無性別契約偶，紅線銅釘、翻頁臉、背兩呼吸箱；乾河看魚泡、收尷尬廢封存物、好奇零號白匣卻裝公事、怕紙受潮拒摸背箱 | 自主契約偶、代管夜巡與白天看魚、零號白匣未知、收尷尬封物 | [L176–218](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/30-%E6%B3%95%E5%BE%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L176-L218) |
| 31:1 | 未明載 | 莊阿秤 | 女性／人類 | 撈物與冷門翻紅攤主、屋頂調平臨工 | 人類撈物冷門翻紅攤、調平臨工，苔刮刀髮簪、多口袋砝碼，精明熱心、念盤要留尾巴；清盤夜會換上亮橘禮服出門吹風（原衣櫃三套），盲盒大會、撿漂亮舊壺破器致自己客廳歪 | 撈物與屋頂調平、盲盒舊壺，三套不幹活禮服 | [L105–112](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/31-%E7%B6%93%E6%BF%9F%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L105-L112) |
| 31:2 | 未明載 | 盧小餘 | 男性／河獺裔 | 代排隊淋雨等外包攤主、波動記錄 | 河獺裔代排淋雨聽抱怨、稀缺峰記錄，扁尾巴拍地、期票沙漏，懶散冷吐槽坦承預測錯；稀色無用牆漆、誇張領巾、半夜發呆與霧氣泡對瞪、認真量條紋襪行情 | 代排／淋雨／聽抱怨，稀缺峰預測如擲硬幣，愛冷門牆漆領巾與橋頭發呆 | [L113–142](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/31-%E7%B6%93%E6%BF%9F%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L113-L142) |
| 32:1 | 未明載 | 溫岑 | 男性／人類 | 聲音記錄工作者 | 人類聲音記錄者、醜聲展客，暗藍短外套橘褲歪圍巾，愛隆重命名小物、厭假裝懂曲；滑雪因不用聊天、驚悚小說、熱奶茶、漂亮無用杯、怕洗頭忘毛巾 | 聲音記錄及醜聲展、深谷長音保留未知，32故事舊畫誤認與失敗謝幕 | [L148–170](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/32-%E9%9F%B3%E6%A8%82%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L148-L170) |
| 32:2 | 未明載 | 白塔 | 男性／兔耳裔 | 樂器及陶木器修理攤主 | 男性兔耳裔樂器陶木器修攤，長耳一尖折、紅圍裙，震動敏感厭敲碗、嘴嫌熟人卻免費修；短耳兔木雕、烤栗子、靜雪、無好結局故事 | 樂器與普通陶木修理、短耳兔雕、烤栗子 | [L171–215](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/32-%E9%9F%B3%E6%A8%82%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L171-L215) |
| 33:1 | 未明載 | 謝大白 | 男性／人類 | 物業補漆工兼定彩粉外送 | 人類物業補漆／定彩粉外送，褪灰圍裙、刮刀粉撲、左臉亮白斑，務實懶散，試筆觸先敲兩下；全白牆一刀賽常刮歪、分不清近白色、忘拍粉舉框定格躲債、滷肉飯布丁 | 物業補漆與定彩粉外送、一刀全白牆、試筆觸與躲債 | [L128–135](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/33-%E7%BE%8E%E8%A1%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L128-L135) |
| 33:2 | 未明載 | 蘇釉 | 女性／釉陶裔 | 定彩粉研磨師兼墨灘拾遺 | 釉陶裔研磨拾遺，素瓷、彩光髮、玻璃瓶刮片，慢語冷面重留白，舉框避囉嗦；廢彩泥醜杯泡烏龍、刮墨攏葉解壓、錯視巷路癡怕乾刷風 | 定彩粉研磨、墨灘拾遺、廢彩泥陶杯烏龍，33N失敗粉的生活素材 | [L136–168](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/33-%E7%BE%8E%E8%A1%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L136-L168) |
| 34:1 | 未明載 | 許穿雨 | 女性／人類 | 連載小說及旅行小報作者 | 人類小說旅行報作家，深紅大衣短鉛筆，說話急愛插嘴誇大，寫作耐坐捨不得刪句，曾報章更正；二手球衣、撞球贏得意輸稱沒熱身、怕吃飯取材、想水邊炸花枝小店不接稿 | 連載小說旅行小報、三部暢銷及不暢銷窗景短文 | [L159–178](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/34-%E6%96%87%E5%AD%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L159-L178) |
| 34:2 | 未明載 | 梁鹿 | 男性／鹿角裔 | 短程渡船划手 | 鹿角裔渡船手，左整角右分杈、橙毛巾，水上俐落平時少話，談比賽船廣播轉多話、拒悲壯人生；游泳、無厘頭廣播、破耳海豹獎品、笨拙房屋小畫冊、開心冷河遠遊、拍照似證件照 | 渡船划手、游泳、缺耳海豹玩偶、廣播節目與拙劣圖冊 | [L179–212](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/34-%E6%96%87%E5%AD%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L179-L212) |
| 35:1 | 未明載 | 莊阿芒 | 女性／人類 | 場務兼短期劇團接場協作者 | 人類場務接場，芒果短髮、斜扣背心、單剪袖；黑溪曬鞋吃酸梅、怪道具換聊天、約展可早到、想短戲易收卻忍不住多板 | 場務臨時接場，宏大景板只端仙草、曬鞋酸梅、想極短易收拾的戲 | [L242–260](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/35-%E8%A1%A8%E6%BC%94%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L242-L260) |
| 35:2 | 未明載 | 盧六口 | 男性／長尾水棲兼陸行自主居民 | 烤魚小攤經營者、前搬景人 | 長尾水陸居民、前搬景現烤魚攤，白尾尖、深紅圍裙，反應慢行動快、三天後提笑話、厭重香粉；魚皮烤脆、替鳥撿魚骨、安靜獨坐，想飯後能坐攤 | 前搬景人如今烤魚，想餐後留座、痛恨重出江湖 | [L261–290](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/35-%E8%A1%A8%E6%BC%94%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L261-L290) |
| 36:1 | 未明載 | 沈米 | 男性／人類 | 小型食藝工作及旅行見聞整理 | 人類前食材採訪現食藝及旅行整理，深紅花短衫布夾布袋，對陌生先聽，熟人囉唆也能自停，不裝吃過；旅行好景忘物、旅行記偏普通食物、擅簡單餅乾、厭眾目下端華麗料理 | 食材採訪旅行與小型食藝、收據旅行罐、旅行記常寫普通食材 | [L150–156](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/36-%E7%BE%8E%E9%A3%9F%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L150-L156) |
| 36:2 | 未明載 | 石小滿 | 女性／岩靈 | 舊書交換攤主 | 女性岩靈、舊書交換攤，圓岩體赭紋黃帽墨藍包；偵探小說、自製怪事小冊（未證）、親友小石書籤不能亂碰，想寫自己也解不出的故事 | 舊書交換攤、偵探小說、未證怪事小冊，喜親友書籤石片 | [L157–171](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/36-%E7%BE%8E%E9%A3%9F%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L157-L171) |
| 37:1 | 37-NPC01 | 蘇穗 | 女性／陸生軟體居民 | 遮陽用品店主 | 陸生軟體女性遮陽店主，蛞蝓體兩雙短臂、芥黃披肩異色扣，爭第一生悶氣、嘴硬稱作品垃圾；養花、粗俗鬧劇、買三盆卻只容一盆、試帽也野餐 | 遮陽用品、試帽、想不用扶的帽、養花粗俗鬧劇 | [L177–192](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/37-%E7%AB%B6%E6%8A%80%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L177-L192) |
| 37:2 | 37-NPC02 | 方承田 | 男性／人類 | 望臺觀察紀錄與修繕員 | 人類望臺紀錄維修，老草帽、漆皮鞋、藍舊望遠鏡，淡語不亂下結論，故意輸棋省時間但認真時忘飯；廉價風景畫舊框、涼茶攤、鞋穿錯路地、看巨獸比賽不愛自身參賽 | 望臺觀察維修、獸群逸聞、棋友與昂貴不合路漆皮鞋，37D方承田明說古坡往事沒有確定答案 | [L193–213](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/37-%E7%AB%B6%E6%8A%80%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L193-L213) |
| 38:1 | 38-NPC01 | 麥秋澄 | 男性／人類 | 洗衣店收送工、袖補片老店共同經營者 | 人類洗衣收送兼袖補片店主，灰髮、三夾帶、兩色補褲，慢熱好記性，厭日常被說修行，熟人求助會停；舊報冷笑話、看水獸、想無武術高手四格漫畫卻無首笑點，不善水果、忘報紙塞哪批衣 | 洗衣收送、袖補片店、舊報紙冷笑話及無武術高手四格漫畫 | [L198–208](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/38-%E6%AD%A6%E8%A1%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L198-L208) |
| 38:2 | 38-NPC02 | 柚小珊 | 女性／尾蹼裔 | 舊電影放映設備租用窗口 | 尾蹼裔放映設備巡迴租用窗口，暗青寬尾金紋、舊紙票扣，熱情快反應有主見，嫌力氣事找省力法；不重要電影配角剪貼、半張過期海報當地毯、普通桌遊計較小規則、約人看爛片 | 舊放映設備租用窗口、愛不重要配角剪貼與爛片 | [L209–225](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/38-%E6%AD%A6%E8%A1%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L209-L225) |
| 39:1 | 未明載 | 陳芋靛 | 女性／人類 | 二手家用小器材整修店主 | 人類二手家用小物整修店，深靛髮、歪藍圍裙、木墊片、拇指油漆；芋頭料理、醜拼杯、拓便當盒標語、討厭葡萄乾，鬧脾氣垃圾桶蓋，想腳伸舒服長椅 | 二手日用器整修、真承載、磨損保留 | [L137–144](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/39-%E9%81%BA%E7%89%A9%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L137-L144) |
| 39:2 | 未明載 | 祁大禾 | 男性／寬背鰭裔 | 戲院售票、放映設備及排座 | 寬背鰭裔戲院售票、輪值設備排位，黃圓帽、破眼鏡銀飾、嘴像末日預告卻只講汽水；自拍短喜劇、怕鼠、熱情拉朋友演卻對別人低成本電影沒耐性，嫌收道具仍珍惜紙箱車 | 湖畔大鐘戲院售票、放映設備排座，私拍短喜劇 | [L145–156](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/39-%E9%81%BA%E7%89%A9%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L145-L156) |
| 40:1 | 未明載 | 邵茵 | 女性／人類 | 修鞋及布包改短店主 | 人類修鞋布包店主，雙環髮結、眉尾疤、異高袋口、異色鞋，直稍毒、被誇不自在，重實用；收藏不必要杯、甜甜圈使心情好、棒球，想休兩週看球未定場次 | 修鞋／包改短、借桌，收藏不必要杯、棒球、甜甜圈休假 | [L183–188](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/40-%E5%89%B5%E4%B8%96%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L183-L188) |
| 40:2 | 未明載 | 江小榭 | 男性／羽耳族 | 展演道具技師 | 羽耳族道具技師，長白灰羽耳束肩、白牌，安靜心不在焉，熱衷試件，喜歡時多話、不喜作品被說像鳥；舊相機、拍山壁光線、偷偷拍忘收椅野餐團，想做老相館防反光罩 | 展演道具有限胚粒，舊相機拍野餐忘收椅，照相館防反光罩 | [L189–205](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/40-%E5%89%B5%E4%B8%96%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L189-L205) |

## 5. 80名逐人實質整合及40院雙人互補

以甲據原文的具體特徵／生活為主要人物證據，乙補原句反應、既有故事背景與候選互動；主側校正詞義及故事事實層級，每院兩人後另有主側原文回查後的具體關係及不可互換方向。未載的個性、興趣、過往、關係及細部對話仍未知，沒有為角色硬填額外事實。

### 01 數學學院

#### 01:1｜洛芙（Loff）（奇物商人兼冒險家）

- **原文人物與具體生活：** 人類奇物商兼冒險家，銀短髮、十戒指、慷慨好勝愛交友，交易未必可靠而危險時值得信任。 交友、旅行、保留朋友贈物不賣；其餘私生活未明。
- **原有聲音、反應與故事入口：** 直白粗口、自吹、嘴硬邀人相伴，私人物品拒賣；危險可靠不等於平日交易可靠。 奇物攤、旅行、朋友贈物有交易以外的情感線；能捕取部分野生相但不任意創造。
- **整合判斷／待驗方向：** 不只是愛錢奸商：接受同行的期待和拒賣禮物是原文已有反差；可不把她每次推到冒險出事的情境。 參觀奇物、聊天、意外與拒絕交易；冒險家不是每次派委託或欺騙玩家。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/01-%E6%95%B8%E5%AD%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L85-L92)；獨立回查甲 L85–91、101，乙 L85–91、101（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 01:2｜百面先生（自由創作者）

- **原文人物與具體生活：** 無性別活造物、自由創作者，瓷般分離關節及懸浮面具；禮貌、美感執著、好勝，可重排自身。 做過多種工作、曾開半天餐廳、天晴提議吃冰；聞曲想到欠飯者。
- **原有聲音、反應與故事入口：** 表面禮貌、審美執著、反問尖銳；會停止研究去吃冰，不只高雅解說。 古老活造物的多重職業經驗（半天餐廳）、創作與自我部件重排，舊曲欠飯。
- **整合判斷／待驗方向：** 禮貌並非溫順，有尖銳批評及生活幽默，不能當全知怪才和永遠替洛芙善後的工具。 可以觀眾、評者、創作者或一起休息；不固定總是洛芙善後者，不推廣為任意改造外界。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/01-%E6%95%B8%E5%AD%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L93-L102)；獨立回查甲 L93–101，乙 L93–101（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 洛芙把冒險和生意當生活，百面則把表演、美感與許多曾任職業當生活；前者切換嘴硬、存有不能賣的朋友禮物，後者表面禮貌卻能很粗俗。多年朋友、共同冒險與生意往事（L87–101）。不能一律寫洛芙惹禍、百面收場；兩人可交換說話主導權，或只吃冰。百面的生命體與外物能力界線維持，洛芙跨星旅行是原設定，不新增全球交通。

### 02 天文學院

#### 02:1｜許見月（長期天象觀察研究者）

- **原文人物與具體生活：** 人類天象觀察者，三副眼鏡、髮一側亂翹；短直有時損人，對未知誠實，記失敗觀測。 二手包、醜窗花、恐怖電影；曾忘飯約且罵恐怖片角色。
- **原有聲音、反應與故事入口：** 短直偶損人，見新天象忽然興奮，對未知坦白；不要求旅人用正確名稱。恐怖電影吐槽、三眼鏡出糗可離開科學講解。 白環望臺、黑影舊圖與星礫觀察；02A紙條及02D真假舊圖說法已有背景。
- **整合判斷／待驗方向：** 正確性執著卻允許旅客用各自譬喻，專業熱情並非必然好老師；別把每次丟三落四寫成眼鏡笑料。 安靜觀天、沒看見天象也能有價值，舊圖懸念不必解謎；不每次糾正小石或回答知識題。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/02-%E5%A4%A9%E6%96%87%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L133-L142)；獨立回查甲 L133–141、153–167，乙 L133–141、153–167、177、203（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 02:2｜羅小石（紀念品店主、展覽展示品及紙剪製作）

- **原文人物與具體生活：** 男性岩裔紀念品店店主，岩紋鬍渣、腰掛木盤；識岩料，標仿品不冒充正式材料，嘴巴愛討便宜。 彈吉他忘手頭事、燕尾月剪紙、聽旅客形容家鄉石頭；怕梳子卡岩縫，遇家事會岔題。
- **原有聲音、反應與故事入口：** 生意口吻討便宜又偶不收錢，梳子靠近下意識縮頭，家庭往事可能岔題。 紀念品店、燕尾月鹹魚剪紙、展覽照片引出02N，仿深藍盤引出02D；拒假砂冒真，仿品明標。
- **整合判斷／待驗方向：** 真待人好卻愛談價，會不收錢；剪紙醜不必總變成熱賣反轉，家事不應強揭。 交換旅人見聞、看電影或靜默看褪色母親紙剪；不要總以醜物翻紅或被見月糾錯作結。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/02-%E5%A4%A9%E6%96%87%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L143-L168)；獨立回查甲 L143–149、153–167，乙 L143–167、190、203（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 見月靠觀測圖本、對解讀短直；小石靠商品談判與紙剪，熟客有時免錢。舊鄰居、共同看長幕日、借屋簷（L137–167）。母親紙剪片段顯示不用輪流吐槽，彼此知道哪些話不追問；不補長幕日真相、親屬或遠方黑影答案。

### 03 時間學院

#### 03:1｜林阿川（說書人、代抓影子跑腿）

- **原文人物與具體生活：** 人類酒館說書兼代抓影子，半邊頭髮微濕、空錶殼醒酒木；苦大仇深講笑話，等地方遲笑。 麵攤看誰比麵先涼，喝麥茶，想縮短冷場；失敗嚴重就不喝麥茶。
- **原有聲音、反應與故事入口：** 正經苦臉拖拍笑話，冷場喝麥茶、嘆氣；無指針錶殼只是敲桌，聲音吹偏時會消沉。 酒館說書、代顧先行影子；03A後門門栓、03D櫃檯空錶殼為地方故事線索。
- **整合判斷／待驗方向：** 明明搞笑職業卻一臉正經；可安靜顧影子，別永遠用延遲笑聲作收尾。T-A限制已啟動錯拍，非預知。 觀眾甚至可以沒有笑；喝茶、看影子排隊、聽八卦，不把地方錯拍變成未來資訊。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/03-%E6%99%82%E9%96%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L132-L139)；獨立回查甲 L132–138、148–168、741，乙 L132–138、150–168、183、209、741（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 03:2｜柯鈴（採砂師、代喊員）

- **原文人物與具體生活：** 雨燕裔採砂兼代喊，耳羽、砂罐、雙網兜，表面俐落卻迷路不承認，慢拍巷尾音拖長。 撈雨珠泡烏龍、踩奇腳印、想普通鬧鐘，怕砂罐被混。
- **原有聲音、反應與故事入口：** 快而乾脆，在慢拍巷尾音拖長，路癡嘴硬；耳羽豎起是具體反應。 篩砂、代喊及遲收物品，階差山城慢拍巷犯睏，呼聲夾入自言自語；03N未定相試樣砂是背景。
- **整合判斷／待驗方向：** 急快到犯睏變慢是地方差與個人反應，別把路癡等同無能力；她也會代喊、保管與交換，不是等救援的笨蛋。 一起喝雨珠茶、踩下沉腳印、互換物品，不每次安排迷路救援；先行影子遵T-A。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/03-%E6%99%82%E9%96%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L140-L171)；獨立回查甲 L140–146、150–168、741，乙 L140–168、192–196、741（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 阿川把冷場當笑點、柯鈴語速快卻進慢拍巷睏及拖音；跨區換貨和代收聲音、遺物（L135–168）。可用麥茶或撈雨、異常腳印做普通生活；既有外院數學學生量麵是未命名往來，不確立新人物關係。T-A：先行影子非未來新資訊，不把笑話當預言。

### 04 空間學院

#### 04:1｜黎飛（特技演員）

- **原文人物與具體生活：** 人類特技演員、曾跨面接球高手，金流蘇單側披風、不同手套；高要求、好勝、重登場細節。 愛嚴肅悲劇、看演員拆景、炸蘑菇、訂巨大帽子，不喜被迫搞笑。
- **原有聲音、反應與故事入口：** 執著出場分寸、不肯練謝幕，不喜被迫逗人；面對衣服太緊把責任推給衣服。 特技錯誤登場，04A三鐘側向戲失誤是既有開場；她想演不搞笑的戲，熟悉服裝、觀眾、折路。
- **整合判斷／待驗方向：** 有專長卻想演無笑戲，成功可尷尬，不必靠玩家救演出或證明藝術價值。天然相容短折路非任意傳送。 可看嚴肅悲劇、吃炸蘑菇、看別人拆景；不讓玩家每次修好特技或讓觀眾最後都認同其作品。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/04-%E7%A9%BA%E9%96%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L195-L214)；獨立回查甲 L195–213、239–253、263–265、467，乙 L195–213、239–253、261–265（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 04:2｜白肚（遠空居民、郵票收藏家）

- **原文人物與具體生活：** 布囊裔遠空居民，奶白胸毛、小折凳，恐長程單行卻談價強硬，無奇幻能力。 舊郵票信封印刷品，普通水壺午飯，喜收最不值得印之票；買貴就臉垮。
- **原有聲音、反應與故事入口：** 講話很務實，坐下加吃東西即有安全感，討價不怯；會直批收藏冊，不是膽小通用笑柄。 舊郵票及紙印品、遠空居民卻怕遠；收最不值得印的東西，真正喜歡黎飛坐下的戲。
- **整合判斷／待驗方向：** 怕遠與勇於批評作品並存，不能當永遠需要被帶路的弱者；郵票興趣不成玩家圖鑑。 近處坐著看風景、交換票券；假如玩家不想走遠也可自然相處，不強迫收藏任務或把他變空間專家。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/04-%E7%A9%BA%E9%96%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L215-L254)；獨立回查甲 L215–235、239–253、466、566，乙 L215–253（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 黎飛真正希望觀眾不笑、白肚是挑剔又喜愛戲的觀眾，不是固定伙伴或鄰居（L201–253）。表演技巧與對票券、遠距怕遠各具獨立動機；白肚並無折路能力，無須讓玩家克服恐懼。表演失利或普通吃炸物同樣可行。

### 05 大地學院

#### 05:1｜彭春福（早餐店老闆）

- **原文人物與具體生活：** 人類早餐店主，綠補丁圍裙、小黃錄音器、不同色拖鞋，嘴快愛占熟人便宜、照顧老人小孩座位。 老民謠外院搖滾、高音歌、假日試唱，也會只睡覺；曾外院工作返家接店、舊石當杯墊。
- **原有聲音、反應與故事入口：** 台灣巷口隨口、誇口與低聲抱怨；真的能給孩子老人留可靠桌，不強行長篇解說。 石廊城早餐店、家中老石片做杯墊，曾在外院工作；歌手願望與無肩石桌日常，不是岩材研究員。
- **整合判斷／待驗方向：** 愛唱且唱歌擾鄰，不是大地專家；有照顧他人但不必安排每次因椅腳請玩家修。 吃飯、聽唱歌、分享安靜午後；不要所有故事都要治椅或讓歌唱好、證明才華。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/05-%E5%A4%A7%E5%9C%B0%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L194-L217)；獨立回查甲 L194–216、242–260，乙 L194–216、242–260（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 05:2｜柯映璧（岩色圖、地景寫生及舊圖整理）

- **原文人物與具體生活：** 石質身體居民、地景畫者，灰藍膚白紋、腰布石粉，安靜講話似判決，畫小東西入迷。 推理小說、老電影、重看爛片、暗愛難聽歌，選靠門席位；厭陌生人敲其手、被誤會孤僻。
- **原有聲音、反應與故事入口：** 像判決的簡短語氣、冷幽默和真誠好奇；關心飲料來源也能無聲看山。 大山寫生與舊圖，偷偷畫小擔石獸，反手紋不同版本尚未知；喜推理小說、難聽的歌。
- **整合判斷／待驗方向：** 石質非岩脈能力，冷靜可拒幫忙或畫錯，也可只是問飲料。反手紋未解，不能逼她講完祕密。 可拒絕委託、看爛片、只觀察山與小物；不把繪畫或石質身體寫成改地層能力。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/05-%E5%A4%A7%E5%9C%B0%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L218-L261)；獨立回查甲 L218–240、242–260，乙 L218–240、244–260（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 春福早餐店想唱歌，映璧為地景圖整理者卻特別愛難聽的歌與推理小說（L198–258）。舊鄰居以畫歪山照爭論但沒真正競賽，也能沉默看山。別把歌聲當岩脈操控、把映璧寫作恆定冷評審；保留她能離場、拒絕。

### 06 海洋學院

#### 06:1｜葉添海（退休遠洋旅店廚師、茶食攤主）

- **原文人物與具體生活：** 人類退休遠洋旅店廚師，鹽白鬢角、大花襯衫、船繩手腕；話少、痛恨自以為懂海的人。 仙草刻意普通、恐怖海怪片、縫坐墊、望台帶茶不開口；想住沙漠兩晚卻嫌停攤麻煩、怕快船。
- **原有聲音、反應與故事入口：** 少話沒鋪陳，對「海洋特色」仙草及自稱懂海者沒耐心；珍惜人真吃掉食物。 退休船廚、港口茶食、舊菜單，06能力背景古槽口牽聚回推、耐蝕鹽與民生鹽區別；退休無創傷使命。
- **整合判斷／待驗方向：** 熟海與怕快船不矛盾，退休不是悲劇；可固執煩躁，別強做老水手智慧導師。 先吃飯、聊老船、坐望臺送客，不必扮演潮線授課或替每個浮標編傳奇。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/06-%E6%B5%B7%E6%B4%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L211-L219)；獨立回查甲 L211–218、231、239、252、265、476，乙 L211–218、231、239、252、265、476（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 06:2｜烏岬（海路攝影、海床觀察與尋回漂流物）

- **原文人物與具體生活：** 男性鰭裔攝影觀測找失物，紫黑長外衣、驚時鰭脊豎起；品味自信、決定猶豫、尊重不被拍者。 想拍章魚電影、珍惜古船標圖、旅行茶杯、黑燈海、濕砂黏腳。
- **原有聲音、反應與故事入口：** 衣著紀錄自信卻猶豫，受驚鰭脊直起硬說髮型，照片袖子被辨認時要求還回。 海路攝影、找失物，想拍看電視的章魚；尊重不願入鏡熟人、記錄離港前窗邊補丁。
- **整合判斷／待驗方向：** 愛人多但不必交談，記錄醜窗補丁而非美化，照片入自己鰭不是唯一梗，也可靜坐。 陪朋友看海，無需完美照片；不要每次被添海揭穿，也非所有深海事物能解答。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/06-%E6%B5%B7%E6%B4%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L220-L232)；獨立回查甲 L220–227、231、239、252、265、476，乙 L220–227、231、239、252、265、476（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 添海惜食、想過不半夜工作的生活；烏岬珍惜真實海路紀錄、討厭每個深海生命被叫怪物（L214–231）。熟客與老闆，尊重不拍照的人；可同坐而非每場海怪真假解謎。添海普通仙草不必神奇、烏岬的衣袖被誤拍是具體笑點，不必反覆用。

### 07 氣象學院

#### 07:1｜夏無晴（便當及麵館經營者）

- **原文人物與具體生活：** 人類便當麵館店主、曾觀察氣象，半朵白雲袖繡、銀匙髮夾，仍習慣觀風但厭吃飯談天氣。 外院小吃、地方笑話、粗俗小說、貼歪菜單、看醜雲；老椅木料源白牙夜，不等於親歷。
- **原有聲音、反應與故事入口：** 不喜吃飯談天氣，態度直爽但照顧初訪客；問名字不願解釋。 曾觀風面、現煮麵；舊椅來自白牙之夜寄送木料，不是在場英雄。愛小吃、粗俗小說與醜雲。
- **整合判斷／待驗方向：** 照顧初來客且嫌熟客占位，找不聊天氣之客卻聽鞋墊聽後悔；可真享受普通吃飯，而非裝不懂。 讓她真的吃麵而非報氣象，鞋墊話題也可以無聊到底；別每次把她當嘲諷啟風圖畫的人。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/07-%E6%B0%A3%E8%B1%A1%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L245-L254)；獨立回查甲 L245–253、267–273，乙 L245–253、267–273（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 07:2｜程啟風（氣象肖像及樣本觀察記錄）

- **原文人物與具體生活：** 山羊裔氣象肖像者，灰黑短角、銅扣帶、磨毛素描紙；對成品自信又承認看錯，情緒低落不善說。 畫像烤魚白霧、草圖雞排、想畫今天根本沒什麼的旅行畫，繼續畫普通矮椅。
- **原有聲音、反應與故事入口：** 見美景可能句子說一半、難過不完整；會為只像烤魚的霧認真作畫。 氣象肖像、小樣觀察，曾給雷支點取名，不等於預報或天氣操控；畫一張普通矮椅無須重大紀念。
- **整合判斷／待驗方向：** 不強制成品符合客戶美感，難過不需要每次由玩家安慰；氣象肖像非控制自然。 等待奇觀、看不存在的景色也許只是午後；不強迫一律拙作意外獲掌聲。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/07-%E6%B0%A3%E8%B1%A1%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L255-L274)；獨立回查甲 L255–263、267–273、281、396，乙 L255–273、281、396（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 無晴懂氣象卻想吃麵不談氣象；啟風要畫烤魚霧而非客人預定的龍，兩人多年好友、共等過無事午後（L249–273）。白牙寄來木料的椅不把她寫作事故親歷者；啟風非氣象教師，可無風日畫椅。在不急著解釋風的片段輪換主體。

### 08 光影學院

#### 08:1｜高碗根（小食堂店主）

- **原文人物與具體生活：** 人類小食堂主，粉筆耳掛、遮光圓板圍裙，豪爽務實、懶長篇解說，對食客看清楚食物很固執。 老武打片、賭牌輸了下一局才算、怪燈、陰坡吃外地糕餅，想修平三張飯桌。
- **原有聲音、反應與故事入口：** 豪爽無耐性，誇店漂亮便回問麵加辣；看到怪影也能放聲笑。 食堂真實採光、小圓遮光板、晃桌與老式武打片，黑潮木牌提醒有地板。
- **整合判斷／待驗方向：** 不追光影觀光，怪影也會笑；實用取向非排斥奇觀，不總是只問麵要加辣。 打牌、吃糕餅、看怪燈都不是學習任務；照明問題普通桌燈可解，不把每場光影奇觀作解謎。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/08-%E5%85%89%E5%BD%B1%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L170-L177)；獨立回查甲 L170–176、188–190、441，乙 L170–176、188–190、441（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 08:2｜翟砂羽（薄材辨識及地方光路觀察）

- **原文人物與具體生活：** 晶砂裔薄材觀察者，不連續灰白片、藤方袋木馬認作牛，細微反射易興奮，受冷落仍耐心。 便條畫、跳舞、淡鹽炸菇、買空木盒、手帳奇幻冒險，生活中找不到鑰匙。
- **原有聲音、反應與故事入口：** 見細光興奮、願意再照一下，對站錯的人也笑，忘鑰匙；可耐心辨物而不教學。 薄材辨識及地方光路觀察、古海洞弱光傳聞未解；便條畫、跳舞、炸菇、買木盒、自己寫冒險。
- **整合判斷／待驗方向：** 專注試光與日常遺忘反差；不必被主角救助，仍有不解光痕與擱置問題的選擇，實收光限制仍在。 比對薄片或隨手逛店；不固定與碗根形成實用派和理想派對立，T-A光紋來自實際接光。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/08-%E5%85%89%E5%BD%B1%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L178-L191)；獨立回查甲 L178–184、188–190、441，乙 L178–184、188–190、441（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 碗根重舒服照亮食物及牌局，砂羽為細節著迷又愛便條畫跳舞（L172–190）。從找反光照麵鍋卻長出飛魚影而熟，後用普通燈與實光面。可以不談光，兩人專業不等全知，不因T-A新增預知能力。

### 09 醫學學院

#### 09:1｜邱雅絃（修傘、修玩具外套及候膜修補攤主）

- **原文人物與具體生活：** 人類修傘修玩具膜框攤主，紅布帶、折票、話快眼毒、荒唐衣物審美、擅小物裂縫接合。 岸釣常空袋、買釣竿、眼鏡冰箱、怕暈船又想別院海岸吃飯、與友看爛片、厭潮。
- **原有聲音、反應與故事入口：** 話快眼毒、有嘴硬的審美；吹噓魚餌反而釣到魚不吭聲。 修傘、非活體玩偶候膜修補、釣魚與看爛片；有「認尾巴」趣聞。
- **整合判斷／待驗方向：** 講魚餌很神而真釣魚不吭聲，非醫師也非放映維修；不寫每次修補成功、醜物翻紅。 野餐、釣空袋、看戲都可不談工作；不要替她解決遠洋暈船或安排影片修復願望。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/09-%E9%86%AB%E5%AD%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L199-L214)；獨立回查甲 L199–213、235–242、646，乙 L199–213、235–242、646（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 09:2｜紀長橙（荒原測線員、地圖欄繪製）

- **原文人物與具體生活：** 節環裔測線兼小報地圖，柔長指節與異色鞋，可靠又愛誇大無聊任務，會精描桌下碎石卻記錯訂餐。 荒謬餐評、溪岸水鳥、漂亮普通口味冰品；欲寫白席最醜百路，討厭小橙橙。
- **原有聲音、反應與故事入口：** 小事當探險、誇張標題，想邀客吃飯卻拐彎問路；畫不對小鳥也能乾脆欣賞。 荒原安全測線及小報地圖、著迷普通溪邊水鳥，想畫一百條醜路的私人出版想法。
- **整合判斷／待驗方向：** 小事探險不必真遇大謎團，邀人吃飯拐彎、可收筆只欣賞鳥，不是全能地圖導航。 共享探路、滷味攤、吃漂亮冰，不必每次糾正路標；不將測線變醫學診療。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/09-%E9%86%AB%E5%AD%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L215-L243)；獨立回查甲 L215–231、235–242，乙 L215–242（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 雅絃修補與釣魚，長橙畫地圖、可靠卻邀約迂迴且會忘晚餐（L201–242）。溪岸熟人，傘布墨漬引爭論但都無須勝；修傘不是醫療或造裝，地圖不是跨院全知；釣魚看爛片可獨立。保留長橙收筆看鳥的反差。

### 10 幻獸學院

#### 10:1｜宋柏宏（接鱗簷槽修繕師、獸況板整理員）

- **原文人物與具體生活：** 人類接鱗簷槽修繕、獸況板，微駝、獸筋繩、牙印短哨，懶散熱心、先嘆氣碎念。 小凳看震動盤猜伴獸追豆腐，屋頂凹痕、厭亂餵獸，嫌擋路石皮獸卻備薄荷磨石。
- **原有聲音、反應與故事入口：** 像水電師傅先嘆氣再念，對外地人直視野獸敏感；嫌獸擋路卻帶牠喜歡的磨石。 修簷槽、獸況板、石皮獸磨石；10D空哨管在舊工具箱，無影震動盤能在休假瞎猜。
- **整合判斷／待驗方向：** 有實際維護疲憊，關懷非無條件熱心；不以每次獸惹禍作笑點，也不能把磨石偏好當召喚能力。 看獸群、護禮儀、掃彩石或吃便當；別總由阿茸糾正，獸群有自身生活，不成為玩家隨從。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/10-%E5%B9%BB%E7%8D%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L107-L114)；獨立回查甲 L107–113、125–144、179–183、786，乙 L107–113、125–144、179–183、786（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 10:2｜阿茸（靜態誘鱗架調校師、伴獸跑腿糾紛協調）

- **原文人物與具體生活：** 絨耳裔調誘鱗架及伴獸跑腿糾紛，銀舊鱗髮夾、赤腳聽震、多孔短哨，觀察敏銳方向好。 合租伴獸、茶攤猜牆蹭痕賭局、熬夜後代睏蛾還雙倍餓意、三碗滷肉飯。
- **原有聲音、反應與故事入口：** 直接快、毒辣調侃、讓路半側身，會觀察獸況但餓意仍困擾。 調誘鱗架及伴獸跑腿協調，住屋、代睏蛾飢餓、茶攤猜牆痕；10A追回便當錢引出繩。
- **整合判斷／待驗方向：** 熟法則不等於萬能調停者；伴獸同居及餓意代價是地方生活，可純吃飯或賭局而非每次展示專業。 安靜等鱗雨、吃滷肉飯、協調糾紛可不必派玩家；不能每次靠糾正宋或新生才有戲。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/10-%E5%B9%BB%E7%8D%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L115-L145)；獨立回查甲 L115–121、125–144、157、786，乙 L115–144、157、786（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 柏宏修簷槽遇獸會嘆氣，阿茸調誘鱗架反應很快、辨腳步而非路癡（L112–143）；同輩上下游熟人，各有合租與生活，怕代睏蛾討餓可保留。兩者都尊重自主幻獸；不能把伴獸跑腿寫作玩家寵物。

### 11 生態學院

#### 11:1｜簡佩芝（理髮店店主）

- **原文人物與具體生活：** 人類理髮師，左梳右垂厚髮、月牙梳柄，手藝好、直嘴、護短不愛暖心故事、拒活物置頭。 蒐異形瓶蓋卻厭汽水，鹹湯圓、無解說魔術拒拆原理、等魚斑、欲為母剪她喜歡的髮型但嫌剪久。
- **原有聲音、反應與故事入口：** 短直護短，討厭客人任何事問媽媽，熟客才可以幫說話；孩子道歉時皺眉。 真理髮手藝、拒活物放頭上；收藏瓶蓋而不喝汽水、愛不解說魔術，母女髮型分寸。
- **整合判斷／待驗方向：** 可替客說不也未必善心，不該成生態教師；母女髮型不必導向原諒成長。 看魔術不必解開、吃鹹湯圓、普通聊天；不創玩家理髮系統，也不讓她每次教人做自己。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/11-%E7%94%9F%E6%85%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L239-L251)；獨立回查甲 L239–250、268–278、890，乙 L239–250、268–278、890（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 11:2｜黎步冬（野餐用物及地景樣板借用攤主）

- **原文人物與具體生活：** 扇耳裔野餐物借用與有限樣板攤主，茜邊寬耳、縫回腕帶、包扣忘修；認真提醒三遍卻否認忘事。 襪子阿公醜漫畫八十多回、看晨跑不跑、破小說、怕蟲入食；想全借物歸還一刻鐘就關店曬太陽。
- **原有聲音、反應與故事入口：** 正經囉嗦細節、反覆爛笑話，自己忘午餐不肯承認；可以認真研究借用者用錯框。 普通野餐品借用、襪子漫畫阿公八十幾回未找到，想完整關店曬太陽又愛多借毯。
- **整合判斷／待驗方向：** 愛多借毯與想無物出借有生活張力，不需玩家協助完成願望；不把借物轉玩家交易。 野餐、看漫畫、看別人晨跑，襪子永遠找不到亦可；不以借券賠償或任務建系統。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/11-%E7%94%9F%E6%85%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L252-L279)；獨立回查甲 L252–264、268–278、890，乙 L252–278、890（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 佩芝會護熟客卻嫌暖心標籤、收瓶蓋不喝汽水；步冬提醒三遍卻忘午餐，私畫襪子漫畫（L243–278）。兩店相近借凳與剪髮熟悉彼此。可不聊生態、不同程度冷臉或爛漫畫，別每次讓步冬成固定解說或佩芝只責備。

### 12 植物學院

#### 12:1｜甘阿雀（藤屋敲柱巡檢員、多肉代排仲介）

- **原文人物與具體生活：** 人類藤屋巡檢兼代排多肉，曬銅色皮膚、棗木槌、薄荷乾枝，精明護短，把藤牆視難搞鄰居。 不會種花、無奈苔、賭根、鹹酥雞、想不漏水的午睡陽台；休假拒勸架。
- **原有聲音、反應與故事入口：** 精明護短、菜市場口氣，生氣敲三下木槌，嫌材料供得神聖；自己不會種花且想睡陽台。 活藤屋巡檢、代排多肉與賭根；12A忘折枝尖的地方災難、舊備忘錄是既有故事素材。
- **整合判斷／待驗方向：** 居住技術不等於愛種花，失誤曾導致路障只是故事背景方向，不能固定為植物院修繕導師。 去看普通午睡、屋主閒話、週末拒接工作，不反覆善後救街；備忘錄非固定派工。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/12-%E6%A4%8D%E7%89%A9%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L149-L155)；獨立回查甲 L149–154、165–187、198–202，乙 L149–154、165–187、198–202（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 12:2｜季蓬（兼職採絲師傅）

- **原文人物與具體生活：** 蟬紗裔採絲，淡銀薄翅、袖纏絲，懶散敷衍怕麻煩，對空雲殼或藤脾氣突然有心得。 想睡下午兩點、空雲殼隔音床墊、兩屆廢植栽冠軍卻想輸、想避觀光客。
- **原有聲音、反應與故事入口：** 一本正經敷衍，遇感興趣的殼材質才碎念；不愛被逼參加活動，可能裝死。 採絲及寄錯軟硬絲的12N背景，兩連霸廢植栽卻想輸、收空雲殼做隔音床。
- **整合判斷／待驗方向：** 現成功反而是困擾，強保留不願三連霸，寄錯絲故事也未必要收尾成功；不當植物學講師。 讓不想紅的願望本身成立，甚至真的輸，不把怪花變意外受認可的固定轉折；可只想睡覺。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/12-%E6%A4%8D%E7%89%A9%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L156-L190)；獨立回查甲 L156–161、165–187、211–215，乙 L156–187、211–215（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 阿雀處理活藤屋卻不會種花，想午睡不漏水；季蓬工作熟悉藤性卻懶散且要故意輸掉廢植栽（L153–187）。上下層鄰居互推麻煩，休假阿雀可拒絕幫忙。不要把季蓬的失敗品走紅一律寫成追求認同或教育人生。

### 13 靈魂學院

#### 13:1｜賴圓姨（老傘舖第二代老闆）

- **原文人物與具體生活：** 人類老傘舖二代，蓬捲髮倒竹夾、大口袋、量布尺，談價乾脆，修錯就重做，不自稱理解靈魂。 下午歇業半小時交換廉價模型火車，堅持無動力列車能跑，喜作者認真的醜玩具；斜湖吃豆花。
- **原有聲音、反應與故事入口：** 乾脆粗魯、估價單按錯桌角；裝錯把手直接拆，不讀靈魂或浪漫化執著。 老傘舖普通修傘、相容釉扣，13A在意借去做帽扣的零件；廉價模型火車、下午休息半小時。
- **整合判斷／待驗方向：** 可粗魯且精於接件，執著私人列車不要求玩家完成；不以同09修傘判定同質。 可以看玩具、吃豆花、不修成功也可；和09雅絃不同，不讓所有修物者成為技術說明員。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/13-%E9%9D%88%E9%AD%82%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L213-L224)；獨立回查甲 L213–224、238、246、484、549，乙 L213–223、238、246、484（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 13:2｜屈沿（自由紙偶劇本配字人）

- **原文人物與具體生活：** 疏身客自由紙偶配字人，無指定性別，紅扇扣、窄環、小冊真接觸；無須全身顯紋，不讀魂不附身。 郵戳挑來源地、提早散場買米糕、醜小帽不在乎、討厭盒裝玩具難拆。
- **原有聲音、反應與故事入口：** 試作是認真護小帽，隨口把放在傘架當帽子喜歡；原文明確不能附身、讀心、人格切換。 疏身客用真接件翻小冊，給紙偶配字，13N印錯樣液標語引出生活趣味；集普通郵戳、早退買米糕。
- **整合判斷／待驗方向：** 寫演出卻不喜現場，日常不便與觀察力並存，不把疏身生命當待拯救的缺身或短夢。 郵戳交換或紙戲安靜退場，不固定代演活偶或神祕導師。H08-3留第08批。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/13-%E9%9D%88%E9%AD%82%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L225-L239)；獨立回查甲 L225–238、259、484、549，乙 L225–238、259、484、549（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 圓姨管真傘與模型火車，屈沿為疏身客寫紙偶字幕卻不愛看現場、提早去買米糕（L215–238）。交換錯尺寸車廂是熟識朋友的私人交集；屈沿不是圓姨造物，牠主觀感受、形體與真接面不能直接讀他人靈魂，H08保持。

### 14 夢境學院

#### 14:1｜陸秋眉（戲班後台、木框及真布道具修整）

- **原文人物與具體生活：** 人類原戲班後台、真框真布修整，木長夾、捲單袖；短直少阻別人選擇，拒由夢形判人。 喜動物劇、敲小鼓、研究紙鴨屁股生氣、河邊看景；想編自己猜不到落幕的戲但非使命。
- **原有聲音、反應與故事入口：** 精簡解說、少干預，遭用夢形評論造夢者會制止；不逼漂亮短夢長留。 後台真布、木框修整、偶演紙戲，夢散與真物可並置；一心愛敲鼓及動物劇。
- **整合判斷／待驗方向：** 安靜看似發愁其實等好笑，能接受夢散；不每次挽救失敗展演，真枕布可留夢不可硬留。 修枕套、看景、沉默或看沒演完的戲，失敗不必變成勝利。不要把短夢作他人秘密證據。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/14-%E5%A4%A2%E5%A2%83%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L213-L224)；獨立回查甲 L213–223、249–265、491–500，乙 L213–223、251–265、491–500（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 14:2｜游小闊（茶攤主、地方演出短評）

- **原文人物與具體生活：** 壁行裔茶攤主、演出短評，橘紅帽、矮寬趾墊、硬帆布包；慢快交替先結論，狂熱觀眾。 廉價點心、歪三角坐墊、雜誌、小冊總一頁、挑飲料、厭遲告停演又曾晚到。
- **原有聲音、反應與故事入口：** 先下結論後補理由、忽慢忽快，能拿自己開玩笑，挑飲料、愛廉價點心。 茶攤、短評、未演結尾留白、等三椅四十分鐘；壁行裔是真居民非夢偶。
- **整合判斷／待驗方向：** 演出散掉也可自己享受，不非要完整故事；與夢偶分開，活人可只是吃喝看戲。 看戲可以永遠沒有答案；可以是過度熱情觀眾，不和秋眉固定正反；不成解夢導師。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/14-%E5%A4%A2%E5%A2%83%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L225-L266)；獨立回查甲 L225–247、249–265、491–500，乙 L225–265、491–500（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 秋眉以真框承相容薄夢、能讓夢散去，不愛大道理；小闊真居民、茶攤主兼觀眾會留空白結尾（L215–265）。由看反夢戲而相識，演出者和觀眾都能改看法，不命定搭檔；可留夢劇未完成，不用玩家補終幕或真夢人格。

### 15 記憶學院

#### 15:1｜沈阿沫（冰品攤車、展演票務）

- **原文人物與具體生活：** 人類冰車／偶助展演票務，淺紫挑染、木屐、歪紙旗；痛快承認猜錯口味、忙急厭無限試吃。 剪醜旗、外院買醜紀念旗卻不記字、照顧真貓、盼下午休息但坐不住。
- **原有聲音、反應與故事入口：** 爽快忙急、直接承認猜錯口味，碎念但關照；等不到耳嶺影對上先吃冰。 冰車、露天展票務、醜旗剪紙、照顧果園真貓；有夏日展演罷工等原稿候選。
- **整合判斷／待驗方向：** 愛旗不是每次都談記憶，也不一定賣冰；旗子可真的無人喜歡，不必變成功勵志梗。 看表演、閒聊、買錯果子不必上升記憶道理；醜旗不必次次翻紅。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/15-%E8%A8%98%E6%86%B6%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L177-L186)；獨立回查甲 L177–185、200、159、455，乙 L177–185、200、455（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 15:2｜阮大環（椅座及握柄試用、調整師）

- **原文人物與具體生活：** 寬顎裔六肢座具握柄試用調整師，灰綠膚靛紋、短尺片；少話先試，嘴硬後悄重做，安全問題果斷。 慢推彈珠不為勝負常輸孩子、冰牙怕冷喜熱麥茶、外院室內電影夜不坐自製矮凳。
- **原有聲音、反應與故事入口：** 慢、笨拙、少講先試，有實際安全問題立刻制止；不懂像不像以前，先提醒漏水。 六肢寬顎裔真居民、真座具試用，握柄掌印方向帶出能力背景；彈珠、電影、熱麥茶。
- **整合判斷／待驗方向：** 實際安全與記殼不應混淆，做凳子不代表自己愛坐；可只玩彈珠，非永遠糾正形貌的裁判。 一起看影片、試坐、推彈珠不爭勝；不可從記憶直接保證強度，不每次都是阿沫的善後。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/15-%E8%A8%98%E6%86%B6%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L187-L201)；獨立回查甲 L187–196、200、159、223、455，乙 L187–200、223、455（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 阿沫熱心剪醜紙旗、想休息卻坐不住；大環少言重真實承力，怕冰卻在冰桌喝熱茶、愛彈珠（L179–200）。塔腳街坊互換彈珠桌旗與冰桶架，無意將記憶轉成道理或讓他們通用讀取歷史。

### 16 命運學院

#### 16:1｜姚筱帆（正常杯子店老闆）

- **原文人物與具體生活：** 人類正常杯子店主，短高馬尾、橘小釉夾，實用尺度判杯、水量，客氣又能平口氣笑人。 老電影、二手票套、極鹹醃蘿蔔、歪漏湯匙撈罐頭；記朋友不加糖、占錯棚位裝自在。
- **原有聲音、反應與故事入口：** 平口氣、把吉凶杯問題落回裂縫，佔錯棚位裝作正常；可以真愛歪湯匙。 正常杯子店、普通陶釉與電影票，收修槌引出16B；曾記住朋友不加糖。
- **整合判斷／待驗方向：** 不迷信而非討厭全部奇物，實際杯是否漏水比祈福重要；不將每次對話化為破除迷信教學。 看電影、醃蘿蔔、用舊夾頁擋鬆的電影票，不每次以反迷信教育收場；無預知或信用系統。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/16-%E5%91%BD%E9%81%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L145-L159)；獨立回查甲 L145–158、172、195、208、527，乙 L145–158、172、195、208、527（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 16:2｜唐魯（回繩工、岸上漂流物回收）

- **原文人物與具體生活：** 巨耳裔回繩工，耳背小袋、濕鞋、手巧判方向，對等待買物無估計力。 醜鹹魚磁鐵、小模型繩船、魚排吸引鳥、延回同事卡片，想倒立帆船模型。
- **原有聲音、反應與故事入口：** 靈手但等購物沒概念，不糾正吉祥信念只摸尖角；對非魚醜物乾脆開玩笑。 回繩、普通漂流物，寄件地址烏龍與冊頁引出16A/D；魚排吸引鳥、鹹魚磁鐵、模型船夢想。
- **整合判斷／待驗方向：** 對別人幸運物不糾正，卻查尖角，很生活的照應而非命運說教；不受限於回收物或永遠好心。 寄讀一張卡片、觀鳥、做壞木片也不必成功；不讓他替玩家分派命運或解釋每個岔礫。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/16-%E5%91%BD%E9%81%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L160-L173)；獨立回查甲 L160–172、182、208、527，乙 L160–172、182、208、527（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 筱帆實用杯具兼看老片、極鹹蘿蔔；唐魯精於河岸繫繩卻不懂人買東西猶豫時間，想做倒立模型船（L149–172）。拾回普通杯才認識，交換物不推共同運勢或命運預測；笑話可只關乎食物、杯漏水。

### 17 心靈學院

#### 17:1｜岑浪（接潮師兼觀潮船船長）

- **原文人物與具體生活：** 潮角族接潮師兼船長，珊瑚角、粗辮、修補短槳，愛熱鬧能臨機判斷，不擅守自訂行程。 留孩子看台與醜肖像、半心街看戲、偷懶午餐、遠航與返家兩願並存。
- **原有聲音、反應與故事入口：** 熟友般直爽愛熱鬧，敢賭小事，不喜深奧寓意；能談遠行與想回家並存。 接潮與觀潮船、小孩看海臨時看臺、醜肖像、昔日星際遠航；戰鬥念壓的地方觀察僅敘事。
- **整合判斷／待驗方向：** 會留座也逗熟客買無聊紀念品，偶有細準備，非只有冒險豪爽；不讀私人心思（I-A）。 一起看海或者吃午飯、只看熱鬧；不用把每場意外都變成觀眾稱讚，I-A不讀未公開秘密。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/17-%E5%BF%83%E9%9D%88%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L147-L162)；獨立回查甲 L147–161、181–183、201、450，乙 L147–161、181–183、201、450（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 17:2｜阿辭（職業演員兼臨時舞台監督）

- **原文人物與具體生活：** 無性別自主念獸、職業演員兼臨時舞監，墨紫絨、長領巾、單片眼鏡。認真有自尊，離職因愛演戲非出生念頭決定一生。 普通走路練習、搭船會暈不承認、寄念所朋友代班、先問新念獸想吃什麼。
- **原有聲音、反應與故事入口：** 嚴肅專業、反駁出生決定職業，享受掌聲也可演沒人鼓掌的戲；不承認暈船。 自主念獸、辭職念頭生成後仍自主選職，半心劇場和前寄念所工作；17B布景扇列。
- **整合判斷／待驗方向：** 在意掌聲又願演無人鼓掌戲，不把牠當情緒工具或由念頭宿命固定性格；不操控他人意志。 可有普通吃飯、代班、普通走路練習，勿以同理勵志解釋牠的每個行為；不操控他人意志。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/17-%E5%BF%83%E9%9D%88%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L163-L184)；獨立回查甲 L163–177、181–183、214、449，乙 L163–183、214、449（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 岑浪偏愛現場意外、也能嚴謹準備；自主念獸阿辭偏好排練、也可冒險或演沒掌聲的戲（L151–183）。老友首次臨時演出不等總要吵架；沒有情緒證明謊言或獲具體秘密，念獸有自主生活，不補生命體系H08-3。

### 18 神話學院

#### 18:1｜鍾燕歸（曾任救援工作者、茶岸小食攤主）

- **原文人物與具體生活：** 人類前山區救援、茶岸攤主，半白髮橘筆、保溫壺；短直、嘴硬低笑點，對神救一切翻白眼仍容人信傳說。 普通懸疑小說、窗後小凳茶、想把橋圖換木框，貼不考證的可愛兒童英雄圖。
- **原有聲音、反應與故事入口：** 短直、神蹟全救說法翻白眼，不一定吐槽；不知道會直接承認，失望者可以坐著。 前山區救援、茶岸小食、地方救橋圖稿，愛懸疑小說；英雄畫可不考證而喜愛。
- **整合判斷／待驗方向：** 經歷救援不等於每次是救援導師，可靜陪失望旅客；尊重傳說留白，不必替玩家揭真。 喝自己的茶、看小說、一起找圖不必有答案；勿變救援隊長與神話真假裁判。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/18-%E7%A5%9E%E8%A9%B1%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L166-L182)；獨立回查甲 L166–181、200–207，乙 L166–181、200–207（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 18:2｜陶果（微型工藝攤主）

- **原文人物與具體生活：** 岩耳裔微型工藝攤主，短耳似琺瑯片、掌心匙、缺齒帽；熱鬧愛壯名，對普通物區分誠實。 爬山選陰涼、想外院看海與風景牆、球技差收攤投籃、愛人拿紀念匙真吃布丁。
- **原有聲音、反應與故事入口：** 熱鬧自信，盛大名稱與普通實用性反差，清楚標普通物；可真誠沉默不一定搞笑。 小匙工藝與命名、給小孩做便宜匙，18A展件微震令杯走；L251曾想再看其中一份仿幣說明（單次故事背景）。
- **整合判斷／待驗方向：** 浮誇卻對小孩及沉默客細心，不只是賣神話的騙徒；無反應不裝神力，無須每次奇發明成功。 打球輸、爬坡或吃布丁，不每篇都拿假神蹟被燕歸打臉；不以名字施法。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/18-%E7%A5%9E%E8%A9%B1%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L183-L208)；獨立回查甲 L183–196、200–207、160、217–219、251，乙 L183–207、217–219、251（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 燕歸退役救援惜安靜，偏愛普通懸疑；陶果以大名賣普通匙卻誠實說無神力、私下練投籃（L170–207）。救過搬不回的胖匙、互幫餐具與木框，不需每個傳說查明或英雄任務。

### 19 怪談學院

#### 19:1｜游晚晴（地方版畫及風景描畫）

- **原文人物與具體生活：** 人類版畫寫生，紅髮帶、歪窗圖樣、墨痕；愛把無聊畫好看、巨響後才自嚇，厭微污且不善與小孩討價。 雨爛糕餅畫掛床頭，未補留白只是睡著；想畫不敢盯的窗，不擅小孩議價。
- **原有聲音、反應與故事入口：** 直接否認自畫能證鬼，遇巨響先裝沒聽見再嚇自己；不擅小孩討價，也有審美自信。 版畫寫生，留白因睡著、雨淋爛糕餅畫，19三能力背景的痕跡圖像；喜歡平常怪視角。
- **整合判斷／待驗方向：** 不必設定信／不信鬼矛盾，害怕不成唯一梗，畫作可不被理解；不做追真相調查官。 不必回回醜圖成熱門，可失敗、午睡、畫普通風景；不當追鬼調查官。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/19-%E6%80%AA%E8%AB%87%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L139-L152)；獨立回查甲 L139–151、169、177–203、398，乙 L139–151、169、177、190、203、398（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 19:2｜杜廣（旅店經營者）

- **原文人物與具體生活：** 角裔高壯四手旅店主，厚布門匙、紅毛巾角墊、怕樓響、留免費椅，動作輕。 槌球、熱麵、奇石窗、普通舞、私下天井練小步；想睡自然醒也想看彼端日出。
- **原有聲音、反應與故事入口：** 遇客房異聲願等半天、被自己鑰匙聲嚇，認真跳舞不愛被看。 旅店及免費看熱鬧椅、4手2腳普通練舞、槌球；關心空椅聲與客房安寧。
- **整合判斷／待驗方向：** 體型大卻敏捷，自己被聲嚇仍能安撫他人，舞不為表演；不能當鬼怪鑑定權威或永遠客房笑話。 住客只談吃麵或睡覺；可道歉與不解謎，不把客棧主人變超自然資訊服務。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/19-%E6%80%AA%E8%AB%87%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L153-L170)；獨立回查甲 L153–169、177–203、399，乙 L153–169、177、190、203、399（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 晚晴把爛糕餅畫成床頭畫，怕突發巨響；杜廣旅店老闆怕吵睡不著、私下練舞打槌球（L141–169）。曾為畫留白爭論至今不認輸，舊相識不必和解。角裔真居民、鬼怪傳聞保持未證；可只同坡吃晚飯。

### 20 機械學院

#### 20:1｜鄭阿枝（小修造攤主）

- **原文人物與具體生活：** 人類老修造攤主，灰髮、黃花靛背心、木把手小刷子。耐心修物卻對人沒耐性，拒全新大工程。 普通花小屋、收藏木把玩具、湖邊日出聊天；想日落自轉椅卻不舒適選藤椅。
- **原有聲音、反應與故事入口：** 對物耐心對客未必；先救花再看花瓶機器，會聊天半小時；不隨口保證修好。 老機械照顧、修造攤、舊木把與普通花，修夕陽椅失敗回藤椅；重視收工。
- **整合判斷／待驗方向：** 修復不必回原甚至可放棄機件，先插花坐聊而非技術題；不把她當方冬創造者。 看日出、交換小玩具、拒接大工程；不必讓她每次復原或發技術任務。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/20-%E6%A9%9F%E6%A2%B0%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L157-L168)；獨立回查甲 L157–167、183、397，乙 L157–167、183、188、210、397（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 20:2｜方冬（搬運、送信、暫存道具跑腿）

- **原文人物與具體生活：** 男性機械生命，墨綠方盒白瓷面、摺角黃色圍巾，跑腿工整準備、過度認真又會搬錯。 門牌圖收藏、安靜地方聽機運轉、醜紙盒送朋友，怕尖叫、喜原方盒不想升級、想看看外院居民用物。
- **原有聲音、反應與故事入口：** 工作工整、把普通小事當大事，搬錯空箱後沉默走，送禮不言；不想升級外殼。 自主機械生命，送信、小物暫存及門牌畫收藏；自己做醜紙盒送朋友。
- **整合判斷／待驗方向：** 身體不等於可換人格，善意禮物非彌補固定錯誤，不能只寫嚴謹機器出糗。 休假聽老機器、自己參觀普通物使用；不是阿枝製造物、玩家機械夥伴或職業任務。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/20-%E6%A9%9F%E6%A2%B0%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L169-L184)；獨立回查甲 L169–183、397、441，乙 L169–183、188、210、397、441（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 阿枝喜歡木把、種花及舊物新用途、也接受修不好；方冬自主機械生命跑腿做工整準備卻偷偷做紙盒禮物（L159–183）。老鄰居非造物者或老師、方冬可有自己的外院旅行願望。不要讓他變可裝配隊友或阿枝替玩家升級。

### 21 鍊金學院

#### 21:1｜林若棠（材料樣品收束師）

- **原文人物與具體生活：** 人類樣品收束師，不對稱瓷夾、裂革，終點耐心而找零急，直接承認不可收束及不求完美。 單人旅行、舊海報、 故意傳最醜相片、剪貼本、與友看不懂電影走很久喝湯；忘冰箱菜。
- **原有聲音、反應與故事入口：** 短快直，依原樣無變化可能最成功；冷冷抱怨想下班，會改口，也會看鴨子電影哭。 非活體樣品收束，電影海報與蛻質現象，私藏裂革普通回憶、想做片單。
- **整合判斷／待驗方向：** 哭於鴨子做人電影卻不承認是生活反差，裂革不是可讀記憶材料；不必每次失敗反而成美物。 一起看正經片名爛電影或只等樣片，不把她每次當正解裁決者；醜件可一直不漂亮。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/21-%E9%8D%8A%E9%87%91%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L181-L217)；獨立回查甲 L181–216、251–263、568，乙 L181–216、251–263、568（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 21:2｜方尾（小戲院放映員）

- **原文人物與具體生活：** 蜃頰裔放映員、亮藍圍巾、票根、活體頰膜；認真看片慢語速、平時誇強、面生未必外向。 殼球右向反手偏科、旅行紀錄片卻怕遠行，舊花瓶牙刷杯、父修歪椅、冰品夕陽、想拍戲院但可只拍白狗。
- **原有聲音、反應與故事入口：** 講故事故意帶偏再接回，會自笑逞強，談影片慢；被問薄膜鍊飾品時反諷。 小戲院放映，殼球業餘右反手，保留父修歪椅；電影鼻頭海報既有兩人交情。
- **整合判斷／待驗方向：** 不會鍊金也拒身體作材，電影非所有話題；面對想家者問毯子而非說教。 殼球真的輸、看片、看白狗；安慰可具體問毯子、不上人生課。與若棠同愛電影但職業與態度不同。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/21-%E9%8D%8A%E9%87%91%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L218-L264)；獨立回查甲 L218–247、251–263、568，乙 L218–263、568（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 若棠只對樣品收束有耐性、旅行愛爛海報與看哭的鴨片；方尾普通放映員、逞強球技怕遠行（L183–263）。由海報黏黑塊相識而各自生活，兩人可認真談票根。保留非活體材料界線，不反覆「醜作品翻紅」。

### 22 魔法學院

#### 22:1｜周青霓（修器攤主）

- **原文人物與具體生活：** 人類修器攤主、厚髮銅夾、花手套樣品，直接示範、嫌只說抽象尺寸，擅短接與實支撐。 老電影、撕半戲票、怕悲劇主角做蠢事；借工具忘名字，歸還請冰，少買新衣，想和友完整看戲。
- **原有聲音、反應與故事入口：** 直接示範、對尺寸模糊者不耐，觀戲握拳；嘴硬說看戲為檢查螺絲。 修普通器座與皮箱輪、鍋把；退瓣戲票根、和朋友看完電影的願望。
- **整合判斷／待驗方向：** 不承認戲迷卻存票，對醜兒童作品好心；不把魔法當萬能修器或一律冷酷毒舌。 可以觀戲不解說，還工具請冰，也能接受有限短瓣；不要凡事用魔法修好，與26修實器不同。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/22-%E9%AD%94%E6%B3%95%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L150-L162)；獨立回查甲 L150–161、171、485、491，乙 L150–161、171、485、491（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 22:2｜阿湯（冰品車主人兼野地速寫者）

- **原文人物與具體生活：** 男性三掌蜥冰車速寫者，乳白額角、紅鼻眼鏡反而看不清，甜嘴慢半拍、拒免費加料。 畫馬鈴薯樣魚人、想辦不太像畫展、厭冷晨、陪誤車者坐湖邊；失敗果汁器改用手壓。
- **原有聲音、反應與故事入口：** 嘴甜卻不免費加料，慢半拍補關鍵話，會以額角頂冰桶展示普通生活。 柳岸冰車與馬鈴薯速寫，擠果汁失敗改用普通壓器、陪錯過末班車者聊天。
- **整合判斷／待驗方向：** 不一定使用魔法，畫不似也不求證明藝術才華；不把三掌身分當折扣或能力數值。 私人畫展候選可以無人喜愛，不要玩家幫他證明不太像的藝術價值；不以外形揣定優惠。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/22-%E9%AD%94%E6%B3%95%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L163-L172)；獨立回查甲 L163–171、485、491，乙 L163–171、485、491（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 青霓修器時直接、私心想不中斷看老電影；阿湯冰品攤主喜歡不太像的速寫、也用普通榨壓具（L152–171）。鄰居看露天短片熟識，借還工具、休閒非同工。保留不必靠法瓣、無限材料或新能力。

### 23 建築學院

#### 23:1｜秦有簷（門牌及室外展掛設計作坊主人）

- **原文人物與具體生活：** 人類門牌展掛工坊主，缺角紅帽簷、空門牌圈，商業頭腦與搞趣味少賺錢並存，難直安慰。 泡芙、猜誰晚起、醜公仔、屋頂看夜；想不寫店名卻令人想老店的牌。
- **原有聲音、反應與故事入口：** 隨口吐槽，安慰卻留一塊舊牌，裝反先辯後門版；可做沒寫字的未完成牌。 做小店門牌與室外展掛，欲為老店做無名回憶牌；買泡芙、醜公仔及街坊遊戲。
- **整合判斷／待驗方向：** 會裝反方向開玩笑也會默留將拆牌，不是學院建物全能修理人；不總用「裝錯後成功」結尾。 可吃點心、猜誰起晚、退貨仍各執一詞；不必每次用尺寸解說或把醜牌得獎。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/23-%E5%BB%BA%E7%AF%89%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L256-L274)；獨立回查甲 L256–273、293–300、674，乙 L256–273、293–300、674（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 23:2｜沙小澄（寄放處夜班值班員）

- **原文人物與具體生活：** 潮耳裔夜班寄放處值班，兩耳異尺寸布套、橢圓硬殼包，善記提袋鳥數卻忘吃飯，怕高。 怪布旗私人接龍、紙偶戲看至人散、小演出、碗海玉米草照片，厭劇透。
- **原有聲音、反應與故事入口：** 對不喜的紙偶直說，喜歡就坐到散場；秦先講她再補但也有自己的話題，忘晚餐。 夜間寄放處、偶拍曬白形體、怪布旗及私下紙偶演出；玉米草地照片。
- **整合判斷／待驗方向：** 職能保管非電影放映或歷史保存；紙偶不需每次趣味高，喜歡不等於溫柔；與秦可爭不必和解。 單獨看旗、等吃便當、不要劇透；不是放映者、考古者或保管玩家資產。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/23-%E5%BB%BA%E7%AF%89%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L275-L301)；獨立回查甲 L275–300、674、693、710，乙 L275–300、674、693（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 秦有簷門牌與夜市醜公仔、願保普通舊門牌；小澄寄放值班及怪布旗紙偶，討厭被劇透（L258–300）。秦忘領門牌而熟，兩人不固定先吐槽後接梗。寄放不變遊戲倉庫且紙偶不是生命。

### 24 異界學院

#### 24:1｜田珊（二手桌遊及舊電影票攤主）

- **原文人物與具體生活：** 人類乾側舊桌遊電影票攤主，歪銅匙耳飾、黃外套，快語比喻，記電影末句卻忘鑰匙。 帶茶圓墊去灘、拍普通狗尷尬照，想無奇觀展，愛蠢劇情好配角。
- **原有聲音、反應與故事入口：** 很快生活化比喻，先吃飽再看白邊；討厭拿普通店物試傳聞。 乾側二手桌遊電影票、記電影末句忘鑰匙；24故事背景誤名雙界樣件、想拍整齊照片（魚追細礫，聚最齊的是來討食物的小獸）、誤認舊件為紀念品。
- **整合判斷／待驗方向：** 住奇幻界面反喜普通，厭把商品拿試傳聞，不每次擔任異界導覽或圖像採集任務。 普通狗尷尬照、不想要奇觀的展覽、小桌遊缺規則亦可不補；不過度講異界本質。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/24-%E7%95%B0%E7%95%8C%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L146-L153)；獨立回查甲 L146–152、164–176、189、202、215、470，乙 L146–152、164–176、189、202、215、470（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 24:2｜樊寬（岸口搬收、回流架檢查）

- **原文人物與具體生活：** 環腹客岸口搬收回流檢查，實環六足三腕臂、橙黃襯環；安靜小氣對帽價大方，嫌被要求套足表演。 舊帽、自己戴不了的黑帽用腕舉、看片尾時誰留下、輸牌散步。
- **原有聲音、反應與故事入口：** 安靜一兩句，小氣卻買帽大方，不願演遠親六帽套足；原對話田珊錯認內外伸出的肢體，他指出是腳，流向變先觀察。 環腹客岸口搬收、局部回流架及舊帽，24A改錯來源標示、24D見空托座。
- **整合判斷／待驗方向：** 同物種遠親趣事不代表自己技能；乾側依相容環境，不能任意脫離玄湯；可只看片或挑帽。 一起看字幕、買帽、輸牌，不要求他表演族形，無需替田珊解題。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/24-%E7%95%B0%E7%95%8C%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L154-L177)；獨立回查甲 L154–160、164–176、189、215、470，乙 L154–176、189、215、470（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 田珊保存電影最後一句、卻忘收攤鑰匙；樊寬重帽子而方向不在意，觀看片尾誰留場（L148–176）。跨介質街坊多年、依真相容裝置；不以普通交流補新交通或統一種族，狗尷尬照可獨立、不必研究界衣。

### 25 資訊學院

#### 25:1｜唐映秋（坡車修補攤主人）

- **原文人物與具體生活：** 人類坡車修補接架，魚形扳柄、橘補布、護膝，直響不代決，嫌花俏偏裝四色魚鰭。 桌邊彈珠、花生舊珠、鹽漬果、木魚玩具、斜坡轉彎，曾被拱變魔術紙花卡護膝但非長期嗜好。
- **原有聲音、反應與故事入口：** 直而響，不替人決定，對花俏裝法皺眉自己偏愛魚鰭；失誤非長期魔術嗜好。 修坡車、真接架，魚鰭車及桌邊彈珠，早年大型展演後自選普通修車，偶然紙花卡護膝。
- **整合判斷／待驗方向：** 曾拒大型展演想修坡車，不需證明有前途；興趣非資訊嗜好，更不給玩家通訊交通技能。 焦餅與彈珠、普通車也值得過一日；不必證明早年轉業「有用」，不固定和米洛開罵。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/25-%E8%B3%87%E8%A8%8A%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L186-L195)；獨立回查甲 L186–194、206–234、755、769、784，乙 L186–194、206–234、755、769（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 25:2｜闕米洛（木模型、拓樣及插圖家居圖牌製作）

- **原文人物與具體生活：** 窄鰭裔木模型拓樣家居圖牌，黃大圍巾、粗細異木耳掛、重漂亮輪廓比例，回家才想起笑點。 柑橘醃蘿蔔、紅葉菜、巨大無用帽、微桌大鍋模型、帶食物直接敲朋友門。
- **原有聲音、反應與故事入口：** 回家才想起笑點笑撞桌，對到家杯訊件晚回不以為意，討厭被解讀作品為心事。 木製小模、圖牌、醃蘿蔔及窗紅葉菜、超大帽及小桌巨鍋模型。
- **整合判斷／待驗方向：** 不固定要到家杯準時回件，也不允人解讀作品心事；模型誇張不等同記錄失真或監控能力。 直接敲門、分菜、野餐；不能靠地方資訊法則代分析人心，不每次替映秋提醒錯誤。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/25-%E8%B3%87%E8%A8%8A%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L196-L235)；獨立回查甲 L196–202、206–234、755、784，乙 L196–234、755（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 映秋喜愛金魚坡車與桌邊彈珠，米洛認真外形、醃蘿蔔與大帽（L188–234）。坡車趣味展示認識、彼此技能不等全域訊息；一次變魔術不是長期嗜好，保留05/11舊修訂，交情不強制場景。

### 26 教育學院

#### 26:1｜林冬匙（烤麵糰店晚班櫃台兼二手說明圖攤主）

- **原文人物與具體生活：** 人類烤麵糰晚班兼二手說明圖，莓紫圍裙、逆彎木匙，定價直白、厭問可摸門把，對孩子醜紙偶耐心。 四人桌戲一椅置物、拙劣紙鳥徽章、想漂亮未必要實用的杯托、怕玻璃罐接雨、想準時晚餐。
- **原有聲音、反應與故事入口：** 價格直白，孩子醜紙偶耐心，對明知把手不是門把的人等拉完才吐槽。 麵糰店晚班、二手說明圖、醜紙鳥徽章、桌戲置物椅，原有26故事背景的紙偶接球短劇評論。
- **整合判斷／待驗方向：** 教育院居民不是教師，不讓說明圖自動變教訓；私下可只談小物、吃飯，添階紙偶非生命。 玩桌遊、找漂亮無用杯托、下班吃飯；不是教師或演示能力的固定導遊。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/26-%E6%95%99%E8%82%B2%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L155-L164)；獨立回查甲 L155–163、176、184，乙 L155–163、176、184（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 26:2｜裘望浦（長凳及公共小器具試用修整工）

- **原文人物與具體生活：** 彎殼裔長凳公共器具試用修整，赭甲白緣軟扇鰭、腳布套、短木柄，慢吞吞冷笑話，工作拒不合件。 養小腹足獸、陶瓷小鳥、電影，厭被問親戚或民俗紀念照，想側躺看江的凳卻愛普通木凳。
- **原有聲音、反應與故事入口：** 慢吞、冷短笑話，試件不合會退回；不喜被拍紀念照，厭被問電影獸是否親戚。 修長凳與公共小件、普通小腹足獸、陶瓷小鳥與電影，喜窄長凳看江但也愛普通凳。
- **整合判斷／待驗方向：** 安全工作曾誤凸石為支點，也非操岩高手；生活中可以堅持不拍照、不求玩家修好想要的椅。 等椅、看鳥、普通側躺，不必每次由他修物或與冬匙爭論拆留；不命令岩石生架。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/26-%E6%95%99%E8%82%B2%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L165-L177)；獨立回查甲 L165–176，乙 L165–176（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 冬匙二手說明圖及麵糰櫃台不當教師，望浦修凳靈巧且愛陶小鳥與電影（L157–176）。長期街坊互相訂烤餅與借托架，教學不是唯一互動；添階法則不等當場複製能力。

### 27 工藝學院

#### 27:1｜沈春枝（小型器物工藝者）

- **原文人物與具體生活：** 人類小器物工藝者，雙銅簪似蝦鳥、墨綠袖黃花、推眼鏡忘位置，端莊固執審美又可玩怪件。 武俠小說、想超醜扇柄俠客、鳥偷芝麻餅卻留巢、想送友近看層紋耳飾（友身分留白）。
- **原有聲音、反應與故事入口：** 對接面先轉方向，能承認不知道原本做鳥，不要求客人尊崇作品；生氣不一定毒舌。 百孔庭工藝、兩層細亮耳飾待送未命名老友，武俠小說及鳥偷芝麻餅。
- **整合判斷／待驗方向：** 技術與個人喜好分立，不把旅客當學徒或裁定審美；禮物不需感動大結局。 看武俠、找眼鏡、看鳥巢、單純選杯；不要求審美歧見以理解藝術收束，無材料發放。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/27-%E5%B7%A5%E8%97%9D%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L274-L293)；獨立回查甲 L274–292、320–331、488，乙 L274–292、320–331、488（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 27:2｜竇尾（二手小說及小吃共桌店主）

- **原文人物與具體生活：** 鹿耳尾生族二手小說與小吃共桌店主，真尾敏感、小木翹尾飾、末扣錯；看重用物姿勢而非精工。 水鳥、木頭似臉放原處、滑稽戲、大耳試帽、閱讀、留不舒服椅供笑、憶海岸雨。
- **原有聲音、反應與故事入口：** 懶散卻珍奇物興奮，面對貴雕花反問尾巴難道便宜；讀錯人物會坦陳白生氣。 二手小說共桌小店、看水鳥與怪座具，真尾巴敏感；木魚假尾景及浮邊小燈相處。
- **整合判斷／待驗方向：** 實用追求非排斥無用物；尾巴不是固定笑具，可只為小說人物氣錯幾天。 讀書、挑適合椅子、看大雨不一定談工藝；不能將奇物用途全變成成功價值，無收藏系統。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/27-%E5%B7%A5%E8%97%9D%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L294-L332)；獨立回查甲 L294–316、320–331、488，乙 L294–331、488（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 春枝重真接面有固執審美，愛武俠兼捨不得鳥巢；竇尾改不好坐的椅子、二手小說共桌與私人帽子（L276–331）。舊識、讀小說或借燈找門即可，不讓所有事件成工藝評量，也不把未知老朋友指定身份。

### 28 歷史學院

#### 28:1｜彭映河（地方小刊物、舊物影像整理及拓樣）

- **原文人物與具體生活：** 人類地方小刊物及舊物影像拓樣，異色鏡腳、梳髮夾，話少觀察準卻不愛給完整答案、錯猜會笑。 奇門照片、無特色商店、桌上球、過量便條紙、想低人氣城市散步刊，逛海岸拍鳥。
- **原有聲音、反應與故事入口：** 短停頓、不把答案講完，猜錯會大笑，對過度自信和重問年代沒耐心；不把照片美等於史實。 地方刊物、舊物影像拓樣，印反城照兩右把、願做不紅散步刊；下班也愛門、桌球。
- **整合判斷／待驗方向：** 記錄今日不等於過去真相，愛錯印照片及圖反差；不把她永遠當歷史解答人，訪談可只問豆漿。 買豆漿、拍普通門、整理無價值插圖，刊物不紅照樣成立；非所有傳聞必須求真。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/28-%E6%AD%B7%E5%8F%B2%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L163-L180)；獨立回查甲 L163–179、198、448、450，乙 L163–179、198–207、448–450（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 28:2｜阿拓（普通座具及民生樣架製作）

- **原文人物與具體生活：** 角盤裔民生樣架座具製作者，兩扁角、窄橘帽掛一角，熱衷試坐、大方自尊，愛作品但直接鋸不適處。 重口味魚湯、吃冰、不合理房舍、家中保留不舒適紀念椅；想與遠海友靜坐不談話不辦展。
- **原有聲音、反應與故事入口：** 得意也用無氣勢話，直接鋸掉不好用部分，盼不擋路，椅被魚湯店放鍋尷尬。 普通民生樣架座具、量錯店門、保留不舒適紀念椅；28故事中的現代接力推板非重返古代。
- **整合判斷／待驗方向：** 復刻求好坐不必追舊貌；椅被店用擱鍋可接受而不是改作證明事件。 靜坐海邊、喝濃魚湯；不每次嘲古人或把歷史題改成修椅，無歷史重播。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/28-%E6%AD%B7%E5%8F%B2%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L181-L208)；獨立回查甲 L181–205、217、450，乙 L181–207、217、450（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 映河關注影像痕跡與市集照片、願做不紅刊物；阿拓重身形試坐、喜歡口味濃魚湯也保不舒服紀念椅（L165–207）。舊識互查現代模型但不重演客觀歷史；紅椅被魚湯店拿去擱鍋可留下不解決，不必找回。

### 29 語言學院

#### 29:1｜蔡阿宜（大件寄送工作者）

- **原文人物與具體生活：** 人類大件寄送工，紅褐短外套、彩夾袋、手心記事，直膽先答應搬後悔，馱獸繞物經驗。 烤鹽草魚、船員下棋耍賴、等連續劇冷門感情戲三下午，想海洋魚宴，留下軟空卷給馱獸睡。
- **原有聲音、反應與故事入口：** 快直反應大但偶沉默，先放明顯急事；被請代說抱歉仍容許當事人不去。 大件寄送、馱獸及誤送賀詞地址變門牌，愛連續劇感情戲、下棋與烤魚、外掛布；舊短牌種子。
- **整合判斷／待驗方向：** 厭長句卻愛拖戲，不是語言學家；可不替人傳道歉、也可無話講，不新增交通或寵物。 看馱獸睡覺、等感情戲、去吃魚，不必做翻譯或強制教語言；喜好旅遊非隊友。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/29-%E8%AA%9E%E8%A8%80%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L209-L221)；獨立回查甲 L209–220、237–239、297、460，乙 L209–220、237–239、297、460（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 29:2｜圓生（形貌工匠兼修牌師）

- **原文人物與具體生活：** 翅裔形貌工匠修牌，淡杏短翼、左臂翻片架，安靜非溫柔，厭重複示範又能對細物做到天黑。 醜無用失敗件收藏、做甜食常錯鹽、記遠友左手動作、拒不喜物。
- **原有聲音、反應與故事入口：** 輕乾脆短句、熟了囉嗦，常直接拒絕；三天修整後原物不動亦接受。 私人工坊修牌、滿房失敗品、做錯甜食、遠友動作不解；八片葉子與舊店未證牌種子。
- **整合判斷／待驗方向：** 不因翅動可作普遍暗號，無心靈判讀；作品可以三天不改仍滿意，無需成功或玩家完成送禮。 可以吃甜食、不理解牌原意、不讓每件作品都證明價值；不自動翻譯或讀心。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/29-%E8%AA%9E%E8%A8%80%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L222-L240)；獨立回查甲 L222–233、237–239、276、297，乙 L222–239、276、297、460（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 阿宜快直能搬巨卷、想看感情戲吃魚，圓生話輕短愛做甜食卻鹽錯（L211–239）。多年鄰居互搬運修牌，不用語言學解說或強制道歉；他人的手勢不能泛化世界語義，也不補多年不見朋友身份。

### 30 法律學院

#### 30:1｜陳阿滿（找漏洞代寫接案、廢約封箱販子）

- **原文人物與具體生活：** 人類找漏洞代寫兼廢約箱販，異長袖西裝、咬筆盤髮、免責章，嘴快心軟精算，手卻笨封條歪。 存錢想無畫線鐵皮屋睡到飽、盲拍神秘箱賠光、雞排、替喀噠買熱茶。
- **原有聲音、反應與故事入口：** 快市井抓語病、畫對話範圍而非吼，嘴快心軟手笨；章亂蓋不當任意免責能力。 漏洞代寫、廢箱夜市盲拍、三百箱爛約定與合不攏箱子；渴望沒紅線荒地卻存不住錢。
- **整合判斷／待驗方向：** 精於語病不等於讀心或任意消約，I-A依公開約定實際行為；周二全城停火D-A非玩家任意技能。 可吃蘿蔔糕、盲拍失敗、想懶睡；勿每次用漏洞幫玩家或固定強辯，I-A按公開約定及實際行為。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/30-%E6%B3%95%E5%BE%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L161-L175)；獨立回查甲 L161–174、193–215、241、789，乙 L161–174、193–215、241、789（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 30:2｜喀噠（代管處夜間巡查、場地維護）

- **原文人物與具體生活：** 無性別契約偶，紅線銅釘、翻頁臉、背兩呼吸箱；夜巡表面規矩硬，實護短愛熱鬧、會翻退件裝死。 乾河看魚泡、收尷尬廢封存物、好奇零號白匣卻裝公事、怕紙受潮拒摸背箱。
- **原有聲音、反應與故事入口：** 簡短固執冷幽默，拒答翻退件面，實際護短且好奇，受潮關節會卡。 自主契約偶、代管夜巡與白天看魚、零號白匣未知、收尷尬封物；破箱子背景。
- **整合判斷／待驗方向：** 自主生命不等於契約規則本身，白匣未解；關節受潮是實體生活，不每次要阿滿搞砸他處理。 休息曬太陽、收小物、等白匣仍未知；不是法律裁判或只盯阿滿，不以D-A改戰鬥系統。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/30-%E6%B3%95%E5%BE%8B%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L176-L218)；獨立回查甲 L176–189、193–215、241、789，乙 L176–215、241、789（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 阿滿精明愛抓語病但盲拍失財，喀噠嘴硬護短、怕潮濕與白匣未知（L163–215）。債務與代管而成損友，有既有三年前300箱約定；出言不是真讀心，D-A四類都停攻，非攻擊仍可。白匣不設定答案、免責印章不成玩家技能。

### 31 經濟學院

#### 31:1｜莊阿秤（撈物與冷門翻紅攤主、屋頂調平臨工）

- **原文人物與具體生活：** 人類撈物冷門翻紅攤、調平臨工，苔刮刀髮簪、多口袋砝碼，精明熱心、念盤要留尾巴。 清盤夜會換上亮橘禮服出門吹風（原衣櫃三套），盲盒大會、撿漂亮舊壺破器致自己客廳歪。
- **原有聲音、反應與故事入口：** 市場俐落熱心、算欠幾分力，還盤洗太乾淨反皺眉；自己撿東西害屋歪。 撈物與屋頂調平、盲盒舊壺，三套不幹活禮服；31N冷清轉角休息椅、31D辨殘秤。
- **整合判斷／待驗方向：** 工作能調平卻自己囤物，熱心有成本不是每次都算財；不把滯銷翻紅強成每條故事結局。 清盤夜吹風、泡茶或撈不到寶，不每回冷門翻紅。I-A特定賴帳意圖非跨人心術。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/31-%E7%B6%93%E6%BF%9F%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L105-L112)；獨立回查甲 L105–111、123–141、163–167、180、784，乙 L105–111、123–141、163–167、180、784（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 31:2｜盧小餘（代排隊淋雨等外包攤主、波動記錄）

- **原文人物與具體生活：** 河獺裔代排淋雨聽抱怨、稀缺峰記錄，扁尾巴拍地、期票沙漏，懶散冷吐槽坦承預測錯。 稀色無用牆漆、誇張領巾、半夜發呆與霧氣泡對瞪、認真量條紋襪行情。
- **原有聲音、反應與故事入口：** 年輕懶散冷吐槽，坦白猜反，尾巴拍地；邊際效用語彙可以保留但不固定口頭禪。 代排／淋雨／聽抱怨，稀缺峰預測如擲硬幣，愛冷門牆漆領巾與橋頭發呆。
- **整合判斷／待驗方向：** 不把邊際效用口頭禪當全部人格；橋針對特定債務賴帳意圖，不是普遍測謊，不預言山波。 跟熟人留熱湯與沉默，不要把每次活動變投資、市場翻盤、預測靈驗；H08-2力量與表演待第08。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/31-%E7%B6%93%E6%BF%9F%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L113-L142)；獨立回查甲 L113–119、123–141、167、784，乙 L113–141、167、784（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 阿秤市場俐落愛囤舊器亦愛漂亮橘禮服；小餘懶散、預測稀缺峰常錯、買稀有色無用物（L107–141）。河上下游熟友互留湯或麵條；信用波動不等人格，橋I-A只限當前特定債務賴帳意圖、不推全校讀心。

### 32 音樂學院

#### 32:1｜溫岑（聲音記錄工作者）

- **原文人物與具體生活：** 人類聲音記錄者、醜聲展客，暗藍短外套橘褲歪圍巾，愛隆重命名小物、厭假裝懂曲。 滑雪因不用聊天、驚悚小說、熱奶茶、漂亮無用杯、怕洗頭忘毛巾；不社交時藏半天。
- **原有聲音、反應與故事入口：** 興趣給小物隆重名稱，忽略方向，自己有意躲安靜處，買破杯被問價格迴避。 聲音記錄及醜聲展、深谷長音保留未知，32故事舊畫誤認與失敗謝幕；滑雪為免聊天。
- **整合判斷／待驗方向：** 愛奇聲也愛安靜，不能每次都長篇音樂解說或展示新奇聲響；深谷長音不必解。 從雪景、驚悚小說及熱奶茶延伸，不用聲音來驗收或反覆拿醜聲做得獎轉折。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/32-%E9%9F%B3%E6%A8%82%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L148-L170)；獨立回查甲 L148–169、192–214、257、278、501，乙 L148–169、192–214、257、278、501（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 32:2｜白塔（樂器及陶木器修理攤主）

- **原文人物與具體生活：** 男性兔耳裔樂器陶木器修攤，長耳一尖折、紅圍裙，震動敏感厭敲碗、嘴嫌熟人卻免費修。 短耳兔木雕、烤栗子、靜雪、無好結局故事。
- **原有聲音、反應與故事入口：** 聲響敏感而厭敲碗，抱怨熟人仍會免費修；警覺接下別人的窗，亦會拉人摸有趣桌。 樂器與普通陶木修理、短耳兔雕、烤栗子；把吱叫壞窗修安靜而邀參展，實際欣賞沒有好結局。
- **整合判斷／待驗方向：** 音樂院不愛全部聲音，偏好不美滿故事是維持語氣及收尾差異的資源，不做溫岑永遠的吐槽旁白。 安靜雪景與不快樂的故事可成立，保留不喜聲音的一面；無需總扮溫岑的冷靜助手。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/32-%E9%9F%B3%E6%A8%82%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L171-L215)；獨立回查甲 L171–188、192–214、257、278、501，乙 L171–214、257、278、488、501（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 溫岑愛醜聲卻滑雪求不用說話，白塔敏震討厭敲碗、刻短耳兔愛無好結局（L150–214）。醜窗修無聲仍獲邀展，但不必每場重複意外成功。兩人可能交換角色或無聲吃栗子，事件可不解說音樂。

### 33 美術學院

#### 33:1｜謝大白（物業補漆工兼定彩粉外送）

- **原文人物與具體生活：** 人類物業補漆／定彩粉外送，褪灰圍裙、刮刀粉撲、左臉亮白斑，務實懶散，試筆觸先敲兩下。 全白牆一刀賽常刮歪、分不清近白色、忘拍粉舉框定格躲債、滷肉飯布丁。
- **原有聲音、反應與故事入口：** 台灣街頭師傅冷幽默，厭藝術流派問話，忘拍粉時把褪色說成漸層。 物業補漆與定彩粉外送、一刀全白牆、試筆觸與躲債；33A留白刮刀。
- **整合判斷／待驗方向：** 職業看顏色卻分色差，把生活困擾由材質引出；免每次躲債或褪色哏，不把人當可任意塗改。 看一刀刮歪、吃布丁、躲進框但不必每次被拆穿；不要成為永恆的專業出糗角色。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/33-%E7%BE%8E%E8%A1%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L128-L135)；獨立回查甲 L128–134、146–165、176–180、737–738，乙 L128–134、146–165、176–180、737–738（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 33:2｜蘇釉（定彩粉研磨師兼墨灘拾遺）

- **原文人物與具體生活：** 釉陶裔研磨拾遺，素瓷、彩光髮、玻璃瓶刮片，慢語冷面重留白，舉框避囉嗦。 廢彩泥醜杯泡烏龍、刮墨攏葉解壓、錯視巷路癡怕乾刷風。
- **原有聲音、反應與故事入口：** 慢條斯理冷面吐槽，以木框拒長話，方向感差怕乾刷風；對同伴也提醒蓋布丁。 定彩粉研磨、墨灘拾遺、廢彩泥陶杯烏龍，33N失敗粉的生活素材。
- **整合判斷／待驗方向：** 兩人都舉框但大白為躲債，蘇釉是拒談；路癡不能反覆等救援，亦非雕塑靜物。 刮落葉、泡茶、買蛋餅，不總教材料轉化或專門幫大白收尾；H08-1跨院陰影光紋保留待查。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/33-%E7%BE%8E%E8%A1%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L136-L168)；獨立回查甲 L136–142、146–165、189–193、737–738，乙 L136–165、189–193、738（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 大白補漆工怕材質錯置，蘇釉磨粉慢條冷幽默、用框假裝風景逃長話（L130–165）。供貨與街坊留白默契，二人大範圍材料不等玩家變形或無限採料；別把躲催債、迷路、吐槽寫成固定唯一笑點。

### 34 文學學院

#### 34:1｜許穿雨（連載小說及旅行小報作者）

- **原文人物與具體生活：** 人類小說旅行報作家，深紅大衣短鉛筆，說話急愛插嘴誇大，寫作耐坐捨不得刪句，曾報章更正。 二手球衣、撞球贏得意輸稱沒熱身、怕吃飯取材、想水邊炸花枝小店不接稿；普通旅館窗集滯銷。
- **原有聲音、反應與故事入口：** 急言插話、喜誇大，卻能安靜持續寫作；照片有手指擋住便不算。 連載小說旅行小報、三部暢銷及不暢銷窗景短文；爛尾館字釘背景、曾過度渲染梁鹿抽筋並更正。
- **整合判斷／待驗方向：** 可以創作失敗不翻紅、也會自我修正，人物故事不應總把小事昇華成悲壯小說。 撞球、炸花枝店想法、單純吃飯而不取材；錯文的更正不預設梁鹿必和解。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/34-%E6%96%87%E5%AD%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L159-L178)；獨立回查甲 L159–177、198–211、221、366，乙 L159–177、198–211、221、366（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 34:2｜梁鹿（短程渡船划手）

- **原文人物與具體生活：** 鹿角裔渡船手，左整角右分杈、橙毛巾，水上俐落平時少話，談比賽船廣播轉多話、拒悲壯人生。 游泳、無厘頭廣播、破耳海豹獎品、笨拙房屋小畫冊、開心冷河遠遊、拍照似證件照。
- **原有聲音、反應與故事入口：** 少說話但談船、比賽話變多，喜口述倒楣事，厭被寫成悲壯人物；照片角當鷹。 渡船划手、游泳、缺耳海豹玩偶、廣播節目與拙劣圖冊；34B雨線不背詩。
- **整合判斷／待驗方向：** 不自願被人書寫悲情，非冷酷船夫或落難者；拍到角趣事可少用，聊天也能無人追結局。 吃飯、游泳、看河、不提稿；允許拒給許素材，不須感動或新和解。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/34-%E6%96%87%E5%AD%B8%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L179-L212)；獨立回查甲 L179–194、198–211、236、366，乙 L179–211、236–243、366（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 許穿雨擅誇張採訪卻討厭處處取材，梁鹿划船游泳而不愛別人安排悲壯人生（L161–211）。報紙抽筋誤報已更正，仍可能有不信任或不再追問；不是固定和解。假想岩鷹其實自己角，是與06袖尾相近笑型而非人物同質。

### 35 表演學院

#### 35:1｜莊阿芒（場務兼短期劇團接場協作者）

- **原文人物與具體生活：** 人類場務接場，芒果短髮、斜扣背心、單剪袖；急、喜大聲勢小目的，討厭站旁指揮不做。 黑溪曬鞋吃酸梅、怪道具換聊天、約展可早到、想短戲易收卻忍不住多板。
- **原有聲音、反應與故事入口：** 急到未完成當過去式，會臨時多添板；對別人拒邀能接受，並非每次硬拉人。 場務臨時接場，宏大景板只端仙草、曬鞋酸梅、想極短易收拾的戲；非自主偶僅有限工作。
- **整合判斷／待驗方向：** 熟專長非操控他人，能說不也接受拒絕；不用每次惹麻煩或失敗後獲驚奇用途。 看戲失敗就墊鞋、曬太陽、先到約會；不固定成任務分派NPC或每次請六口救。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/35-%E8%A1%A8%E6%BC%94%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L242-L260)；獨立回查甲 L242–259、280–289，乙 L242–259、280–289（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 35:2｜盧六口（烤魚小攤經營者、前搬景人）

- **原文人物與具體生活：** 長尾水陸居民、前搬景現烤魚攤，白尾尖、深紅圍裙，反應慢行動快、三天後提笑話、厭重香粉。 魚皮烤脆、替鳥撿魚骨、安靜獨坐，想飯後能坐攤；厭退休巨匠重出江湖。
- **原有聲音、反應與故事入口：** 慢半拍後動手俐落，隔三天吐槽，香粉來立刻退開；曾名角只答扛板左邊。 前搬景人如今烤魚，想餐後留座、痛恨重出江湖；照料附近鳥與短物接手。
- **整合判斷／待驗方向：** 喜好完成而非重返舞台，不必逼完成英雄轉折；尾巴只勾輕物非超能。 吃魚、久坐不說話，拒絕回劇團就結束；不讓退休人生必須再證明成功。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/35-%E8%A1%A8%E6%BC%94%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L261-L290)；獨立回查甲 L261–276、280–289，乙 L261–289（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 阿芒急場務、願試小東西越做越多、休假曬鞋；六口退搬景烤魚，動手俐落回話延後、不想重出江湖（L244–289）。曾共同搬景、無師徒；彼此能拒絕、不用重排巨戲；承場偶非自主生命，不能複製阿芒人格。

### 36 美食學院

#### 36:1｜沈米（小型食藝工作及旅行見聞整理）

- **原文人物與具體生活：** 人類前食材採訪現食藝及旅行整理，深紅花短衫布夾布袋，對陌生先聽，熟人囉唆也能自停，不裝吃過。 旅行好景忘物、旅行記偏普通食物、擅簡單餅乾、厭眾目下端華麗料理。
- **原有聲音、反應與故事入口：** 有點囉唆，生客先聽，坦白沒吃過，曝光沒帶對物愣住；不裝專家。 食材採訪旅行與小型食藝、收據旅行罐、旅行記常寫普通食材；36A與D民生日常的先後與收尾。
- **整合判斷／待驗方向：** 不追世界第一廚師，行旅可不是食譜，收據罐事件可只坐吃，能力背景不是供玩家餐點系統。 普通路上看景、聊紙封、安靜吃飯，別讓每件錯帶物發現新用途或料理皆治癒。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/36-%E7%BE%8E%E9%A3%9F%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L150-L156)；獨立回查甲 L150–155、170、175、193、359，乙 L150–155、170–175、193、359（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 36:2｜石小滿（舊書交換攤主）

- **原文人物與具體生活：** 女性岩靈、舊書交換攤，圓岩體赭紋黃帽墨藍包；好八卦愛顯擺活岩食性但承認猜錯，會留漫畫忘借誰。 偵探小說、自製怪事小冊（未證）、親友小石書籤不能亂碰，想寫自己也解不出的故事。
- **原有聲音、反應與故事入口：** 好八卦、顯擺卻承認猜錯，假問吃門牌但自備可食岩粒，注意他人界線。 舊書交換攤、偵探小說、未證怪事小冊，喜親友書籤石片；自主岩靈。
- **整合判斷／待驗方向：** 玩吃門牌但知道界線、帶可食岩粒，不能等同活岩或萬物吞食，勿主角解黑山真相。 寫一個自己也不知答案的謎、保留漫畫、分享夕陽；不當解讀活岩或黑山真相的權威。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/36-%E7%BE%8E%E9%A3%9F%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L157-L171)；獨立回查甲 L157–170、175、193、359，乙 L157–170、175、193、359（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 沈米食藝與旅行記忘取材料，石小滿岩靈舊書攤愛偵探與八卦、不自稱真相（L151–170）。相鄰如手足但未設定血緣，互留漫畫及見聞。不能給小滿任意吞物或玩家材料；可和沈米靜坐吃東西。

### 37 競技學院

#### 37:1｜蘇穗（遮陽用品店主）

- **原文人物與具體生活：** 陸生軟體女性遮陽店主，蛞蝓體兩雙短臂、芥黃披肩異色扣，爭第一生悶氣、嘴硬稱作品垃圾。 養花、粗俗鬧劇、買三盆卻只容一盆、試帽也野餐；想不扶不飛帽。
- **原有聲音、反應與故事入口：** 短促、自己先推測，輸了嘴硬說測帽，喜歡的作品稱垃圾；可以自己選擇不比。 遮陽用品、試帽、想不用扶的帽、養花粗俗鬧劇；37三能力原稿紅線、報時、旗方向素材。
- **整合判斷／待驗方向：** 有真好勝也可以自己不比，不以並砂解一切；不能每關靠玩家讓她贏或帽子飛笑點。 逛店、養花、喝甜湯，不固定比輸受嘲或變成教練；原有並砂限制保留。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/37-%E7%AB%B6%E6%8A%80%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L177-L192)；獨立回查甲 L177–191、210–212、220、233、246、587，乙 L177–191、210–212、220、233、246（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 37:2｜方承田（望臺觀察紀錄與修繕員）

- **原文人物與具體生活：** 人類望臺紀錄維修，老草帽、漆皮鞋、藍舊望遠鏡，淡語不亂下結論，故意輸棋省時間但認真時忘飯。 廉價風景畫舊框、涼茶攤、鞋穿錯路地、看巨獸比賽不愛自身參賽。
- **原有聲音、反應與故事入口：** 平淡理直氣壯、對沒看到的直接說不知道，棋可故意快輸回家也可忘吃飯。 望臺觀察維修、獸群逸聞、棋友與昂貴不合路漆皮鞋，37D方承田明說古坡往事沒有確定答案。
- **整合判斷／待驗方向：** 競技院非所有人愛贏，說不知道可坦然無須另揭謎，不能把每局棋變成智慧隱者故意讓。 看鳥、買舊畫、穿錯鞋、單純旁觀；不替玩家解所有比賽規則，更不總裁決蘇穗。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/37-%E7%AB%B6%E6%8A%80%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L193-L213)；獨立回查甲 L193–206、210–212、220、233、246、587，乙 L193–212、220、233、246、587（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 蘇穗冠軍心但可以不比、喜歡養花及鬧劇，承田可故意輸棋為早回家或真正投入（L179–212）。多年鄰居互修窗和包望遠鏡，非教練學生。不是永遠蘇輸、方吐槽；帽子與鞋的生活反差不需要賽事。

### 38 武術學院

#### 38:1｜麥秋澄（洗衣店收送工、袖補片老店共同經營者）

- **原文人物與具體生活：** 人類洗衣收送兼袖補片店主，灰髮、三夾帶、兩色補褲，慢熱好記性，厭日常被說修行，熟人求助會停。 舊報冷笑話、看水獸、想無武術高手四格漫畫卻無首笑點，不善水果、忘報紙塞哪批衣。
- **原有聲音、反應與故事入口：** 慢熱平淡、厭每事被稱修行，叫師父裝沒聽見，熟人求助願停下。 洗衣收送、袖補片店、舊報紙冷笑話及無武術高手四格漫畫；幕布誤送相識。
- **整合判斷／待驗方向：** 不因年長為宗師，不把搬床單變武功教學；漫畫可一直無第一個梗。 看水獸、吃錯晚餐、畫不出笑點也沒關係；不要以年齡或搬運技巧強制成宗師。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/38-%E6%AD%A6%E8%A1%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L198-L208)；獨立回查甲 L198–207、222–224、680，乙 L198–207、222–224、680（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 38:2｜柚小珊（舊電影放映設備租用窗口）

- **原文人物與具體生活：** 尾蹼裔放映設備巡迴租用窗口，暗青寬尾金紋、舊紙票扣，熱情快反應有主見，嫌力氣事找省力法。 不重要電影配角剪貼、半張過期海報當地毯、普通桌遊計較小規則、約人看爛片。
- **原有聲音、反應與故事入口：** 熱情反應快、很有主見又省力，電影式續集誇述日常，介意朋友亂改電影。 舊放映設備租用窗口、愛不重要配角剪貼與爛片；尾蹼裔普通生命。
- **整合判斷／待驗方向：** 喜電影不等於放映師或全能影像職人；尾部局部支點不替玩家供戰力，亦可用最省力方式拒忙。 約人看爛片、桌遊細則或遮陽幕，無需她教電影史或武術，尾巴不造成插隊權。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/38-%E6%AD%A6%E8%A1%93%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L209-L225)；獨立回查甲 L209–218、222–224、680，乙 L209–224、680（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 秋澄衣物收送不愛稱修行、蒐冷笑話漫畫未起稿；小珊租放映設備愛不重要配角與爛續集（L200–224）。混放映布而交集，自製漫畫與約片，不是影戲調度／放映員或武術宗師。可不播電影就拿普通布遮陽。

### 39 遺物學院

#### 39:1｜陳芋靛（二手家用小器材整修店主）

- **原文人物與具體生活：** 人類二手家用小物整修店，深靛髮、歪藍圍裙、木墊片、拇指油漆；乾脆按真承載，能丟壞成品。 芋頭料理、醜拼杯、拓便當盒標語、討厭葡萄乾，鬧脾氣垃圾桶蓋，想腳伸舒服長椅。
- **原有聲音、反應與故事入口：** 乾脆先問可用多久，不會因珍惜古董拒拆；修不好道歉且直接處理壞物。 二手日用器整修、真承載、磨損保留；芋頭、便當盒標語拓紙、醜拼接杯。
- **整合判斷／待驗方向：** 處理舊物不必每件保留、失敗可直接道歉淘汰；不鑑定終極古器或重建物件的秘密。 原稿已容許失敗不用神奇反轉；可以買芋頭、嫌葡萄乾、借去坐椅，勿當歷史鑑定導師。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/39-%E9%81%BA%E7%89%A9%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L137-L144)；獨立回查甲 L137–143、155，乙 L137–143、155（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 39:2｜祁大禾（戲院售票、放映設備及排座）

- **原文人物與具體生活：** 寬背鰭裔戲院售票、輪值設備排位，黃圓帽、破眼鏡銀飾、嘴像末日預告卻只講汽水。 自拍短喜劇、怕鼠、熱情拉朋友演卻對別人低成本電影沒耐性，嫌收道具仍珍惜紙箱車。
- **原有聲音、反應與故事入口：** 末世預告腔卻只說汽水，笑話拖太長，猜片輸不爽，怕老鼠；並非固定暖心人。 湖畔大鐘戲院售票、放映設備排座，私拍短喜劇；大雨未放映而分水果。
- **整合判斷／待驗方向：** 大雨沒電影就分享果子，不必變感人英雄，怕鼠與求恐怖喜劇反差；放映器材普通非回歷史聲。 短片真的沒演成、水鳥打斷、聊天，勿每次靠他講不明鐘聲或要芋靛收拾。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/39-%E9%81%BA%E7%89%A9%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L145-L156)；獨立回查甲 L145–155，乙 L145–155（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 芋靛重實際承力，醜杯、芋頭及便當標語；大禾售票放映排座、私拍短喜劇，怕鼠卻口氣誇張（L139–155）。借修座具熟識，沒看成片仍分果子，不把椅子當歷史回播或玩家道具。短片不一定有掌聲，芋靛不一定修好。

### 40 創世學院

#### 40:1｜邵茵（修鞋及布包改短店主）

- **原文人物與具體生活：** 人類修鞋布包店主，雙環髮結、眉尾疤、異高袋口、異色鞋，直稍毒、被誇不自在，重實用。 收藏不必要杯、甜甜圈使心情好、棒球，想休兩週看球未定場次。
- **原有聲音、反應與故事入口：** 普通街坊略毒，真被誇不自在；先翻背面查實用，反差是自己愛無用杯。 修鞋／包改短、借桌，收藏不必要杯、棒球、甜甜圈休假；40A使用角度、40B收屑、40D舊圖稿。
- **整合判斷／待驗方向：** 討厭無功能設計卻愛奇杯，兼容審美與使用；不總要她譴責造物或教玩家材料。 可以真的去看球，不一定跟小榭改造物或證明實用才有價值，不新增玩家外觀收藏。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/40-%E5%89%B5%E4%B8%96%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L183-L188)；獨立回查甲 L183–187、197–204、214、227、240、509，乙 L183–187、197–204、214、227、240、509（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

#### 40:2｜江小榭（展演道具技師）

- **原文人物與具體生活：** 羽耳族道具技師，長白灰羽耳束肩、白牌，安靜心不在焉，熱衷試件，喜歡時多話、不喜作品被說像鳥。 舊相機、拍山壁光線、偷偷拍忘收椅野餐團，想做老相館防反光罩。
- **原有聲音、反應與故事入口：** 平時慢，熱衷才講很久，不懂先懷疑自己說太怪，厭像鳥；真完成品會交付且未硬化可安全收束。 展演道具有限胚粒，舊相機拍野餐忘收椅，照相館防反光罩；40A盒底下沉演出、40B手形意外。
- **整合判斷／待驗方向：** 短命非生命胚粒造物，非造物神；私願不必玩家代辦完成，拍照不必導出秘密或戲劇性成功。 攝影、野餐、碎殼也可一事無成；造物必為有限非生命，勿每次把失敗造物寫成意外掌聲。
- **固定原文：** [第三章直接定位](https://github.com/franksky1207/wandao-stories/blob/3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e/world/academies/40-%E5%89%B5%E4%B8%96%E5%AD%B8%E9%99%A2/%E5%AE%8C%E6%95%B4%E5%89%B5%E4%BD%9C%E7%A8%BF.md#L189-L205)；獨立回查甲 L189–193、197–204、214、227、240、509，乙 L189–204、214、227、240、509（同院原稿，原始兩方的具體比較與相關細節見末附錄）。

**本院雙NPC整合判斷：** 邵茵修鞋改包，熱愛棒球與甜甜圈、喜歡不必要杯；小榭做有限短命展演道具，私拍沒收椅野餐團及普通人像（L185–204）。街坊、實用與形體可各自玩；不是設計者及造物、非生命胚粒不新增自主生命分類，H08-3續待。

## 6. 跨院人物比較：實質差異及量產風險

下列是主協調者直接回查正式NPC段落後的具體案例；院號、行號依§2固定來源。相似的職業、休閒、語氣或既有玩笑不等於人物相同。互相對照不代表已認識、不增加跨院固定關係，未來故事發展皆候選。沒有新增人物特徵或正式對話。

|比較|雙方原文證據及差異|後續可驗收的重複風險／保留方向|
|---|---|---|
|01 洛芙／02 羅小石／18 陶果（商品與話術）|01 L87–91 洛芙交易有時不可靠卻不能賣朋友所贈物；02 L145–149 小石仿品標「假貨，但漂亮」、話像做生意，會免錢；18 L185–196 陶果大名普通匙，明知無神力仍誠實說只能切布丁，關心握感。|不把商人一律寫為欺騙或好心免費。三方不同決定範圍，分辨交易是否可靠、珍惜朋友物、普通物宣傳，不建立正式交易系統。|
|02 許見月／07 程啟風／05 柯映璧／28 彭映河（地方觀察與記錄）|02 L135–141 星體實觀及坦白未知，恐怖片和醜窗花；07 L257–263 畫將散霧形或烤魚雲，不是預測；05 L218–228 真岩剖面與光影，愛推理、難聽歌；28 L165–169 當代相片、刊物錯圖與城市不紅轉角。|不能一律出現研究者「其實觀察錯了→提供玩家正解」，讓客觀星、主觀選景、地貌描繪、當代外跡有不同故事作用；未知史地不固化。|
|03 柯鈴／10 阿茸／33 蘇釉（定位、耳羽與方向）|03 L144–146 雨燕裔耳羽、快拍採砂卻死不認路癡，進慢巷尾音拖長；10 L119–121 絨耳方向感極佳，茶攤猜磨痕及代睏蛾餓意；33 L140–142 蘇釉慢條冷吐槽、錯視巷繞圈且怕乾刷。|路癡只有柯、蘇原載，阿茸是反例；迷路成因與人物反應不同，別讓兩人都同一句嘴硬藉口。|
|04 黎飛／14 陸秋眉、游小闊／17 阿辭／35 莊阿芒（舞臺與觀看）|04 L197–213 想無人笑的戲、特技真折路；14 L215–231 真布與夢框收放／茶攤觀眾留空白；17 L167–177 自主念獸轉職，排練與沒掌聲也能演；35 L244–259 接場工作、六片板太多、想少收拾。|研究者不讓所有演出人物都是搞笑或讓破戲意外成功。留無結局、觀眾和工作側、角色自選、不把承場偶視作生命。|
|04 白肚／13 屈沿（外地郵件）|04 L219–221 白肚收藏不值錢郵票、怕走長程折路，討價還價強勢；13 L227–236 屈沿寫字幕不愛表演，對郵戳印樣來源挑而非歷史；有自身生命、相容接觸。|同為郵政紙物但收藏價值與生活方向不同，不增加玩家收藏系統或直接建立兩人朋友。|
|05 彭春福／06 葉添海／07 夏無晴／08 高碗根（餐飲普通生活）|05 L198–204 早餐煎蛋漏蔥、熱衷唱歌；06 L214–215 安靜老廚要仙草普通、想不再半夜煮；07 L249–253 氣象曾研究但厭麵涼、希望聊別事；08 L173–176 麵鍋燈與加辣、愛牌局和武打片。|共同賣吃的但不固定「老闆冷吐槽專業問題」或每次玩家幫忙修店；可各自為歌曲、遠行顧客、私談、遊戲或吃飯本身出現。|
|06 烏岬／34 梁鹿（攝影誤認具體近似）|06 L223–226 認真海路攝影，把照片袖子線頭當海怪尾；34 L181–192 渡船人不善攝影，拍岩鷹其實自己的角。|同一「自體或衣物入鏡→他人揭穿」的笑點骨架非常接近；不是正典矛盾，也不刪掉兩原有片段。量產時尤其不要反覆沿用這個包袱，保留烏岬尊重不拍者及梁鹿游泳、抽筋報導等其他素材。|
|09 邱雅絃／13 賴圓姨／40 邵茵／22 周青霓（修補工）|09 L201–207 修傘與玩具外套、岸釣、怕暈船；13 L215–223 多身形相容握持、歇店玩模型火車；40 L185–187 鞋與袋背帶，愛看棒球；22 L152–154 普通器物兼有限法瓣，愛老電影半票。|共同職業不必改，故障物的物理用途、休閒偏好、語氣與意願各異，不每次以玩家修物證明價值。|
|11 簡佩芝／25 唐映秋（先前已校正的興趣）|11 L245、278 瓶蓋不喝汽水、無解說魔術；25 L190–194、224–234 魚鰭坡車與桌邊彈珠，紙花卡護膝只一次上台趣聞；私趣非長期魔術。|研究摘要不能把25的一次事件寫成固定嗜好，保留早期橫向校正。不把兩人都安排戲法大師，也不需強迫愛好獨一。|
|11 黎步冬／38 麥秋澄（漫畫及笑話）|11 L256–260 袜子阿公畫八十餘話仍沒找著，借凳攤想曬太陽；38 L201–207 蒐集冷笑話報紙，無武術高手四格想法尚卡第一笑點；洗衣不想被稱師父。|共同漫畫不等同已出版或共同合作。避免兩人每次都是以拙劣作品逗人，讓一位反覆創作、另一位收藏尚未成稿。|
|12 季蓬／19 游晚晴／21 林若棠／37 蘇穗（怪作品與評價）|12 L158–161 最廢植栽連霸卻想輸；19 L143–151 留白因睡著，客人喜歡，拍畫爛糕餅；21 L185–193 反而愛偏斜試材、故意傳醜照片；37 L181–191 盼贏卻可以選擇不比。|承05正式裁決，原素材各有原因與欲望；不要所有人都「原被嘲→玩家證明→認同自己」或一定翻紅，角色可以一直不喜歡作品或不想參加。|
|15 阮大環／26 裘望浦／28 阿拓／39 陳芋靛／27 竇尾（多體型座具）|15 L189–196 實材支架、寬顎體、彈珠怕冰；26 L167–169 彎殼裔公共器具修整、陶小鳥與側躺看江；28 L183–186 歷史現代樣架與舒服座具，保不好坐紀念椅；39 L139–143 二手舊器承面與磨損、醜杯；27 L296–300 尾巴敏感小吃店主、看人使用，不做精密造物。|不要都寫成同一「凳子太小→玩家改好→感謝」。身體接面、舊物保留、私趣、願望與藝術價值不同；可能坐不了就移開、原用途就是擱鍋、沒人修之。|
|15 阮大環／25 唐映秋（彈珠）|15 L191 常被孩子贏，偏慢推研究同洞不為勝；25 L192 喜愛桌邊繞障礙、輸怪花生色舊珠。|趣味動機不同，無需刪任何一方；別讓兩人每次同樣逞強或同一場主題關卡。|
|16 姚筱帆／31 莊阿秤、盧小餘／30 陳阿滿（生活選擇及談價）|16 L149–158 正常杯漏水先問實用，老電影；31 L109–119 漂流小物、稀缺色彩及錯估行情；30 L169–174 精算與語病、盲拍賠光。|命運、價值、承諾不同法則，不能同為財務導師或讀心。I-A保特定債務意圖與實際履約不同，信用不等人格。|
|17 阿辭／20 方冬／30 喀噠／13 屈沿／01 百面先生／36 石小滿（自主特殊生命）|17 L165–171 意念所生仍自主，轉職演員；20 L171–183 機械生命自有核心、非阿枝造物；30 L178–189 契約偶收藏及怕潮；13 L227–238 疏身客真接面；01 L95 自由活造物多職業；36 L158–168 岩靈舊書攤有親友及偏好。|各有私人生活與決定，不能等同角色道具或玩家可招募。生命與法則分類H08-3未裁決；不由命名推性別、靈魂或共同起源。|
|18 鍾燕歸／20 鄭阿枝／35 盧六口／06 葉添海（退休、轉業）|18 L168–181 救援工作者現茶岸，對神蹟不必否定；20 L159–167 老機械小修不接大工程；35 L263–267 以前搬景目前烤魚，拒絕重出江湖；06 L214–215 遠洋旅店退休只想規律生活。|過去職業不是命運，別讓玩家每場都喚回退休英雄或替NPC完成未完使命；平凡休息、拒絕、只協助一次搬物有同樣故事價值。|
|19 杜廣／32 白塔（不愛吵、私下創作）|19 L155–167 四手旅店老闆，私跳舞、怕吵眠；32 L173–182 修樂器又討厭敲碗，做短耳兔木雕。|同為反學院刻板印象，但一方在旅店尋睡眠、一方技藝依局部聲振；兩人的喜劇源可從舞步、木雕、私人喜好，而非固定聽覺超能。|
|21 方尾／38 柚小珊／39 祁大禾／23 沙小澄（娛樂工作及觀眾）|21 L220–231 放映員、殼球；38 L211–218 設備租用、整理電影不重要配角；39 L147–151 售票排座輪值、自己拍短片且講話如預告末世；23 L279–291 寄放處夜班與布旗紙偶，不是電影策展。|避免四方都向玩家追討失散電影或要修放映機。可寫球局、配角趣聞、片名像餐名、寄物圖案各自獨立；不把原句反覆複製。|
|23 秦有簷／29 圓生／25 闕米洛／39 陳芋靛（牌面與物件尺度）|23 L258–273 門牌用途及街坊盈利、偶有裝反；29 L224–233 局部實體形貌翻片與甜食；25 L198–202 尺度荒謬室內木模型與醃菜；39 L141 真舊扶手磨痕、便當盒標語拓樣。|各自的設計判斷服務不同居民，不等同全院文字或修造權威，玩家只看牌喝茶也可成立。|
|24 樊寬／37 蘇穗／04 白肚／28 阿拓（奇怪帽子）|24 L156–160 內腕舉不合尺寸黑帽，帽子很私人的喜好；37 L179–191 想做真正防風不用扶帽，會有勝負心；04 L217–221 怕遠的小凳和郵票，黎飛L201才訂大帽；28 L183 橘帽掛角、旁人換合適仍愛原款。|不要把不同物種強迫成物件笑點，髮／帽與身體接點是個人的審美，而不是種族屬性或每場都飛帽。|
|29 蔡阿宜／20 方冬／38 麥秋澄（收送與搬運）|29 L211–218 大件寄送與馱獸，愛連續劇和棋；20 L171–181 軀體機械但跑腿與門牌畫，錯拿空箱；38 L200–207 洗衣老店收送、不當師父，私人漫畫。|不是同一快遞任務換皮；可讓玩家只在交班處等候、談情節、吃魚或拒絕搬物。無正式打工、物流、跟隨系統。|
|34 許穿雨／28 彭映河／36 沈米／36 石小滿（文字與紀錄）|34 L161–165、198–200 誇張採訪且已更正梁鹿抽筋；28 L165–169 記錄痕跡、保印反錯圖；36 L151–158 旅行記與普通食物、私人小冊聲明未證。|文本要明確區分客觀歷史、角色主觀與誇張，小滿不是全知謎底；不固定「寫作被誤會→主角替證真」。|
|37 方承田／16 唐魯／05 柯映璧（競爭、觀察，普通消遣）|37 L197–206 可為晚餐故意輸棋也會全力贏，知道不等全知；16 L164–170 想做倒立普通模型、河岸實作不預知；05 L224–228 熱衷難聽歌和推理、可直接回家。|允許不參賽、不工作、不解釋或沒成果；不同故事不強制角色每次成為競爭者或解說員。|

上述主側23組比較以具體人物而非配對數量為品質指標，部分同兩方原始組重疊。尤其06/34誤攝、02/27找眼鏡（02 L135；27 L276）、03/33迷路、21/38/39電影與15/26/28座具容易在未來沿用同一包袱，但不據此宣判既有設定有缺陷。未來真人閱讀、正式對話及連續故事驗收才能判斷體驗是否反覆；保持第05批八項品質管控而不加新性格、情緒或口頭禪配額。

## 7. 人物生活面向、聲音及敘事品質（非配額）

以80人原文定位為整體，不把生活面向狹隘定義為「愛好與學院專業無關」或一律寫成新技能。第05批22人（18列）的樣本不是20多個正式活動系統，07表與逐人研究延伸至全80人；原文明載喜好／習慣／已出現行為和研究方向清楚分列。恰好有一個共同興趣時仍可同時自然存在；也不保證每位NPC在所有故事中都自然談生活，不將職業能力等同人格。觀察面向可重疊，不做人類性格量表或固定配額：

- **純生活、不必有答案：** 01百面先生想吃冰、05春福只想睡飽、06添海只想做普通仙草、07無晴厭桌上聊氣象、13圓姨歇店換車廂、18燕歸自己看懸疑、35六口不用回劇團、37承田想回家吃飯、38秋澄休假不用被叫師父（各院§3，具體來源見逐人）。這些角色不需玩家證明其生活價值，任務沒有發生也可以有趣。
- **真正不同的嗜好與偏好：** 看電影包含02見月罵犯蠢角色、16筱帆舊票、21方尾電影工作與殼球、22青霓想不被叫回修物、24田珊最後一句／樊寬關心片尾留場、38小珊配角剪貼、39大禾自製短片。共同興趣是文化自然交流的可能，不把全部設成找同一支影片、所有影像都有神祕能力或所有電影都同一評語。其他興趣如11佩芝瓶蓋而討厭汽水、25米洛醃蘿蔔、32白塔短耳兔木雕、34穿雨撞球、36小滿偵探小說、40邵茵棒球。
- **性格與行為反差不是「單一怪癖角色」：** 04黎飛想正劇、06烏岬猶豫且尊重不拍者、17岑浪可能認真準備／阿辭可能冒險、19杜廣跳舞不想被看、20方冬工整卻自己做小禮物、21若棠對樣品耐心卻等找零沒耐性、31阿秤精算卻囤物、37蘇穗可不比、39芋靛可放棄修不了的東西。拒絕幫忙、不好意思、靜默、尷尬、興奮、真的認真等多種狀態，未來可用而非定死反應公式。
- **已載對話聲音與未知：** 01洛芙談價格怕丟臉，百面的禮貌可突然粗魯；03阿川一臉正經等延後笑聲，柯鈴快語在慢巷變拖音；14秋眉縮短說明，小闊先給結論再慢慢補；17阿辭非常在意專業及掌聲、岑浪像老友；21方尾繞話、逞強，若棠改口不維護面子；29阿宜快直，圓生短句但對熟人囉嗦；35阿芒先說已完成而板未搬完，六口時隔幾天才玩笑；39大禾說冰箱沒汽水如末世預告。原章節多有聲音樣例，這不能推出每個人物在親密、恐懼、正式場合的全部反應，未載的語氣、家人身分、未公開過往、同院之外真關係一概未知。
- **已有同院關係與可不相遇：** 04演出者與挑剔觀眾，不是師徒；06店主熟客；17老友；19曾吵過的一場畫事、無需和解；30代管與既有債務約定；34被誤寫故事的採訪對象、非鄰居；36親如手足但未設定血緣。大部分為舊識、街坊或互有往來，關係形式相似並不需要強迫改作戀愛、兄弟或競爭。玩家不是NPC生命中必須到場的人。

### 八項品質管控的承接方法

|正式檢查面向|07人物層面的具體研究提示（非新規格）|
|---|---|
|劇情結構|04黎飛想演不搞笑戲、12季蓬想輸掉植栽王、37蘇穗可不比，不能排成一律不被理解→勝出→被認同。|
|情節轉折|32白塔修得無聲而獲邀展、19晚晴留白受到歡迎都是原有具體事件；21方尾可能多年只拍白狗，06添海不需恢復船長生涯，成功反轉並非必需。|
|衝突模式|19因畫而不認輸，34更正文後仍不總是信任彼此；可以爭論不和解、也可單純互不見面。|
|人物反應|17岑浪／阿辭可對調準備與冒險，09雅絃與長橙可彼此錯誤、沉默；別以一人驚訝、一人解說、玩家解題、所有人感謝的固定序列。|
|對話模式|保存語速、停頓、是否主動、誰避談、情境和內容。03拍差拖音是地方條件，35六口晚來玩笑是性格，06添海沉默是生活習慣；不把三者寫成同一個固定「……然後吐槽」。|
|故事收尾|14小闊接受夢戲結尾空白、39雨天沒看電影只分水果、05映璧睡著春福看遠山；不是每次領悟人生道理或正向收尾。|
|幽默模式|06洩入自己袖口／34角入鏡具近似揭穿，02見月眼鏡／27春枝推眼鏡找不到，03柯鈴／33蘇釉迷路，玩笑不必刪但不能成大量反覆核心。保留人物可感傷、普通吃飯和無人笑場。|
|玩家定位|本院NPC可0／1／2，特殊跨院依既有故事；可看42個箱的阿滿喀噠鬥嘴而不介入、與無晴吃麵不解釋氣象、看阿辭演無掌聲的戲，不預設玩家修每件器具、證明NPC價值或取得感謝。|

現有角色已給許多普通生活、脾氣、多種藝術及娛樂來源。人物研究的風險不是人物名字、種族、職業或嗜好合理相近，而是將來劇情以同一句話、同一節奏的反應、同一種解說／考驗／吐槽者代替人格。研究本身無正式對話可逐條驗收，不能宣稱4,800關已避免重複。後續10批按120條故事整體及480里程碑研究，不彌補原文未載台詞；實際SOP及輕量索引留第10批與正式創作規劃。沒有新增強制配額或規則。

## 8. 客觀問題、維護觀察及正式世界界線

- 目前正式人物身分、配置、出場、生活及關係未見已證實質矛盾。兩院四行屬第06批來源狀態維護並經本次指定授權，已原行替換；研究基準仍是原固定提交，名稱、身份、能力、場景及所有玩法未改。
- 06中原有場景成本文字並非實測。07研究不是人物立繪、配音、社交模擬或正式故事；正式玩家對話未生成。任一身體、工作或生活興趣不授予玩家數值、NPC隨行、永久隊伍或額外成長。
- T-A：03 L34＋08 L61–71先行影子不提供未來新資訊、實際收光才有光紋；I-A：31 L29/38特定現存債務賴帳意圖非通用測謊；30 L52/79公開約定行為，17 L105心理外顯不讀未公開秘密；D-A：30 L41週二14:00–14:03原區域內居民、旅客、外敵、防衛者停攻，非攻擊行為仍可，不影響正式校外戰鬥配置。H08-1美術光影、H08-2經濟表演、H08-3心靈／靈魂／夢境／創世待08，不因人物題材相近提前裁決。
- 36 L170「親如手足但未設定血緣」、20 L183阿枝非方冬製造者或老師、17 L167阿辭自主念獸不是一個固定原始念頭、34 L198–200抽筋採訪內容更正後仍可能互不認同、04 L239非鄰居關係等，均為必須精確保留的區別，不自行新增關係。40 L204比較20「機械創作者配機械生命」只是類型描述，不採為阿枝創造方冬的結論，20 L183明載反證，40本段也明說邵與江非設計者與造物；不構成角色史矛盾。23沙小澄、38柚小珊、21方尾等娛樂工作相似不等職責相同。03 L168提及數學學院來的學生，未命名，不能據此認為洛芙、百面先生或任何其他核心NPC與林柯認識。
- 既有願望、物件、關係、未解傳聞不是一定要由玩家實現，不因存在未完成的夢想而要求增加人物設定或正式結局。05裁決要求的是後續創作的實質敘事多樣性，不是立即改寫人物。

## 9. 研究建議、限制與移交

- 第08批：由逐人及§5現有關係、跨院對話材料進入研究；例如04白肚郵票、13屈沿郵戳、03 L168與29 L213外院來訪／想吃魚宴、17 L155和01 L87星際旅行背景，只有明載的旅行／興趣，不設定任何新姓名互識、學院地理、共同交通或血緣。既有H08三組保留，待該批依正式資料查證。
- 第09批：角色工作背景及原能力故事的實際素材，如03說書／定相砂、12韌藤工作、21材料收束、28當代模型、39真承力保存、40有限胚料。須回查第四章原始故事，不將NPC專長直接等同玩家可取得能力、效果或故事授與人。
- 第10批：將完整80人個性及聲音樣例與120條故事／480里程碑對照，分辨同一角色不同功能、配角生活、反應、結局和重複笑料；尤其06/34相近照片包袱、演出者／觀眾、座具修理、喜歡看電影等研究證據。問及正典未載對話時仍未知，此處沒有提前編寫故事或設定配額。
- 未來4,800關創作及獨立驗收：以正式故事權威第二節八項要求與個人來源作交叉反查，不能讓不同名字只替換專業詞；零人物、無衝突、拒絕、旁觀或日常都能成立。NPC不提供新長期系統，不強制玩家扮英雄。
- 人物美術後續：僅使用已有章內視覺辨識點（01百面懸浮面具、04白肚小凳、15大環寬顎多足、17阿辭領巾與自主型態、30喀噠紙臉、37蘇穗腹足多臂等），比例、立繪與表情規格尚未研究或製作；必要時與第06場景不遮核心焦點的手機研究承接。不得為每一說話動作創造額外正式立繪或強迫動畫。人種／生命體系不因研究而增加。
## 10. 雙方研究差異、擇優及主協調者原文回查

獨立原稿A、B的80研究鍵及原姓名全量與01專表及本輪固定原稿第三章起點一致；各有40雙人研究，身份和起始行定位差異0。原稿所有逐人索引內明列的本院行號（不含外部章節標號）均在對應原稿範圍；主側回查重大非結構化案例及具體來源，不宣稱每一非結構化描述與每條跨章句子均獨立逐字認證。兩視角整合不要求一方贏，不把生活多寡、角色複雜或對話風格做成數字排名。

|實際視角差異|主協調取捨及證據|
|---|---|
|甲詳實生活／身體反差，乙詳角色聲音與能力故事入口|保留01洛芙拒賣贈物和危機可信、百面禮貌粗口的原句趣味而不扮長期商人/搭檔；02見月怕恐怖片主角蠢與錯放眼鏡，乙指出02A紙條、02D仿深藍盤（02 L177、203）有實際故事素材。採甲對人本身、乙對具體出場、聲音及敘事的不同證據，沒有把地方故事引子當已正式遊玩的事件。|
|甲的誤拍與記錄興趣作為不同人物，乙關注攝影角色功能|06 L226照片尾巴其實衣袖、34 L187–192岩鷹其實鹿角，主側特別保存笑點骨架近似，不當兩人本身同質。烏岬尊重不願被拍、梁鹿拒被誇張報導（06 L224、34 L198–209），是不同角色人際關係帶來的體驗。|
|甲的私趣辨識與職業區別、乙較深入故事功能及現行修訂|11 L245、278及25 L192、224–234：25唐映秋紙花卡護膝只有一次臨時上台，不是長期魔術興趣，明載已把長期嗜好改為彈珠。21 L220–231、38 L211–218、39 L147–151、23 L279–291、09 L205／242，五個影像或看戲人物職責分明。原稿已校正的關聯不得反覆增加同一新興趣；也不禁止幾位居民同愛老電影。|
|甲列出性格及常見職業反差，乙提醒以太常使用相同職務／同一互動模式才產生割裂|兩視角對10／12／31／33上下游和街坊熟人觀察相合，乙特別指出同事抓包→互嘲→主角幫忙三步重複風險；加30 L193既有三百箱契約與10 L125磨背誘鱗／12 L165叫床換絲／31 L123上下游互留湯／33 L146供粉回收廢彩不同原因。保留原關係，可只喝茶、休假拒絕、不搭檔。|
|甲重保留拒絕與不需成功的人格，乙把對話及故事原則落在玩家定位|04 L239–253觀眾歧見，19 L169畫之爭仍不認輸，34 L198–209原報更正但仍可不予素材，35 L267拒退休重出，39 L143修不好直接處理壞物，證明非玩家必須解決而非必須正向和解；05裁決八項承接於§7。|
|原稿中部分廣義身份或來源敘述需精確化|26林冬匙非教師，39陳芋靛綽號櫃腳醫師不具醫學院專長；18陶果「仿幣興趣」只指L251那份說明想再看一遍，不概括為長期收藏；16 L208筱帆想用舊夾頁擋鬆的電影票，不是拿電影票擋其他物；24 L202田珊想拍整齊針尾魚照片，最齊的是來討食小獸，不籠統說「想拍魚」即完成拍攝。這些是研究摘述精度，不是正式設定異常。|
|研究者原始措辭校對及事實／候選定位|乙03:2「廟巷」屬研究字誤，03 L145、153原文為階差山城底層慢拍巷。乙24:2所謂把腳錯說成手具體是田珊問樊寬（24 L166–174），不是樊寬自身誤判。37 L246方承田早說沒有確定答案，而非「否定古坡傳聞必有答案」作全知；31 I-A特定當前債務賴帳意圖，角色職業或信用不直接判善惡；17 L105、30 L41正典界線據§8。40 L214觀眾叫好是既有背景候選，可不重複，非正式故事已定稿。僅校正式整合文字；完整兩原稿原樣保存。|

兩方均無已證人物矛盾、須改NPC或需使用者裁決；主側額外重點是將高相似的照片誤認及同院搭檔輪流吐槽與普通話題相似區分。源狀態維護只屬06結案授權四行，無新明確需維護人物原稿問題。正式研究待修0，無需擅自修改其他學院、增人大眾角色、改人設或向使用者製造裁決門檻。原稿A有18組，B有15組（個別院對可重疊），主側23組表並不是33組全部獨立配對；附錄保留兩份全文及未納入主側表的其他原證，以便外部驗收逐條回查。

### 補充具體人物研究線索（原稿原有設定，不追加正式故事）

- 25米洛「訊件遲回而人真去敲門」（L202）與29圓生多年不見之友的左手手勢（L226）都有普通人際生活感；未寫兩人的身份或此前相遇，與資訊傳送或語言實體表徵不相同。
- 26 L184冬匙覺得方臉偶王圓圓等一直禮讓紙球很荒唐；既有非生命紙偶短劇不是核心NPC新增。37 L233蘇穗想早放第二批東西、承田寧可保自己的點心，故事可用俱有生活欲望的背景，不預設玩家校正每次時間。
- 13 L259屈沿的「真的露」誤印「真的好喝」，不是屈沿能讀魂印對標語；12 L198法律學院實習生被違建藤屋根鎖，不指定是哪個核心NPC；12 L211季蓬寄錯絲仍獲提問的情節已存在，但後續不再機械複製這類成功轉折。
- 32 L257溫岑以畫認錯長弦、白塔質疑，L278兩人對譜夾尾音見聞有不同判斷；不為了「角色互補」給其中一人全知答案。31 L167休息站草圖是故事研究入口，不另建玩家屋頂或賺錢系統。
- 18 L217–219陶果調底座使杯子微移不可擴張為正式18A位移；20 L183機械生命與老修造攤主是鄰居，而17／13／30／36等自主居民也不變玩家召喚物；第08批須研究之H08-3保持開放。

## 11. 完整性核對、實際耗時及研究限制

- 83固定版本來源逐檔Git blob重算相符；40院真正第三章共73,972字元。第01批80筆姓名／研究鍵／原碼／起始行與正式原稿全部核對；甲乙兩份研究逐筆80鍵及姓名一致，40院各2位、80筆整合及40院雙人研究完整。甲18／乙15原始比較、主側23組比較均保存；05樣本22位皆涵蓋，研究原稿甲22,462與乙21,591字元、167／173行，直接附原始內容。04–06既有裁決及研究邊界不改。
- 外部複核前保留兩原稿完整。獨立上下文隔離，不以主側代寫或重建；乙初次讀取01–04工具截斷，03補讀成功，01、02、04原段完整；甲乙原始文件本身沒有截斷。主側讀全兩原稿，重要跨院案例及非結構化疑點分段原文回查。跨章使用具名行與重要相關段落及已有研究定位，代稱可能無法經純文字名稱查索，未重新驗收非第三章全部原文與2,400候選、未重審120能力與480里程碑。原稿聲音試作不是正式4,800關實際對話；沒有試玩及真人閱讀、美術或效能測試。
- 05正式結案最終驗收同步且第1至16章不改，06第1至14章逐字保留，新增正式補充比較、40院雙角度場景證據及Git歷史追溯；01／17共四指定狀態行授權維護，兩院其餘行及38院全部不改；玩家規格、既有權威、01–04研究、CSV、場景與NPC及故事／數值／玩法配置皆不變。H08仍未開始，敘事第10批僅既有規範未執行。
- 本批已證客觀人物矛盾0、研究待修0、需改人物設定0、待使用者裁決0；來源維護為前批已指定的四行且本次完成，沒有新增維護問題。正式故事的語氣、人物關係及量產體驗仍待後續研究及驗證。

實際牆鐘時間（台灣UTC+8；不以Git日期計算、不含等待使用者及ChatGPT外部複核、不重複累加平行研究）：

|項目|實際經過|
|---|---|
|開始／基準核對、恢復讀寫工作區、83份來源逐檔核對|14:20:58→14:22:41，約1分43秒（時間以牆鐘秒數列示）|
|甲獨立研究|14:22:41.505→14:30:14.114，7分32.609秒|
|乙獨立研究|14:22:49→14:30:48，7分59秒|
|雙獨立實際平行經過|14:22:41→14:30:48，8分07秒|
|05最終驗收同步、06整理、四行來源維護、主側原文及比較先行研究|與雙研究者交錯；前批處理及原文初核進度回報14:28:32前已完成，不可可靠逐項拆計，已計在實際區間內。|
|主協調完整閱讀比較、正式整合、核對與同步|雙稿完成後至封存，另含前平行區間主側先行原文查核；不重複相加。|
|本次05同步＋06結案＋四行維護＋07研究截至內容封存|**13分45秒**|
|最後集中提交與讀回|封存後於完成回報補記，不為自身SHA或耗時另建提交。|

前次06交錯完整16分39秒（封存15分30秒、後1分09秒含提交讀回27秒）；前六批累計1小時56分01秒，初始橫向研究規劃5分09秒另計。07實際完整累計以本次最後讀回回報為準。若因封存後必要核對或提交而有時間，據實記錄。

## 12. 雙獨立完整原稿附錄（外部複核前保留）

以下原稿逐字節附上，標題分隔不屬原稿。歷史用語、少量非台灣文字或研究摘述差異不修改原始內容；正式整合與主側局部修正以§5／§10為準。

### 12.1 甲方原稿（完整原樣）

# 甲方獨立研究原稿｜人物本身、個性及生活真實感

研究基準：3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e。依主規劃第零、九節及故事規劃第二、六節，人物不作專業代言或任務機器；不新增年齡、親屬、關係、能力、玩法或對話，未寫出的生活不補造。研究定位鍵沿用01批，不是新角色ID。表中「反差／風險」為研究判斷，非新增劇情。

| 研究鍵 | 姓名 | 原文人物特徵及行為 | 原文生活面向／無證據 | 人格反差／反應與推論、扁平風險 | 來源行號 |
|---|---|---|---|---|---|
| 01:1 | 洛芙（Loff） | 人類奇物商兼冒險家，銀短髮、十戒指、慷慨好勝愛交友，交易未必可靠而危險時值得信任。 | 交友、旅行、保留朋友贈物不賣；其餘私生活未明。 | 不只是愛錢奸商：接受同行的期待和拒賣禮物是原文已有反差；可不把她每次推到冒險出事的情境。 | 01 L85–91、101 |
| 01:2 | 百面先生 | 無性別活造物、自由創作者，瓷般分離關節及懸浮面具；禮貌、美感執著、好勝，可重排自身。 | 做過多種工作、曾開半天餐廳、天晴提議吃冰；聞曲想到欠飯者。 | 禮貌並非溫順，有尖銳批評及生活幽默，不能當全知怪才和永遠替洛芙善後的工具。 | 01 L93–101 |
| 02:1 | 許見月 | 人類天象觀察者，三副眼鏡、髮一側亂翹；短直有時損人，對未知誠實，記失敗觀測。 | 二手包、醜窗花、恐怖電影；曾忘飯約且罵恐怖片角色。 | 正確性執著卻允許旅客用各自譬喻，專業熱情並非必然好老師；別把每次丟三落四寫成眼鏡笑料。 | 02 L133–141、153–167 |
| 02:2 | 羅小石 | 男性岩裔紀念品店店主，岩紋鬍渣、腰掛木盤；識岩料，標仿品不冒充正式材料，嘴巴愛討便宜。 | 彈吉他忘手頭事、燕尾月剪紙、聽旅客形容家鄉石頭；怕梳子卡岩縫，遇家事會岔題。 | 真待人好卻愛談價，會不收錢；剪紙醜不必總變成熱賣反轉，家事不應強揭。 | 02 L143–149、153–167 |
| 03:1 | 林阿川 | 人類酒館說書兼代抓影子，半邊頭髮微濕、空錶殼醒酒木；苦大仇深講笑話，等地方遲笑。 | 麵攤看誰比麵先涼，喝麥茶，想縮短冷場；失敗嚴重就不喝麥茶。 | 明明搞笑職業卻一臉正經；可安靜顧影子，別永遠用延遲笑聲作收尾。T-A限制已啟動錯拍，非預知。 | 03 L132–138、148–168、741；第02批19節 |
| 03:2 | 柯鈴 | 雨燕裔採砂兼代喊，耳羽、砂罐、雙網兜，表面俐落卻迷路不承認，慢拍巷尾音拖長。 | 撈雨珠泡烏龍、踩奇腳印、想普通鬧鐘，怕砂罐被混。 | 急快到犯睏變慢是地方差與個人反應，別把路癡等同無能力；她也會代喊、保管與交換，不是等救援的笨蛋。 | 03 L140–146、150–168、741 |
| 04:1 | 黎飛 | 人類特技演員、曾跨面接球高手，金流蘇單側披風、不同手套；高要求、好勝、重登場細節。 | 愛嚴肅悲劇、看演員拆景、炸蘑菇、訂巨大帽子，不喜被迫搞笑。 | 有專長卻想演無笑戲，成功可尷尬，不必靠玩家救演出或證明藝術價值。天然相容短折路非任意傳送。 | 04 L195–213、239–253、263–265、467 |
| 04:2 | 白肚 | 布囊裔遠空居民，奶白胸毛、小折凳，恐長程單行卻談價強硬，無奇幻能力。 | 舊郵票信封印刷品，普通水壺午飯，喜收最不值得印之票；買貴就臉垮。 | 怕遠與勇於批評作品並存，不能當永遠需要被帶路的弱者；郵票興趣不成玩家圖鑑。 | 04 L215–235、239–253、466、566 |
| 05:1 | 彭春福 | 人類早餐店主，綠補丁圍裙、小黃錄音器、不同色拖鞋，嘴快愛占熟人便宜、照顧老人小孩座位。 | 老民謠外院搖滾、高音歌、假日試唱，也會只睡覺；曾外院工作返家接店、舊石當杯墊。 | 愛唱且唱歌擾鄰，不是大地專家；有照顧他人但不必安排每次因椅腳請玩家修。 | 05 L194–216、242–260 |
| 05:2 | 柯映璧 | 石質身體居民、地景畫者，灰藍膚白紋、腰布石粉，安靜講話似判決，畫小東西入迷。 | 推理小說、老電影、重看爛片、暗愛難聽歌，選靠門席位；厭陌生人敲其手、被誤會孤僻。 | 石質非岩脈能力，冷靜可拒幫忙或畫錯，也可只是問飲料。反手紋未解，不能逼她講完祕密。 | 05 L218–240、242–260 |
| 06:1 | 葉添海 | 人類退休遠洋旅店廚師，鹽白鬢角、大花襯衫、船繩手腕；話少、痛恨自以為懂海的人。 | 仙草刻意普通、恐怖海怪片、縫坐墊、望台帶茶不開口；想住沙漠兩晚卻嫌停攤麻煩、怕快船。 | 熟海與怕快船不矛盾，退休不是悲劇；可固執煩躁，別強做老水手智慧導師。 | 06 L211–218、231、239、252、265、476 |
| 06:2 | 烏岬 | 男性鰭裔攝影觀測找失物，紫黑長外衣、驚時鰭脊豎起；品味自信、決定猶豫、尊重不被拍者。 | 想拍章魚電影、珍惜古船標圖、旅行茶杯、黑燈海、濕砂黏腳。 | 愛人多但不必交談，記錄醜窗補丁而非美化，照片入自己鰭不是唯一梗，也可靜坐。 | 06 L220–227、231、239、252、265、476 |
| 07:1 | 夏無晴 | 人類便當麵館店主、曾觀察氣象，半朵白雲袖繡、銀匙髮夾，仍習慣觀風但厭吃飯談天氣。 | 外院小吃、地方笑話、粗俗小說、貼歪菜單、看醜雲；老椅木料源白牙夜，不等於親歷。 | 照顧初來客且嫌熟客占位，找不聊天氣之客卻聽鞋墊聽後悔；可真享受普通吃飯，而非裝不懂。 | 07 L245–253、267–273 |
| 07:2 | 程啟風 | 山羊裔氣象肖像者，灰黑短角、銅扣帶、磨毛素描紙；對成品自信又承認看錯，情緒低落不善說。 | 畫像烤魚白霧、草圖雞排、想畫今天根本沒什麼的旅行畫，繼續畫普通矮椅。 | 不強制成品符合客戶美感，難過不需要每次由玩家安慰；氣象肖像非控制自然。 | 07 L255–263、267–273、281、396 |
| 08:1 | 高碗根 | 人類小食堂主，粉筆耳掛、遮光圓板圍裙，豪爽務實、懶長篇解說，對食客看清楚食物很固執。 | 老武打片、賭牌輸了下一局才算、怪燈、陰坡吃外地糕餅，想修平三張飯桌。 | 不追光影觀光，怪影也會笑；實用取向非排斥奇觀，不總是只問麵要加辣。 | 08 L170–176、188–190、441 |
| 08:2 | 翟砂羽 | 晶砂裔薄材觀察者，不連續灰白片、藤方袋木馬認作牛，細微反射易興奮，受冷落仍耐心。 | 便條畫、跳舞、淡鹽炸菇、買空木盒、手帳奇幻冒險，生活中找不到鑰匙。 | 專注試光與日常遺忘反差；不必被主角救助，仍有不解光痕與擱置問題的選擇，實收光限制仍在。 | 08 L178–184、188–190、441 |
| 09:1 | 邱雅絃 | 人類修傘修玩具膜框攤主，紅布帶、折票、話快眼毒、荒唐衣物審美、擅小物裂縫接合。 | 岸釣常空袋、買釣竿、眼鏡冰箱、怕暈船又想別院海岸吃飯、與友看爛片、厭潮。 | 講魚餌很神而真釣魚不吭聲，非醫師也非放映維修；不寫每次修補成功、醜物翻紅。 | 09 L199–213、235–242、646 |
| 09:2 | 紀長橙 | 節環裔測線兼小報地圖，柔長指節與異色鞋，可靠又愛誇大無聊任務，會精描桌下碎石卻記錯訂餐。 | 荒謬餐評、溪岸水鳥、漂亮普通口味冰品；欲寫白席最醜百路，討厭小橙橙。 | 小事探險不必真遇大謎團，邀人吃飯拐彎、可收筆只欣賞鳥，不是全能地圖導航。 | 09 L215–231、235–242 |
| 10:1 | 宋柏宏 | 人類接鱗簷槽修繕、獸況板，微駝、獸筋繩、牙印短哨，懶散熱心、先嘆氣碎念。 | 小凳看震動盤猜伴獸追豆腐，屋頂凹痕、厭亂餵獸，嫌擋路石皮獸卻備薄荷磨石。 | 有實際維護疲憊，關懷非無條件熱心；不以每次獸惹禍作笑點，也不能把磨石偏好當召喚能力。 | 10 L107–113、125–144、179–183、786 |
| 10:2 | 阿茸 | 絨耳裔調誘鱗架及伴獸跑腿糾紛，銀舊鱗髮夾、赤腳聽震、多孔短哨，觀察敏銳方向好。 | 合租伴獸、茶攤猜牆蹭痕賭局、熬夜後代睏蛾還雙倍餓意、三碗滷肉飯。 | 熟法則不等於萬能調停者；伴獸同居及餓意代價是地方生活，可純吃飯或賭局而非每次展示專業。 | 10 L115–121、125–144、157、786 |
| 11:1 | 簡佩芝 | 人類理髮師，左梳右垂厚髮、月牙梳柄，手藝好、直嘴、護短不愛暖心故事、拒活物置頭。 | 蒐異形瓶蓋卻厭汽水，鹹湯圓、無解說魔術拒拆原理、等魚斑、欲為母剪她喜歡的髮型但嫌剪久。 | 可替客說不也未必善心，不該成生態教師；母女髮型不必導向原諒成長。 | 11 L239–250、268–278、890 |
| 11:2 | 黎步冬 | 扇耳裔野餐物借用與有限樣板攤主，茜邊寬耳、縫回腕帶、包扣忘修；認真提醒三遍卻否認忘事。 | 襪子阿公醜漫畫八十多回、看晨跑不跑、破小說、怕蟲入食；想全借物歸還一刻鐘就關店曬太陽。 | 愛多借毯與想無物出借有生活張力，不需玩家協助完成願望；不把借物轉玩家交易。 | 11 L252–264、268–278、890 |
| 12:1 | 甘阿雀 | 人類藤屋巡檢兼代排多肉，曬銅色皮膚、棗木槌、薄荷乾枝，精明護短，把藤牆視難搞鄰居。 | 不會種花、無奈苔、賭根、鹹酥雞、想不漏水的午睡陽台；休假拒勸架。 | 居住技術不等於愛種花，失誤曾導致路障只是故事背景方向，不能固定為植物院修繕導師。 | 12 L149–154、165–187、198–202 |
| 12:2 | 季蓬 | 蟬紗裔採絲，淡銀薄翅、袖纏絲，懶散敷衍怕麻煩，對空雲殼或藤脾氣突然有心得。 | 想睡下午兩點、空雲殼隔音床墊、兩屆廢植栽冠軍卻想輸、想避觀光客。 | 現成功反而是困擾，強保留不願三連霸，寄錯絲故事也未必要收尾成功；不當植物學講師。 | 12 L156–161、165–187、211–215 |
| 13:1 | 賴圓姨 | 人類老傘舖二代，蓬捲髮倒竹夾、大口袋、量布尺，談價乾脆，修錯就重做，不自稱理解靈魂。 | 下午歇業半小時交換廉價模型火車，堅持無動力列車能跑，喜作者認真的醜玩具；斜湖吃豆花。 | 可粗魯且精於接件，執著私人列車不要求玩家完成；不以同09修傘判定同質。 | 13 L213–224、238、246、484、549 |
| 13:2 | 屈沿 | 疏身客自由紙偶配字人，無指定性別，紅扇扣、窄環、小冊真接觸；無須全身顯紋，不讀魂不附身。 | 郵戳挑來源地、提早散場買米糕、醜小帽不在乎、討厭盒裝玩具難拆。 | 寫演出卻不喜現場，日常不便與觀察力並存，不把疏身生命當待拯救的缺身或短夢。 | 13 L225–238、259、484、549 |
| 14:1 | 陸秋眉 | 人類原戲班後台、真框真布修整，木長夾、捲單袖；短直少阻別人選擇，拒由夢形判人。 | 喜動物劇、敲小鼓、研究紙鴨屁股生氣、河邊看景；想編自己猜不到落幕的戲但非使命。 | 安靜看似發愁其實等好笑，能接受夢散；不每次挽救失敗展演，真枕布可留夢不可硬留。 | 14 L213–223、249–265、491–500 |
| 14:2 | 游小闊 | 壁行裔茶攤主、演出短評，橘紅帽、矮寬趾墊、硬帆布包；慢快交替先結論，狂熱觀眾。 | 廉價點心、歪三角坐墊、雜誌、小冊總一頁、挑飲料、厭遲告停演又曾晚到。 | 演出散掉也可自己享受，不非要完整故事；與夢偶分開，活人可只是吃喝看戲。 | 14 L225–247、249–265、491–500 |
| 15:1 | 沈阿沫 | 人類冰車／偶助展演票務，淺紫挑染、木屐、歪紙旗；痛快承認猜錯口味、忙急厭無限試吃。 | 剪醜旗、外院買醜紀念旗卻不記字、照顧真貓、盼下午休息但坐不住。 | 愛旗不是每次都談記憶，也不一定賣冰；旗子可真的無人喜歡，不必變成功勵志梗。 | 15 L177–185、200、159、455 |
| 15:2 | 阮大環 | 寬顎裔六肢座具握柄試用調整師，灰綠膚靛紋、短尺片；少話先試，嘴硬後悄重做，安全問題果斷。 | 慢推彈珠不為勝負常輸孩子、冰牙怕冷喜熱麥茶、外院室內電影夜不坐自製矮凳。 | 實際安全與記殼不應混淆，做凳子不代表自己愛坐；可只玩彈珠，非永遠糾正形貌的裁判。 | 15 L187–196、200、159、223、455 |
| 16:1 | 姚筱帆 | 人類正常杯子店主，短高馬尾、橘小釉夾，實用尺度判杯、水量，客氣又能平口氣笑人。 | 老電影、二手票套、極鹹醃蘿蔔、歪漏湯匙撈罐頭；記朋友不加糖、占錯棚位裝自在。 | 不迷信而非討厭全部奇物，實際杯是否漏水比祈福重要；不將每次對話化為破除迷信教學。 | 16 L145–158、172、195、208、527 |
| 16:2 | 唐魯 | 巨耳裔回繩工，耳背小袋、濕鞋、手巧判方向，對等待買物無估計力。 | 醜鹹魚磁鐵、小模型繩船、魚排吸引鳥、延回同事卡片，想倒立帆船模型。 | 對別人幸運物不糾正，卻查尖角，很生活的照應而非命運說教；不受限於回收物或永遠好心。 | 16 L160–172、182、208、527 |
| 17:1 | 岑浪 | 潮角族接潮師兼船長，珊瑚角、粗辮、修補短槳，愛熱鬧能臨機判斷，不擅守自訂行程。 | 留孩子看台與醜肖像、半心街看戲、偷懶午餐、遠航與返家兩願並存。 | 會留座也逗熟客買無聊紀念品，偶有細準備，非只有冒險豪爽；不讀私人心思（I-A）。 | 17 L147–161、181–183、201、450 |
| 17:2 | 阿辭 | 無性別自主念獸、職業演員兼臨時舞監，墨紫絨、長領巾、單片眼鏡。認真有自尊，離職因愛演戲非出生念頭決定一生。 | 普通走路練習、搭船會暈不承認、寄念所朋友代班、先問新念獸想吃什麼。 | 在意掌聲又願演無人鼓掌戲，不把牠當情緒工具或由念頭宿命固定性格；不操控他人意志。 | 17 L163–177、181–183、214、449 |
| 18:1 | 鍾燕歸 | 人類前山區救援、茶岸攤主，半白髮橘筆、保溫壺；短直、嘴硬低笑點，對神救一切翻白眼仍容人信傳說。 | 普通懸疑小說、窗後小凳茶、想把橋圖換木框，貼不考證的可愛兒童英雄圖。 | 經歷救援不等於每次是救援導師，可靜陪失望旅客；尊重傳說留白，不必替玩家揭真。 | 18 L166–181、200–207 |
| 18:2 | 陶果 | 岩耳裔微型工藝攤主，短耳似琺瑯片、掌心匙、缺齒帽；熱鬧愛壯名，對普通物區分誠實。 | 爬山選陰涼、想外院看海與風景牆、球技差收攤投籃、愛人拿紀念匙真吃布丁。 | 浮誇卻對小孩及沉默客細心，不只是賣神話的騙徒；無反應不裝神力，無須每次奇發明成功。 | 18 L183–196、200–207、160、217–219、251 |
| 19:1 | 游晚晴 | 人類版畫寫生，紅髮帶、歪窗圖樣、墨痕；愛把無聊畫好看、巨響後才自嚇，厭微污且不善與小孩討價。 | 雨爛糕餅畫掛床頭，未補留白只是睡著；想畫不敢盯的窗，不擅小孩議價。 | 不必設定信／不信鬼矛盾，害怕不成唯一梗，畫作可不被理解；不做追真相調查官。 | 19 L139–151、169、177–203、398 |
| 19:2 | 杜廣 | 角裔高壯四手旅店主，厚布門匙、紅毛巾角墊、怕樓響、留免費椅，動作輕。 | 槌球、熱麵、奇石窗、普通舞、私下天井練小步；想睡自然醒也想看彼端日出。 | 體型大卻敏捷，自己被聲嚇仍能安撫他人，舞不為表演；不能當鬼怪鑑定權威或永遠客房笑話。 | 19 L153–169、177–203、399 |
| 20:1 | 鄭阿枝 | 人類老修造攤主，灰髮、黃花靛背心、木把手小刷子。耐心修物卻對人沒耐性，拒全新大工程。 | 普通花小屋、收藏木把玩具、湖邊日出聊天；想日落自轉椅卻不舒適選藤椅。 | 修復不必回原甚至可放棄機件，先插花坐聊而非技術題；不把她當方冬創造者。 | 20 L157–167、183、397 |
| 20:2 | 方冬 | 男性機械生命，墨綠方盒白瓷面、摺角黃色圍巾，跑腿工整準備、過度認真又會搬錯。 | 門牌圖收藏、安靜地方聽機運轉、醜紙盒送朋友，怕尖叫、喜原方盒不想升級、想看看外院居民用物。 | 身體不等於可換人格，善意禮物非彌補固定錯誤，不能只寫嚴謹機器出糗。 | 20 L169–183、397、441 |
| 21:1 | 林若棠 | 人類樣品收束師，不對稱瓷夾、裂革，終點耐心而找零急，直接承認不可收束及不求完美。 | 單人旅行、舊海報、 故意傳最醜相片、剪貼本、與友看不懂電影走很久喝湯；忘冰箱菜。 | 哭於鴨子做人電影卻不承認是生活反差，裂革不是可讀記憶材料；不必每次失敗反而成美物。 | 21 L181–216、251–263、568 |
| 21:2 | 方尾 | 蜃頰裔放映員、亮藍圍巾、票根、活體頰膜；認真看片慢語速、平時誇強、面生未必外向。 | 殼球右向反手偏科、旅行紀錄片卻怕遠行，舊花瓶牙刷杯、父修歪椅、冰品夕陽、想拍戲院但可只拍白狗。 | 不會鍊金也拒身體作材，電影非所有話題；面對想家者問毯子而非說教。 | 21 L218–247、251–263、568 |
| 22:1 | 周青霓 | 人類修器攤主、厚髮銅夾、花手套樣品，直接示範、嫌只說抽象尺寸，擅短接與實支撐。 | 老電影、撕半戲票、怕悲劇主角做蠢事；借工具忘名字，歸還請冰，少買新衣，想和友完整看戲。 | 不承認戲迷卻存票，對醜兒童作品好心；不把魔法當萬能修器或一律冷酷毒舌。 | 22 L150–161、171、485、491 |
| 22:2 | 阿湯 | 男性三掌蜥冰車速寫者，乳白額角、紅鼻眼鏡反而看不清，甜嘴慢半拍、拒免費加料。 | 畫馬鈴薯樣魚人、想辦不太像畫展、厭冷晨、陪誤車者坐湖邊；失敗果汁器改用手壓。 | 不一定使用魔法，畫不似也不求證明藝術才華；不把三掌身分當折扣或能力數值。 | 22 L163–171、485、491 |
| 23:1 | 秦有簷 | 人類門牌展掛工坊主，缺角紅帽簷、空門牌圈，商業頭腦與搞趣味少賺錢並存，難直安慰。 | 泡芙、猜誰晚起、醜公仔、屋頂看夜；想不寫店名卻令人想老店的牌。 | 會裝反方向開玩笑也會默留將拆牌，不是學院建物全能修理人；不總用「裝錯後成功」結尾。 | 23 L256–273、293–300、674 |
| 23:2 | 沙小澄 | 潮耳裔夜班寄放處值班，兩耳異尺寸布套、橢圓硬殼包，善記提袋鳥數卻忘吃飯，怕高。 | 怪布旗私人接龍、紙偶戲看至人散、小演出、碗海玉米草照片，厭劇透。 | 職能保管非電影放映或歷史保存；紙偶不需每次趣味高，喜歡不等於溫柔；與秦可爭不必和解。 | 23 L275–300、674、693、710 |
| 24:1 | 田珊 | 人類乾側舊桌遊電影票攤主，歪銅匙耳飾、黃外套，快語比喻，記電影末句卻忘鑰匙。 | 帶茶圓墊去灘、拍普通狗尷尬照，想無奇觀展，愛蠢劇情好配角。 | 住奇幻界面反喜普通，厭把商品拿試傳聞，不每次擔任異界導覽或圖像采集任務。 | 24 L146–152、164–176、189、202、215、470 |
| 24:2 | 樊寬 | 環腹客岸口搬收回流檢查，實環六足三腕臂、橙黃襯環；安靜小氣對帽價大方，嫌被要求套足表演。 | 舊帽、自己戴不了的黑帽用腕舉、看片尾時誰留下、輸牌散步。 | 同物種遠親趣事不代表自己技能；乾側依相容環境，不能任意脫離玄湯；可只看片或挑帽。 | 24 L154–160、164–176、189、215、470 |
| 25:1 | 唐映秋 | 人類坡車修補接架，魚形扳柄、橘補布、護膝，直響不代決，嫌花俏偏裝四色魚鰭。 | 桌邊彈珠、花生舊珠、鹽漬果、木魚玩具、斜坡轉彎，曾被拱變魔術紙花卡護膝但非長期嗜好。 | 曾拒大型展演想修坡車，不需證明有前途；興趣非資訊嗜好，更不給玩家通訊交通技能。 | 25 L186–194、206–234、755、769、784 |
| 25:2 | 闕米洛 | 窄鰭裔木模型拓樣家居圖牌，黃大圍巾、粗細異木耳掛、重漂亮輪廓比例，回家才想起笑點。 | 柑橘醃蘿蔔、紅葉菜、巨大無用帽、微桌大鍋模型、帶食物直接敲朋友門。 | 不固定要到家杯準時回件，也不允人解讀作品心事；模型誇張不等同記錄失真或監控能力。 | 25 L196–202、206–234、755、784 |
| 26:1 | 林冬匙 | 人類烤麵糰晚班兼二手說明圖，莓紫圍裙、逆彎木匙，定價直白、厭問可摸門把，對孩子醜紙偶耐心。 | 四人桌戲一椅置物、拙劣紙鳥徽章、想漂亮未必要實用的杯托、怕玻璃罐接雨、想準時晚餐。 | 教育院居民不是教師，不讓說明圖自動變教訓；私下可只談小物、吃飯，添階紙偶非生命。 | 26 L155–163、176、184 |
| 26:2 | 裘望浦 | 彎殼裔長凳公共器具試用修整，赭甲白緣軟扇鰭、腳布套、短木柄，慢吞吞冷笑話，工作拒不合件。 | 養小腹足獸、陶瓷小鳥、電影，厭被問親戚或民俗紀念照，想側躺看江的凳卻愛普通木凳。 | 安全工作曾誤凸石為支點，也非操岩高手；生活中可以堅持不拍照、不求玩家修好想要的椅。 | 26 L165–176 |
| 27:1 | 沈春枝 | 人類小器物工藝者，雙銅簪似蝦鳥、墨綠袖黃花、推眼鏡忘位置，端莊固執審美又可玩怪件。 | 武俠小說、想超醜扇柄俠客、鳥偷芝麻餅卻留巢、想送友近看層紋耳飾（友身分留白）。 | 技術與個人喜好分立，不把旅客當學徒或裁定審美；禮物不需感動大結局。 | 27 L274–292、320–331、488 |
| 27:2 | 竇尾 | 鹿耳尾生族二手小說與小吃共桌店主，真尾敏感、小木翹尾飾、末扣錯；看重用物姿勢而非精工。 | 水鳥、木頭似臉放原處、滑稽戲、大耳試帽、閱讀、留不舒服椅供笑、憶海岸雨。 | 實用追求非排斥無用物；尾巴不是固定笑具，可只為小說人物氣錯幾天。 | 27 L294–316、320–331、488 |
| 28:1 | 彭映河 | 人類地方小刊物及舊物影像拓樣，異色鏡腳、梳髮夾，話少觀察準卻不愛給完整答案、錯猜會笑。 | 奇門照片、無特色商店、桌上球、過量便條紙、想低人氣城市散步刊，逛海岸拍鳥。 | 記錄今日不等於過去真相，愛錯印照片及圖反差；不把她永遠當歷史解答人，訪談可只問豆漿。 | 28 L163–179、198、448、450 |
| 28:2 | 阿拓 | 角盤裔民生樣架座具製作者，兩扁角、窄橘帽掛一角，熱衷試坐、大方自尊，愛作品但直接鋸不適處。 | 重口味魚湯、吃冰、不合理房舍、家中保留不舒適紀念椅；想與遠海友靜坐不談話不辦展。 | 復刻求好坐不必追舊貌；椅被店用擱鍋可接受而不是改作證明事件。 | 28 L181–205、217、450 |
| 29:1 | 蔡阿宜 | 人類大件寄送工，紅褐短外套、彩夾袋、手心記事，直膽先答應搬後悔，馱獸繞物經驗。 | 烤鹽草魚、船員下棋耍賴、等連續劇冷門感情戲三下午，想海洋魚宴，留下軟空卷給馱獸睡。 | 厭長句卻愛拖戲，不是語言學家；可不替人傳道歉、也可無話講，不新增交通或寵物。 | 29 L209–220、237–239、297、460 |
| 29:2 | 圓生 | 翅裔形貌工匠修牌，淡杏短翼、左臂翻片架，安靜非溫柔，厭重複示範又能對細物做到天黑。 | 醜無用失敗件收藏、做甜食常錯鹽、記遠友左手動作、拒不喜物。 | 不因翅動可作普遍暗號，無心靈判讀；作品可以三天不改仍滿意，無需成功或玩家完成送禮。 | 29 L222–233、237–239、276、297 |
| 30:1 | 陳阿滿 | 人類找漏洞代寫兼廢約箱販，異長袖西裝、咬筆盤髮、免責章，嘴快心軟精算，手卻笨封條歪。 | 存錢想無畫線鐵皮屋睡到飽、盲拍神秘箱賠光、雞排、替喀噠買熱茶。 | 精於語病不等於讀心或任意消約，I-A依公開約定實際行為；周二全城停火D-A非玩家任意技能。 | 30 L161–174、193–215、241、789；第02批19節 |
| 30:2 | 喀噠 | 無性別契約偶，紅線銅釘、翻頁臉、背兩呼吸箱；夜巡表面規矩硬，實護短愛熱鬧、會翻退件裝死。 | 乾河看魚泡、收尷尬廢封存物、好奇零號白匣卻裝公事、怕紙受潮拒摸背箱。 | 自主生命不等於契約規則本身，白匣未解；關節受潮是實體生活，不每次要阿滿搞砸他處理。 | 30 L176–189、193–215、241、789 |
| 31:1 | 莊阿秤 | 人類撈物冷門翻紅攤、調平臨工，苔刮刀髮簪、多口袋砝碼，精明熱心、念盤要留尾巴。 | 清盤夜穿三套亮橘禮服之一，盲盒大會、撿漂亮舊壺破器致自己客廳歪。 | 工作能調平卻自己囤物，熱心有成本不是每次都算財；不把滯銷翻紅強成每條故事結局。 | 31 L105–111、123–141、163–167、180、784 |
| 31:2 | 盧小餘 | 河獺裔代排淋雨聽抱怨、稀缺峰記錄，扁尾巴拍地、期票沙漏，懶散冷吐槽坦承預測錯。 | 稀色無用牆漆、誇張領巾、半夜發呆與霧氣泡對瞪、認真量條紋襪行情。 | 不把邊際效用口頭禪當全部人格；橋針對特定債務賴帳意圖，不是普遍測謊，不預言山波。 | 31 L113–119、123–141、167、784；第02批19節 |
| 32:1 | 溫岑 | 人類聲音記錄者、醜聲展客，暗藍短外套橘褲歪圍巾，愛隆重命名小物、厭假裝懂曲。 | 滑雪因不用聊天、驚悚小說、熱奶茶、漂亮無用杯、怕洗頭忘毛巾；不社交時藏半天。 | 愛奇聲也愛安靜，不能每次都長篇音樂解說或展示新奇聲響；深谷長音不必解。 | 32 L148–169、192–214、257、278、501 |
| 32:2 | 白塔 | 男性兔耳裔樂器陶木器修攤，長耳一尖折、紅圍裙，震動敏感厭敲碗、嘴嫌熟人卻免費修。 | 短耳兔木雕、烤栗子、靜雪、無好結局故事。 | 音樂院不愛全部聲音，偏好不美滿故事是維持語氣及收尾差異的資源，不做溫岑永遠的吐槽旁白。 | 32 L171–188、192–214、257、278、501 |
| 33:1 | 謝大白 | 人類物業補漆／定彩粉外送，褪灰圍裙、刮刀粉撲、左臉亮白斑，務實懶散，試筆觸先敲兩下。 | 全白牆一刀賽常刮歪、分不清近白色、忘拍粉舉框定格躲債、滷肉飯布丁。 | 職業看顏色卻分色差，把生活困擾由材質引出；免每次躲債或褪色哏，不把人當可任意塗改。 | 33 L128–134、146–165、176–180、737–738 |
| 33:2 | 蘇釉 | 釉陶裔研磨拾遺，素瓷、彩光髮、玻璃瓶刮片，慢語冷面重留白，舉框避囉嗦。 | 廢彩泥醜杯泡烏龍、刮墨攏葉解壓、錯視巷路癡怕乾刷風。 | 兩人都舉框但大白為躲債，蘇釉是拒談；路癡不能反覆等救援，亦非雕塑靜物。 | 33 L136–142、146–165、189–193、737–738 |
| 34:1 | 許穿雨 | 人類小說旅行報作家，深紅大衣短鉛筆，說話急愛插嘴誇大，寫作耐坐捨不得刪句，曾報章更正。 | 二手球衣、撞球贏得意輸稱沒熱身、怕吃飯取材、想水邊炸花枝小店不接稿；普通旅館窗集滯銷。 | 可以創作失敗不翻紅、也會自我修正，人物故事不應總把小事昇華成悲壯小說。 | 34 L159–177、198–211、221、366 |
| 34:2 | 梁鹿 | 鹿角裔渡船手，左整角右分杈、橙毛巾，水上俐落平時少話，談比賽船廣播轉多話、拒悲壯人生。 | 游泳、無厘頭廣播、破耳海豹獎品、笨拙房屋小畫冊、開心冷河遠遊、拍照似證件照。 | 不自願被人書寫悲情，非冷酷船夫或落難者；拍到角趣事可少用，聊天也能無人追結局。 | 34 L179–194、198–211、236、366 |
| 35:1 | 莊阿芒 | 人類場務接場，芒果短髮、斜扣背心、單剪袖；急、喜大聲勢小目的，討厭站旁指揮不做。 | 黑溪曬鞋吃酸梅、怪道具換聊天、約展可早到、想短戲易收卻忍不住多板。 | 熟專長非操控他人，能說不也接受拒絕；不用每次惹麻煩或失敗後獲驚奇用途。 | 35 L242–259、280–289 |
| 35:2 | 盧六口 | 長尾水陸居民、前搬景現烤魚攤，白尾尖、深紅圍裙，反應慢行動快、三天後提笑話、厭重香粉。 | 魚皮烤脆、替鳥撿魚骨、安靜獨坐，想飯後能坐攤；厭退休巨匠重出江湖。 | 喜好完成而非重返舞台，不必逼完成英雄轉折；尾巴只勾輕物非超能。 | 35 L261–276、280–289 |
| 36:1 | 沈米 | 人類前食材採訪現食藝及旅行整理，深紅花短衫布夾布袋，對陌生先聽，熟人囉唆也能自停，不裝吃過。 | 旅行好景忘物、旅行記偏普通食物、擅簡單餅乾、厭眾目下端華麗料理。 | 不追世界第一廚師，行旅可不是食譜，收據罐事件可只坐吃，能力背景不是供玩家餐點系統。 | 36 L150–155、170、175、193、359 |
| 36:2 | 石小滿 | 女性岩靈、舊書交換攤，圓岩體赭紋黃帽墨藍包；好八卦愛顯擺活岩食性但承認猜錯，會留漫畫忘借誰。 | 偵探小說、自製怪事小冊（未證）、親友小石書籤不能亂碰，想寫自己也解不出的故事。 | 玩吃門牌但知道界線、帶可食岩粒，不能等同活岩或萬物吞食，勿主角解黑山真相。 | 36 L157–170、175、193、359 |
| 37:1 | 蘇穗 | 陸生軟體女性遮陽店主，蛞蝓體兩雙短臂、芥黃披肩異色扣，爭第一生悶氣、嘴硬稱作品垃圾。 | 養花、粗俗鬧劇、買三盆卻只容一盆、試帽也野餐；想不扶不飛帽。 | 有真好勝也可以自己不比，不以並砂解一切；不能每關靠玩家讓她贏或帽子飛笑點。 | 37 L177–191、210–212、220、233、246、587 |
| 37:2 | 方承田 | 人類望臺紀錄維修，老草帽、漆皮鞋、藍舊望遠鏡，淡語不亂下結論，故意輸棋省時間但認真時忘飯。 | 廉價風景畫舊框、涼茶攤、鞋穿錯路地、看巨獸比賽不愛自身參賽。 | 競技院非所有人愛贏，說不知道可坦然無須另揭謎，不能把每局棋變成智慧隱者故意讓。 | 37 L193–206、210–212、220、233、246、587 |
| 38:1 | 麥秋澄 | 人類洗衣收送兼袖補片店主，灰髮、三夾帶、兩色補褲，慢熱好記性，厭日常被說修行，熟人求助會停。 | 舊報冷笑話、看水獸、想無武術高手四格漫畫卻無首笑點，不善水果、忘報紙塞哪批衣。 | 不因年長為宗師，不把搬床單變武功教學；漫畫可一直無第一個梗。 | 38 L198–207、222–224、680 |
| 38:2 | 柚小珊 | 尾蹼裔放映設備巡迴租用窗口，暗青寬尾金紋、舊紙票扣，熱情快反應有主見，嫌力氣事找省力法。 | 不重要電影配角剪貼、半過期海報當地毯、普通桌遊計較小規則、約人看爛片。 | 喜電影不等於放映師或全能影像職人；尾部局部支點不替玩家供戰力，亦可用最省力方式拒忙。 | 38 L209–218、222–224、680 |
| 39:1 | 陳芋靛 | 人類二手家用小物整修店，深靛髮、歪藍圍裙、木墊片、拇指油漆；乾脆按真承載，能丟壞成品。 | 芋頭料理、醜拼杯、拓便當盒標語、討厭葡萄乾，鬧脾氣垃圾桶蓋，想腳伸舒服長椅。 | 處理舊物不必每件保留、失敗可直接道歉淘汰；不鑑定終極古器或重建物件的秘密。 | 39 L137–143、155 |
| 39:2 | 祁大禾 | 寬背鰭裔戲院售票、輪值設備排位，黃圓帽、破眼鏡銀飾、嘴像末日預告卻只講汽水。 | 自拍短喜劇、怕鼠、熱情拉朋友演卻對別人低成本電影沒耐性，嫌收道具仍珍惜紙箱車。 | 大雨沒電影就分享果子，不必變感人英雄，怕鼠與求恐怖喜劇反差；放映器材普通非回歷史聲。 | 39 L145–155 |
| 40:1 | 邵茵 | 人類修鞋布包店主，雙環髮結、眉尾疤、異高袋口、異色鞋，直稍毒、被誇不自在，重實用。 | 收藏不必要杯、甜甜圈使心情好、棒球，想休兩週看球未定場次。 | 討厭無功能設計卻愛奇杯，兼容審美與使用；不總要她譴責造物或教玩家材料。 | 40 L183–187、197–204、214、227、240、509 |
| 40:2 | 江小榭 | 羽耳族道具技師，長白灰羽耳束肩、白牌，安靜心不在焉，熱衷試件，喜歡時多話、不喜作品被說像鳥。 | 舊相機、拍山壁光線、偷偷拍忘收椅野餐團，想做老相館防反光罩。 | 短命非生命胚粒造物，非造物神；私願不必玩家代辦完成，拍照不必導出秘密或戲劇性成功。 | 40 L189–193、197–204、214、227、240、509 |

## 同院雙人互補研究（40院）
以下源自各院人物關係段及逐人段，非要求固定搭檔、對立或配額。提到情境延伸均為研究候選；0、1、2人出場仍自由。

| 院 | 已載關係及人物不可取代處／後續風險 | 來源 |
|---|---|---|
| 01 | 多年朋友、冒險生意往事：洛芙愛收奇物、危險可信；百面先生創作審美、可自行改部件。均嘴利好勝、都能獨自鬧或嚴肅，不固定商人闖禍、造物收拾；贈物和吃冰可使關係不靠任務。 | L85–101 |
| 02 | 前鄰居，借屋簷觀月、寄展品、舊圖、一起看電影八卦。見月以觀察失敗誠實，小石以商品及紙剪美感、不冒充材料；L167沉默倒茶是不必說完的往事，不一律互嗆。 | L133–167 |
| 03 | 跨區換貨代收遲到聲物，雨珠和麥茶、網兜與粗砂桌腳。阿川笑話冷場和守影，柯鈴外勤方向失誤及急慢語尾；彼此互補不等於才能相欠、無人必須教玩家對時。 | L132–168 |
| 04 | 表演者與長期挑剔觀眾的關係，座太遠沒笑才換首排；黎飛想無笑戲，白肚欣賞沒練的坐下、票收藏。不必每戲結尾認同，觀眾與作品可不合。 | L195–253 |
| 05 | 老鄰居早餐店牆醜山玩笑，唱歌者與小物畫者；春福留桌、映璧懂美感且愛難聽歌，願沉默看山。非一人給溫暖另一人冷吐槽的固定角色。 | L194–260 |
| 06 | 店主熟客；葉添海記吃魚湯偏好，烏岬找船牌；船廚在退休生活找安寧，攝影者在物件與人的意願取捨。兩人可以不同行、不替對方說明海法。 | L211–231 |
| 07 | 多年朋友、非雇員贊助，店椅畫袋；無晴關注先吃麵，啟風留霧形和普通椅。可共等什麼都沒發生的午後；觀察專長不強迫分享。 | L245–273 |
| 08 | 飛魚影沒照亮鍋的往事、後有真正燈面，食堂與辨材者各自喜不同部分；碗根重實用也玩怪燈，砂羽喜美感亦照菜單，不把失敗變固定成功公式。 | L170–190 |
| 09 | 溪岸熟人、初遇坐傘布，後一起吃飯看電影。雅絃尖眼與釣魚，長橙可靠又誇大小事，都會被噱頭吸引，不做永久修理／測線隊。 | L199–242 |
| 10 | 上下游街坊損友，接鱗簷槽和磨背調校、草泥與短哨。柏宏屋修和獸後續清掃，阿茸精准辨聲和跑腿糾紛；各自休假，獸共存不等同固定訓獸搭檔。 | L107–144 |
| 11 | 理髮店與借用攤街坊，借凳、忘鏡排隊、襪子漫畫有人看不承認。佩芝尊審美拒活物，步冬借物瑣碎與自作漫畫，不是溫柔生態導師對笨拙助手。 | L239–278 |
| 12 | 上下層活藤屋鄰居，敲柱叫床與軟絲交換、可假日共同吹風。阿雀理活屋但不會種花，季蓬吐絲愛睡不愛社區；兩人可都嫌麻煩，沒有固定辛勞／懶惰道德結論。 | L149–187 |
| 13 | 借錯火車車廂的熟識，各自有收入友人。圓姨修傘重接件、玩具火車；屈沿寫偶戲卻早離席買米糕、郵戳。非靈魂專家與所造生命，也不把實際配件當其身體。 | L213–238 |
| 14 | 後台與茶攤街坊，背面木鞋觀感起交集。秋眉看能否承接一刻，小闊看等待是否有意思；原文容許立場調換，夢散未必壞，不讓二人固定做失敗成功反轉。 | L213–265 |
| 15 | 塔腳街坊、旗與腳架偶請對方。阿沫關心猜口味、紙旗及休息，大環關心真座具與慢彈珠、熱麥茶；材料與記憶不代替對人的感受。 | L177–200 |
| 16 | 唐撿回普通杯認識筱帆，換物週末喝茶。她看杯能否盛水，他看物能否使用又愛造形難看；避免都變成命運去魅解說者，彼此可以普通不談運。 | L145–172 |
| 17 | 港口臨時演出認識的友人，捧場拆台；岑浪重現場但會預備，阿辭重準備但能冒險。可各自旅行意願與戲曲志趣，保持阿辭自主不等於念絮工具。 | L147–183 |
| 18 | 大匙搬不回時曾由燕歸助安置，今換餐具石片；她重真救援和安靜小說，他誇普通匙名卻辨真材實用。有時只喝茶吃餅、各自去爬坡，不必論證神是否存在。 | L166–207 |
| 19 | 舊畫留白引發旅店誤認與爭執，後借林間朋友；仍不認輸，也分別吃晚餐或看景。晚晴在意視角、杜廣睡眠與安心，均有共同怕事及相助，不強解所有怪異。 | L139–169 |
| 20 | 鄰居，曾送退役機具，非製造者與造物。阿枝珍惜木把卻不復古執念，方冬珍惜外殼及工整工作，會送小紙盒；可拒幫忙、沉默，非修造人訓斥機器錯誤戲。 | L157–183 |
| 21 | 鼻頭海報偶然黏粗材的朋友，看片與交換醜件有共同愛好；若棠收束材料、旅行片單，方尾放映、殼球、自家歪椅，可任意生氣或認真，不強迫失敗海報每次爆紅。 | L181–263 |
| 22 | 露天短片舊鄰，速寫髮夾成鍋鏟後當修物標示。青霓修器和戲票，阿湯普通冰車和不似速寫；不需強迫修器者審美批評、畫者逆轉得勝。 | L150–171 |
| 23 | 秦忘門牌在寄放處結識沙，舊街坊各有活動。秦設入口門牌偶裝反，沙保管及布旗紙偶；可退貨、催收，也獨處，非每次門牌錯字與固定互虧。 | L256–300 |
| 24 | 生意熟識、二手帽電影票／安全擺盒，私友分別。田珊看電影末句與普通狗，樊寬看片尾觀眾與帽、地方支承相容；不能把兩人變異界導遊與特殊身體示範。 | L146–176 |
| 25 | 八輪實圖誤認初識，後各自畫車、修模型底座。映秋修真坡車、魚鰭私物與彈珠，米洛模型外觀、醃菜與巨帽；住屋回件遲不必調停成長。 | L186–234 |
| 26 | 長期街坊食物訂單／調攤架；冬匙珍醜徽章，望浦珍精緻無用陶鳥，皆非教師、非教材，生活審美爭論不必分對錯。 | L155–176 |
| 27 | 近街舊識浮邊小燈，是日常辨門不是特殊羈絆。春枝精工與武俠細趣，竇尾真尾巴實用座位與共桌小說；均愛荒唐物，對方不必裁價值。 | L274–331 |
| 28 | 街坊互借樣圖確認作動；映河看圖與當代生活記錄，阿拓重屁股能坐與樣架，皆有自己出錯的看法；不能以二人組合當完整歷史權威。 | L163–207 |
| 29 | 住多年鄰居、搬卷及修布尺牌夾，阿宜快大反應也可沉默，圓生靜短也能對親近者囉嗦；兩人均可只吃魚甜品，不當必出翻譯／示範組。 | L209–239 |
| 30 | 三百廢箱約定衍生冤家、後共同倒賣舊箱；阿滿精語病卻笨手，喀噠巡查護短亦偷懶。局部約定不等同內心判斷、地方停火適用全民；可不必總鬥嘴，謎匣未知。 | L161–215 |
| 31 | 上下游鄰居、怪謝禮順流、熱湯及調屋頂、灰冷供需板塞麵條。阿秤擅處理囤物自己也囤，小餘賺了買無用稀色、半夜發呆；互助不需算最優解。 | L105–141 |
| 32 | 醜聲展修無聲窗與參展相識；溫岑滑雪聲錄、白塔木雕修物，皆喜安靜亦可主動找熱鬧，展前角色可互換；無固定熱情記錄者與冷面技師。 | L148–214 |
| 33 | 供貨與廢彩泥交換的街坊、蛋餅打賭；大白先敲測物、蘇釉喜留白與醜杯，雖兩人皆舉框但動機不同，不必每次流於逃債、迷路兩個收尾。 | L128–165 |
| 34 | 不是搭檔鄰居，採訪誇大抽筋而更正；穿雨愛寫亦厭每餐取材，梁鹿愛不完故事、拒悲情。可以保留未和解、不必把主角設定為修補互信者。 | L159–211 |
| 35 | 曾同批搬景，無上下關係。阿芒急愛加板、六口慢而手快喜烤魚與休息；六口能拒，阿芒亦接受他人拒邀，不把退休者強返舞台。 | L242–289 |
| 36 | 老城相鄰、親如手足無血緣，漫畫與旅行見聞互留。沈米愛普通食物旅行，小滿愛偵探未證怪事；並非一厨一食材專家，留溫熱普通日不必感動。 | L150–170 |
| 37 | 多年鄰，窗框與包望遠鏡、湖畔午餐。蘇穗真的想拿第一卻能不比，承田則可故意輸亦會認真；尊重各自輸贏反應，不讓玩家每次幫她證明。 | L177–212 |
| 38 | 幕布混進衣物與遮陽架而熟識，懶得出門常客與常揪爛片者；秋澄懶熱、冷笑話四格，小珊熱情有主見、配角剪貼，不是武術師徒或拍片搭檔。 | L198–224 |
| 39 | 戲院座具借修、驚悚片熟識，芋靛重堪用真承載，大禾愛片中一物多用不歸還。借座試作變演員笑話後仍普通販售，不必反覆以物件爆紅或互相鬥嘴作主線。 | L137–155 |
| 40 | 三弧街熟識、包袋刮傷及怪杯展示座；邵茵重使用又愛無用杯，小榭好形又懂照相館實用，彼此無固定正反。普通杯卡相機可不了了之，勿新設兩者造物關係。 | L183–204 |

## 跨院比較與研究觀察

以下比較是人物具體行為及生活價值，非全部780組院對或3160組人物對的矩陣；相似非缺陷，不以職業排除或興趣配額作成敗。

1. **餐飲主人不是同一位負責餵玩家的人。** 05彭春福 L198–216 用椅子照顧老人小孩、把生活重心放唱歌；06葉添海 L214–218 刻意賣普通仙草、退休想睡好，熟海不意味喜快船；07夏無晴 L247–253 曾觀天但最討厭吃飯談天氣，鞋墊談三小時也會受不了；08高碗根 L172–176 讓菜被照亮而非做觀光燈、愛武打片牌局；35盧六口 L265–276 退休大景搬運，只想飯後有地方坐。五人都能拒當解說者，保留唱歌、睡眠、吃飯聊天、牌局、安靜的各自理由。不把這五種用同一個「做菜失誤→玩家幫忙→大家一起吃」骨架。
2. **修傘、修衣、修器物是真實日常職業共通，而非五個換皮修理師。** 09邱雅絃 L201–205 玩偶外套候膜有限、愛岸釣；13賴圓姨 L215–223 老傘相容接件、下午休業換火車；20鄭阿枝 L159–167 先插花才碰壞機件，喜木把；39陳芋靛 L139–143 真承載、醜拼接杯和標語、能直接丟壞成品；40邵茵 L185–187 修鞋背帶避勾傷、棒球休假、收藏無用杯。可笑但失敗未必要翻盤，勿每次找玩家技術幫忙。
3. **做座位的三人不等於同一位人體工程導師。** 15阮大環 L189–196 六肢自身體驗與握柄支承、私人慢推彈珠不競勝；26裘望浦 L167–174 彎殼側躺願望、工作嚴格、養普通腹足獸且不愛被拍；28阿拓 L183–194 可鋸不實用復刻椅，自留不能舒服的紀念椅、歡迎海友靜坐。另27竇尾 L296–300 是使用者和店家，敏感尾巴需洞，精工非其專業；四人相似重舒適但各自主動選擇不同，不分配固定改椅任務。
4. **攝影與普通物觀察。** 06烏岬 L223–225 尊重不願被拍的熟人、醜窗補丁，想拍章魚電影；24田珊 L148–150 看電影末句、拍普通狗想無奇觀展；28彭映河 L166–169 錯印城照、想低人氣散步刊；40江小榭 L191–193 拍忘收椅者與光線、欲做好老相館罩。觀察者不等於史實／奇觀專家，拍攝不必每個導向新祕密和驚奇成果。妥善保留烏岬有時直接收相機的選擇。
5. **畫作者的目光差異。** 05柯映璧 L222–226 巨景委託之外偏愛鞋痕、吃東西背影；07程啟風 L259–263 消散天象肖像、看錯時留好笑草圖；19游晚晴 L141–151 歪長桌、爛糕餅與未補留白，不拿自身恐懼編別人的鬼；22阿湯 L165–167 速寫馬鈴薯般不似；25闕米洛 L198–202 尺度失衡實體模型，同時醃蘿蔔。畫得不似或被嫌不等於同一種創作挫敗。特別注意不把05「醜山」與19「留白意外被喜愛」、22「不太像展」寫成同一個獲認同收尾。
6. **電影愛好很常見，不能要求人人獨好。** 02許見月 L139 看恐怖片罵人物，21林若棠 L185–216 旅行低成本舊海報、看哭鴨子片不認；22周青霓 L154 不耐悲劇角色做蠢事、珍半截票；16姚筱帆 L151 搜完整票套、帶鹹蘿蔔；25闕米洛 L198 是表演笑點延後到回家，非必然電影迷。共同愛看表演能形成不同反應，沒有證據他們看過同一部或已有跨院朋友圈。
7. **電影職務不要混為一談。** 21方尾 L222–229 真選片放映、清掃、打殼球；38柚小珊 L211–218 巡迴設備租用窗口、私人爛片邊緣配角剪貼；39祁大禾 L147–151 售票輪值設備排位，私拍短喜劇；24田珊 L148–152 二手桌遊／票，偶修排座牌；23沙小澄 L279–281 寄放處、紙偶及布旗，非放映。這些區分有原文前期修訂依據（09 L646、23 L693）。各自可關掉電影話題，勿變固定「觀眾影像出包→幫忙」功能。
8. **相似收藏不是玩家收藏圖鑑。** 04白肚 L219–221 搜集各院最不值得印的郵票；13屈沿 L227–236 重郵戳來源精選；15沈阿沫 L180–185 醜紙旗記不得字；23沙小澄 L281 私人接龍怪布旗；20方冬 L171 收藏各戶門牌畫並送糟紙盒；39陳芋靛 L141 拓餐盒標語。秩序、印樣、喜荒唐、觀察、交情、民生文字各有不同，不要設定全員需要主角跨院蒐滿系列。
9. **同愛無用物各有選擇。** 11簡佩芝 L245 愛瓶蓋不喝汽水；26林冬匙 L157–159 愛拙劣紙鳥徽章與杯托；27沈春枝 L278 愛極細紋與粗作品，竇尾 L298–300 保留坐不了椅；32溫岑 L152–157 愛無用杯和破杯聲音；40邵茵 L187 討厭無必要設計卻收無用杯。這些是可不自洽的真生活口味，不能統一成「無用才最有用」的道理。
10. **競技與休閒的動機反差。** 15阮大環 L191 喜彈珠不為勝負；25唐映秋 L192 輸怪花生珠不會轉；37蘇穗 L181–191 輸會生氣卻也願不比；37方承田 L197 故意輸棋趕晚餐也能真忘吃飯；34許穿雨 L163 撞球贏得意輸稱沒熱身；29蔡阿宜 L212 下棋輸多次直接耍賴；18陶果 L189 球技不好自己投籃。共同競技不是人人愛勝、不必由玩家完善技能，也不新增共享競賽情節及配額。
11. **同是演出相關人物，不同的自主藝術意願。** 04黎飛 L197–213 想無笑戲，不願強逗；17阿辭 L167–177 怕無聊不怕笑、想不靠念絮戲；14陸秋眉 L219–223 喜即興收束、短夢散仍能接受、小闊 L229–247 可真等散掉的三椅戲；35莊阿芒 L246–259 想短戲省收拾而多加板、盧六口 L265–276 明確拒退休重出。觀眾期待與工作願望都不需要玩家裁決孰優；不把他們合成同一個戲劇教練或演出必然成功。
12. **笑話方式較易重複，須保留具體動機而非固定嘴砲。** 03林阿川 L137–138 職業說書冷場喝茶、與錯拍相聯；10宋柏宏 L112 先嘆氣碎念具工作疲態；32白塔 L175–188 嫌敲碗、冷語與熟友免費修；35盧六口 L265 三天後才提事開玩笑；38麥秋澄 L201–202 平淡不慌常為熟人停。沉默、延後笑、冷聲和市井碎念不能全用「你知道我很厲害嗎／不要說了快去做」的固定節奏；原文對話試作不自動成正式劇情。
13. **迷路／遺忘／精準能並存但不應只靠出糗。** 03柯鈴 L145 表面快卻霧中迷路，10阿茸 L119–121 方向極好、熬夜餓意；33蘇釉 L141–142 只在錯視巷方向差、害怕乾刷風；08砂羽 L181 專注試光而找不到鑰匙；24田珊 L150 記末句忘鑰匙。各人弱點不需平均分配，不讓路癡永遠被男性搭檔救或專業者總因私事出糗。
14. **非人自主者不可縮為生理或起源梗。** 01百面先生 L95 活造物可重排自己、藝業多樣；13屈沿 L227–238 疏身自身無依附人格、配件非身體；17阿辭 L165–171 念獸由辭職念頭誕生卻轉職；20方冬 L171 更換相容外殼不複製人格；30喀噠 L178–189 契約偶有私好未決白匣及水氣弱點；36小滿 L158–168 岩靈自主愛偵探小說；40江小榭 L191–193 的非生命短命白殼不可與上述居民等同，H08-3移交仍不提前裁決。
15. **同一奇幻生命型態內也無性格配額。** 06烏岬 L222–225 鰭裔深海攝影，25闕米洛 L198–202 窄鰭裔內陸模型醃菜，不設定同物種；39祁大禾 L147–151 寬背鰭裔戲院短片；35盧六口 L263–265 長尾水陸居民搬景烤魚；38柚小珊 L211–213 尾蹼裔支點、租用放映設備。真正差異不必靠異色皮膚、類海生職業；不先做全校種族分類或共同能力體系。
16. **敢保留未和解及不需證明夢想。** 34穿雨與梁鹿 L198–209 的抽筋小報更正後仍可能收回話題；19晚晴與杜廣 L169 的畫未和解也會吃飯；04黎飛白肚 L239–253 的觀眾口味不需修；27春枝與竇尾 L320–329 不能一致看木魚就拔出換別的；21若棠與方尾 L253 可以真的有惹怒處。反差不可一律由玩家調停感謝。
17. **同是私下書寫，不是人物都在完成有教育意義的世界紀錄。** 08翟砂羽 L181 寫奇幻手帳；11黎步冬 L258 八十多回襪子漫畫；38麥秋澄 L202 無武術高手四格還想不到首笑；36石小滿 L158 想寫自己也解不出謎；28彭映河 L168 想出低人氣散步刊；14游小闊 L231 總寫第一頁。未完成可以長久保留、無人看也可以，不讓主角當出版救星。
18. **長期生活中的職業與家庭留白。** 05春福 L202 有離家返接店往事；02小石 L149、167 避談家事仍有母剪地瓜紙；11佩芝 L245 母親髮型已有關係；21方尾 L224 父修歪椅是私物；27春枝 L278 未具名老友禮物；29圓生 L226 遠友手勢不共通；37方承田 L197 的棋友和晚餐沒有正式固定關係。這些可承接既有文化／歷史研究但不補家族、戀愛、年齡、過去傷痛或永久關係變更。

## 整體研究結論及交接

- 80名核心NPC皆有具體生活、欲望、工作或非專業的時間面向；較早01兩人的份量較短，洛芙以朋友贈物與冒險商事、百面先生以多職游移及吃冰等呈現，無需為與其他院數量對齊補寫職業之外的私人愛好。區分「明示喜歡」「一段生活行為或試作情境」「研究可能」；不可把某人職業當作所有喜好，不能推固定排程。表中個性與偏好皆直接來源第三章；若有補充跨章相關見聞，以候選故事背景／紀事素材之原層級呈現，非玩家已歷經事件。
- 05批7.1的18列22人皆在本研究逐人原文回查範圍。其普通興趣是互動資源，不是需要修改40院來使人物達到配額。06批既有120景與40研習仍未實作；第三章的出場方向僅合理情境，並非強制固定每人常駐某景，更不能建立日程或人際模擬。歷史人物、無名友人及家人保持既有身份及未知。
- **真正風險是執行性格時只剩公式。** 人物反應、對話模式、幽默模式、玩家定位需特別檢查：某些原稿均已具有市井直嘴、冷吐槽、醜物、遺忘或工作失誤的笑點。若連續出場只圍繞同一專業或固定嘴砲，反而埋沒人物的獨自休閒、可拒絕、真正氣惱、沉默和不願被他人解讀等證據。不以口頭禪定額，從實際原稿的選擇及對人的界線找差異。其他四項（劇情結構、情節轉折、衝突模式、故事收尾）留第10批依120條整體故事／480里程碑，現在不創作正式故事。
- **無已證人物矛盾，無必須重設人物或另行使用者裁決，無新來源維護問題。** 01 L75與17 L109/141/145過時狀態文字是本次既有指定維護，非本研究發現的人物缺陷取捨；原基準仍可追溯。其餘名稱、原角色碼、性別及生命型態沿01與正式人物章；不新增ID。「自主」「不固定同行」「無好感日程」等仍依故事系統權威。未回查所有玩法交叉文字，無法判定每次未來正式故事、對話、立繪是否一致或好玩。
- 08：18組跨院比較提供素材，但不證實誰與誰相識；04郵票、29遠友手勢、37望臺見聞、13郵戳可成跨院自然接點，而不授權正式建立跨院關係。H08-1、H08-2、H08-3保留，尤其非生命舞臺道具及自主居民並存不能混寫生命分類；T-A、I-A、D-A已裁決必須如實維持。
- 09：具體能力背景可回查03 L741、06 L239/252/265、12 L198–215、15 L223、17 L201/214、19 L177–203、24 L189/202/215、29 L276/297、34 L221/236、37 L220/233/246、40 L214/227/240。這些是情境及生活專長與故事權限的既有連結，不把NPC做成技能配給者、召喚隊友或新收益。第09批才完整核對120權限、名稱及能力故事，不擴張本批。
- 10及正式故事SOP：用上述原文與反應差異追蹤可能重複的角色功能及敘事骨架，可以只聊天、吃飯、看戲、各自不認同或失敗也不轉正，而非強制按比例配故事；原稿對話示例是示例，不是正式台詞資產。
- 未來立繪表情：保留個別可視記憶點（如01面具、03空銅錶及耳羽、04異色手套／小凳、13紅扇扣窄環、17潮角及絨耳眼鏡、24實環橙襯墊、30翻頁臉、37異色短臂袖、38真尾蹼、40雙環髮與束耳羽）；不把每個配件都變獨立道具、美術必需多表情、多形態或新人物配額。不實作。
- 閱讀方法及限制：完整讀40院第三章，逐院另用第01批索引原姓名查第一、二、四、七章相關具名行與重要關聯；早期文本有人物簡稱、未具名指代，未對40院全部上下文逐字做第二次完整覆核，也不重驗2400玩法候選。使用03場景、04歷史、05文化、06場景既有研究作承接，不以其推論覆寫正式稿；來源固定在研究開始基準，四行維護後總行數不變，其他行仍可回查。研究是文字前置：未寫、未試讀實際正式對話、未驗真人偏好或看到完成美術，不主張角色魅力已由實測證明。

### 12.2 乙方原稿（完整原樣）

# 第07批獨立研究乙｜故事功能、對話辨識度及玩家互動
研究起點 UTC 2026-12-24 06:22:49。固定提交 3f1bc114898d3b5c19cb6f0b4588dd3069d4d23e，使用共同83份定版文件及各院完整創作稿的真正第三章。研究鍵取01批§7，並非角色ID。每行前兩欄取正式索引，以下故事功能是原文素材或明確標示的候選，不等於遊戲關卡定案；對話特徵取原稿描述/試作，而非新撰台詞。本研究不增人物關係，不建立人物好感、任務、隨行。原文引用均為對應院完整創作稿行號（固定基準）；短句僅作辨識證據。

| 研究鍵 | 姓名 | 原文故事功能與來源素材 | 原文對話／反應特徵、未知 | 自然互動候選與重複風險（均非正式故事） | 來源 |
|---|---|---|---|---|---|
| 01:1 | 洛芙（Loff） | 奇物攤、旅行、朋友贈物有交易以外的情感線；能捕取部分野生相但不任意創造。 | 直白粗口、自吹、嘴硬邀人相伴，私人物品拒賣；危險可靠不等於平日交易可靠。 | 參觀奇物、聊天、意外與拒絕交易；冒險家不是每次派委託或欺騙玩家。 | L85–91、101 |
| 01:2 | 百面先生 | 古老活造物的多重職業經驗（半天餐廳）、創作與自我部件重排，舊曲欠飯。 | 表面禮貌、審美執著、反問尖銳；會停止研究去吃冰，不只高雅解說。 | 可以觀眾、評者、創作者或一起休息；不固定總是洛芙善後者，不推廣為任意改造外界。 | L93–101 |
| 02:1 | 許見月 | 白環望臺、黑影舊圖與星礫觀察；02A紙條及02D真假舊圖說法已有背景。 | 短直偶損人，見新天象忽然興奮，對未知坦白；不要求旅人用正確名稱。恐怖電影吐槽、三眼鏡出糗可離開科學講解。 | 安靜觀天、沒看見天象也能有價值，舊圖懸念不必解謎；不每次糾正小石或回答知識題。 | L133–141、153–167、177、203 |
| 02:2 | 羅小石 | 紀念品店、燕尾月鹹魚剪紙、展覽照片引出02N，仿深藍盤引出02D；拒假砂冒真，仿品明標。 | 生意口吻討便宜又偶不收錢，梳子靠近下意識縮頭，家庭往事可能岔題。 | 交換旅人見聞、看電影或靜默看褪色母親紙剪；不要總以醜物翻紅或被見月糾錯作結。 | L143–167、190、203 |
| 03:1 | 林阿川 | 酒館說書、代顧先行影子；03A後門門栓、03D櫃檯空錶殼為地方故事線索。 | 正經苦臉拖拍笑話，冷場喝麥茶、嘆氣；無指針錶殼只是敲桌，聲音吹偏時會消沉。 | 觀眾甚至可以沒有笑；喝茶、看影子排隊、聽八卦，不把地方錯拍變成未來資訊。 | L132–138、150–168、183、209、741 |
| 03:2 | 柯鈴 | 篩砂、代喊及遲收物品，廟巷慢拍犯睏，呼聲夾入自言自語；03N未定相試樣砂是背景。 | 快而乾脆，在慢拍巷尾音拖長，路癡嘴硬；耳羽豎起是具體反應。 | 一起喝雨珠茶、踩下沉腳印、互換物品，不每次安排迷路救援；先行影子遵T-A。 | L140–168、192–196、741 |
| 04:1 | 黎飛 | 特技錯誤登場，04A三鐘側向戲失誤是既有開場；她想演不搞笑的戲，熟悉服裝、觀眾、折路。 | 執著出場分寸、不肯練謝幕，不喜被迫逗人；面對衣服太緊把責任推給衣服。 | 可看嚴肅悲劇、吃炸蘑菇、看別人拆景；不讓玩家每次修好特技或讓觀眾最後都認同其作品。 | L195–213、239–253、261–265 |
| 04:2 | 白肚 | 舊郵票及紙印品、遠空居民卻怕遠；收最不值得印的東西，真正喜歡黎飛坐下的戲。 | 講話很務實，坐下加吃東西即有安全感，討價不怯；會直批收藏冊，不是膽小通用笑柄。 | 近處坐著看風景、交換票券；假如玩家不想走遠也可自然相處，不強迫收藏任務或把他變空間專家。 | L215–253 |
| 05:1 | 彭春福 | 石廊城早餐店、家中老石片做杯墊，曾在外院工作；歌手願望與無肩石桌日常，不是岩材研究員。 | 台灣巷口隨口、夸口與低聲抱怨；真的能給孩子老人留可靠桌，不強行長篇解說。 | 吃飯、聽唱歌、分享安靜午後；不要所有故事都要治椅或讓歌唱好、證明才華。 | L194–216、242–260 |
| 05:2 | 柯映璧 | 大山寫生與舊圖，偷偷畫小擔石獸，反手紋不同版本尚未知；喜推理小說、難聽的歌。 | 像判決的簡短語氣、冷幽默和真誠好奇；關心飲料來源也能無聲看山。 | 可拒絕委託、看爛片、只觀察山與小物；不把繪畫或石質身體寫成改地層能力。 | L218–240、244–260 |
| 06:1 | 葉添海 | 退休船廚、港口茶食、舊菜單，06能力背景古槽口牽聚回推、耐蝕鹽與民生鹽區別；退休無創傷使命。 | 少話沒鋪陳，對「海洋特色」仙草及自稱懂海者沒耐心；珍惜人真吃掉食物。 | 先吃飯、聊老船、坐望臺送客，不必扮演潮線授課或替每個浮標編傳奇。 | L211–218、231、239、252、265、476 |
| 06:2 | 烏岬 | 海路攝影、找失物，想拍看電視的章魚；尊重不願入鏡熟人、記錄離港前窗邊補丁。 | 衣著紀錄自信卻猶豫，受驚鰭脊直起硬說髮型，照片袖子被辨認時要求還回。 | 陪朋友看海，無需完美照片；不要每次被添海揭穿，也非所有深海事物能解答。 | L220–227、231、239、252、265、476 |
| 07:1 | 夏無晴 | 曾觀風面、現煮麵；舊椅來自白牙之夜寄送木料，不是在場英雄。愛小吃、粗俗小說與醜雲。 | 不喜吃飯談天氣，態度直爽但照顧初訪客；問名字不願解釋。 | 讓她真的吃麵而非報氣象，鞋墊話題也可以無聊到底；別每次把她當嘲諷啟風圖畫的人。 | L245–253、267–273 |
| 07:2 | 程啟風 | 氣象肖像、小樣觀察，曾給雷支點取名，不等於預報或天氣操控；畫一張普通矮椅無須重大紀念。 | 見美景可能句子說一半、難過不完整；會為只像烤魚的霧認真作畫。 | 等待奇觀、看不存在的景色也許只是午後；不強迫一律拙作意外獲掌聲。 | L255–273、281、396 |
| 08:1 | 高碗根 | 食堂真實採光、小圓遮光板、晃桌與老式武打片，黑潮木牌提醒有地板。 | 豪爽無耐性，誇店漂亮便回問麵加辣；看到怪影也能放聲笑。 | 打牌、吃糕餅、看怪燈都不是學習任務；照明問題普通桌燈可解，不把每場光影奇觀作解謎。 | L170–176、188–190、441 |
| 08:2 | 翟砂羽 | 薄材辨識及地方光路觀察、古海洞弱光傳聞未解；便條畫、跳舞、炸菇、買木盒、自己寫冒險。 | 見細光興奮、願意再照一下，對站錯的人也笑，忘鑰匙；可耐心辨物而不教學。 | 比對薄片或隨手逛店；不固定與碗根形成實用派和理想派對立，T-A光紋來自實際接光。 | L178–184、188–190、441 |
| 09:1 | 邱雅絃 | 修傘、非活體玩偶候膜修補、釣魚與看爛片；有「認尾巴」趣聞。 | 話快眼毒、有嘴硬的審美；吹噓魚餌反而釣到魚不吭聲。 | 野餐、釣空袋、看戲都可不談工作；不要替她解決遠洋暈船或安排影片修復願望。 | L199–213、235–242、646 |
| 09:2 | 紀長橙 | 荒原安全測線及小報地圖、著迷普通溪邊水鳥，想畫一百條醜路的私人出版想法。 | 小事當探險、誇張標題，想邀客吃飯卻拐彎問路；畫不對小鳥也能乾脆欣賞。 | 共享探路、滷味攤、吃漂亮冰，不必每次糾正路標；不將測線變醫學診療。 | L215–242 |
| 10:1 | 宋柏宏 | 修簷槽、獸況板、石皮獸磨石；10D空哨管在舊工具箱，無影震動盤能在休假瞎猜。 | 像水電師傅先嘆氣再念，對外地人直視野獸敏感；嫌獸擋路卻帶牠喜歡的磨石。 | 看獸群、護禮儀、掃彩石或吃便當；別總由阿茸糾正，獸群有自身生活，不成為玩家隨從。 | L107–113、125–144、179–183、786 |
| 10:2 | 阿茸 | 調誘鱗架及伴獸跑腿協調，住屋、代睏蛾飢餓、茶攤猜牆痕；10A追回便當錢引出繩。 | 直接快、毒辣調侃、讓路半側身，會觀察獸況但餓意仍困擾。 | 安靜等鱗雨、吃滷肉飯、協調糾紛可不必派玩家；不能每次靠糾正宋或新生才有戲。 | L115–144、157、786 |
| 11:1 | 簡佩芝 | 真理髮手藝、拒活物放頭上；收藏瓶蓋而不喝汽水、愛不解說魔術，母女髮型分寸。 | 短直護短，討厭客人任何事問媽媽，熟客才可以幫說話；孩子道歉時皺眉。 | 看魔術不必解開、吃鹹湯圓、普通聊天；不創玩家理髮系統，也不讓她每次教人做自己。 | L239–250、268–278、890 |
| 11:2 | 黎步冬 | 普通野餐品借用、襪子漫畫阿公八十幾回未找到，想完整關店曬太陽又愛多借毯。 | 正經囉嗦細節、反覆爛笑話，自己忘午餐不肯承認；可以認真研究借用者用錯框。 | 野餐、看漫畫、看別人晨跑，襪子永遠找不到亦可；不以借券賠償或任務建系統。 | L252–278、890 |
| 12:1 | 甘阿雀 | 活藤屋巡檢、代排多肉與賭根；12A忘折枝尖的地方災難、舊備忘錄是既有故事素材。 | 精明護短、菜市場口氣，生氣敲三下木槌，嫌材料供得神聖；自己不會種花且想睡陽台。 | 去看普通午睡、屋主閒話、週末拒接工作，不反覆善後救街；備忘錄非固定派工。 | L149–154、165–187、198–202 |
| 12:2 | 季蓬 | 採絲及寄錯軟硬絲的12N背景，兩連霸廢植栽卻想輸、收空雲殼做隔音床。 | 一本正經敷衍，遇感興趣的殼材質才碎念；不愛被逼參加活動，可能裝死。 | 讓不想紅的願望本身成立，甚至真的輸，不把怪花變意外受認可的固定轉折；可只想睡覺。 | L156–187、211–215 |
| 13:1 | 賴圓姨 | 老傘舖普通修傘、相容釉扣，13A在意借去做帽扣的零件；廉價模型火車、下午休息半小時。 | 乾脆粗魯、估價單按錯桌角；裝錯把手直接拆，不讀靈魂或浪漫化執著。 | 可以看玩具、吃豆花、不修成功也可；和09雅絃不同，不讓所有修物者成為技術說明員。 | L213–223、238、246、484 |
| 13:2 | 屈沿 | 疏身客用真接件翻小冊，給紙偶配字，13N印錯樣液標語引出生活趣味；集普通郵戳、早退買米糕。 | 試作是認真護小帽，隨口把放在傘架當帽子喜歡；實際附身、讀心、人格切換非能力。 | 郵戳交換或紙戲安靜退場，不固定代演活偶或神祕導師。H08-3留第08批。 | L225–238、259、484、549 |
| 14:1 | 陸秋眉 | 後台真布、木框修整、偶演紙戲，夢散與真物可並置；一心愛敲鼓及動物劇。 | 精簡解說、少干預，遭用夢形評論造夢者會制止；不逼漂亮短夢長留。 | 修枕套、看景、沉默或看沒演完的戲，失敗不必變成勝利。不要把短夢作他人秘密證據。 | L213–223、251–265、491–500 |
| 14:2 | 游小闊 | 茶攤、短評、未演結尾留白、等三椅四十分鐘；壁行裔是真居民非夢偶。 | 先下結論後補理由、忽慢忽快，能拿自己開玩笑，挑飲料、愛廉價點心。 | 看戲可以永遠沒有答案；可以是過度熱情觀眾，不和秋眉固定正反；不成解夢導師。 | L225–265、491–500 |
| 15:1 | 沈阿沫 | 冰車、露天展票務、醜旗剪紙、照顧果園真貓；有夏日展演罷工等原稿候選。 | 爽快忙急、直接承認猜錯口味，碎念但關照；等不到耳嶺影對上先吃冰。 | 看表演、閒聊、買錯果子不必上升記憶道理；醜旗不必次次翻紅。 | L177–185、200、455 |
| 15:2 | 阮大環 | 六肢寬顎裔真居民、真座具試用，握柄掌印方向帶出能力背景；彈珠、電影、熱麥茶。 | 慢、笨拙、少講先試，有實際安全問題立刻制止；不懂像不像以前，先提醒漏水。 | 一起看影片、試坐、推彈珠不爭勝；不可從記憶直接保證強度，不每次都是阿沫的善後。 | L187–200、223、455 |
| 16:1 | 姚筱帆 | 正常杯子店、普通陶釉與電影票，收修槌引出16B；曾記住朋友不加糖。 | 平口氣、把吉凶杯問題落回裂縫，佔錯棚位裝作正常；可以真愛歪湯匙。 | 看電影、腌菜、擋舊電影票，不每次以反迷信教育收場；無預知或信用系統。 | L145–158、172、195、208、527 |
| 16:2 | 唐魯 | 回繩、普通漂流物，寄件地址烏龍與冊頁引出16A/D；魚排吸引鳥、鹹魚磁鐵、模型船夢想。 | 靈手但等購物沒概念，不糾正吉祥信念只摸尖角；對非魚醜物乾脆開玩笑。 | 寄讀一張卡片、觀鳥、做壞木片也不必成功；不讓他替玩家分派命運或解釋每個岔礫。 | L160–172、182、208、527 |
| 17:1 | 岑浪 | 接潮與觀潮船、小孩看海臨時看臺、醜肖像、昔日星際遠航；戰鬥念壓的地方觀察僅敘事。 | 熟友般直爽愛熱鬧，敢賭小事，不喜深奧寓意；能談遠行與想回家並存。 | 一起看海或者吃午飯、只看熱鬧；不用把每場意外都變成觀眾稱讚，I-A不讀未公開秘密。 | L147–161、181–183、201、450 |
| 17:2 | 阿辭 | 自主念獸、辭職念頭生成後仍自主選職，半心劇場和前寄念所工作；17B布景扇列。 | 嚴肅專業、反駁出生決定職業，享受掌聲也可演沒人鼓掌的戲；不承認暈船。 | 可有普通吃飯、代班、普通走路練習，勿以同理勵志解釋牠的每個行為；不操控他人意志。 | L163–183、214、449 |
| 18:1 | 鍾燕歸 | 前山區救援、茶岸小食、地方救橋圖稿，愛懸疑小說；英雄畫可不考證而喜愛。 | 短直、神蹟全救說法翻白眼，不一定吐槽；不知道會直接承認，失望者可以坐著。 | 喝自己的茶、看小說、一起找圖不必有答案；勿變救援隊長與神話真假裁判。 | L166–181、200–207 |
| 18:2 | 陶果 | 小匙工藝與命名、給小孩做便宜匙，18A展件微震令杯走；仿幣說法興趣。 | 熱鬧自信，盛大名稱與普通實用性反差，清楚標普通物；可真誠沉默不一定搞笑。 | 打球輸、爬坡或吃布丁，不每篇都拿假神蹟被燕歸打臉；不以名字施法。 | L183–207、217–219、251 |
| 19:1 | 游晚晴 | 版畫寫生，留白因睡著、雨淋爛糕餅畫，19三能力背景的痕跡圖像；喜歡平常怪視角。 | 直接否認自畫能證鬼，遇巨響先裝沒聽見再嚇自己；不擅小孩討價，也有審美自信。 | 不必回回醜圖成熱門，可失敗、午睡、畫普通風景；不當追鬼調查官。 | L139–151、169、177、190、203、398 |
| 19:2 | 杜廣 | 旅店及免費看熱鬧椅、4手2腳普通練舞、槌球；關心空椅聲與客房安寧。 | 遇客房異聲願等半天、被自己鑰匙聲嚇，認真跳舞不愛被看。 | 住客只談吃麵或睡覺；可道歉與不解謎，不把客棧主人變超自然資訊服務。 | L153–169、177、190、203、399 |
| 20:1 | 鄭阿枝 | 老機械照顧、修造攤、舊木把與普通花，修夕陽椅失敗回藤椅；重視收工。 | 對物耐心對客未必；先救花再看花瓶機器，會聊天半小時；不隨口保證修好。 | 看日出、交換小玩具、拒接大工程；不必讓她每次復原或發技術任務。 | L157–167、183、188、210、397 |
| 20:2 | 方冬 | 自主機械生命，送信、小物暫存及門牌畫收藏；自己做醜紙盒送朋友。 | 工作工整、把普通小事當大事，搬錯空箱後沉默走，送禮不言；不想升級外殼。 | 休假聽老機器、自己參觀普通物使用；不是阿枝製造物、玩家機械夥伴或職業任務。 | L169–183、188、210、397、441 |
| 21:1 | 林若棠 | 非活體樣品收束，電影海報與蛻質現象，私藏裂革普通回憶、想做片單。 | 短快直，依原樣無變化可能最成功；冷冷抱怨想下班，會改口，也會看鴨子電影哭。 | 一起看正經片名爛電影或只等樣片，不把她每次當正解裁決者；醜件可一直不漂亮。 | L181–216、251–263、568 |
| 21:2 | 方尾 | 小戲院放映，殼球業餘右反手，保留父修歪椅；電影鼻頭海報既有兩人交情。 | 講故事故意帶偏再接回，會自笑逞強，談影片慢；被問薄膜鍊飾品時反諷。 | 殼球真的輸、看片、看白狗；安慰可具體問毯子、不上人生課。與若棠同愛電影但職業與態度不同。 | L218–263、568 |
| 22:1 | 周青霓 | 修普通器座與皮箱輪、鍋把；退瓣戲票根、和朋友看完電影的愿望。 | 直接示範、對尺寸模糊者不耐，觀戲握拳；嘴硬說看戲為檢查螺絲。 | 可以觀戲不解說，還工具請冰，也能接受有限短瓣；不要凡事用魔法修好，與26修實器不同。 | L150–161、171、485、491 |
| 22:2 | 阿湯 | 柳岸冰車與馬鈴薯速寫，擠果汁失敗改用普通壓器、陪錯過末班車者聊天。 | 嘴甜卻不免費加料，慢半拍補關鍵話，會以額角頂冰桶展示普通生活。 | 私人畫展候選可以無人喜愛，不要玩家幫他證明不太像的藝術価值；不以外形揣定優惠。 | L163–171、485、491 |
| 23:1 | 秦有簷 | 做小店門牌與室外展掛，欲為老店做無名回憶牌；買泡芙、醜公仔及街坊遊戲。 | 隨口吐槽，安慰卻留一塊舊牌，裝反先辯後門版；可做沒寫字的未完成牌。 | 可吃點心、猜誰起晚、退貨仍各執一詞；不必每次用尺寸解說或把醜牌得獎。 | L256–273、293–300、674 |
| 23:2 | 沙小澄 | 夜間寄放處、偶拍曬白形體、怪布旗及私下紙偶演出；玉米草地照片。 | 對不喜的紙偶直說，喜歡就坐到散場；秦先講她再補但也有自己的話題，忘晚餐。 | 單獨看旗、等吃便當、不要劇透；不是放映者、考古者或保管玩家資產。 | L275–300、674、693 |
| 24:1 | 田珊 | 乾側二手桌遊電影票、記電影末句忘鑰匙；24故事背景誤名雙界樣件、想拍魚、誤認舊件為紀念品。 | 很快生活化比喻，先吃飽再看白邊；討厭拿普通店物試傳聞。 | 普通狗尷尬照、不想要奇觀的展覽、小桌遊缺規則亦可不補；不過度講異界本質。 | L146–152、164–176、189、202、215、470 |
| 24:2 | 樊寬 | 環腹客岸口搬收、局部回流架及舊帽，24A改錯來源標示、24D見空托座。 | 安靜一兩句，小氣卻買帽大方，不願演遠親六帽套足；別把腳錯說成手，流向變先觀察。 | 一起看字幕、買帽、輸牌，不要求他表演族形，無需替田珊解題。 | L154–176、189、215、470 |
| 25:1 | 唐映秋 | 修坡車、真接架，魚鰭車及桌邊彈珠，早年大型展演後自選普通修車，偶然紙花卡護膝。 | 直而響，不替人決定，對花俏裝法皺眉自己偏愛魚鰭；失誤非長期魔術嗜好。 | 焦餅與彈珠、普通車也值得過一日；不必證明早年轉業「有用」，不固定和米洛開罵。 | L186–194、206–234、755、769 |
| 25:2 | 闕米洛 | 木製小模、圖牌、醃蘿蔔及窗紅葉菜、超大帽及小桌巨鍋模型。 | 回家才想起笑點笑撞桌，對到家杯訊件晚回不以為意，討厭被解讀作品為心事。 | 直接敲門、分菜、野餐；不能靠地方資訊法則代分析人心，不每次替映秋提醒錯誤。 | L196–234、755 |
| 26:1 | 林冬匙 | 麵糰店晚班、二手說明圖、醜紙鳥徽章、桌戲置物椅，原有26紙偶接球短劇的旁觀。 | 價格直白，孩子醜紙偶耐心，對明知把手不是門把的人等拉完才吐槽。 | 玩桌遊、找漂亮無用杯托、下班吃飯；不是教師或演示能力的固定導遊。 | L155–163、176、184 |
| 26:2 | 裘望浦 | 修長凳與公共小件、普通小腹足獸、陶瓷小鳥與電影，喜窄長凳看江但也愛普通凳。 | 慢吞、冷短笑話，試件不合會退回；不喜被拍紀念照，厭被問電影獸是否親戚。 | 等椅、看鳥、普通側躺，不必每次由他修物或與冬匙爭論拆留；不命令岩石生架。 | L165–176 |
| 27:1 | 沈春枝 | 百孔庭工藝、兩層細亮耳飾待送未命名老友，武俠小說及鳥偷芝麻餅。 | 對接面先轉方向，能承認不知道原本做鳥，不要求客人尊崇作品；生氣不一定毒舌。 | 看武俠、找眼鏡、看鳥巢、單純選杯；不要求審美歧見以理解藝術收束，無材料發放。 | L274–292、320–331、488 |
| 27:2 | 竇尾 | 二手小說共桌小店、看水鳥與怪座具，真尾巴敏感；木魚假尾景及浮邊小燈相處。 | 懶散卻珍奇物興奮，面對貴雕花反問尾巴難道便宜；讀錯人物會坦陳白生氣。 | 讀書、挑適合椅子、看大雨不一定談工藝；不能將奇物用途全變成成功價值，無收藏系統。 | L294–331、488 |
| 28:1 | 彭映河 | 地方刊物、舊物影像拓樣，印反城照兩右把、願做不紅散步刊；下班也愛門、桌球。 | 短停頓、不把答案講完，猜錯會大笑，對過度自信和重問年代沒耐心；不把照片美等於史實。 | 買豆漿、拍普通門、整理無價值插圖，刊物不紅照樣成立；非所有傳聞必須求真。 | L163–179、198–207、448–450 |
| 28:2 | 阿拓 | 普通民生樣架座具、量錯店門、保留不舒適紀念椅；28故事中的現代接力推板非重返古代。 | 得意也用無氣勢話，直接鋸掉不好用部分，盼不擋路，椅被魚湯店放鍋尷尬。 | 靜坐海邊、喝濃魚湯；不每次嘲古人或把歷史題改成修椅，無歷史重播。 | L181–207、217、450 |
| 29:1 | 蔡阿宜 | 大件寄送、馱獸及誤送賀詞地址變門牌，愛連續劇感情戲、下棋與烤魚、外掛布；舊短牌種子。 | 快直反應大但偶沉默，先放明顯急事；被請代說抱歉仍容許當事人不去。 | 看馱獸睡覺、等感情戲、去吃魚，不必做翻譯或強制教語言；喜好旅遊非隊友。 | L209–220、237–239、297、460 |
| 29:2 | 圓生 | 私人工坊修牌、滿房失敗品、做錯甜食、遠友動作不解；八片葉子與舊店未證牌種子。 | 輕乾脆短句、熟了囉嗦，常直接拒絕；三天修整後原物不動亦接受。 | 可以吃甜食、不理解牌原意、不讓每件作品都證明價值；不自動翻譯或讀心。 | L222–239、276、297、460 |
| 30:1 | 陳阿滿 | 漏洞代寫、廢箱夜市盲拍、三百箱爛約定與合不攏箱子；渴望沒紅線荒地卻存不住錢。 | 快市井抓語病、畫對話範圍而非吼，嘴快心軟手笨；章亂蓋不當任意免責能力。 | 可吃蘿蔔糕、盲拍失敗、想懶睡；勿每次用漏洞幫玩家或固定強辯，I-A按公開約定及實際行為。 | L161–174、193–215、241、789 |
| 30:2 | 喀噠 | 自主契約偶、代管夜巡與白天看魚、零號白匣未知、收尷尬封物；破箱子背景。 | 簡短固執冷幽默，拒答翻退件面，實際護短且好奇，受潮關節會卡。 | 休息曬太陽、收小物、等白匣仍未知；不是法律裁判或只盯阿滿，不以D-A改戰鬥系統。 | L176–215、241、789 |
| 31:1 | 莊阿秤 | 撈物與屋頂調平、盲盒舊壺，三套不幹活禮服；31N冷清轉角休息椅、31D辨殘秤。 | 市場俐落熱心、算欠幾分力，還盤洗太乾淨反皺眉；自己撿東西害屋歪。 | 清盤夜吹風、泡茶或撈不到寶，不每回冷門翻紅。I-A特定賴帳意圖非跨人心術。 | L105–111、123–141、163–167、180、784 |
| 31:2 | 盧小餘 | 代排／淋雨／聽抱怨，稀缺峰預測如擲硬幣，愛冷門牆漆領巾與橋頭發呆。 | 年輕懶散冷吐槽，坦白猜反，尾巴拍地；邊際效用語彙可以保留但不固定口頭禪。 | 跟熟人留熱湯與沉默，不要把每次活動變投資、市場翻盤、預測靈驗；H08-2力量與表演待第08。 | L113–141、167、784 |
| 32:1 | 溫岑 | 聲音記錄及醜聲展、深谷長音保留未知，32故事舊畫誤認與失敗謝幕；滑雪為免聊天。 | 興趣給小物隆重名稱，忽略方向，自己有意躲安靜處，買破杯被問價格迴避。 | 從雪景、驚悚小說及熱奶茶延伸，不用聲音來驗收或反覆拿醜聲做得獎轉折。 | L148–169、192–214、257、278、501 |
| 32:2 | 白塔 | 樂器與普通陶木修理、短耳兔雕、烤栗子；把吱叫壞窗修安靜而邀參展，實際欣賞沒有好結局。 | 聲響敏感而厭敲碗，抱怨熟人仍會免費修；警覺接下別人的窗，亦會拉人摸有趣桌。 | 安靜雪景與不快樂的故事可成立，保留不喜聲音的一面；無需總扮溫岑的冷靜助手。 | L171–214、257、278、488、501 |
| 33:1 | 謝大白 | 物業補漆與定彩粉外送、一刀全白牆、試筆觸與躲債；33A留白刮刀。 | 台灣街頭師傅冷幽默，厭藝術流派問話，忘拍粉時把褪色說成漸層。 | 看一刀刮歪、吃布丁、躲進框但不必每次被拆穿；不要成為永恆的專業出糗角色。 | L128–134、146–165、176–180、737–738 |
| 33:2 | 蘇釉 | 定彩粉研磨、墨灘拾遺、廢彩泥陶杯烏龍，33N失敗粉的生活素材。 | 慢條斯理冷面吐槽，以木框拒長話，方向感差怕乾刷風；對同伴也提醒蓋布丁。 | 刮落葉、泡茶、買蛋餅，不總教材料轉化或專門幫大白收尾；H08-1跨院陰影光紋保留待查。 | L136–165、189–193、738 |
| 34:1 | 許穿雨 | 連載小說旅行小報、三部暢銷及不暢銷窗景短文；爛尾館字釘背景、曾過度渲染梁鹿抽筋並更正。 | 急言插話、喜誇大，卻能安靜持續寫作；照片有手指擋住便不算。 | 撞球、炸花枝店想法、單純吃飯而不取材；錯文的更正不預設梁鹿必和解。 | L159–177、198–211、221、366 |
| 34:2 | 梁鹿 | 渡船划手、游泳、缺耳海豹玩偶、廣播節目與拙劣圖冊；34B雨線不背詩。 | 少說話但談船、比賽話變多，喜口述倒楣事，厭被寫成悲壯人物；照片角當鷹。 | 吃飯、游泳、看河、不提稿；允許拒給許素材，不須感動或新和解。 | L179–211、236–243、366 |
| 35:1 | 莊阿芒 | 場務臨時接場，宏大景板只端仙草、曬鞋酸梅、想極短易收拾的戲；非自主偶僅有限工作。 | 急到未完成當過去式，會臨時多添板；對別人拒邀能接受，並非每次硬拉人。 | 看戲失敗就墊鞋、曬太陽、先到約會；不固定成任務分派NPC或每次請六口救。 | L242–259、280–289 |
| 35:2 | 盧六口 | 前搬景人如今烤魚，想餐後留座、痛恨重出江湖；照料附近鳥與短物接手。 | 慢半拍後動手俐落，隔三天吐槽，香粉來立刻退開；曾名角只答扛板左邊。 | 吃魚、久坐不說話，拒絕回劇團就結束；不讓退休人生必須再證明成功。 | L261–289 |
| 36:1 | 沈米 | 食材採訪旅行與小型食藝、收據旅行罐、旅行記常寫普通食材；36A與D民生日常的先後與收尾。 | 有點囉唆，生客先聽，坦白沒吃過，曝光沒帶對物愣住；不裝專家。 | 普通路上看景、聊紙封、安靜吃飯，別讓每件錯帶物發現新用途或料理皆治癒。 | L150–155、170–175、193、359 |
| 36:2 | 石小滿 | 舊書交換攤、偵探小說、未證怪事小冊，喜親友書籤石片；自主岩靈。 | 好八卦、顯擺卻承認猜錯，假問吃門牌但自備可食岩粒，注意他人界線。 | 寫一個自己也不知答案的謎、保留漫畫、分享夕陽；不當解讀活岩或黑山真相的權威。 | L157–170、175、193、359 |
| 37:1 | 蘇穗 | 遮陽用品、試帽、想不用扶的帽、養花粗俗鬧劇；37三能力原稿紅線、報時、旗方向素材。 | 短促、自己先推測，輸了嘴硬說測帽，喜歡的作品稱垃圾；可以自己選擇不比。 | 逛店、養花、喝甜湯，不固定比輸受嘲或變成教練；原有並砂限制保留。 | L177–191、210–212、220、233、246 |
| 37:2 | 方承田 | 望臺觀察維修、獸群逸聞、棋友與昂貴不合路漆皮鞋，37D否定古坡傳聞必有答案。 | 平淡理直氣壯、對沒看到的直接說不知道，棋可故意快輸回家也可忘吃飯。 | 看鳥、買舊畫、穿錯鞋、單純旁觀；不替玩家解所有比賽規則，更不總裁決蘇穗。 | L193–212、220、233、246、587 |
| 38:1 | 麥秋澄 | 洗衣收送、袖補片店、舊報紙冷笑話及無武術高手四格漫畫；幕布誤送相識。 | 慢熱平淡、厭每事被稱修行，叫師父裝沒聽見，熟人求助願停下。 | 看水獸、吃錯晚餐、畫不出笑點也沒關係；不要以年齡或搬運技巧強制成宗師。 | L198–207、222–224、680 |
| 38:2 | 柚小珊 | 舊放映設備租用窗口、愛不重要配角剪貼與爛片；尾蹼裔普通生命。 | 熱情反應快、很有主見又省力，電影式續集誇述日常，介意朋友亂改電影。 | 約人看爛片、桌遊細則或遮陽幕，無需她教電影史或武術，尾巴不造成插隊權。 | L209–224、680 |
| 39:1 | 陳芋靛 | 二手日用器整修、真承載、磨損保留；芋頭、便當盒標語拓紙、醜拼接杯。 | 乾脆先問可用多久，不會因珍惜古董拒拆；修不好道歉且直接處理壞物。 | 原稿已容許失敗不用神奇反轉；可以買芋頭、嫌葡萄乾、借去坐椅，勿當歷史鑑定導師。 | L137–143、155 |
| 39:2 | 祁大禾 | 湖畔大鐘戲院售票、放映設備排座，私拍短喜劇；大雨未放映而分水果。 | 末世預告腔卻只說汽水，笑話拖太長，猜片輸不爽，怕老鼠；並非固定暖心人。 | 短片真的沒演成、水鳥打斷、聊天，勿每次靠他講不明鐘聲或要芋靛收拾。 | L145–155 |
| 40:1 | 邵茵 | 修鞋／包改短、借桌，收藏不必要杯、棒球、甜甜圈休假；40A使用角度、40B收屑、40D舊圖稿。 | 普通街坊略毒，真被誇不自在；先翻背面查實用，反差是自己愛無用杯。 | 可以真的去看球，不一定跟小榭改造物或證明實用才有價值，不新增玩家外觀收藏。 | L183–187、197–204、214、227、240、509 |
| 40:2 | 江小榭 | 展演道具有限胚粒，舊相機拍野餐忘收椅，照相館防反光罩；40A盒底下沉演出、40B手形意外。 | 平時慢，熱衷才講很久，不懂先懷疑自己說太怪，厭像鳥；真完成品會交付且未硬化可安全收束。 | 攝影、野餐、碎殼也可一事無成；造物必為有限非生命，勿每次把失敗造物寫成意外掌聲。 | L189–204、214、227、240、509 |

## 40院雙人互補及互動定位
此表的既有關係只引用各院第三章，非研究新增的正式關係。差異候選為未來作者可擇用的方向，不要求每篇兼有兩人。
| 院 | 原文關係／定位及其具體差異 | 研究建議與警戒 | 原文 |
|---|---|---|---|
| 01 | 多年朋友，共同冒險與生意；洛芙奔放交易，百面創作與審美。 | 可以一起吃冰，不固定百面善後或洛芙發冒險任務。 | L85–101 |
| 02 | 舊鄰居，共觀月；見月嚴謹觀測，小石重真材料但賣仿品，私下看電影講八卦。 | 見月坦白未知，小石也能判斷真偽；不固定長輩糾錯。 | L133–167 |
| 03 | 跨區換貨熟人，跑腿顧影對採砂代喊，互留網兜、粗砂墊桌。 | 兩人的節奏差由地方慢拍及工作產生，不靠兩人一問一答講物理。 | L150–168 |
| 04 | 演員及挑剔觀眾，未必看清才不笑；白肚珍藏票，黎飛想演悲劇。 | 兩人的評價歧見可以持續，不需以掌聲結束。 | L239–253 |
| 05 | 原鄰居，醜山照片竟演為街坊趣聞；可一起吃飯不聊天。 | 春福唱歌與映璧看小物各有私人方向；別重演同一醜畫翻紅。 | L244–260 |
| 06 | 茶食店主與熟客，找失物、拒把招牌當電影道具。 | 添海回憶海路、烏岬追現場，兩人都能自行安靜，而非固定搭檔。 | L231 |
| 07 | 多年朋友，同待沒發生的午後；店主不愛談天氣，畫者為短暫霧形著迷。 | 各自失敗、喜愛普通椅及普通麵，無須導師和學生。 | L267–273 |
| 08 | 先因麵鍋照明失誤，後採可靠菜單燈；兩人各有朋友。 | 實用與好奇可互換，普通燈成功不等於所有怪燈無價值。 | L188–190 |
| 09 | 溪岸熟人，傘布墨漬爭議，又一起吃晚餐。 | 雅絃快嘴審美、長橙探險式小事，兩人可以看片都不成修復員。 | L235–242 |
| 10 | 修簷／誘鱗上下游街坊，交換薄荷物與短哨協助。 | 同遵真實獸況，但一個提供務實修理、一個觀察步態與協調，不都訓話新生。 | L125–144 |
| 11 | 鄰近店鋪，借凳及理髮排隊相識。 | 佩芝短快，步冬重複鋪陳；她要拒絕對話也可不吐槽，他不用每次借錯用品。 | L268–278 |
| 12 | 上下層藤屋鄰居，叫床換絲；曾床被頂高。 | 阿雀要生活安穩與季蓬怕吵相合，卻不同於責任／懶惰道德對立。 | L165–187 |
| 13 | 熟人借錯模型車廂；傘舖与紙偶配字兼郵戳各自工作。 | 同是接觸器物差異，但疏身客是自主居民、不是修物結果。 | L238 |
| 14 | 戲埕街坊，背面木鞋評價認識；後台收放與觀眾等待。 | 容許小闊改口想看正面，秋眉修枕套也可沒有玩家介入。 | L251–265 |
| 15 | 塔腳街坊，便宜冰、旗與真座具交集。 | 阿沫爽快選口味而大環慢試承力；不要以共同比賽或商品美醜收束。 | L200 |
| 16 | 唐撿回姚普通杯後熟識、二手物交換與喝茶。 | 姚直白實用與唐默許對方信念，兩人並非共同反命運教師。 | L172 |
| 17 | 港口載布景相識，演出鬥嘴，互捧亦拆台。 | 岑浪即興也會備事，阿辭排練也會冒險；避免以念獸誕生原因決定人物功能。 | L181–183 |
| 18 | 燕歸曾協助胖匙搬運，陶果修餐具、收普通石。 | 傳說語言的拉扯與真情相互存在，燕歸也喜歡孩子畫，陶果也能拒假。 | L200–207 |
| 19 | 因空門留白畫吵過，後借畫到別處，仍不認輸。 | 不強迫和解；晚晴視角美感、杜廣睡眠與私人舞，怪事可能少講。 | L169 |
| 20 | 老鄰居而非製造者／造物；方冬送老機具，阿枝收木把。 | 阿枝先救花、方冬默默送禮，可各自存在，不讓自主機械充當工作工具。 | L183 |
| 21 | 失手鼻頭海報成共同回憶，熟朋友各自看電影。 | 若棠愛質地、方尾愛話題／片單，不固定質材專家和笑柄。 | L251–263 |
| 22 | 舊鄰居共同看短片，青霓掛速寫在修器攤。 | 修器重支承、阿湯愛不太像，隨手承認偏好，不強迫普通紙扇輸給魔法。 | L171 |
| 23 | 借簷巷舊鄰，寄放忘取門牌，偶做紙偶戲牌與退貨。 | 秦門牌設計／沙夜班及私趣，可能各自發呆，不能一個專門提供笑梗另一個吐槽。 | L293–300 |
| 24 | 多年生意熟識，接界盒檢查與帽票交換，牌局可爭吵。 | 田珊熱情快語、樊寬少話，兩人不共有乾／玄湯位置限制或相同背景。 | L164–176 |
| 25 | 坡車草圖八輪四個是圖，跨街坊朋友，各自家庭。 | 修真實支架與畫形貌目的不同；可分蘿蔔、未即時回件不用情緒分析。 | L206–234 |
| 26 | 長期街坊，晚班烤餅與托架調整往來。 | 冬匙快、望浦慢，但不用老師學生；拆留歧見可能無解。 | L176 |
| 27 | 鄰近街道舊識，浮邊小燈找門口、小說共桌。 | 春枝以接面、竇尾以身形使用感；耳飾老朋友未具名，不推為竇尾。 | L320–331 |
| 28 | 多年街坊，樣圖與當代座具互借。 | 映河外在痕跡及阿拓現在實用不同，兩人都有失誤與不必講史的生活。 | L198–207 |
| 29 | 老鄰居與不定期合作，搬長卷及修布尺，交換冰。 | 阿宜急語、圓生少話，不固定送貨／解謎兩人組，外送非玩家操作系統。 | L237–239 |
| 30 | 三百廢箱合約生意冤家，代管及盲拍、逐漸成損友。 | 利益衝突具體，不把白匣謎或契約真意任意解開，亦可就喝茶看魚。 | L193–215 |
| 31 | 上下游鄰居，漂物、留湯、調屋頂、互留麵條。 | 阿秤市場腔，盧小餘年輕冷吐槽，各犯囤積／排程錯，不把兩者重複成商務話術。 | L123–141 |
| 32 | 醜聲展民間藝術對手，不必助手；看雪、栗子及抖桌時交換立場。 | 溫岑追新聲而白塔喜安靜不等於永遠對立；同場也可都不講。 | L192–214 |
| 33 | 供貨／外送與回收廢彩，留白街坊，賭蛋餅。 | 明快敲刮與慢速留白確有區別，但不能人人都以賭局或迷路出糗開場。 | L146–165 |
| 34 | 不成功採訪、抽筋被戲劇化後更正，時而偶遇而非搭檔。 | 保護梁鹿拒寫的主體性，不強制好了傷疤忘了痛，許也有不工作的日子。 | L198–211 |
| 35 | 舊大型搬景同事，無上下，六口退休可拒阿芒。 | 急躁接場與下場慢半拍，在生活或合作都不需固定解決麻煩。 | L280–289 |
| 36 | 自小相鄰住戶，親如手足，未定血緣；旅行與漫畫往來。 | 沈米囉唆、小滿八卦；美食或小石均非專門安慰或養成。 | L170 |
| 37 | 多年鄰居，修窗包望遠鏡，試帽比賽尾段錯位。 | 蘇穗輸贏體驗與承田主動省事不同，容許兩個人都不參賽。 | L210–212 |
| 38 | 錯寄幕布後變遮陽，互看爛片及四格漫畫。 | 秋澄慢熱、柚小珊熱情，可讓不追武術的生活自然，無師門配置。 | L222–224 |
| 39 | 戲院借修座具熟識，空椅被道具牌誤會後回正常店務。 | 芋靛先問用處，大禾愛一物多用；劇院不是永久專業搭檔。 | L155 |
| 40 | 三弧街認識，碎殼刮袋、買杯及相機交互求問。 | 實用和形體本身各值得喜歡，不需固定兩極對錯或誤認杯罩結束。 | L197–204 |

## 跨院有實質比較價值的故事功能與對話聲音
以下比較用固定原稿行號；不是性格分類、角色配額或新跨院關係，特別區分共同普通興趣與實際敘事骨架。

1. **吃飯不講專業的店主**：05春福L198–216愛唱歌且留無肩石桌；06添海L214–218誇普通仙草海洋特色反感，對船長誇口短問；07無晴L247–253甚至找到談鞋墊三小時的客人後悔；08碗根L172–176不管昂貴光簷只關心麵辣及照菜單。共同為日常店舖，不能讓四人固定成「難服務→主角替他修地方奇器→老闆感謝」。春福可以主動吹噓，添海以沉默及照顧平日熟客，無晴風向觀察和反專題聊天，碗根則重可見食物；同樣吃飯不需相同聲音。35六口L263–276另有退休搬景的實體專業與延遲三日吐槽，他歡迎吃完仍坐的人，36沈米L150–155為旅行食藝記錄而非店主。
2. **表演創作者想要何種觀眾**：04黎飛L197–213希望不搞笑並避免被迫逗人；17阿辭L165–177害怕無聊，接受沒掌聲仍對自尊重要；14秋眉L215–223喜歡猜不到結尾且照顧真物，35阿芒L244–259想要短戲少收拾、卻主動添板。其願望互不等同，舞臺故事可以成功卻沒有笑、有人拒演、散場未完、普通收工。勿以同一創作者遇不理解最後掌聲大作代替各自的喜惡。
3. **觀眾不只是吐槽配角**：04白肚L219–235是票印收藏與怕遠、在第一排才看得清，重作品安靜坐下；14小闊L229–247偏愛荒謬小戲，罕有的動作與中斷也值等待；32白塔L173–182寧靜與無好結局作品，卻曾主動邀摸抖桌；24樊寬L154–160關心誰留片尾而不評片。這些觀眾未必要由玩家糾正、引導或回饋導演，亦非建立共同評審制度。
4. **普通修物與真用途**：09邱雅絃L201–207修傘及玩具外套、以私人釣魚及對醜形感受展開；13圓姨L215–223老傘舖與相容接件、私趣鐵道模型；22青霓L152–154器具短瓣接合與真支承、休閒退瓣戲；20阿枝L159–167可修故障器成不同用途，破花瓶先救花；39芋靛L141–143先問還想坐多久、可直接淘汰壞東西；40邵茵L185–187修改布袋鞋，重刮不刮人卻收藏不必要杯。共通是民生物件，不是六種只換名的修復解謎。不同物理範圍、情感重點、生活嗜好與失敗後反應要保留。
5. **座具不必每次都出搞笑事故**：15阮大環L190–196先實試真承載、愛彈珠卻怕冰；26裘望浦L167–174退不合試件、陶瓷小鳥與不願被拍；28阿拓L183–194改古樣成今人可坐，不喜復刻也保留不舒服紀念椅；27竇尾L298–316是使用者而非精密器工，以尾巴舒適及閱讀；39芋靛L141–143重留座及原扶手磨損。共同「椅不好坐」不能直接等於重複人設，風險出在每次以丟臉椅→新改造→掌聲結束，可以直接不採用、等人坐，或只在椅邊聊天。
6. **電影關聯者的邊界**：21方尾L220–231有選片、真正放映、掃座及殼球；39大禾L147–151戲院售票及設備輪值且私拍短喜劇，末世預告語氣；38柚小珊L211–218是設備租用借幕，剪貼無名配角；23沙小澄L279–291已是寄放處夜班員、紙偶休閒，不再是放映員；24田珊L148–150二手舊票兼桌遊，記片尾；09雅絃L205只偶看爛片、非策展修復；21若棠L185–191旅行海報與不想承認哭，22青霓L154想完整看完一場，07無晴L249偏粗俗小說而非影片工作。地方私人興趣合理重疊，未來可讓看片者對同一作品持不同意見、安靜看完、沒看到或早走；不要求統一電影職能、觀影反應與笑點。
7. **景物記錄者並非同一種美術解說員**：06烏岬L223–227記錄海路與章魚現場，尊重不拍人，25米洛L198–202民間模型輪廓及醃菜，07啟風L259–263觀察短暫氣象、不太能畫人臉，09長橙L219–231地表安全線／水鳥小報，28映河L165–179整理舊照來源、也會挑圖作插畫，05映璧L222–226岩色寫生與畫吃東西背影，19晚晴L141–151版畫普通物及害怕巨響，40小榭L193想拍普通人像及忘收椅的野餐團。這些人都能觀察，但目的、什麼值得留下、對被畫者感受與未知的態度不同。不要每篇讓他們找遺失資料、畫錯再發現神祕秘密或用漂亮影像獲得認同。
8. **居民的創作可以尚未完成**：11步冬L258襪子漫畫八十多集仍在找襪子；38秋澄L202四格冷笑話未想出第一笑點；14小闊L231品茶小冊幾次停第一頁；28映河L168不紅城市散步刊、採訪只問出豆漿；36小滿L158想寫自己都不知謎底的故事；34許穿雨L161–165暢銷也有沒人買的旅館窗景。這不是一組應由玩家完成人生願望的任務。作品未完成、銷量低、自己喜歡、不再做都可以自然存在。
9. **收集興趣不等於遊戲收藏系統**：04白肚L219–221普通郵票，13屈沿L227郵戳來源、米糕，15阿沫L180–181旅行醜旗不記字，23小澄L279–281旗圖接龍，16姚L151電影票，11佩芝L245瓶蓋卻不喝汽水，39芋靛L141拓便當盒標語。都足以支撐閒聊、出門看小物，並無替各人湊齊全校物品、解鎖獎勵的正當性。白肚與屈沿若有跨院接觸機會也只是第08批候選，沒有原文明載相識。
10. **有輸贏感但不固定競賽教練**：37蘇穗L181–191輸了生悶氣而可選不參賽，方承田L197–206偷偷快輸下棋卻可能認真忘吃飯；21方尾L224右反手殼球輸了買飲料；29阿宜L212下棋輸多會耍賴；34許穿雨L163撞球輸不耍賴但找熱身理由；18陶果L189打球技術差獨自練。不同競爭心可以支持玩家觀看或一起活動，也可以不贏，不要把同類競賽全導向勝利及成長。
11. **看似強大的非人生命與普通人格**：01百面L93–101古老活造物可重排自身；17阿辭L165–171由辭職念頭誕生仍能自主選職；20方冬L171–183機械生命、自主外殼喜好；13屈沿L227–238自主疏身客的接觸條件；30喀噠L178–189廢約紙頁成形，有脾氣與看魚；36小滿L158–170岩靈不能任食他人或礦物。不要都寫成人類主角教牠們成為自己或賦予情緒。對身體限制可作局部日常而不派種族技能，H08-3未提前裁決。
12. **解說者風險來自職業用法，不是性格天然缺陷**：02見月L137–141對真未知承認不知道；18燕歸L170–181不替別人判神話；19杜廣L157–167不證所有怪事，37承田L199–206坦承沒看過化石來源；29圓生L225–227討厭被迫說已示範事。可以不解說、暫不答、只談自身認識和不確定。不以NPC「什麼都不知道」當固定假深刻角色，更不能以他人說話猜出玩家的隱藏身分。
13. **拒絕及反感的不同表達方式**：05映璧L224很討厭被敲手指、01洛芙L91拒賣朋友贈物、34梁鹿L198–209拒被寫悲情、35六口L267不想回劇團、17阿辭L175–177拒把自己當衣架、24樊寬L158不表演遠親六帽。前者是身體界線，次為紀念物權益，後面是自述、自主職業、舞台尊重與不刻板化；遇到玩家詢問可拒，不必以玩家成功說服及對方感謝結束。
14. **冷嘴與熱心不宜合成一人一語氣**：13圓姨L215工作乾脆與年輕時傳承，18燕歸L181會攤位留安靜座位，11佩芝L245對小孩道歉先皺眉，39芋靛L143對修不好椅直接道歉，35六口L265–267喜歡客人在攤坐久，06添海L217先讓學生拿去退貨再吃飯。照顧他人的方式不同，保留不安慰、實話、坐著不動、處理可見生活需求。不能一律寫「你要相信自己，謝謝你幫我」或把每名嘴硬者簡化為外冷內熱的正能量套路。
15. **勞務搭檔/交換風險**：10宋與阿茸L125–144簷槽維護／谷底調校，12雀與蓬L165–187活屋叫床／上供絲，31秤與小餘L123–141上下游漂物／代排，33大白與蘇釉L146–165早市料／廢彩，30阿滿及喀噠L193–215有曾經三百箱債務。都有日常來往，材料、原因與情緒不同；但未來每次「又被同事抓包、互嘲、去幫忙」的三步寫法確會重複。可讓各自出場、拒絕協助或事情不重要。這不是要求刪去街坊損友的設定。

## 敘事八項原則的本次驗證與後續風險
正式權威故事系統規劃第二節及05§16所列八項不設配額、不要求4,800個完全唯一結構。逐人原稿具體可供檢查的生活材料大量存在，但當前試作片段非已創作故事或固定演出台詞。
- 劇情結構：12季蓬L160想輸植栽大賞；27竇尾L298沒想證明品味；這些人不適合反覆受嘲→證明→認可。
- 情節轉折：39芋靛L143可處理失敗品，20阿枝L159做夕陽椅未舒適就回藤椅，40江小榭L214曾有意外掌聲。保留各自，勿把失敗反轉定為通用解。
- 衝突模式：34梁鹿L198–209被誇張報導後雖更正但仍防備，19晚晴與杜廣L169仍不認輸，30阿滿與喀噠L193是債務衝突；無須靠玩家讓彼此理解。
- 人物反應：02見月L139短直與坦承不知，06烏岬L224尊重不願被拍，14秋眉L219反對從露夢判人格，37蘇穗L181生悶氣，皆不可用固定驚訝、懷疑、領悟、感謝取代。
- 對話模式：11步冬L262–264認真把無關細節說很長，15大環L192先動手短說，35六口L265過三天才拿來玩笑，24田珊L150快速比喻，29圓生L227親近後會變囉唆；不只替換專業術語或為各人創固定口頭禪。原文已有多種節奏，不意味未來正式對話已被驗證。
- 故事收尾：14小闊L229留結尾空白；34許L163有賣不動窗景短文；32白塔L180喜無好結局；36小滿L158自己未知謎底。未知可不回答，也可沒有成長。
- 幽默模式：03林阿川L137地方延遲笑、30喀噠L182、186情緒紙面及退件拒答、39大禾L149語氣把冰箱沒汽水寫得末世般、34梁鹿L185普通倒楣事口述；笑由真實法則、視覺、節奏、人物欲望、日常事件多元產生，專業出糗或無用作品翻紅只是其中部分。
- 玩家定位：04白肚L235交換票、05映璧L258沉默看山、13圓姨L223吃豆花、35六口L267希望客人只坐著、37承田L206有時不出場反更好玩。可設玩家旁觀、聊天、只是參與或自身出糗；不改設定身分，不開工作／好感／招募／移動／永久結局機制。

## 後續承接與已有材料的界線
- 第05批§7.1已有18組22名生活興趣原證（羅小石、黎飛、白肚、葉添海、高碗根、簡佩芝、賴圓姨、岑浪、鍾燕歸、周青霓、阿湯、田珊、樊寬、沈春枝、蔡阿宜、溫岑、許穿雨、石小滿、麥秋澄、柚小珊、陳芋靛、邵茵）；本次80名第三章研究均已納入，認識個人不只從職業推論。此22人皆有具體私生活或行為，不能把其餘58人判成沒有生活。原文未精確設定生活細節、某願望是否實現、熟友是否具名、口吻是否在所有情境代表性時留白。
- 第06批§9、§12提供具體場景入口，如02山城雙桌早餐、13三門把、24半餐街、35工作庭、39退休鐘；NPC工作／出場位置從第三章各人資料判斷，場景是可回訪地方，不建NPC常駐、時間表或每次故事出場配額。場景與人物關係不等同立繪/實圖已驗。
- 第08批先查02第19章T-A、I-A、D-A的局地界線；第03批同名地理未知不推成跨院鄰居。現有第三章明載的跨院生活例有01洛芙跨星球、05春福昔外院工作、17岑浪星際往返、25米洛想入門探友、29蔡想去海洋魚宴、37承田和旅客下棋等，未具名其他院核心NPC，不能據此建立正式關係。04白肚／13屈沿的郵票郵戳或22青霓／21若棠的電影興趣僅可自然擦身，H08-1～3另批處理。
- 第09批可回查逐人列出的第四章能力背景中的明載角色，特別02仿深藍盤L203、12季蓬寄錯絲L211、18陶果試件震杯L217–219、29圓生八片葉L276、37方承田古坡說法L246、40小榭白殼展L214。地方技能不是正式能力取得，未出場的人不補造同路經歷或用戶須幫忙蒐集四份物件等前置。
- 第10批正式承接八項規則，應用整條120故事及480里程碑判讀，非本批分配出場或預寫對話。尤其04黎飛、17阿辭、35阿芒三個表演相關者，不能全安排相同創作遭不理解情節；39芋靛可直接捨棄失敗品，12季蓬希望不翻紅，21若棠無變化樣片成功，皆有不同轉折。對於人物語言風格原稿例句不足的情境，未正式撰寫，保留作者自由與驗收後續。
- 人物立繪及表情待美術階段：原有對話／身體反應可作觀察，例如03柯鈴耳羽、06烏岬鰭脊、30喀噠紙面、37蘇穗轉眼與34梁鹿推開鉛筆；不新增每人表情配額、造型、語音或表演動畫。正式成本與真機未測。

## 狀態、證據與限制
- 源文件所有40院第三章已逐段讀取（以83固定來源的章界json，抽取第三章完整非空行及其餘第一、二、四、七章含完整人物名字的行；01–04初次大工具回傳截斷，03再從逐人全文提取補讀，04段落可完整取得；01及02完整段可讀）。具體人物常以名字的後半、綽號或代稱出現，本次跨章名稱擷取不是全文語義掃描，相關資料以第三章與第五、六批研究入口、以及已顯示的第四／七章上下文為主，不宣稱重讀全院世界觀或全部候選玩法。研究重點不是逐行原稿校驗全部能力故事，具體正式情節及所有實際對話均尚未創作。
- 目前本視角已證人物設定矛盾0、需要修改人物設定0、研究待修0、待使用者裁決0。來源維護已有本次授權的01L75及17L109/141/145，這些只是狀態措辭。注意39L137綽號櫃腳醫師非醫療職能；19角裔、06鰭裔與25窄鰭裔、17念獸、30契約偶等不能推成統一種族、靈魂或宗族結構。原稿保留的早期修訂記錄（例如23L693及25L769）是歷史，不當現行人物。未發現需新增正式角色ID、修改原稿、設定統一性格或增配額的理由。
- 獨立研究者僅在共用的固定來源下完成本檔，未讀另一研究者原稿或整合資料，不單獨提交。原稿表依01研究鍵排80名並存40院雙人互補；跨院重要比較15組，不追求組合全量或聲音互斥。各自人設證據與未來方向分開，沒有寫正式對話、任務、故事或新增關係。文字只能研判人物聲音及潛在重複，最終實際閱讀、連續遊玩、立繪與裝置辨識尚待正式內容及試玩。
