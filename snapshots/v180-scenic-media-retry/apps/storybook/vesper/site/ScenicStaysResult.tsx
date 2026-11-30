// SPDX-License-Identifier: MIT
import {useEffect, useId, useReducer} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {initialStayState, orderedStays, stayFor, stayReducer} from './scenic-stays';

export function ScenicStaysResult(){
 const [state,send]=useReducer(stayReducer,initialStayState);
 const {request,run}=state;
 const checking=request?.phase==='checking';
 const selection=stayFor(state.selected);
 const group=useId();
 useEffect(()=>{
  if(!checking)return;
  const timer=setTimeout(()=>send({type:'complete',run}),1350);
  return ()=>clearTimeout(timer);
 },[checking,run]);
 const result=request && (request.phase==='checking'? `Checking ${request.stay.name}…`:
  request.phase==='available'? `${request.stay.name} has a room for these dates.`:
  request.phase==='unavailable'? `${request.stay.name} is sold out for these dates.`:
  request.phase==='stopped'? `Stopped checking ${request.stay.name}.`:
  `Couldn’t check ${request.stay.name}. Try again.`);
 return <section className="gc-result gs-result" aria-label="Scenic stays">
  <header className="gs-heading">
   <div><h3>Three quiet escapes</h3><p>18–20 Dec · 2 guests · USD</p></div>
   <label className="gs-sort"><span className="gc-announcement">Sort by</span><select value={state.sort} onChange={e=>send({type:'sort',sort:e.currentTarget.value==='price'?'price':'recommended'})}><option value="recommended">Featured</option><option value="price">Lowest price</option></select></label>
  </header>
  <fieldset className="gs-options">
   <legend className="gc-announcement">Choose a stay to check</legend>
   {orderedStays(state.sort).map(item=><label key={item.id} className="gs-option">
    <input className="gs-choice" type="radio" name={group} value={item.id} checked={state.selected===item.id} onChange={()=>send({type:'select',id:item.id})} aria-label={`${item.name}, ${item.setting}, $${item.rate} per night`}/>
    <img src={`assets/${item.image}-384.webp`} srcSet={`assets/${item.image}-384.webp 384w, assets/${item.image}-768.webp 768w`} sizes="(max-width: 640px) 120px, 224px" width="384" height="256" loading="lazy" decoding="async" alt={item.alt}/>
    <div className="gs-option-text"><strong>{item.name}</strong><span>{item.setting}</span><span className="gs-rate"><strong>${item.rate}</strong> / night</span></div>
   </label>)}
  </fieldset>
  <div className="gs-followup">
   <p className="gs-selection-detail">{selection.detail}</p>
   {checking?<Button label="Stop check" variant="secondary" onClick={()=>send({type:'stop'})}/>:<Button label={request?.phase==='error'&&request.stay.id===state.selected?'Retry check':'Check availability'} variant="primary" onClick={()=>send({type:'check'})}/>}
  </div>
  <div className="gs-status" role="status" aria-atomic="true" data-checking={checking}>{checking&&<span className="gs-sweep" aria-hidden="true"/>}{result||'Not bookable.'}</div>
 </section>;
}
