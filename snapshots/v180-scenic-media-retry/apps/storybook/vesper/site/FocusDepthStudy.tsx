// SPDX-License-Identifier: MIT
import {useId,useState,useSyncExternalStore} from 'react';
import {Button} from '@astryxdesign/core/Button';
import type {Demo} from './demos';
import {clampFocus,closestFocus,focusWeight,subjects} from './focus-planes.mjs';
import './focus-depth-study.css';

const largePhoto='(min-width: 681px)';
function watchWidth(change:()=>void) {
 const query=window.matchMedia(largePhoto);
 query.addEventListener('change',change);
 return ()=>query.removeEventListener('change',change);
}
// Follow the visible planes in the original 768×512 Basalt crop. Feather
// boundaries rather than drawing a synthetic sharp halo around each marker.
const silhouettes=[
 'M-24 401 14 382 47 396 92 407 115 398 148 417 184 415 210 405 232 417 273 407 300 392 327 407 357 411 377 389 410 398 433 374 469 375 494 388 535 356 575 365 608 355 652 367 686 364 719 350 794 341V536H-24Z',
 'M792 -26 734 -6 692 15 655 29 615 55 600 91 593 125 575 165 559 198 551 227 532 257 504 280 482 317 444 350 401 382 445 376 479 389 501 378 534 355 576 360 610 341 653 343 696 342 748 328H792Z',
 'M-24 157 23 161 58 167 85 175 110 184 138 189 157 206 175 214 208 238 232 242 261 264 278 295 296 320 263 347 226 355 185 358 144 353 98 351 56 336 19 318 -24 294Z',
];
export function FocusDepthStudy() {
 const uid=useId();
 const [focus,setFocus]=useState(50);
 const [imageFailed,failImage]=useState(false);
 const wide=useSyncExternalStore(watchWidth,()=>window.matchMedia(largePhoto).matches,()=>false);
 const selected=closestFocus(focus);
 const src=wide?'assets/nature-basalt.webp':'assets/nature-basalt-768.webp';
 const exact=focus===selected.at;
 const status=exact?selected.name:'Near '+selected.name.toLowerCase();
 return <div className="fd-study">
  <figure className="fd-scene" data-focus-plane={selected.name}>
   <svg viewBox="0 0 768 512" role="img" aria-label="Basalt canyon with foreground rocks and cliffs at different distances">
    <defs>
     <filter id={uid+'-blur'} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
      <feGaussianBlur stdDeviation="7" edgeMode="duplicate"/>
     </filter>
     <filter id={uid+'-feather'} x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation="16"/>
     </filter>
     <image id={uid+'-photo'} width="768" height="512" href={src} onError={()=>failImage(true)} onLoad={()=>failImage(false)} />
     {silhouettes.map((shape,i)=><mask key={i} id={uid+'-plane-'+i} maskUnits="userSpaceOnUse" x="-40" y="-40" width="848" height="592">
      <path fill="white" filter={'url(#'+uid+'-feather)'} d={shape}/>
     </mask>)}
    </defs>
    <use href={'#'+uid+'-photo'} filter={'url(#'+uid+'-blur)'}/>
    {subjects.map((s,i)=><use className="fd-plane" key={s.name} href={'#'+uid+'-photo'} mask={'url(#'+uid+'-plane-'+i+')'} style={{opacity:focusWeight(focus,s.at)}}/>)}
   </svg>
   {imageFailed?<figcaption className="fd-unavailable" role="status">Photo unavailable.</figcaption>:
    <div className="fd-markers" role="group" aria-label="Focus points">
     {subjects.map((s,i)=><button type="button" key={s.name} style={{left:'clamp(23px, '+s.x+'%, calc(100% - 23px))',top:'clamp(23px, '+s.y+'%, calc(100% - 23px))'}} aria-label={'Focus on '+s.name.toLowerCase()} aria-pressed={exact&&s===selected} onClick={()=>setFocus(s.at)}>
      <span aria-hidden="true">{i+1}</span>
     </button>)}
    </div>}
  </figure>
  <div className="fd-controls">
   <div className="fd-reading">
    <label htmlFor={uid+'-focus'}>Focus distance</label>
    <output htmlFor={uid+'-focus'} aria-live="off">{status}</output>
   </div>
   <input id={uid+'-focus'} type="range" min={0} max={100} step={1} value={focus} aria-valuetext={status} disabled={imageFailed} onChange={e=>setFocus(clampFocus(e.currentTarget.valueAsNumber))}/>
   <div className="fd-stops" role="group" aria-label="Focus presets">
    {subjects.map(s=><Button key={s.name} label={s.name} aria-pressed={exact&&s===selected} variant={exact&&s===selected?'primary':'secondary'} isDisabled={imageFailed} onClick={()=>setFocus(s.at)}/>)}
   </div>
  </div>
 </div>;
}
export const focusDepthDemo:Demo={
 id:'focus-depth',name:'Focus pull',category:'Content',heavy:true,
 description:'Shift focus from the foreground boulders to the cliff face or the far ridge.',
 material:'Tap a point on the image or move the focus slider.',
 code:"import {FocusDepthStudy} from './FocusDepthStudy';\n<FocusDepthStudy />",
 Preview:FocusDepthStudy,
};

