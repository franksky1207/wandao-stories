// Isolated test fixture only: no story authority, progression, saves or choices.
const row=(scene,speaker,visible,text,choices=[])=>Object.freeze({scene,speaker,visible:Object.freeze(visible),text,choices:Object.freeze(choices)});
export const STORY_STEPS=Object.freeze([
 row('bg-01-01',null,[],'空王廣場｜背景獨立觀景測試。拖曳場景，或使用方向按鈕。'),
 row('bg-01-01',0,[0],'單人立繪固定圖層測試。文字不隨視角移動，可繼續觀察背景。'),
 row('bg-01-02',1,[0,1],'雙人立繪與對話測試。請改變視角，再選擇下方任一測試選項。',['選項A：繼續檢閱','選項B：先觀察四周']),
 row('bg-01-02',0,[0,1],'切換當前說話者測試。雙人位置保持固定；選擇不影響任何正式遊戲資料。'),
 row('bg-01-03',null,[],'白結草海｜跨場景連續播放測試。新場景回到中立視角。'),
 row('bg-01-03',1,[1],'單人置中及環景最後一段檢閱。可返回任一場景，不建立正式進度。')
]);
export function storyStepIndexForScene(id){const found=STORY_STEPS.findIndex(x=>x.scene===id);return found<0?0:found}
export function advanceStory(index,choice){const step=STORY_STEPS[index];if(!step)return 0;if(step.choices.length&&!step.choices.includes(choice))return index;return Math.min(STORY_STEPS.length-1,index+1)}
