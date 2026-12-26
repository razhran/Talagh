export const DAY_MS=86400000;
export const dateKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export function shiftDate(day,amount){const [y,m,d]=day.split('-').map(Number),t=new Date(y,m-1,d+amount,12);return dateKey(t);}
export function escapeHTML(value=''){return String(value).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));}
export function normalize(value){return String(value||'').normalize('NFKC').toLocaleLowerCase('en').replace(/[\u2019’]/g,"'").replace(/[.,!?;:]/g,'').replace(/\s+/g,' ').trim();}
export function shuffle(arr){const list=[...arr];for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;}
export const isTechnical=(word)=>!['General','Workplace'].includes(word.category);
export function chooseWords(words,progress,existing,ratio=50,seed='',goal=5){const candidates=words.filter(w=>!progress[w.id]&&!existing.includes(w.id));const tech=shuffle(candidates.filter(isTechnical));const general=shuffle(candidates.filter(w=>!isTechnical(w)));const result=[];let techTarget=Math.round(goal*ratio/100);while(result.length<goal&&(tech.length||general.length)){const prefer=techTarget>0;const source=(prefer?tech:general).length?(prefer?tech:general):(prefer?general:tech);const word=source.shift();if(!word)break;result.push(word.id);if(isTechnical(word))techTarget--; }return result;}
export function selectPlan(words,progress,ratio=50,day=dateKey(),priorityIds=[],goal=5){const known=new Set(words.map(w=>w.id));const priority=[...new Set(priorityIds)].filter(id=>known.has(id));const weak=Object.values(progress).filter(p=>p.weak&&p.dueDate<=day&&!priority.includes(p.id)).sort((a,b)=>(b.mistakes||0)-(a.mistakes||0)||a.dueDate.localeCompare(b.dueDate)).map(p=>p.id);const carried=[...priority,...weak].slice(0,goal);const fresh=chooseWords(words,progress,carried,ratio,'',goal).slice(0,goal-carried.length);return [...carried,...fresh];}
export function questionFor(word,allWords,type='auto'){const styles=['typing','blank','choice','meaning'];if(type==='auto')type=styles[Math.floor(Math.random()*styles.length)];const term=word.word;const blank=word.example.replace(new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'ig'),'_____');if(type==='blank'&&blank===word.example)type='typing';if(type==='choice'){const pool=shuffle(allWords.filter(w=>w.id!==word.id&&w.arabic!==word.arabic));const related=pool.filter(w=>w.category===word.category).slice(0,3),rest=pool.filter(w=>!related.includes(w));const choices=shuffle([word,...related,...rest].slice(0,4)).map(w=>({label:w.arabic,value:w.id}));if(choices.length<4)type='typing';else return {type,prompt:`What does “${term}” mean?`,hint:'Choose the correct Arabic meaning.',choices,correct:word.id};}
if(type==='listening')return {type,prompt:'Listen to the pronunciation and type the word.',hint:`Arabic meaning: ${word.arabic}`,correct:term};
if(type==='meaning')return {type,prompt:`What is the Arabic meaning of “${term}”?`,hint:'Write the Arabic meaning in your own words, then reveal the answer.',correct:word.arabic};
if(type==='blank')return {type,prompt:blank,hint:`Complete the sentence. Meaning: ${word.arabic}`,correct:term};
return {type:'typing',prompt:word.arabic,hint:'Write the English word or technical term.',correct:term};}
export function makeQuestions(wordIds,words,mode='learn',enabled=['choice','typing','blank','listening']){const lookup=Object.fromEntries(words.map(w=>[w.id,w]));return wordIds.flatMap(id=>{const word=lookup[id];if(!word)return [];const n=wordIds.indexOf(id);const types=mode==='review'?(n%2===0?['typing','choice']:['blank','typing']):(n%2===0?['choice','typing']:['blank','listening']);const selected=types.filter(t=>enabled.includes(t));const fallback=enabled.filter(t=>['choice','typing','blank','listening'].includes(t));const active=selected.length?selected:(fallback.length?fallback:['typing']);const assigned=active.length>=2?active:[active[0],active[0]];return assigned.map((type,i)=>({id:`${mode}-${id}-${i}`,wordId:id,...questionFor(word,words,type)}));});}
export function scoreFor(wordId,session){const related=(session.answers||[]).filter(a=>a.wordId===wordId);const mistakes=related.filter(a=>!a.correct).length;return {mistakes,correct:related.filter(a=>a.correct).length,total:related.length};}
export const REVIEW_INTERVALS=[1,3,7,14,30,60];
// All overdue vocabulary remains queued until it has actually been reviewed.
// Exclude today's active lesson to avoid asking the same word twice in a day.
export function scheduledDue(progress,day,excluded=[],validIds=null){
 const skip=new Set(excluded);
 const valid=validIds ? new Set(validIds) : null;
 return Object.values(progress).filter(p=>p&&typeof p.id==='string'&&p.dueDate&&p.dueDate<=day&&!skip.has(p.id)&&(!valid||valid.has(p.id))).sort((a,b)=>a.dueDate.localeCompare(b.dueDate)||a.id.localeCompare(b.id));
}
export function updateProgress(prev,day,score,mode){const p={id:prev?.id||'',stage:prev?.stage||0,weak:prev?.weak||false,totalCorrect:prev?.totalCorrect||0,totalWrong:prev?.totalWrong||0,mistakes:prev?.mistakes||0,lastSeen:day,dueDate:shiftDate(day,1),history:[...(prev?.history||[])]};p.totalCorrect+=score.correct;p.totalWrong+=score.mistakes;p.mistakes+=score.mistakes;const weak=score.mistakes>=2||((mode==='learn')&&prev?.weak&&score.mistakes>0);if(weak){p.weak=true;p.stage=0;p.dueDate=shiftDate(day,1);}else if(score.mistakes===0&&score.total>=2){p.stage=Math.min(p.stage+1,REVIEW_INTERVALS.length-1);p.weak=false;p.dueDate=shiftDate(day,REVIEW_INTERVALS[p.stage]);}else{p.dueDate=shiftDate(day,1);if(prev?.weak)p.weak=true;}p.history=p.history.slice(-59);p.history.push({day,mode,correct:score.correct,wrong:score.mistakes});return p;}
export const WEEKLY_STREAK_SKIP_LIMIT=3;
// The weekly allowance follows the Saudi calendar week (Sunday-Saturday).
export function weekStart(day=dateKey()){
 const weekday=new Date(`${day}T12:00:00`).getDay();
 return shiftDate(day,-weekday);
}
function daysInWeek(days,day=dateKey()){
 const start=weekStart(day),end=shiftDate(start,6);
 return days.filter(d=>d.id>=start&&d.id<=end);
}
export function weeklyLessonCount(days,day=dateKey()){
 return daysInWeek(days,day).filter(d=>d.completed).length;
}
export function weeklyStreakSkipsUsed(days,day=dateKey()){
 return daysInWeek(days,day).filter(d=>d.streakSkipped&&!d.protectedReason).length;
}
export function weeklyStreakSkipBalance(days,day=dateKey()){
 return Math.max(0,WEEKLY_STREAK_SKIP_LIMIT-weeklyStreakSkipsUsed(days,day));
}
export function canUseWeeklyStreakSkip(days,day=dateKey()){
 const current=days.find(d=>d.id===day);
 return !current?.completed&&!current?.streakSkipped&&weeklyStreakSkipBalance(days,day)>0;
}
// Protect every missed day automatically, consuming credits from the week
// in which that day occurred. An unprotected miss still breaks the current
// streak, but later weeks receive their own fresh allowance as usual.
export function automaticStreakSkipDays(days,today=dateKey(),policy=()=>'daily'){
 const past=days.filter(d=>d.id<today).sort((a,b)=>a.id.localeCompare(b.id));
 if(!past.length)return [];
 let cursor=past[0].id;
 const byId=new Map(days.map(d=>[d.id,d]));
 const updates=[];
 while(cursor<today){
  const existing=byId.get(cursor);
  if(existing?.completed||existing?.streakSkipped){cursor=shiftDate(cursor,1);continue;}
  const scheduled=policy(cursor);const kind=scheduled==='vacation'?'vacation':existing?.dayKind||scheduled;
  if(kind==='review'||kind==='rest'||kind==='vacation'){const updated={...existing,id:cursor,plan:existing?.plan||[],completed:false,dayKind:kind,streakSkipped:true,protectedReason:kind};updates.push(updated);byId.set(cursor,updated);}
  else if(kind==='daily'&&weeklyStreakSkipBalance([...byId.values()],cursor)>0){
   const updated=existing
    ? {...existing,streakSkipped:true,autoStreakSkipped:true}
    : {id:cursor,completed:false,plan:[],streakSkipped:true,autoStreakSkipped:true};
   updates.push(updated);byId.set(cursor,updated);
  }
  cursor=shiftDate(cursor,1);
 }
 return updates;
}
// Protected skip days bridge a streak but never add to its numeric count.
export function consecutiveDays(days,today=dateKey()){
 const byId=new Map(days.map(d=>[d.id,d]));
 const current=byId.get(today);
 let cursor=current?.completed||current?.streakSkipped?today:shiftDate(today,-1),count=0;
 while(true){
  const day=byId.get(cursor);
  if(!day||(!day.completed&&!day.streakSkipped))break;
  if(day.completed)count++;
  cursor=shiftDate(cursor,-1);
 }
 return count;
}

