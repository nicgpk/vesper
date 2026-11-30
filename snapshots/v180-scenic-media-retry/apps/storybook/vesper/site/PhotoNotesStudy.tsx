// SPDX-License-Identifier: MIT
import {useId,useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import type {Demo} from './demos';
import {photoNotes} from './photo-notes-model.mjs';
import './photo-notes-study.css';

export function PhotoNotesStudy(){
 const id=useId();
 const [selected,setSelected]=useState(1);
 const [image,setImage]=useState<'loading'|'ready'|'failed'>('loading');
 const [attempt,setAttempt]=useState(0);
 const note=photoNotes[selected];
 return <div className="pn-study">
  <figure className="pn-figure">
   <div className="pn-photo" data-image={image}>
    <img key={attempt} src="assets/nature-alpine-768.webp" srcSet="assets/nature-alpine-384.webp 384w, assets/nature-alpine-768.webp 768w, assets/nature-alpine.webp 1536w" sizes="(max-width: 680px) 85vw, (max-width: 1100px) 72vw, 620px" alt="Snow-covered mountains and a glacier overlooking a shadowed valley" width="768" height="512" loading="lazy" decoding="async" onLoad={()=>setImage('ready')} onError={()=>setImage('failed')}/>
    {image==='ready'&&photoNotes.map((point,i)=><button type="button" key={point.id} className="pn-marker" style={{left:(point.x*100)+'%',top:(point.y*100)+'%'}} aria-label={point.title+' on photo'} aria-pressed={selected===i} aria-controls={id+'-caption'} onClick={()=>setSelected(i)}><span aria-hidden="true">{i+1}</span></button>)}
    {image==='failed'&&<div className="pn-recovery"><p role="status">Photo couldn’t load.</p><Button label="Try again" variant="secondary" onClick={()=>{setImage('loading');setAttempt(n=>n+1);}}/></div>}
   </div>
   <figcaption>Alpine composition</figcaption>
  </figure>
  <section className="pn-notes" aria-label="Image review notes">
   <h3>Composition notes</h3>
   <div className="pn-caption" id={id+'-caption'} aria-live="polite" aria-atomic="true"><strong>{note.title}</strong><p>{note.body}</p></div>
   <ol>{photoNotes.map((point,i)=><li key={point.id}><button type="button" aria-pressed={selected===i} aria-controls={id+'-caption'} onClick={()=>setSelected(i)}><span className="pn-index" aria-hidden="true">{i+1}</span><span>{point.title}</span></button></li>)}</ol>
  </section>
 </div>;
}
export const photoNotesDemo:Demo={
 id:'photo-notes',name:'Photo notes',category:'Content',heavy:true,
 description:'Select a marked detail to read the art-direction note for that part of the photo.',
 material:'Anchor feedback to the image without interrupting the review.',
 code:"import {PhotoNotesStudy} from './PhotoNotesStudy';\n<PhotoNotesStudy />",
 Preview:PhotoNotesStudy,
};

