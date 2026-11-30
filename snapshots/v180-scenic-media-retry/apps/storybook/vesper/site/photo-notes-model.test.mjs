import assert from 'node:assert/strict';
import {photoNotes} from './photo-notes-model.mjs';
assert.equal(new Set(photoNotes.map(n=>n.id)).size,photoNotes.length);
for(const width of [228,260,298,384,576,768]){
 const height=width*2/3, radius=22;
 const points=photoNotes.map(n=>({x:n.x*width,y:n.y*height}));
 for(const [i,a] of points.entries()){
  assert.ok(a.x>=radius&&a.x<=width-radius&&a.y>=radius&&a.y<=height-radius);
  for(const b of points.slice(i+1))assert.ok(Math.abs(a.x-b.x)>=44||Math.abs(a.y-b.y)>=44);
 }
}
console.log('All three markers have distinct, unclipped 44px hit boxes at six stage sizes.');