// One question per previously learned word, with a shuffled selection of enabled formats.
// A session never repeats a word, and does not touch SRS progress.
export function makeQuickReviewQuestions(wordIds,words,enabled=['choice','typing','blank','listening']){
 const byId=new Map(words.map(w=>[w.id,w]));
 const permitted=[...new Set(enabled)].filter(t=>['choice','typing','blank','listening'].includes(t));
 const styles=shuffle(permitted.length?permitted:['choice']);
 return [...new Set(wordIds)].flatMap((id,i)=>{
  const word=byId.get(id);if(!word)return [];
  const type=styles[i%styles.length];
  return [{id:`quick-${id}-${i}` ,wordId:id,...questionFor(word,words,type)}];
 });
}

export function learningDay(day,settings={}){
 if((settings.vacations||[]).some(v=>day>=v.start&&day<=v.end))return 'vacation';
 const mode=[...(settings.modeHistory||[])].reverse().find(v=>v.from<=day)?.mode||'daily';
 if(mode==='unified')return ['words','words','review','words','words','review','rest'][new Date(day+'T12:00:00').getDay()];
 if(mode!=='alternating')return 'daily';
 const weekday=new Date(day+'T12:00:00').getDay();return weekday===6?'rest':weekday%2===0?'words':'review';
}
export function weeklyTarget(mode,goal){const n=mode==='alternating'?3:7;return Math.max(mode==='alternating'?6:3,Math.min(10,Math.round(Number(goal)/n)||5))*n;}
