// Isolated interface data. No official story route, reward, unlock or save.
// Short scenarios share existing published question and challenge representatives.
const line=(sceneId,npcIds,speakerId,text,choices)=>({sceneId,npcIds,speakerId,text,...(choices?{choices}:{})});
const n=(id,academyId,steps)=>({id,academyId,type:'N',kind:'narrative',steps});
const q=(id,academyId,steps,after,scenePath)=>({id,academyId,type:'Q',kind:'quiz',steps,after,scenePath});
const c=(id,academyId,versionId,steps,after)=>({id,academyId,type:'C',kind:'challenge',versionId,steps,after});
const math='bg-01-01',hall='bg-01-02',grass='bg-01-03',sky='bg-02-01',sky2='bg-02-02';
const l='npc-01-01',m='npc-01-02',a='npc-02-01',b='npc-02-02';
const start=n('demo-a-1','01',[
 line(math,[],null,'廣場剛響起鐘聲，一封信從半空落下。上面只有一行字：請在午餐以前找到一個合理的理由。'),
 line(math,[l],l,'你來得正好。我想過了，今天的研究經費一定有一個很合理的去處。'),
 line(math,[l,m],m,'有，午餐。'),
 line(math,[l,m],l,'你要不要先陪我們去看看？',[{id:'look',label:'先看看四周',nextText:'逛了一圈才發現，大家都已經到齊了。今天的午餐是不是也要證明才能吃？'},{id:'go',label:'直接去看看',nextText:'你是第一個到的。你猜今天的午餐是不是也要證明才能吃？'}]),
 line(hall,[m],m,'到了。你猜今天的午餐是不是也要證明才能吃？')
]);
const quiz=q('demo-a-2','01',[
 line(hall,[l],l,'先做十道題。答對至少六道，就算今天的理由成立。')
],[line(hall,[l,m],m,'成立了！現在至少能證明，我們有資格去吃午餐。')],'assets/backgrounds/01/01-02.webp');
const challenge=c('demo-a-3','01','C63-1',[
 line(grass,[m],m,'這些籌珠可不是甜點。試著在奪尾棋中拿到最後一枚。')
],[line(grass,[m],m,'漂亮！最後一枚籌珠歸你，午餐還是得自己買。')]);
const cross=n('demo-a-4','02',[
 line(sky,[],null,'離開草海後，星光從另一條長廊傾瀉而下。'),
 line(sky,[a,b],a,'歡迎來看星星。今天有一顆特別亮，大家都說一定是自己的那顆。'),
 line(sky2,[b],b,'我只知道它不可能是我的午餐。')
]);
const astroQuiz=q('demo-b-2','02',[
 line(sky,[a],a,'來檢查看星空時常用的知識。十題至少答對六題。')
],[line(sky,[a],a,'完成啦。下次抬頭看天空的時候，應該會多認出一些東西。')],'assets/backgrounds/02/02-01.webp');
const bStart=n('demo-b-1','02',[line(sky,[a],a,'今晚來辨認幾個熟悉的天體吧。')]);
const bEnd=n('demo-b-3','01',[line(math,[],null,'回到廣場，晚風已經帶來另一場奇怪的討論。')]);
const other=n('demo-c-1','01',[line(grass,[l],l,'廣場上的信消失了，草海上倒出現了一封。它好像正在練習送達。')]);
const otherC=c('demo-c-2','02','C04-1',[line(sky2,[a],a,'用你熟悉的路徑判斷，把光痕安排好。')],[line(sky2,[a],a,'光痕終於不再亂跑了。')]);
const otherN=n('demo-c-3','02',[line(sky2,[],null,'到此為止，短短的旅程暫時告一段落。')]);
const reviewTemplates=[start,quiz,challenge,cross,astroQuiz];
// The completed archive seed has 40 ordinal slots by repeating five reusable
// technical samples. This deliberately is not a 40-chapter authored story.
const archiveLevels=Array.from({length:40},(_,i)=>({...reviewTemplates[i%reviewTemplates.length],id:'demo-review-'+(i+1)}));
export const STORY_FIXTURES=[
 {id:'demo-a',title:'午餐的合理理由',academyId:'01',summary:'一封來路不明的信，和一場意外的午餐討論。',levels:[start,quiz,challenge,cross]},
 {id:'demo-b',title:'星空旁的留言',academyId:'02',summary:'到天文學院看看星星，再返回廣場。',levels:[bStart,astroQuiz,bEnd]},
 {id:'demo-c',title:'草海的第二封信',academyId:'01',summary:'同院選擇及跨院挑戰的隔離樣本。',levels:[other,otherC,otherN]},
 {id:'demo-review',title:'已完成故事的回顧樣本',academyId:'01',summary:'五種技術片段循環映射為40個已通關的測試序號。',levels:archiveLevels}
];
export const DEFAULT_STORY_INITIAL={week:0,phase:'sunday',completed:{'demo-review':40},started:['demo-review'],weekSuccesses:0};
// Boundary scenarios are explicit diagnostics, not shortcut buttons in story play.
export const STORY_PRESETS={
 normal:DEFAULT_STORY_INITIAL,
 daily:{week:1,phase:'story',completed:{'demo-review':40},started:['demo-review'],weekSuccesses:4},
 weekly:{week:1,phase:'story',completed:{'demo-review':40},started:['demo-review'],weekSuccesses:29},
 last:{week:1,phase:'story',completed:{'demo-review':40,'demo-a':4,'demo-b':3,'demo-c':2},started:['demo-review','demo-a','demo-b','demo-c'],weekSuccesses:2},
 all:{week:1,phase:'sunday',completed:{'demo-review':40,'demo-a':4,'demo-b':3,'demo-c':3},started:['demo-review','demo-a','demo-b','demo-c'],weekSuccesses:0}
};
