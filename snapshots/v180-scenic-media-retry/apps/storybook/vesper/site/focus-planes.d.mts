// SPDX-License-Identifier: MIT
export const subjects:readonly {readonly name:string;readonly at:number;readonly x:number;readonly y:number;readonly note:string}[];
export function clampFocus(value:number):number;
export function closestFocus(value:number):(typeof subjects)[number];
export function focusWeight(value:number,stop:number):number;
