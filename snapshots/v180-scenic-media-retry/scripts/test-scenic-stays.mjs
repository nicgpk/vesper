import assert from 'node:assert/strict';
import {initialStayState as initial, orderedStays, stayReducer as reduce, stays} from '../apps/storybook/vesper/site/scenic-stays.ts';

const sorted=reduce(initial,{type:'sort',sort:'price'});
assert.deepEqual(orderedStays(sorted.sort).map(x=>x.id),['fern','ridge','tide']);
assert.deepEqual(orderedStays(initial.sort).map(x=>x.id),['tide','fern','ridge']);
assert.equal(sorted.request,null);
assert.equal(sorted.selected,'tide');
let state=reduce(sorted,{type:'select',id:'fern'});
assert.equal(state.request,null);
state=reduce(state,{type:'check'});
const stale=state.run;
assert.equal(state.request.stay,stays[1]);
assert.equal(reduce(state,{type:'check'}),state);
state=reduce(state,{type:'select',id:'ridge'});
assert.equal(state.selected,'ridge');
assert.equal(state.request.stay.id,'fern');
state=reduce(state,{type:'stop'});
assert.equal(state.request.phase,'stopped');
assert.equal(reduce(state,{type:'complete',run:stale}),state);

state=reduce(state,{type:'check'});
assert.equal(state.request.stay,stays[2]);
assert.equal(reduce(state,{type:'complete',run:stale}),state);
state=reduce(state,{type:'complete',run:state.run});
assert.equal(state.request.phase,'error');
assert.equal(state.selected,'ridge');
state=reduce(state,{type:'check'});
assert.equal(state.request.retry,true);
state=reduce(state,{type:'complete',run:state.run});
assert.equal(state.request.phase,'available');

state=reduce(state,{type:'select',id:'fern'});
assert.equal(state.request.stay.id,'ridge');
state=reduce(state,{type:'check'});
state=reduce(state,{type:'complete',run:state.run});
assert.equal(state.request.phase,'unavailable');
assert.equal(state.selected,'fern');

state=reduce(state,{type:'select',id:'tide'});
state=reduce(state,{type:'check'});
state=reduce(state,{type:'complete',run:state.run});
assert.equal(state.request.phase,'available');
console.log('Scenic stays: sorting, local selection, immutable request target, no duplicate check, stop, stale completion, error/retry, available and sold out pass.');
