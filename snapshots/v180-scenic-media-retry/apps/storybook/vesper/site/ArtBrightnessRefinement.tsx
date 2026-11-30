// SPDX-License-Identifier: MIT
import {useRef, useState, type KeyboardEvent, type PointerEvent} from 'react';
import {Slider} from '@astryxdesign/core/Slider';
import {Button} from '@astryxdesign/core/Button';
import './art-brightness.css';

const photo = 'assets/nature-alpine-768.webp';
const photoSources = 'assets/nature-alpine-384.webp 384w, assets/nature-alpine-768.webp 768w, assets/nature-alpine.webp 1536w';
const photoSizes = '(max-width: 680px) calc(100vw - 48px), (max-width: 900px) 700px, 760px';
const photoDescription = 'Snow-covered alpine peaks at dusk';
const touchThreshold = 7;
const looks = {
 warm: {label:'Warm dusk',note:'Warmer highlights and richer midtones.',filter:'sepia(.28) saturate(1.26) contrast(1.06)'},
 cool: {label:'Blue hour',note:'Cooler, quieter shadows with less color.',filter:'saturate(.64) hue-rotate(-12deg) contrast(1.16)'},
} as const;
type Look = keyof typeof looks;

export function boundedBrightness(value:number){return Number.isFinite(value)?Math.max(40,Math.min(140,value)):100;}
export function brightnessFilter(value:number){return `brightness(${boundedBrightness(value)/100})`;}
export function boundedReveal(value:number){return Number.isFinite(value)?Math.max(0,Math.min(100,value)):50;}
export function revealAt(x:number,left:number,width:number){
 return width>0 ? Math.round(boundedReveal((x-left)/width*100)) : null;
}

