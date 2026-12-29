const get=async m=>m.locator('button').evaluateAll(bs=>bs.map(b=>({text:b.textContent.trim(),aria:b.getAttribute('aria-label')||'',disabled:b.disabled||b.getAttribute('aria-disabled')==='true',a:[...b.attributes].map(a=>[a.name,a.value])})))
const clickMatch=async(o,regex,attribute='button')=>{let items=await get(o.mount);let i=items.findIndex(b=>!b.disabled&&regex.test(b.text+' '+b.aria));if(i>=0)return o.step('button',i);return false};
const firstEnabled=async(o,s)=>{let l=o.mount.locator(s);for(let i=0;i<await l.count();i++)if(await l.nth(i).isEnabled()&&await l.nth(i).isVisible())return o.step(s,i)};
const delay=ms=>new Promise(r=>setTimeout(r,ms));
let h={
C01:async o=>{await firstEnabled(o,'[data-tangram-pick][data-onboard=false]');await o.step('[data-tangram-rotate]');await o.step('[data-tangram-flip]')},
C02:async o=>{for(let k=0;k<4;k++){let items=await get(o.mount);let i=items.findIndex(b=>!b.disabled&&/(地板|箱|收納).*相鄰/.test(b.aria+' '+b.text));if(i<0)i=items.findIndex(b=>!b.disabled&&/相鄰/.test(b.aria)&&!/牆/.test(b.aria));if(i>=0)await o.step('button',i);else await clickMatch(o,/^→/)}},
C03:async o=>{let l=o.mount.locator('[data-cell]');let cells=await l.evaluateAll(xs=>xs.map(x=>({val:x.textContent.trim(),x:x.getBoundingClientRect().x,y:x.getBoundingClientRect().y})));let w=1;while(w<cells.length&&Math.abs(cells[w].y-cells[0].y)<3)w++;if(w<2)w=5;const vals=cells.map(c=>c.val);const match=a=>{let n=0;for(let i=0;i<a.length;i++){if(i%w<w-2&&a[i]&&a[i]===a[i+1]&&a[i]===a[i+2])n++;if(i+w*2<a.length&&a[i]&&a[i]===a[i+w]&&a[i]===a[i+2*w])n++}return n};let pair=null;for(let i=0;i<vals.length;i++)for(let j of [i+1,i+w])if(j<vals.length&&(j===i+w||i%w!==w-1)&&vals[i]!==vals[j]){let a=vals.slice();[a[i],a[j]]=[a[j],a[i]];if(match(a)>0)pair??=[i,j]};if(pair){await o.step('[data-cell]',pair[0]);await o.step('[data-cell]',pair[1])}else {await o.step('[data-cell]',0);await o.step('[data-cell]',1)}},
C04:async o=>{for(let k=0;k<3;k++)await clickMatch(o,/可走/);},
C05:async o=>{await firstEnabled(o,'[data-index]');await firstEnabled(o,'[data-index]')},
C06:async o=>{let l=o.mount.locator('[data-index]');let a=await l.allTextContents();let pair=null;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(a[i]===a[j])pair??=[i,j];await clickMatch(o,/蓋牌開始/);if(pair){await o.step('[data-index]',pair[0]);await o.step('[data-index]',pair[1])}},
C07:async o=>{await clickMatch(o,/開始落塊/);await delay(120);await clickMatch(o,/旋轉|順時針/);await clickMatch(o,/落下|硬降|直接落/);await delay(120)},
C08:async o=>{await clickMatch(o,/開始試道/);await delay(300);await clickMatch(o,/左線|左移|左 L|^左$/);await delay(600)},
C09:async o=>{await clickMatch(o,/可落子/);await delay(200)},
C10:async o=>{let items=await get(o.mount);let i=items.findIndex(b=>/已翻|安全|數字/.test(b.aria)&&!b.disabled);if(i>=0)await o.step('button',i);await clickMatch(o,/旗標/);await clickMatch(o,/未翻格/)},
C11:async o=>{await firstEnabled(o,'[data-pair]');let items=await get(o.mount);let i=items.findIndex(b=>/未占格/.test(b.aria)&&!b.disabled);if(i>=0)await o.step('button',i)},
C12:async o=>{await firstEnabled(o,'[data-vehicle]');await clickMatch(o,/^→/);await clickMatch(o,/^↑/)},
C13:async o=>{for(let k=0;k<3;k++)await o.step('[data-index]',k)},
C14:async o=>{await clickMatch(o,/！/);await clickMatch(o,/！/)},
C15:async o=>{await clickMatch(o,/↓/);await delay(150)},
C16:async o=>{await clickMatch(o,/^↑/);await clickMatch(o,/^→/)},
C17:async o=>{await clickMatch(o,/發球/);await delay(600)},
C18:async o=>{await clickMatch(o,/開始/);await delay(900);await clickMatch(o,/^A$|^左 L$/);await delay(150)},
C19:async o=>{await clickMatch(o,/＋1°/);await clickMatch(o,/送出泡泡/);await delay(150)},
};
module.exports=h;
Object.assign(h,{
C20:async o=>{await clickMatch(o,/開始/);await delay(220);await clickMatch(o,/右/);await delay(500)},
C21:async o=>{await clickMatch(o,/^←/);await clickMatch(o,/^↓/)},
'C22-1':async o=>{await firstEnabled(o,'[data-b4c=select]');await firstEnabled(o,'[data-b4c=allocate]')},
'C22-2':async o=>{await firstEnabled(o,'[data-b4c=batch]')},
'C22-3':async o=>{await firstEnabled(o,'[data-b4c=gate]');await clickMatch(o,/前進一拍|下一拍|推進/)},
'C22-4':async o=>{await firstEnabled(o,'[data-b4c=place]');await clickMatch(o,/開始|下一|迎接/)},
C23:async o=>{await firstEnabled(o,'[data-b2c-axis]');await firstEnabled(o,'[data-b2c-axis="r"]')},
C24:async o=>{await clickMatch(o,/空格/);await clickMatch(o,/空格/)}
})
