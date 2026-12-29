let h=require('./blind-actions.cjs');const wait=ms=>new Promise(r=>setTimeout(r,ms));
h.C06=async o=>{await o.step('button:has-text("蓋牌開始")');await o.step('[data-index]',0);await o.step('[data-index]',1)};
h.C18=async o=>{let key=o.before.controls.find(c=>c.attrs.some(a=>a[0]==='data-key')).attrs.find(a=>a[0]==='data-key')[1];await o.step('[data-control=start]');await wait(1300);await o.p.keyboard.press(key);await wait(500);await o.step('[data-control=pause]')};
h['C22-2']=async o=>{if(await o.mount.locator('[data-b4c=select]').count()){await o.step('[data-b4c=select]');await o.step('[data-b4c=allocate]')}else await o.step('[data-b4c=batch]')};
h.C01=async o=>{await o.step('[data-tangram-pick][data-onboard=false]');let svg=o.mount.locator('svg').first();let r=await svg.boundingBox();if(r)await o.p.mouse.click(r.x+r.width*.5,r.y+r.height*.5);};
module.exports=h