type Gesture={id:number;x:number;y:number;phase:'pending'|'horizontal'|'vertical'};
export function ArtworkComparison({value,reveal,onReveal,look}:{value:number;reveal:number;onReveal:(next:number)=>void;look:Look}){
 const split=boundedReveal(reveal);
 const thumb=useRef<HTMLInputElement>(null);
 const gesture=useRef<Gesture|null>(null);
 const updateFrom=(event:PointerEvent<HTMLElement>)=>{
  const {left,width}=event.currentTarget.getBoundingClientRect();
  const next=revealAt(event.clientX,left,width);
  if(next!==null) onReveal(next);
 };
 const start=(event:PointerEvent<HTMLElement>)=>{
  if(event.button!==0||!event.isPrimary||gesture.current) return;
  const mouseLike=event.pointerType!=='touch';
  gesture.current={id:event.pointerId,x:event.clientX,y:event.clientY,phase:mouseLike?'horizontal':'pending'};
  event.currentTarget.setPointerCapture?.(event.pointerId);
  if(mouseLike){
   // Suppress the synthetic mouse press that would otherwise blur the range.
   event.preventDefault();
   thumb.current?.focus({preventScroll:true});
   updateFrom(event);
  }
 };
 const move=(event:PointerEvent<HTMLElement>)=>{
  const active=gesture.current;
  if(active?.id!==event.pointerId) return;
  if(active.phase==='pending'){
   const x=Math.abs(event.clientX-active.x),y=Math.abs(event.clientY-active.y);
   if(Math.max(x,y)<touchThreshold) return;
   active.phase=x>y?'horizontal':'vertical';
  }
  if(active.phase==='horizontal') updateFrom(event);
 };
 const end=(event:PointerEvent<HTMLElement>)=>{
  const active=gesture.current;
  if(active?.id!==event.pointerId) return;
  if(active.phase==='horizontal' || (active.phase==='pending'&&Math.hypot(event.clientX-active.x,event.clientY-active.y)<touchThreshold)){
   updateFrom(event);
  }
  gesture.current=null;
 };
 const cancel=(event:PointerEvent<HTMLElement>)=>{
  if(gesture.current?.id===event.pointerId) gesture.current=null;
 };
 const keyDown=(event:KeyboardEvent<HTMLInputElement>)=>{
  const next=({ArrowLeft:split-1,ArrowDown:split-1,ArrowRight:split+1,ArrowUp:split+1,PageDown:split-10,PageUp:split+10,Home:0,End:100} as Record<string,number>)[event.key];
  if(typeof next!=='number') return;
  event.preventDefault();
  onReveal(boundedReveal(next));
 };
 return <figure className="ab-art ab-comparison" onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel} onLostPointerCapture={cancel}>
  <img src={photo} srcSet={photoSources} sizes={photoSizes} alt={photoDescription} width="768" height="512" draggable={false} style={{filter:brightnessFilter(value)+' '+looks[look].filter}}/>
  <img className="ab-original" src={photo} srcSet={photoSources} sizes={photoSizes} alt="" aria-hidden="true" width="768" height="512" draggable={false} style={{clipPath:`inset(0 ${100-split}% 0 0)`}}/>
  <span className="ab-divider" aria-hidden="true" style={{left:`${split}%`}}/>
  <div className="ab-handle" style={{left:`clamp(22px, ${split}%, calc(100% - 22px))`}}>
   <input className="ab-range" ref={thumb} type="range" aria-label="Comparison split" aria-valuetext={split===0?looks[look].label+' only':split===100?'Original photo only':split+'% original, '+(100-split)+'% '+looks[look].label} min={0} max={100} step={1} value={split} onChange={event=>onReveal(boundedReveal(event.currentTarget.valueAsNumber))} onKeyDown={keyDown}/>
   <span className="ab-thumb" aria-hidden="true">
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" focusable="false"><path d="m7 6-4 4 4 4m6-8 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
   </span>
  </div>
  <figcaption className="ab-labels" aria-hidden="true">{split>=28&&<span>Original</span>}{split<=72&&<span className="ab-adjusted-label">{looks[look].label}</span>}</figcaption>
 </figure>;
}
export function ArtBrightnessRefinement(){
 const [value,setValue]=useState(100);
 const [reveal,setReveal]=useState(50);
 const [look,setLook]=useState<Look>('warm');
 const brightness=useRef<HTMLDivElement>(null);
 // Keep an explicit split or grade-only view; show the edit if original-only had hidden it.
 const revealEdit=()=>setReveal(previous=>previous===100?50:previous);
 const adjustBrightness=(next:number)=>{setValue(boundedBrightness(next));revealEdit();};
 return <div className="ab-study">
  <ArtworkComparison value={value} reveal={reveal} onReveal={setReveal} look={look}/>
  <div className="ab-review">
   <fieldset className="ab-looks">
    <legend>Color grade</legend>
    <div className="ab-controls">{(Object.keys(looks) as Look[]).map(key=>
     <Button key={key} label={looks[key].label} aria-pressed={look===key} variant={look===key?'primary':'secondary'} onClick={()=>{setLook(key);revealEdit();}}/>
    )}</div>
    <p className="ab-note">{looks[look].note}</p>
   </fieldset>
   <div className="ab-controls ab-views" role="group" aria-label="Comparison view">
    {([{label:'Original',at:100},{label:'Split',at:50},{label:'Grade',at:0}] as const).map(view=>
     <Button key={view.at} label={view.label} aria-pressed={reveal===view.at||(view.at===50&&reveal>0&&reveal<100)}
      variant={(reveal===view.at||(view.at===50&&reveal>0&&reveal<100))?'secondary':'ghost'} onClick={()=>setReveal(view.at)}/>
    )}
   </div>
   <Slider ref={brightness} label="Photo brightness" value={value} onChange={adjustBrightness} min={40} max={140} step={5}/>
   <div className="ab-footer"><span>{value}% brightness</span><Button label="Reset brightness" variant="ghost" isDisabled={value===100} onClick={event=>{if(event.currentTarget===document.activeElement)brightness.current?.querySelector<HTMLElement>('[role="slider"]')?.focus({preventScroll:true});adjustBrightness(100);}}/></div>
  </div>
 </div>;
}
