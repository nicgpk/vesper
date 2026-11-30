// SPDX-License-Identifier: MIT
export const subjects=Object.freeze([
 Object.freeze({name:'Boulders',at:0,x:25,y:86,note:'The broken rock in the foreground comes into focus.'}),
 Object.freeze({name:'Cliff face',at:50,x:82,y:42,note:'The basalt columns on the right come into focus.'}),
 Object.freeze({name:'Distant ridge',at:100,x:13,y:43,note:'The ridge across the valley comes into focus.'}),
]);
export const clampFocus=value=>Number.isFinite(value)?Math.max(0,Math.min(100,value)):50;
export function closestFocus(value) {
 const focus=clampFocus(value);
 return subjects[focus<25?0:focus<75?1:2];
}
export function focusWeight(value, stop) {
 const raw=Math.max(0,1-Math.abs(clampFocus(value)-stop)/50);
 return raw*raw*(3-2*raw);
}
