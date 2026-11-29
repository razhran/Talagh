import assert from 'node:assert/strict';
import {REVIEW_INTERVALS,shiftDate,updateProgress,scheduledDue,makeQuestions,scoreFor} from '../js/engine.js';
assert.deepEqual(REVIEW_INTERVALS,[1,3,7,14,30,60]);
const base='2026-11-01', id='word-long-term';
let progress={id,stage:0,dueDate:shiftDate(base,1)};
for(let stage=1;stage<=5;stage++){
 const day=shiftDate(base,stage*10);
 progress=updateProgress(progress,day,{correct:2,mistakes:0,total:2},'extra');
 assert.equal(progress.stage,stage);
 assert.equal(progress.dueDate,shiftDate(day,REVIEW_INTERVALS[stage]));
 const snapshot={[id]:progress};
 assert.equal(scheduledDue(snapshot,shiftDate(progress.dueDate,-1),[],[id]).length,0);
 assert.equal(scheduledDue(snapshot,progress.dueDate,[],[id]).length,1);
 assert.equal(scheduledDue(snapshot,shiftDate(progress.dueDate,8),[],[id]).length,1);
}
const overdue=Object.fromEntries(Array.from({length:26},(_,i)=>[`word-${i}`,{id:`word-${i}`,stage:3,dueDate:shiftDate('2026-10-01',i)}]));
const batch1=scheduledDue(overdue,'2026-11-29',[],Object.keys(overdue)).slice(0,10);
assert.equal(batch1.length,10);
for(const w of batch1){overdue[w.id]={...w,dueDate:'2027-02-01'}}
const batch2=scheduledDue(overdue,'2026-11-29',[],Object.keys(overdue)).slice(0,10);
assert.equal(batch2.length,10);
assert.equal(new Set([...batch1,...batch2].map(w=>w.id)).size,20);
assert.equal(scheduledDue(overdue,'2026-11-29',[],Object.keys(overdue)).length,16);
assert.equal(scheduledDue(overdue,'2026-11-29',['word-10'],Object.keys(overdue)).length,15);
const missed=updateProgress({id,stage:3},'2026-11-29',{correct:0,mistakes:2,total:2},'extra');
assert.equal(missed.stage,0);assert.equal(missed.dueDate,'2026-11-30');
console.log('Scheduled recall v12: 7/14/30/60 days, overdue queue, batches, weak-word fallback passed.');
