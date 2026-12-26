// Talagh unified learning engine. All dates are local calendar keys, never UTC days.
import {dateKey, shiftDate, learningDay, normalize, shuffle, questionFor, REVIEW_INTERVALS} from './engine.js?v=4.0';
export const ENGINE_VERSION=4;
export const goalForWeek=value=>Math.max(24,Math.min(40,(Math.round(Number(value)/4)||6)*4));
export function migrateSettings(settings,day=dateKey()){
 if(settings.engineVersion===ENGINE_VERSION)return {...settings,learningMode:'unified'};
 return {...settings,engineVersion:ENGINE_VERSION,learningMode:'unified',weeklyGoal:goalForWeek(settings.weeklyGoal||24),
 dailyGoal:goalForWeek(settings.weeklyGoal||24)/4, modeHistory:[...(settings.modeHistory||[]).filter(x=>x.from<day),{from:day,mode:'unified'}],unifiedFrom:day};
}
export function scheduledKind(day,settings){
 // Before migration, retain the actual legacy rules for historical streaks.
 if(settings.unifiedFrom&&day<settings.unifiedFrom)return learningDay(day,settings);
 if((settings.vacations||[]).some(v=>day>=v.start&&day<=v.end))return 'vacation';
 return ['words','words','review','words','words','review','rest'][new Date(day+'T12:00:00').getDay()];
}
export function freshPlan(words,progress,days,day,goal,skipped=[]){
 const seen=new Set([...Object.keys(progress),...skipped,...days.filter(d=>d.completed&&d.id<day&&d.dayKind!=='review').flatMap(d=>d.plan||[])]);
 const candidates=words.filter(w=>!seen.has(w.id));
 // Curated entries are deliberately ordered by practical topic; fill from adjacent groups.
 const ordered=candidates.filter(w=>w.curriculumRank!=null).sort((a,b)=>a.curriculumRank-b.curriculumRank);
 const custom=candidates.filter(w=>w.source==='custom');
 return [...ordered,...custom].slice(0,goal).map(w=>w.id);
}
export function newDay(day,settings,words,progress,days,skipped=[]){
 const kind=scheduledKind(day,settings);
 return {id:day,dayKind:kind,engineVersion:ENGINE_VERSION,createdAt:new Date().toISOString(),plan:kind==='words'?freshPlan(words,progress,days,day,goalForWeek(settings.weeklyGoal)/4,skipped):[],completed:false};
}
export function migrateDay(record, replacement){
 if(!record||record.engineVersion===ENGINE_VERSION)return record||replacement;
 // Preserve completed and protected historical days as-is. Archive ongoing old quiz structures.
 if(record.completed)return {...record,engineVersion:ENGINE_VERSION};
 if(replacement.dayKind==='vacation')return {...replacement,legacyDay:record};
 return {...replacement,legacyDay:record};
}
export function recentLearningIds(days,day,n=2){
 return [...new Set(days.filter(d=>d.id<day&&d.completed&&['words','daily',undefined].includes(d.dayKind)&&d.plan?.length).sort((a,b)=>b.id.localeCompare(a.id)).slice(0,n).flatMap(d=>d.plan))];
}
export function learnedIds(progress,days,day){
 return [...new Set([...Object.values(progress).filter(p=>!p.lastSeen||p.lastSeen<=day).map(p=>p.id),...days.filter(d=>d.completed&&d.id<=day&&d.dayKind!=='review').flatMap(d=>d.plan||[])])];
}
function priority(progress,day,stars,ids){
 const starred=new Set(stars);
 return [...ids].sort((a,b)=>{
  const p=progress[a]||{},q=progress[b]||{};
  const score=(x,id)=>Number(!!x.weak)*5+Number(!!x.dueDate&&x.dueDate<=day)*4+Number(starred.has(id))*3;
  return score(q,b)-score(p,a)||String(p.dueDate||'9999').localeCompare(String(q.dueDate||'9999'))||a.localeCompare(b);
 });
}
export function diagnosticIds(progress,days,day,valid,stars=[]){
 const allowed=new Set(valid), learned=learnedIds(progress,days,shiftDate(day,-1)).filter(id=>allowed.has(id));
 const recent=recentLearningIds(days,day,1).filter(id=>allowed.has(id));
 const rest=priority(progress,day,stars,learned.filter(id=>!recent.includes(id)));
 return [...recent.slice(0,5),...rest.slice(0,3),...recent.slice(5)].slice(0,8);
}
export function reviewQueue(progress,days,day,valid,stars=[]){
 const allowed=new Set(valid), mandatory=recentLearningIds(days,day).filter(id=>allowed.has(id));
 const rest=learnedIds(progress,days,shiftDate(day,-1)).filter(id=>allowed.has(id)&&!mandatory.includes(id));
 const relevant=rest.filter(id=>progress[id]?.weak||progress[id]?.dueDate<=day||stars.includes(id));
 const ordered=priority(progress,day,stars,relevant);
 // Reserve at least one non-starred slot where possible; stars do not crowd out the queue.
 const extra=ordered.slice(0,6);
 const star=ordered.find(id=>stars.includes(id));
 if(star&&extra.length&&!extra.some(id=>stars.includes(id)))extra[extra.length-1]=star;
 const ordinary=ordered.find(id=>!stars.includes(id)&&!extra.includes(id));
 if(ordinary&&extra.every(id=>stars.includes(id)))extra[extra.length-1]=ordinary;
 return [...mandatory,...extra];
}
export function extraQueue(progress,days,day,valid,stars=[]){
 const allowed=new Set(valid);
 return priority(progress,day,stars,learnedIds(progress,days,day).filter(id=>allowed.has(id)&&progress[id]?.dueDate<=day)).slice(0,8);
}
export function examplesFor(w){
 if(Array.isArray(w.examples)&&w.examples.length)return w.examples;
 return w.example?[{en:w.example,ar:''}]:[];
}
export function termBlank(sentence,term){
 const escaped=term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 return sentence.replace(new RegExp('(?<![a-z])'+escaped+'(?![a-z])','gi'),'_____');
}
export function contextQuestion(w,words,index=0){
 const examples=examplesFor(w);const e=index===2&&w.reviewExample?w.reviewExample:examples[index%Math.max(1,examples.length)];
 const blank=e&&termBlank(e.en,w.word);
 if(!e||blank===e.en)return questionFor({...w,example:w.example||''},words,'choice');
 const distractors=words.filter(x=>x.id!==w.id&&x.word.toLowerCase()!==w.word.toLowerCase()&&x.arabic!==w.arabic);
 const related=shuffle(distractors.filter(x=>x.topic===w.topic));
 const options=[...related,...shuffle(distractors.filter(x=>!related.includes(x)))].slice(0,3);
 if(options.length<2)return {type:'blank',prompt:blank,hint:w.arabic,correct:w.word};
 return {type:'context',prompt:blank,hint:e.ar||'Choose the expression that fits.',choices:shuffle([w,...options]).map(x=>({value:x.id,label:x.word})),correct:w.id};
}
export function reviewQuestions(ids,words,mode='review',progress={}){
 const lookup=new Map(words.map(w=>[w.id,w]));
 return ids.flatMap((id,i)=>{
  const w=lookup.get(id);if(!w)return [];
  const safe={...w,example:w.example||''};
  const skills=progress[id]?.skills||{};
  const recall=(!skills.writing&&!skills.listening&&i%2===1)?'listening':(!skills.writing?.lastCorrect||skills.writing?.total<=(skills.listening?.total||0))?'typing':'listening';
  const understanding=(!skills.meaning&&!skills.context&&i%2===1)?'context':(!skills.meaning?.lastCorrect||skills.meaning?.total<=(skills.context?.total||0))?'choice':'context';
  let list=mode==='diagnostic'?[i%3===0?questionFor(safe,words,'typing'):i%3===1?questionFor(safe,words,'choice'):contextQuestion(w,words,2)]:
   [questionFor(safe,words,recall),understanding==='choice'?questionFor(safe,words,'choice'):contextQuestion(w,words,2)];
  return list.map((q,j)=>({...q,...(q.type==='listening'?{hint:'Listen and write the expression you hear.'}:{}),id:mode+'-'+id+'-'+j,wordId:id,skill:q.type==='choice'?'meaning':q.type==='context'||q.type==='blank'?'context':q.type==='listening'?'listening':'writing'}));
 });
}
export function checkAnswer(q,input){
 return q.choices?input===q.correct:normalize(input)===normalize(q.correct);
}
export function hintFor(term,errors){
 const parts=term.split(' ');
 if(errors<=1)return parts.map(t=>t[0]+'·'.repeat(Math.max(0,t.length-1))).join(' ');
 if(errors===2)return parts.map(t=>t.slice(0,Math.max(1,Math.ceil(t.length/2)))+'·'.repeat(Math.floor(t.length/2))).join(' ');
 return term;
}
export function missingLetters(term){
 let seen=0;return [...term].map(c=>/[a-z]/i.test(c)&&++seen%3===2?'_':c).join('');
}
export function trainingSteps(w,words){
 const examples=examplesFor(w);
 const list=[{type:'copy'},{type:'letters'},{type:'recall'},{type:'examples'}];
 const e=examples[0],blank=e&&termBlank(e.en,w.word);
 if(e&&blank!==e.en)list.push({type:'fill',prompt:blank,translation:e.ar});
 if(examples.length>1)list.push({type:'context',question:contextQuestion(w,words,1)});
 list.push({type:'personal'});
 return list;
}
export function initialProgress(id,day){
 return {id,stage:0,weak:false,totalCorrect:0,totalWrong:0,mistakes:0,lastSeen:day,dueDate:shiftDate(day,1),history:[{day,mode:'training',correct:0,wrong:0}],skills:{}};
}
export function assessedProgress(prev,id,day,answers,mode){
 const p={...initialProgress(id,day),...prev,id,skills:{...prev?.skills},history:[...(prev?.history||[])]};
 // An identical assessment is committed once, even if retried or recovered after reload.
 const key=mode+'@'+day;
 if(p.history.some(h=>h.assessment===key))return p;
 const correct=answers.filter(a=>a.correct).length,wrong=answers.length-correct;
 for(const a of answers){const skill=a.skill||'writing',s=p.skills[skill]||{correct:0,total:0};p.skills[skill]={correct:s.correct+Number(a.correct),total:s.total+1,lastCorrect:a.correct,lastDay:day};}
 p.totalCorrect=(p.totalCorrect||0)+correct;p.totalWrong=(p.totalWrong||0)+wrong;p.mistakes=(p.mistakes||0)+wrong;
 p.lastSeen=day;
 if(wrong){p.weak=true;p.stage=Math.max(0,(p.stage||0)-1);p.dueDate=shiftDate(day,1);}
 else if(mode!=='diagnostic'&&answers.length>=2){
  p.weak=false;p.stage=Math.min((p.stage||0)+1,REVIEW_INTERVALS.length-1);p.dueDate=shiftDate(day,REVIEW_INTERVALS[p.stage]);
 }
 // A successful diagnostic records evidence but does not independently advance SRS.
 p.history.push({day,mode,correct,wrong,assessment:key});return p;
}
export function strongRecall(p){
 if(p.stage<4||p.weak)return false;
 return ['meaning','writing','context','listening'].every(k=>p.skills?.[k]?.lastCorrect===true);
}
export function weeklyLearnedCount(days,progress,start,end){
 const earlier=new Set(days.filter(d=>d.completed&&d.id<start&&d.dayKind!=='review').flatMap(d=>d.plan||[]));
 for(const p of Object.values(progress))if(p.history?.some(h=>h.day<start))earlier.add(p.id);
 return new Set(days.filter(d=>d.completed&&d.id>=start&&d.id<=end&&d.dayKind!=='review').flatMap(d=>d.plan||[]).filter(id=>!earlier.has(id))).size;
}
