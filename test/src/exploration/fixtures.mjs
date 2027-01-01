// Explicitly isolated AB-02 demonstration data. Never treated as official NPC
// placements or as authored task content. Coordinates come only from point IDs.
export const FIXTURE_TASKS=Object.freeze([
 Object.freeze({id:'ab02-fixture-task',label:'學院巡訪練習',pointIds:Object.freeze(['quiz','challenge','narrative','battle-a']),opening:'這次巡訪需要完成問答、燈陣、劇情與敵人調查四項練習。你可依自己的順序推進，已完成的項目會保存。'}),
 Object.freeze({id:'ab02-fixture-task-b',label:'協力敵人調查',pointIds:Object.freeze(['battle-b']),opening:'調查同一處的指定敵人；若另一個已承接並進入的調查支點也要求同種敵人，擊殺進度可以一併累計。'})
]);
const action=(kind,pointId,label)=>{
 const task=FIXTURE_TASKS.find(t=>t.pointIds.includes(pointId));
 return Object.freeze({type:'task-'+kind,taskId:task.id,taskLabel:task.label,opening:task.opening,pointId,label});
};
const npc=(id,mapId,pointId,name,gender,dialogue,actions)=>Object.freeze({
 id:'ab02-fixture-'+id,mapId,pointId:mapId+':'+pointId,name,gender,
 direction:'down',dialogue,actions:Object.freeze(actions)
});
export const FIXTURE_NPCS=Object.freeze([
 npc('math-guide','academy-01','p47','測試導覽員','female','歡迎來到數學學院。這裡可以體驗問答活動的開始與返回。',[
  action('quiz','quiz','問答試玩')
 ]),
 npc('math-contact','academy-01','p46','測試任務聯絡員','male','這裡可選擇不同的任務活動，完成後返回原處。',[
  action('challenge','challenge','挑戰試玩'),
  action('narrative','narrative','劇情試玩'),
  action('battle','battle-a','任務戰鬥甲'),
  action('battle','battle-b','任務戰鬥乙')
 ]),
 npc('astro-guide','academy-02','p49','測試觀星助手','female','沿著學院道路探索吧，離開場景後仍會回到原處。',[])
]);
