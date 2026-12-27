import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {SpriteBatch} from './sprite-renderer.mjs';
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
const rgba=(c,x,y)=>Array.from(c.getContext('2d').getImageData(x,y,1,1).data);
test('Canvas fallback preserves consecutive source-over order and source crop',()=>{
 const image=createCanvas(20,10),a=image.getContext('2d');a.fillStyle='#ff0000';a.fillRect(0,0,10,10);a.fillStyle='#0000ff';a.fillRect(10,0,10,10);
 const overlay=createCanvas(10,10),b=overlay.getContext('2d');b.fillStyle='#00ff00';b.fillRect(0,0,10,10);
 const c=createCanvas(30,30),batch=new SpriteBatch({preferWebGL:false});
 batch.begin(30,30).draw(image,{x:1,y:1,width:10,height:10,sx:10,sy:0,sw:10,sh:10}).draw(overlay,{x:4,y:4,width:10,height:10,alpha:.5}).flush(c.getContext('2d'));
 assert.deepEqual(rgba(c,2,2),[0,0,255,255]);
 const over=rgba(c,5,5);assert.equal(over[0],0);assert(Math.abs(over[1]-128)<=1);assert(Math.abs(over[2]-128)<=1);
 assert.equal(batch.getStats().sprites,2);assert.equal(batch.getStats().drawCalls,2);batch.destroy();
});
test('rotation and signed width preserve pivot and actual image proportions',()=>{
 const image=createCanvas(16,8),c=image.getContext('2d');c.fillStyle='#f00';c.fillRect(0,0,8,8);c.fillStyle='#00f';c.fillRect(8,0,8,8);
 const target=createCanvas(40,40),batch=new SpriteBatch({preferWebGL:false});batch.begin(40,40).draw(image,{x:20,y:20,width:-16,height:8,originX:.5,originY:.5}).flush(target.getContext('2d'));
 assert.deepEqual(rgba(target,13,20),[0,0,255,255]);assert.deepEqual(rgba(target,27,20),[255,0,0,255]);
 const target2=createCanvas(40,40);batch.begin(40,40).draw(image,{x:20,y:20,width:16,height:8,originX:.5,originY:.5,rotation:Math.PI/2}).flush(target2.getContext('2d'));
 assert.deepEqual(rgba(target2,20,14),[255,0,0,255]);assert.deepEqual(rgba(target2,20,26),[0,0,255,255]);
 batch.clearAssets();assert.equal(batch.getStats().textureBytes,0);batch.destroy();
});
