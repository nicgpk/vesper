// SPDX-License-Identifier: MIT
import {useId,useRef,useState,type MouseEvent,type PointerEvent} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {cropObjectPosition,cropWindow,formats} from './image-crop-model.mjs';
import type {Demo} from './demos';
import './image-crop-study.css';

const w=768,h=512;
const initial={x:.29,y:.34};
const media={
 src:'assets/nature-ocean-768.webp',
 srcSet:'assets/nature-ocean-384.webp 384w, assets/nature-ocean-768.webp 768w, assets/nature-ocean.webp 1536w',
 sizes:'(max-width: 680px) 92vw, min(65vw, 740px)',
};
const clamp=(value:number)=>Math.round(Math.max(0,Math.min(1,value))*100)/100;
const pct=(n:number)=>n*100+'%';

export function ImageCropStudy(){
 const group=useId();
 const source=useRef<HTMLDivElement>(null);
 const [focus,setFocus]=useState(initial);
 const [active,setActive]=useState('wide');
 const [failed,setFailed]=useState(false);
 const [attempt,retry]=useState(0);
 const frames=formats.map(format=>{
  const crop=cropWindow(w,h,format.ratio,focus);
  return {...format,crop,position:cropObjectPosition(w,h,crop)};
 });
 const selected=frames.find(format=>format.id===active)??frames[0];
 function move(clientX:number,clientY:number){
  const r=source.current?.getBoundingClientRect();
  if(r?.width&&r.height&&!failed)setFocus({x:clamp((clientX-r.left)/r.width),y:clamp((clientY-r.top)/r.height)});
 }
 function dragStart(e:PointerEvent<HTMLButtonElement>){
  if(!e.isPrimary||e.button!==0)return;
  e.currentTarget.setPointerCapture(e.pointerId);
 }
 function drag(e:PointerEvent<HTMLButtonElement>){
  if(e.currentTarget.hasPointerCapture(e.pointerId))move(e.clientX,e.clientY);
 }
 function place(e:MouseEvent<HTMLDivElement>){
  if(!(e.target instanceof Element)||e.target.closest('button')||!e.detail)return;
  move(e.clientX,e.clientY);
 }
 return <div className="ic-study">
   <section className="ic-editor" aria-labelledby={group+'-source'}>
    <header className="ic-heading"><div><strong id={group+'-source'}>Original photo</strong><span>Tap a subject or drag the focus point.</span></div></header>
    <div className="ic-photo" ref={source} onClick={place} data-failed={failed}>
     <img {...media} key={attempt} width={w} height={h} alt="Rocky coastline with golden cliffs and waves" decoding="async" draggable={false} onError={()=>setFailed(true)} onLoad={()=>setFailed(false)}/>
     {failed?<div className="ic-failure"><span role="status">Photo unavailable.</span><Button label="Try again" variant="secondary" onClick={()=>retry(n=>n+1)}/></div>:<>
      <span className="ic-frame" aria-hidden="true" style={{left:pct(selected.crop.x/w),top:pct(selected.crop.y/h),width:pct(selected.crop.width/w),height:pct(selected.crop.height/h)}}/>
      <button type="button" className="ic-point" tabIndex={-1} aria-label="Drag focus point, or use the position controls" style={{left:pct(focus.x),top:pct(focus.y)}} onPointerDown={dragStart} onPointerMove={drag} onClick={e=>e.currentTarget.blur()}>
       <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="5"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/></svg>
      </button>
     </>}
    </div>
   </section>
   <section className="ic-outputs" aria-labelledby={group+'-outputs'}>
    <header className="ic-heading"><div><strong id={group+'-outputs'}>Crop previews</strong><span>Select a format to show its frame.</span></div></header>
    <div className="ic-previews">
     {frames.map(frame=><button key={frame.id} className="ic-output" type="button" data-format={frame.id} disabled={failed} aria-pressed={frame.id===active} onClick={()=>setActive(frame.id)}>
       <span className="ic-cropped" style={{aspectRatio:frame.ratio}}>{!failed&&<img {...media} width={w} height={h} alt="" decoding="async" draggable={false} style={{objectPosition:frame.position.x+'% '+frame.position.y+'%'}}/>}</span>
       <span className="ic-format"><strong>{frame.name}</strong><span>{frame.display}</span></span>
     </button>)}
    </div>
   </section>
   <div className="ic-controls" role="group" aria-label="Focus position">
    {(['x','y'] as const).map(key=><div className="ic-axis" key={key}>
      <label htmlFor={group+key}>{key==='x'?'Horizontal':'Vertical'}</label>
      <output htmlFor={group+key}>{Math.round(focus[key]*100)}%</output>
      <input id={group+key} type="range" min={0} max={100} step={1} disabled={failed} value={Math.round(focus[key]*100)} onChange={e=>setFocus({...focus,[key]:e.currentTarget.valueAsNumber/100})} />
    </div>)}
    <Button label="Reset" variant="secondary" isDisabled={failed} onClick={()=>{setFocus(initial);setActive('wide');}}/>
   </div>
 </div>;
}

export const imageCropDemo:Demo={
 id:'image-crop',name:'Focal crop',category:'Content',heavy:true,
 description:'Place a focal point and compare wide, square and portrait crops.',
 material:'Use one photo across different aspect ratios without losing the subject.',
 code:"import {ImageCropStudy} from './ImageCropStudy';\n<ImageCropStudy />",
 Preview:ImageCropStudy,
};


