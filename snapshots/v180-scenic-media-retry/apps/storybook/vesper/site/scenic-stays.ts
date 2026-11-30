// SPDX-License-Identifier: MIT
export const stays = [
  {id:'tide', name:'Tidehouse', setting:'Rocky coast', image:'nature-ocean', alt:'Waves breaking below golden coastal cliffs', rate:168, detail:'An ocean-view room with a sheltered terrace.', result:'available'},
  {id:'fern', name:'Fern Hollow', setting:'Old-growth forest', image:'nature-forest', alt:'Sunlight filtering through a deep green forest', rate:124, detail:'A secluded cabin with a trail from the door.', result:'unavailable'},
  {id:'ridge', name:'Ridgeline Lodge', setting:'Alpine valley', image:'nature-alpine', alt:'An alpine landscape with a rocky mountain horizon', rate:146, detail:'A lodge room with an open view of the valley.', result:'error'},
] as const;
export type Stay = typeof stays[number];
export type StayState = {selected:Stay['id']; sort:'recommended'|'price'; run:number; request:null|{stay:Stay; retry:boolean; phase:'checking'|'available'|'unavailable'|'error'|'stopped'}};
export const initialStayState: StayState = {selected:'tide',sort:'recommended',run:0,request:null};
export const stayFor=(id:Stay['id'])=>stays.find(item=>item.id===id)!;
export const orderedStays=(sort:StayState['sort'])=>sort==='price'?[...stays].sort((a,b)=>a.rate-b.rate):stays;
export type StayAction = {type:'select'; id:Stay['id']} | {type:'sort'; sort:StayState['sort']} | {type:'check'} | {type:'stop'} | {type:'complete';run:number};
export function stayReducer(state:StayState,action:StayAction):StayState {
  if(action.type==='sort') return state.sort===action.sort?state:{...state,sort:action.sort};
  if(action.type==='select') return state.selected===action.id||!stays.some(item=>item.id===action.id)?state:{...state,selected:action.id};
  if(action.type==='check') return state.request?.phase==='checking'?state:{...state,run:state.run+1,request:{stay:stayFor(state.selected),retry:state.request?.phase==='error'&&state.request.stay.id===state.selected,phase:'checking'}};
  if(action.type==='stop') return state.request?.phase!=='checking'?state:{...state,run:state.run+1,request:{...state.request,phase:'stopped'}};
  if(action.type==='complete'&&state.request?.phase==='checking'&&state.run===action.run){
    // An interrupted response can succeed on a retry; availability itself does not change.
    const result=state.request.stay.result;
    return {...state,request:{...state.request,phase:result==='error'&&state.request.retry?'available':result}};
  }
  return state;
}
