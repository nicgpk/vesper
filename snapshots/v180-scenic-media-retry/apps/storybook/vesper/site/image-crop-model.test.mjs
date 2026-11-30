import assert from 'node:assert/strict';
import {cropWindow,cropObjectPosition,formats} from './image-crop-model.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7, a+' != '+b);
let checked=0;
for(const [w,h] of [[1536,1024],[640,480],[800,800],[400,1000],[13,5]])
 for(const {ratio} of formats)
  for(const x of [0,.14,.5,.77,1])
   for(const y of [0,.21,.5,.92,1]){
    const crop=cropWindow(w,h,ratio,{x,y});
    const p=cropObjectPosition(w,h,crop);
    assert.ok(crop.x>=0&&crop.y>=0&&crop.x+crop.width<=w+1e-8&&crop.y+crop.height<=h+1e-8);
    near(crop.width/crop.height,ratio);
    assert.ok(x*w>=crop.x-1e-8&&x*w<=crop.x+crop.width+1e-8);
    assert.ok(y*h>=crop.y-1e-8&&y*h<=crop.y+crop.height+1e-8);
    near(p.x*(w-crop.width)/100,crop.x);
    near(p.y*(h-crop.height)/100,crop.y);
    checked++;
   }
assert.deepEqual(cropWindow(640,480,1,{x:NaN,y:Infinity}),{x:80,y:0,width:480,height:480});
assert.deepEqual(cropWindow(640,480,1,{x:-2,y:42}),{x:0,y:0,width:480,height:480});
assert.throws(()=>cropWindow(0,480,1,{x:0,y:0}),RangeError);
console.log(checked+' valid crops; target inclusion, frame bounds, ratio and CSS positioning agree.');

