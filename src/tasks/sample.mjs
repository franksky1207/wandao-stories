// Explicit CDV representative authored-data package. Not the school-wide
// formal task content, NPC production, or official 12,000-question banks.
import {getQuizTheme} from '../interaction/quiz/batch1-quiz.mjs';
const npc=(id,mapId,pointId,name,gender,dialogue)=>({id,mapId,pointId:mapId+':'+pointId,name,gender,direction:'down',dialogue,actions:[]});
export const CDV_NPCS=[
 npc('cdv-npc-math-guide','academy-01','p47','巡訪導覽員','female','每個解法都有自己的路線。先看看今天想做什麼。'),
 npc('cdv-npc-math-contact','academy-01','p46','調查聯絡員','male','指定目標只記錄這裡的調查成果。'),
 npc('cdv-npc-astro-guide','academy-02','p49','星環觀測員','female','星光沒有捷徑。把觀測記錄帶回去就好。')
];
const guide='cdv-npc-math-guide',contact='cdv-npc-math-contact',astro='cdv-npc-astro-guide';
const bank={id:'cdv-q01',revision:1,academyId:'01',isolated:true,questions:getQuizTheme('01').bank.map(q=>({...q,id:'cdv-'+q.id}))};
const challenge={kind:'challenge',versionId:'C14-1',academyId:'02',configId:'cdv-star-lamps',revision:1,config:{
 rows:3,cols:3,initial:[false,false,false,false,false,false,false,false,false],target:[true,true,false,true,false,true,false,true,true],locked:[],label:'星環觀測台燈陣',academy:'天文學院',style:'arcane',light:'星環亮',dark:'星環暗',description:'依公開星圖校正觀測燈片。',
 playerGuide:{goal:'使每盞觀測燈與目標星圖相同。',controls:'點可操作燈片，自己與上下左右一起切換。',success:'所有燈片亮暗逐格一致。',failure:'不一致仍可繼續；免費重試。',hint:'比較不一致的燈片，注意相鄰操作會改變其他燈片。'}
}};
const narrative={sceneId:'bg-01-01',npcNames:['洛芙（Loff）','百面先生'],npcIds:['npc-01-01','npc-01-02'],paragraphs:[
 {speaker:'旁白',text:'廣場邊的刻度在凌晨留下了兩條截然不同的測量記錄。你接過這份代表性巡訪紀錄。',visibleNpcIndices:[],speakerIndex:null},
 {speaker:'洛芙',text:'觀測同一個點，可以有不同途徑。先讓記錄自己說話吧。',visibleNpcIndices:[0],speakerIndex:0},
 {speaker:'百面先生',text:'另一份紀錄在天文學院，完成燈陣後再回來吧。',visibleNpcIndices:[0,1],speakerIndex:1}
]};
const pt=(id,kind,npcId,label,config,requires=[],guidance='exact')=>({id,kind,npcId,label,config,requires,guidance});
const encounter={stageBenchmark:30,enemyId:'battle-enemy-05',target:1,sceneId:'academy-01:outdoor',background:'assets/backgrounds/01/01-01.webp',waves:[{at:2.5,actors:[{enemyId:'battle-enemy-05',x:.5,y:.35}]}],timeout:120,kind:'regular'};
export const CDV_TASKS=[
 {id:'cdv-task-01A-1',targetId:'01A-1',revision:1,title:'失準的觀測紀錄',publisher:guide,opening:'兩份記錄互相矛盾。完成數學問答與廣場事件，領取觀測紙，再去天文學院調整燈陣，最後把紀錄交回。已完成的支點不會重置。',
  points:[pt('q','quiz',guide,'核對數量',bank),pt('n','narrative',guide,'聽取調查緣由',narrative),pt('c','challenge',astro,'校正星環燈陣',challenge,['q'],'range')],
  objects:[{id:'observation-sheet',label:'觀測紀錄紙',quantity:1,pickupNpc:guide,deliveryNpc:guide,requires:['n'],deliverRequires:['c']}],reportNpc:guide},
 {id:'cdv-task-01D-1',targetId:'01D-1',revision:1,title:'廣場的砂耳調查',publisher:contact,opening:'調查廣場附近的砂耳咕嚕。以下為使用既有30關敵人數值的代表遭遇，並非已驗收等效難度正式關卡。',points:[pt('battle','battle',contact,'砂耳咕嚕調查',encounter)],objects:[]},
 {id:'cdv-task-02D-1',targetId:'02D-1',revision:1,title:'跨院協力觀測',publisher:astro,opening:'請到數學學院與調查聯絡員會合，調查同一地點的砂耳咕嚕。兩項已進入的相同敵種調查可同步計算。',points:[{...pt('battle','battle',contact,'協力調查',encounter,[],'clue'),clue:'數學學院的調查聯絡員知道砂耳咕嚕的出沒地點。'}],objects:[]}
];
