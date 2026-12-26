import * as db from './db.js?v=4.0';
import {dateKey,shiftDate,escapeHTML as esc,normalize,consecutiveDays,shuffle,makeQuickReviewQuestions,scheduledDue,automaticStreakSkipDays,weekStart} from './engine.js?v=4.0';
import * as learning from './learning.js?v=4.0';
const VIEW=document.querySelector('#view'),TOAST=document.querySelector('#toast');
const icon=(name,solid=false)=>{
 const paths={
  apps:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  'book-open-cover':'<path d="M12 6C9 3 6 3 3 4v15c3-1 6-1 9 2 3-3 6-3 9-2V4c-3-1-6-1-9 2Zm0 0v15"/>',
  'brain-circuit':'<path d="M20 10a8 8 0 0 0-14-4L3 9m0-5v5h5m-4 5a8 8 0 0 0 14 4l3-3m0 5v-5h-5"/>',
  books:'<rect x="4" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="16" rx="1"/><path d="m16 5 3-1 3 15-3 1z"/>',
  'chart-histogram':'<path d="M3 20h18M6 16V9m6 7V4m6 12v-5"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="m10 3-.6 2.4-2.1 1.2L5 6l-2 3.5 1.8 1.8v2.4L3 15.5 5 19l2.3-.6 2.1 1.2L10 22h4l.6-2.4 2.1-1.2 2.3.6 2-3.5-1.8-1.8v-2.4L21 9.5 19 6l-2.3.6-2.1-1.2L14 3z"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  'arrow-right':'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  'angle-left':'<path d="m15 5-7 7 7 7"/>',
  'angle-right':'<path d="m9 5 7 7-7 7"/>',
  refresh:'<path d="M20 9a8 8 0 0 0-14-3L3 9m0-5v5h5m-4 6a8 8 0 0 0 14 3l3-3m0 5v-5h-5"/>',
  'badge-check':'<path d="M12 3 15 5l4 1 1 4 2 2-2 3-1 4-4 1-3 2-3-2-4-1-1-4-2-3 2-2 1-4 4-1z"/><path d="m8 12 3 3 5-6"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  'graduation-cap':'<path d="m2 9 10-5 10 5-10 5zM6 11v6l6 3 6-3v-6m4-2v7"/>',
  palette:'<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1-2.5s0-3 2-3h2A4 4 0 0 0 21 11c0-4.4-4-8-9-8z"/><circle cx="7" cy="10" r=".8"/><circle cx="10" cy="6.5" r=".8"/><circle cx="15" cy="7" r=".8"/>',
  'magic-wand':'<path d="m4 20 13-13 3 3L7 23m6-12 3 3M5 3v6M2 6h6m14-5v4m-2-2h4"/>',
  database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5"/>',
  'folder-open':'<path d="M3 6h7l2 3h9l-3 11H3V6Z"/>',
  'shield-check':'<path d="m12 3 8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6z"/><path d="m8 12 3 3 5-6"/>',
  flame:'<path d="M12 22c-4 0-7-3-7-7 0-3 2-6 5-9 0 3 1 4 2 5 2-3 3-6 2-9 4 3 6 8 6 13 0 4-3 7-8 7Z"/><path d="M12 22c-2 0-3-2-3-4 0-2 2-4 3-5 2 2 3 4 3 5 0 2-1 4-3 4Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',
  moon:'<path d="M20.5 15A9 9 0 0 1 9 3.5 9 9 0 1 0 20.5 15Z"/>',
  rest:'<path d="M7 8v8m10-8v8"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/>',
  audio:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/>'
 };
 return `<svg class="svg-icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name]||paths.target}</svg>`;
};
const star=()=>'<span class="star-mark" aria-hidden="true"></span>';
const ICON={dashboard:'apps',learn:'book-open-cover',practice:'brain-circuit',bank:'books',progress:'chart-histogram',settings:'settings'};
const PAGES=[['dashboard','Home'],['learn','Learn'],['practice','Review'],['bank','Library'],['progress','Progress'],['settings','Settings']];
const CATEGORIES=['General','Workplace','Mechanical Maintenance','Rotating Equipment','Safety'];
const DEFAULT_SETTINGS={mix:0,theme:'system',dailyGoal:6,weeklyGoal:24,learningMode:'unified',modeHistory:[],vacations:[],name:'',level:'all',splash:true,sound:true,motion:true,strict:true,source:'mixed',autoPronounce:false,questionTypes:['choice','typing','blank','listening'],density:'comfortable',accent:'purple',focus:'all'};
const state={words:[],progress:{},days:[],settings:{...DEFAULT_SETTINGS},today:null,route:'dashboard',search:'',category:'All',bankPage:0,quiz:null,cardIndex:0,feedback:null,importFile:null,skippedWords:new Set(),quickReviewSize:10,stars:new Set(),starOnly:false,training:null,bankLevel:'All',bankTopic:'All'};
const today=()=>dateKey();
const dayById=id=>state.days.find(d=>d.id===id);
const getWord=id=>state.words.find(w=>w.id===id);
const pct=(a,b)=>b?Math.round(a/b*100):0;
const htmlWord=word=>esc(word?.word||'Unknown');
const fdate=day=>new Date(`${day}T12:00:00`).toLocaleDateString('en-US',{month:'short',day:'numeric'});
const dueWords=()=>scheduledDue(state.progress,today(),state.today?.completed?[]:state.today?.plan||[],state.words.map(w=>w.id));
function notify(text){TOAST.textContent=text;TOAST.classList.add('show');clearTimeout(notify.timeout);notify.timeout=setTimeout(()=>TOAST.classList.remove('show'),3200);}
async function saveSettings(){await db.put('meta',{id:'settings',...state.settings});}
async function saveDay(day){await db.put('days',day);const index=state.days.findIndex(d=>d.id===day.id);if(index>=0)state.days[index]=day;else state.days.push(day);state.days.sort((a,b)=>a.id.localeCompare(b.id));state.today=dayById(today());}
function applyPreferences(){const theme=state.settings.theme==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):state.settings.theme;document.documentElement.dataset.theme=theme;document.documentElement.dataset.motion=state.settings.motion?'on':'off';document.documentElement.dataset.density=state.settings.density||'comfortable';document.documentElement.dataset.accent=state.settings.accent||'purple';document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme==='dark'?'#151326':'#f8f6fc');document.querySelectorAll?.('[data-theme-toggle]').forEach(el=>{el.innerHTML=icon(theme==='dark'?'sun':'moon');el.setAttribute('aria-label',theme==='dark'?'Switch to light mode':'Switch to dark mode');el.setAttribute('title',theme==='dark'?'Light mode':'Dark mode');});}
function playFeedback(correct){if(!state.settings.sound)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ctx=new AC();const oscillator=ctx.createOscillator(),gain=ctx.createGain();oscillator.type='sine';oscillator.frequency.value=correct?740:320;gain.gain.setValueAtTime(.045,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.11);oscillator.connect(gain);gain.connect(ctx.destination);oscillator.start();oscillator.stop(ctx.currentTime+.12);oscillator.onended=()=>ctx.close();}catch{}}

async function sync(){
 state.words=await db.all('words');
 const [progress,days,settings,skipped,stars]=await Promise.all([db.all('progress'),db.all('days'),db.get('meta','settings'),db.get('meta','known-skipped'),db.get('meta','starred-words')]);
 state.progress=Object.fromEntries(progress.map(p=>[p.id,p]));state.days=days.sort((a,b)=>a.id.localeCompare(b.id));state.skippedWords=new Set(skipped?.ids||[]);state.stars=new Set(stars?.ids||[]);state.isNew=!settings&&!days.length&&!progress.length;
 const base={...DEFAULT_SETTINGS,...settings};delete base.id;
 if(settings&&!settings.weeklyGoal)base.weeklyGoal=(settings.dailyGoal||6)*7;
 if(settings&&settings.engineVersion!==learning.ENGINE_VERSION){base.legacyLearningPreferences={learningMode:settings.learningMode,dailyGoal:settings.dailyGoal,weeklyGoal:settings.weeklyGoal,level:settings.level,mix:settings.mix,focus:settings.focus,strict:settings.strict,questionTypes:settings.questionTypes};base.level='all';base.focus='all';}
 state.settings=learning.migrateSettings(base,today());
 if(!state.isNew&&settings?.engineVersion!==learning.ENGINE_VERSION)await saveSettings();
 state.training=null;state.quiz=null;state.feedback=null;applyPreferences();if(!state.isNew)await ensureToday();
}
function eligibleWords(){
 const st=state.settings;
 return state.words.filter(w=>(w.source!=='builtin'||w.curriculumRank!=null)&&(st.source==='mixed'||(st.source==='manual'?w.source!=='builtin':w.source==='builtin'))&&(st.level==='all'||w.source==='custom'||w.level===st.level)&&(st.focus==='all'||w.category===st.focus||w.topic===st.focus));
}
function planForDay(day){return learning.freshPlan(eligibleWords(),state.progress,state.days,day,learning.goalForWeek(state.settings.weeklyGoal)/4,[...state.skippedWords]);}
async function autoProtectMissedDays(key){
 const updates=automaticStreakSkipDays(state.days,key,day=>learning.scheduledKind(day,state.settings));
 for(const update of updates){
  const existing=dayById(update.id);
  await saveDay({...update,createdAt:update.createdAt||existing?.createdAt||new Date().toISOString(),streakSkippedAt:update.streakSkippedAt||new Date().toISOString()});
 }
}
async function ensureToday(){
 const key=today();
 await autoProtectMissedDays(key);
 let d=dayById(key);
 if(d?.engineVersion===learning.ENGINE_VERSION){state.today=d;if(d.dayKind==='words'&&!d.completed&&!d.plan?.length){const plan=planForDay(key);if(plan.length)await saveDay({...d,plan});}return;}
 const replacement=learning.newDay(key,state.settings,eligibleWords(),state.progress,state.days,[...state.skippedWords]);
 d=learning.migrateDay(d,replacement);
 await saveDay(d);
}
async function mergeBuiltInWords(){
 const existing=await db.all('words');
 try{
  let list;
  if(location.protocol==='file:'){
   list=window.TalaghBoot?.localWords;
   if(!Array.isArray(list)||!list.length)throw new Error('Local vocabulary bundle unavailable. Extract the complete ZIP.');
  }else{
   const res=await fetch('./data/words.json?v=4.0',{cache:'no-store'});
   if(!res.ok)throw new Error('Vocabulary bank unavailable');
   list=await res.json();
  }
  if(!Array.isArray(list)||!list.length)throw new Error('Vocabulary bank is invalid or empty');
  const byId=new Map(existing.map(w=>[w.id,w])),byName=new Map(existing.map(w=>[normalize(w.word),w]));
  const updates=[];
  for(const w of list){
   const old=byId.get(w.id)||byName.get(normalize(w.word));
   if(!old){updates.push(w);continue;}
   // Stable IDs retain historical progress; custom/user-created entries are never overwritten.
   if(old.source==='builtin'&&normalize(old.word)===normalize(w.word)&&w.curriculumRank!=null){
    updates.push({...old,...w,id:old.id});
   }
  }
  if(updates.length)await db.bulkPut('words',updates);
  // No pruning: legacy, starred, custom and already-learned words remain accessible.
 }catch(error){if(!existing.length)throw error;console.warn('Using saved vocabulary:',error);}
}
async function registerWorker(){
 try{
  const registration=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
  const ready=()=>{if(registration.waiting&&navigator.serviceWorker.controller)notify('Update ready. Close and reopen Talagh to apply.');};
  ready();registration.addEventListener('updatefound',()=>registration.installing?.addEventListener('statechange',ready));
 }catch(error){console.warn('Offline cache not available:',error);}
}
async function init(){
 let stage='Opening local storage';
 try{
  window.TalaghBoot?.stage(stage);await db.openDB();
  stage='Loading vocabulary';window.TalaghBoot?.stage(stage);await mergeBuiltInWords();
  stage='Restoring progress';window.TalaghBoot?.stage(stage);await sync();
  stage='Preparing interface';window.TalaghBoot?.stage(stage);bindGlobal();
  if(state.isNew)onboard();else route();
  window.TalaghBoot?.ready({isNew:state.isNew,splash:state.settings.splash,motion:state.settings.motion});
  if('serviceWorker'in navigator&&location.protocol!=='file:')registerWorker();
 }catch(e){
  console.error('Talagh startup failed:',stage,e);
  if(window.TalaghBoot)window.TalaghBoot.fail(stage,e);
  else VIEW.innerHTML=`<section class="error-card"><h1>Couldn’t start Talagh</h1><p>${esc(e.message)}. Please open the site using localhost or HTTPS and enable browser storage.</p></section>`;
 }
}
function bindGlobal(){
 window.addEventListener('hashchange',async()=>{await refreshDay();route();});
 window.addEventListener('focus',refreshDay);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDay();});
 setInterval(refreshDay,15000);
 matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{if(state.settings.theme==='system')applyPreferences();});
 let busy=false;
 async function act(fn,checkDate=true){
  if(busy)return;busy=true;
  try{if(checkDate&&await refreshDay())return;await fn();}catch(err){console.error(err);notify('Could not save. Your previous progress is preserved. Please try again.');}finally{busy=false;}
 }
 document.addEventListener('click',e=>{
  const el=e.target.closest('[data-nav]');if(el){location.hash=el.dataset.nav;return;}
  const action=e.target.closest('[data-action]');if(action){e.preventDefault();act(()=>handle(action.dataset.action,action));}
 });
 document.addEventListener('submit',e=>{
  if(e.target.matches('#answer-form')){e.preventDefault();act(()=>submitAnswer());}
  if(e.target.matches('#training-form')){e.preventDefault();act(()=>trainingInput());}
  if(e.target.matches('#new-word-form')){e.preventDefault();act(()=>addWord(new FormData(e.target)));}
 });
 document.addEventListener('input',e=>{if(e.target.id==='bank-search'){state.search=e.target.value;state.bankPage=0;renderBankList();}});
 document.addEventListener('change',e=>act(async()=>{
  const t=e.target;
  if(t.id==='category-filter'){state.category=t.value;state.bankPage=0;renderBankList();}
  if(t.id==='level-filter'){state.bankLevel=t.value;state.bankPage=0;renderBankList();}
  if(t.id==='topic-filter'){state.bankTopic=t.value;state.bankPage=0;renderBankList();}
  if(t.id==='backup-file')state.importFile=t.files?.[0]||null;
  if(t.matches('[data-setting]')){
   const name=t.dataset.setting,val=t.type==='checkbox'?t.checked:t.value;
   if(name==='weeklyGoal'){state.settings.weeklyGoal=learning.goalForWeek(val);state.settings.dailyGoal=state.settings.weeklyGoal/4;}
   else state.settings[name]=val;
   await saveSettings();if(state.today?.id===today()&&state.today.dayKind==='words'&&!state.today.completed&&!state.today.plan.length){await saveDay({...state.today,plan:planForDay(today())});}applyPreferences();renderSettings();
  }
 }));
}
let refreshing=null;
async function refreshDay(){
 if(state.isNew||!state.today||state.today.id===today())return false;
 if(refreshing)return refreshing;
 refreshing=(async()=>{await sync();document.querySelector('#modal')?.remove();route();notify('A new learning day is ready.');return true;})().finally(()=>refreshing=null);
 return refreshing;
}
function nav(){for(const id of ['desktop-nav','mobile-nav'])document.getElementById(id).innerHTML=(id==='mobile-nav'?PAGES.filter(([key])=>key!=='settings'):PAGES).map(([key,label])=>`<a href="#${key}" class="nav-item ${state.route===key?'active':''}" aria-current="${state.route===key?'page':'false'}"><span class="nav-icon">${icon(ICON[key],state.route===key)}</span><span>${label}</span></a>`).join('');}
function route(){if(state.isNew)return;const hash=location.hash.slice(1).split('?')[0];state.route=PAGES.some(([r])=>r===hash)?hash:'dashboard';document.documentElement.dataset.route=state.route;state.feedback=null;state.quiz=null;state.training=null;nav();document.querySelector('#breadcrumb').innerHTML=`TALAGH <span>/</span> ${esc(PAGES.find(p=>p[0]===state.route)?.[1].toUpperCase())}`;document.querySelector('#current-date').textContent=new Date().toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});render();document.querySelector('.main-shell')?.scrollTo?.({top:0,behavior:'instant'});window.scrollTo({top:0,behavior:'instant'});}
function render(){setDayMood();const views={dashboard:renderDashboard,learn:renderLearn,practice:renderPractice,bank:renderBank,progress:renderProgress,settings:renderSettings};views[state.route]();}
const button=(label,action,variant='primary',extra='')=>`<button type="button" class="btn btn-${variant}" data-action="${action}" ${extra}>${label}</button>`;
const empty=(title,desc,icon='◇')=>`<div class="empty"><div class="empty-icon">${icon}</div><h3>${title}</h3><p>${desc}</p></div>`;
const header=(tag,title,sub)=>`<div class="page-head"><div><h1>${title}</h1><p>${sub}</p></div></div>`;
const metric=(num,label,iconName,sub)=>`<div class="metric"><div class="metric-head"><span>${esc(label)}</span><span class="metric-icon">${icon(iconName)}</span></div><div class="metric-value">${num}</div><div class="metric-sub">${sub}</div></div>`;
const progressBar=(num,max)=>`<div class="bar" role="progressbar" aria-valuenow="${num}" aria-valuemin="0" aria-valuemax="${max}"><div style="width:${pct(num,max)}%"></div></div>`;
function setDayMood(){
 const kind=learning.scheduledKind(today(),state.settings);
 document.documentElement.dataset.dayMood=state.today?.completed&&['words','review'].includes(kind)?'complete':kind;
}
function homeGreeting(){
 const greeting=new Date().getHours()<12?'Good morning':new Date().getHours()<18?'Good afternoon':'Good evening';
 const date=new Date().toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'});
 return `<div class="home-top"><div class="greeting-copy"><p class="home-date">${esc(date)}</p><h1>${greeting}${state.settings.name?', '+esc(state.settings.name):''}.</h1></div><button type="button" class="streak-bubble" data-action="open-streak-details" aria-label="View streak details">${icon("flame")}<div><strong>${consecutiveDays(state.days)}</strong><small>day streak</small></div></button></div>`;
}
function homeLinks(includeQuick=true){
 const learned=Object.keys(state.progress).length,mastered=Object.values(state.progress).filter(learning.strongRecall).length;
 return `<section class="home-utilities"><h2 class="module-heading">Your practice</h2><div class="home-links">${includeQuick?`<button class="home-link" data-action="open-quick"><span class="utility-icon review-icon">${icon('refresh')}</span><div><strong>Quick Review</strong><small>Recall learned words</small></div>${icon('angle-right')}</button>`:""}<a class="home-link" href="#progress"><span class="utility-icon">${icon('chart-histogram')}</span><div><strong>Your progress</strong><small>${learned} learned · ${mastered} strong recall</small></div>${icon('angle-right')}</a></div></section>`;
}
function dayModule({status,label,title,description='',progress='',action}){
 return `<section class="day-module" data-status="${status}"><div class="day-module-head"><div><p class="day-label">${label}</p><h2>${title}</h2>${description?`<p class="day-description">${description}</p>`:''}</div><div class="day-emblem" aria-hidden="true">${status==='review'?icon('refresh'):status==='rest'||status==='vacation'?icon('rest'):star()}</div></div>${progress}<div class="day-action">${action}</div></section>`;
}
function renderDashboard(){
 setDayMood();if(renderSpecialDay(true))return;
 const d=state.today,goal=d.plan.length,done=d.completed?goal:Math.min(goal,d.training?.wordIndex||0);
 const words=d.plan.map(getWord).filter(Boolean);
 VIEW.innerHTML=`<div class="home-layout">${homeGreeting()}
 ${dayModule({status:d.completed?'complete':'words',label:d.completed?'Today · Complete':'Today · Learn',title:d.completed?'Lesson complete':goal?`${goal} new words`:'No words available',description:d.completed?'Repeat the same lesson anytime today.':goal?'':'Adjust your vocabulary settings or add words.',progress:`<div class="hero-progress"><div class="progress-caption"><span>${d.completed?'Learned':'Completed'}</span><strong>${done} / ${goal}</strong></div>${progressBar(done,goal)}</div>`,action:button(d.completed?'Practice again':d.training?'Resume learning':'Start learning','go-learn')})}
 ${weeklyCard()}${homeLinks()}
 ${words.length?`<section class="focus-module"><div class="native-section-title"><h2>Today’s words</h2><a href="#learn">View lesson ${icon('angle-right')}</a></div><div class="focus-strip">${words.slice(0,3).map(w=>`<button class="focus-word" data-action="view-word" data-id="${esc(w.id)}"><span class="focus-label"><strong>${htmlWord(w)}</strong><small dir="rtl">${esc(w.arabic)}</small></span>${icon('angle-right')}</button>`).join('')}</div></section>`:''}</div>`;
}
function renderLearn(){
 setDayMood();if(state.training){renderTraining();return;}
 if(state.quiz){renderQuiz();return;}
 if(renderSpecialDay(false))return;
 const d=state.today,words=d.plan.map(getWord).filter(Boolean),diagnostic=diagnosticList();
 VIEW.innerHTML=`<div class="native-study"><div class="study-heading"><span class="eyebrow">TODAY’S LEARNING</span><h1>${d.completed?'Practice again':'Today’s lesson'}</h1><p>${d.completed?'No new words or additional progress until tomorrow.':'Write, recall, understand and use each word.'}</p></div>
 <section class="lesson-overview"><div class="section-head"><h2>${words.length} words</h2><span class="pill">${d.completed?'COMPLETE':'TRAINING'}</span></div>
 ${d.completed?'<p class="muted">Your lesson is available to repeat until midnight.</p>':diagnostic.length&&!d.diagnostic?.done?'<p class="muted">First, a short memory check. Mistakes only guide future reviews.</p>':'<p class="muted">Take your time. No points, no penalties.</p>'}
 ${words.length?button(d.completed?'Practice again':diagnostic.length&&!d.diagnostic?.done?'Start memory check':d.training?'Resume learning':'Start learning','start-learn'):'<p class="muted">Add personal vocabulary or change your vocabulary preferences. No lesson has been marked complete.</p>'}
 <div class="lesson-list">${words.map((w,i)=>`<div class="daily-row lesson-list-row"><span class="word-index">${i+1}</span><div><strong>${htmlWord(w)}</strong><small dir="rtl">${esc(w.arabic)}</small></div>${!d.completed&&!d.training?button('I know it','replace-word','quiet',`data-id="${esc(w.id)}"`):''}</div>`).join('')}</div>
 </section></div>`;
}
function learnedQuickReviewIds(){
 // A word is eligible once it has appeared in an earlier completed session,
 // or has a saved recall progress record. This is independent of due dates.
 const valid=new Set(state.words.map(w=>w.id));
 const seen=new Set(Object.values(state.progress).filter(p=>!p.lastSeen||p.lastSeen<=today()).map(p=>p.id));
 for(const day of state.days){
  if(day.completed&&day.id<=today()&&day.dayKind!=='review')for(const id of day.plan||[])seen.add(id);
  if(day.review?.done)for(const q of day.review.questions||[])seen.add(q.wordId);
 }
 return [...seen].filter(id=>valid.has(id)&&!state.skippedWords.has(id));
}
function renderQuickReviewSetup(){
 const available=learnedQuickReviewIds().length;
 const options=[5,10,20,'all'];
 VIEW.innerHTML=`<div class="quick-review-screen"><div class="quick-review-back">${button(icon('angle-left')+' Back to Review','back-quick','quiet')}</div>
  <section class="quick-review-hero"><div class="quick-review-large-icon">${icon('brain-circuit')}</div><span class="eyebrow">OPTIONAL PRACTICE</span><h1>Quick Review</h1><p>Revisit random vocabulary you have learned before, whenever you have a few minutes.</p><div class="quick-review-count">${available} <small>learned words available</small></div></section>
  <section class="panel quick-review-options"><h2>How many words?</h2><p>One varied question per word. No repeats in the same session.</p><div class="quick-review-sizes">${options.map(n=>`<button type="button" class="quick-review-size ${state.quickReviewSize===n?'selected':''}" data-action="quick-size" data-size="${n}" ${!available?'disabled':''}>${n==='all'?'All':n}<small>${n==='all'?'available':'words'}</small></button>`).join('')}</div>${button('Start Quick Review '+icon('arrow-right'),'start-quick','primary',available?'':'disabled')}<small class="quick-review-footnote">Independent of daily lessons, streaks and spaced repetition. Results are shown only at the end.</small></section>
 </div>`;
}
async function startQuickReview(){
 const ids=shuffle(learnedQuickReviewIds());
 if(!ids.length){notify('Complete a daily lesson to unlock Quick Review.');return;}
 const limit=state.quickReviewSize==='all'?ids.length:Math.min(Number(state.quickReviewSize)||10,ids.length);
 const questions=makeQuickReviewQuestions(ids.slice(0,limit),state.words,state.settings.questionTypes);
 if(!questions.length){notify('No questions available yet.');return;}
 state.quiz={mode:'quick',day:today(),questions,answers:[],createdAt:new Date().toISOString()};state.feedback=null;renderQuiz();
}
function renderQuickReviewResults(quiz){
 const correct=quiz.answers.filter(a=>a.correct).length;
 const missed=quiz.answers.filter(a=>!a.correct).map(a=>getWord(a.wordId)).filter(Boolean);
 VIEW.innerHTML=`<div class="quick-review-screen"><section class="quick-review-hero quick-review-result"><div class="quick-review-large-icon">${icon('badge-check')}</div><span class="eyebrow">SESSION COMPLETE</span><h1>Nice practice!</h1><div class="quick-review-score">${correct}<span> / ${quiz.questions.length}</span></div><p>${Math.round(correct/quiz.questions.length*100)}% accuracy · Your daily learning progress is unchanged.</p></section>
 ${missed.length?`<section class="panel quick-review-misses"><h2>Worth another look</h2>${missed.map(w=>`<div class="daily-row"><strong>${htmlWord(w)}</strong><small dir="rtl">${esc(w.arabic)}</small></div>`).join('')}</section>`:''}
 <div class="quick-review-result-actions">${button('Try another round '+icon('refresh'),'repeat-quick','primary')}${button('Back to Review','back-quick','outline')}</div></div>`;
}
function renderPractice(){
 if(state.quiz){renderQuiz();return;}
 const due=dueWords(),kind=learning.scheduledKind(today(),state.settings);
 const n=state.today?.reviewQueue?.length||reviewIds().length;
 VIEW.innerHTML=header('REVIEW','Review','Scheduled recall and optional practice.')+`<div class="practice-stack">
 <section class="review-row"><div class="section-head"><h2>Today’s review</h2>${star()}</div><p class="muted">${kind==='review'?(state.today.completed?'Done for today.':n+' words · in short batches · no new vocabulary'):'Tuesday and Friday · optional'}</p>${kind==='review'&&!state.today.completed&&n?button('Start review','start-day-review'):''}</section>
 <section class="review-row"><h2>Spaced repetition</h2><p class="muted">${due.length} words due. Practice up to 8 at a time.</p>${button('Review due words','start-extra','outline',due.length?'':'disabled')}</section>
 <section class="review-row"><h2>Quick Review</h2><p class="muted">Optional practice without changing your progress.</p>${button('Start Quick Review','open-quick','outline')}</section><a class="home-link" href="#progress">${icon('chart-histogram')}<div><strong>Recall and mastery</strong><small>See your learning history</small></div><span>›</span></a></div>`;
}
function renderQuiz(){
 const quiz=state.quiz;if(!quiz)return;
 if(!quiz.day)quiz.day=today();
 const index=quiz.answers.length-(state.feedback?1:0),q=quiz.questions[index];
 if(!q){VIEW.innerHTML=`<div class="panel lesson-overview"><h2>Ready to save</h2>${button('Finish','next-question')}</div>`;return;}
 const w=getWord(q.wordId),feedback=state.feedback;
 const title=quiz.mode==='diagnostic'?'Memory check':quiz.mode==='dayReview'?'Review · batch '+(quiz.batch+1):quiz.mode==='extra'?'Scheduled recall':'Quick Review';
 VIEW.innerHTML=`<section class="quiz-page" data-quiz-mode="${quiz.mode}" data-question="${quiz.mode}-${index}-${feedback?feedback.correct?'correct':'hint':'ask'}"><div class="quiz-top"><div><div class="eyebrow">${title}</div><h2>${index+1} <span>/ ${quiz.questions.length}</span></h2></div>${button('Exit','exit-quiz','quiet')}</div>${progressBar(quiz.answers.length,quiz.questions.length)}
 <div class="panel quiz-panel"><div class="question-type">${q.type==='listening'?'LISTEN AND WRITE':q.type==='context'?'WORD IN CONTEXT':q.choices?'CHOOSE THE MEANING':q.type==='blank'?'COMPLETE THE SENTENCE':'RECALL FROM MEMORY'}</div><h2 class="quiz-prompt">${esc(q.prompt)}</h2><p class="muted" dir="auto">${esc(q.hint)}</p>
 ${q.type==='listening'?button(icon('audio')+' Play pronunciation','pronounce','outline',`data-word="${esc(w?.word||'')}"`)+(!feedback?button('Audio unavailable? Use meaning','listening-fallback','quiet'):''):''}
 ${feedback?`<div class="feedback ${feedback.correct?'correct':'incorrect'}"><strong>${feedback.correct?'Remembered':'Keep practicing'}</strong><p>${feedback.correct?'':esc(feedback.answer)}</p></div>${button('Continue','next-question')}`:q.choices?`<div class="choice-list">${q.choices.map((c,i)=>`<button class="choice" data-action="answer-choice" data-choice="${esc(c.value)}"><span>${String.fromCharCode(65+i)}</span>${esc(c.label)}</button>`).join('')}</div>`:`<form id="answer-form" autocomplete="off"><input id="answer-input" class="answer-input" autocapitalize="off" spellcheck="false" placeholder="Type your answer" required aria-label="Your answer"><button type="submit" class="btn btn-primary">Continue</button></form>`}
 </div><p class="quiz-footer">${quiz.mode==='diagnostic'?'This is not a grade. Your answers guide future reviews.':'Recall evidence helps schedule your next review.'}</p></section>`;
}
async function startQuiz(mode){
 const d=state.today,key=today();if(!d||d.id!==key)return;
 if(mode==='learn')return startTrainingFlow();
 if(mode==='review')mode='diagnostic';
 if(mode==='diagnostic'){
  if(d.completed||d.dayKind!=='words'||isVacation())return;
  const ids=diagnosticList();if(!ids.length||d.diagnostic?.done)return beginTraining(false);
  if(!d.diagnostic?.questions?.length){d.diagnostic={questions:learning.reviewQuestions(ids,state.words,'diagnostic',state.progress),answers:[]};await saveDay(d);}
  state.quiz={...d.diagnostic,mode,day:key};renderQuiz();return;
 }
 if(mode==='dayReview'){
  if(learning.scheduledKind(key,state.settings)!=='review'||d.completed)return;
  if(!d.reviewQueue){d.reviewQueue=reviewIds();d.reviewOffset=0;await saveDay(d);}
  if(!d.reviewQueue.length){notify('No learned words yet.');return;}
  if(!d.dayReview||d.dayReview.done){const ids=d.reviewQueue.slice(d.reviewOffset,d.reviewOffset+8);d.dayReview={questions:learning.reviewQuestions(ids,state.words,'review',state.progress),answers:[],batch:Math.floor(d.reviewOffset/8),done:false};await saveDay(d);}
  state.quiz={...d.dayReview,mode,day:key};renderQuiz();return;
 }
 if(mode==='extra'){
  // The periodic queue gets priority over ad-hoc scheduled recall on review days.
  if(learning.scheduledKind(key,state.settings)==='review'&&!d.completed&&reviewIds().length)return startQuiz('dayReview');
  const saved=await db.get('meta','unified-extra-quiz');
  if(saved?.day===key&&saved.questions?.length){state.quiz={...saved,mode};renderQuiz();return;}
  const ids=learning.extraQueue(state.progress,state.days,key,state.words.map(w=>w.id),[...state.stars]);
  if(!ids.length){notify('No scheduled words due right now.');return;}
  state.quiz={mode,day:key,questions:learning.reviewQuestions(ids,state.words,'extra',state.progress),answers:[]};
  await db.put('meta',{id:'unified-extra-quiz',...state.quiz});renderQuiz();
 }
}
async function submitAnswer(choice){
 const quiz=state.quiz;if(!quiz||quiz.day!==today()||state.feedback)return;
 const q=quiz.questions[quiz.answers.length];if(!q)return;
 const raw=choice??document.querySelector('#answer-input')?.value?.trim();if(!raw)return;
 const correct=learning.checkAnswer(q,raw);
 const answer={id:`${quiz.day}-${quiz.mode}-${q.id}`,day:quiz.day,mode:quiz.mode,wordId:q.wordId,questionId:q.id,type:q.type,skill:q.skill,input:raw,correct,at:new Date().toISOString()};
 const answers=[...quiz.answers,answer];
 if(quiz.mode!=='quick'){
  if(quiz.mode==='extra')await db.put('meta',{id:'unified-extra-quiz',...quiz,answers});
  else{const d={...state.today,[quiz.mode]:{...state.today[quiz.mode],answers}};await saveDay(d);}
 }
 quiz.answers=answers;state.feedback={correct,answer:q.choices?q.choices.find(c=>c.value===q.correct)?.label:q.correct};playFeedback(correct);renderQuiz();
}
async function nextQuestion(){
 const quiz=state.quiz;if(!quiz||quiz.day!==today())return;
 state.feedback=null;if(quiz.answers.length<quiz.questions.length){renderQuiz();return;}
 if(quiz.mode==='quick'){renderQuickReviewResults(quiz);return;}
 const ids=[...new Set(quiz.questions.map(q=>q.wordId))];
 const progress=ids.map(id=>learning.assessedProgress(state.progress[id],id,quiz.day,quiz.answers.filter(a=>a.wordId===id),quiz.mode));
 let day;
 if(quiz.mode!=='extra'){
  day={...state.today,[quiz.mode]:{...state.today[quiz.mode],done:true}};
  if(quiz.mode==='dayReview'){
   day.reviewOffset=(day.reviewOffset||0)+ids.length;
   day.completed=day.reviewOffset>=day.reviewQueue.length;
   if(day.completed)day.completedAt=new Date().toISOString();
  }
 }
 await db.commitLearning({day,progress,attempts:quiz.answers,removeMeta:quiz.mode==='extra'?['unified-extra-quiz']:[]});
 for(const p of progress)state.progress[p.id]=p;
 if(day){state.days=state.days.map(d=>d.id===day.id?day:d);state.today=day;}
 state.quiz=null;
 if(quiz.mode==='diagnostic'){notify('Memory check saved.');beginTraining(false);return;}
 if(quiz.mode==='dayReview'&&!day.completed){
  VIEW.innerHTML=`<section class="panel lesson-overview"><h1>Take a breather.</h1><p>${day.reviewOffset} of ${day.reviewQueue.length} words reviewed. Your progress is saved.</p>${progressBar(day.reviewOffset,day.reviewQueue.length)}${button('Next batch','start-day-review')}${button('Finish later','exit-quiz','outline')}</section>`;return;
 }
 notify(quiz.mode==='dayReview'?'Review complete.':'Scheduled recall saved.');render();
}
function renderBank(){
 const topics=[...new Set(state.words.map(w=>w.topic).filter(Boolean))];
 VIEW.innerHTML=header('YOUR VOCABULARY','Library','Search, listen and revisit your vocabulary.')+`<div class="panel bank-tools library-tools"><label class="search-wrap"><span>${icon('search')}</span><input id="bank-search" placeholder="Search words or meaning..." value="${esc(state.search)}" aria-label="Search words"/></label>
 <div class="library-filters"><select id="category-filter" aria-label="Filter by category"><option value="All">All categories</option>${CATEGORIES.map(c=>`<option ${state.category===c?'selected':''}>${esc(c)}</option>`).join('')}</select><select id="topic-filter" aria-label="Filter by topic"><option value="All">All topics</option>${topics.map(c=>`<option ${state.bankTopic===c?'selected':''}>${esc(c)}</option>`).join('')}</select><select id="level-filter" aria-label="Filter by level"><option value="All">All levels</option>${['A2','B1','B2','B2+','C1','C2','Custom'].map(c=>`<option ${state.bankLevel===c?'selected':''}>${esc(c)}</option>`).join('')}</select></div><div class="library-filters">${button((state.starOnly?'★':'☆')+' Starred','filter-stars',state.starOnly?'primary':'outline',`aria-pressed="${state.starOnly}"`)}${button('Add a word','open-add','outline')}</div></div><div id="bank-list"></div>`;renderBankList();
}
function renderBankList(){
 const target=document.querySelector('#bank-list');if(!target)return;
 const query=normalize(state.search),list=state.words.filter(w=>(!state.starOnly||state.stars.has(w.id))&&(state.category==='All'||w.category===state.category)&&(state.bankLevel==='All'||(w.level||'Custom')===state.bankLevel)&&(state.bankTopic==='All'||w.topic===state.bankTopic)&&(!query||normalize([w.word,w.arabic,w.definition,w.category,w.topic,...(w.otherMeanings||[]).flatMap(m=>[m.arabic,m.definition])].join(' ')).includes(query))).sort((a,b)=>(a.curriculumRank??9999)-(b.curriculumRank??9999)||a.word.localeCompare(b.word));
 const pageSize=18;state.bankPage=Math.min(state.bankPage,Math.max(0,Math.ceil(list.length/pageSize)-1));const from=state.bankPage*pageSize;
 target.innerHTML=`<div class="result-count">${list.length} words found</div>${list.length?`<div class="word-grid">${list.slice(from,from+pageSize).map(w=>`<article class="bank-word"><div class="bank-word-top"><span class="tag">${esc(w.topic||w.category)}</span><span class="bank-level">${esc(w.level||'Custom')}</span>${starButton(w)}</div><h3>${htmlWord(w)}</h3><p class="arabic" dir="rtl">${esc(w.arabic)}</p><p class="bank-definition">${esc(w.definition||'')}</p>${w.otherMeanings?.length?`<details class="bank-senses"><summary>Other meanings</summary>${dictionarySenses(w,true)}</details>`:""}<div class="bank-word-footer"><button data-action="pronounce" data-word="${esc(w.word)}">${icon("audio")} Listen</button><button data-action="view-word" data-id="${esc(w.id)}">Details ›</button></div></article>`).join('')}</div><div class="pagination">${button('← Previous','prev-bank','outline',from===0?'disabled':'')}<span>Page ${state.bankPage+1} / ${Math.ceil(list.length/pageSize)}</span>${button('Next →','next-bank','outline',from+pageSize>=list.length?'disabled':'')}</div>`:empty('No matching words','Try another filter or search.')}`;
}
function renderProgress(){const attempts=Object.values(state.progress);const mastered=attempts.filter(p=>learning.strongRecall(p)).length,weak=attempts.filter(p=>p.weak).length,total=attempts.reduce((sum,p)=>sum+(p.totalCorrect||0)+(p.totalWrong||0),0),correct=attempts.reduce((sum,p)=>sum+(p.totalCorrect||0),0);const last14=Array.from({length:14},(_,i)=>shiftDate(today(),i-13));VIEW.innerHTML=header('YOUR PROGRESS','Progress','Recall, writing, listening and context.')+`<div class="metric-grid">${metric(attempts.length,'Encountered','books','Different words')}${metric(mastered,'Strong recall','badge-check','Evidence across recall, spelling, context and listening')}${metric(weak,'Needs work','refresh','Needs additional recall')}${metric(pct(correct,total)+'%','Accuracy','target','All diagnostic and review responses (plus legacy history)')}</div><div class="two-col"><section class="panel"><div class="section-head"><h2>Last 14 days</h2><span class="pill">COMPLETED LESSONS</span></div><div class="heatmap">${last14.map(day=>{const record=dayById(day),completed=record?.completed,skipped=record?.streakSkipped;return `<div class="heat-day ${completed?'heat-done':skipped?'heat-skip':''}" title="${day} · ${completed?'completed':skipped?'protected day':'not completed'}"><span>${new Date(day+'T12:00:00').toLocaleDateString('en-US',{weekday:'short'}).slice(0,1)}</span><strong>${day.slice(-2)}</strong></div>`;}).join('')}</div><p class="muted small">Filled days are completed lessons; outlined violet days are protected days. A missed day doesn’t erase your vocabulary.</p></section><section class="panel"><div class="section-head"><h2>Learning stages</h2></div>${[['Learning',attempts.filter(p=>p.stage<2&&!p.weak).length],['Building',attempts.filter(p=>p.stage>=2&&!learning.strongRecall(p)&&!p.weak).length],['Strong recall',mastered],['Weak',weak]].map(([label,n])=>`<div class="stage-row"><span>${label}</span><strong>${n}</strong>${progressBar(n,Math.max(attempts.length,1))}</div>`).join('')}</section></div><div class="panel history-panel"><div class="section-head"><h2>Recent completed lessons</h2></div>${state.days.filter(d=>d.completed).slice(-8).reverse().map(d=>`<div class="daily-row"><span class="word-index">✓</span><div><strong>${fdate(d.id)}</strong><small>${esc(d.plan.map(id=>getWord(id)?.word).filter(Boolean).join(' · '))}</small></div><span class="tag">${d.plan.length} words</span></div>`).join('')||empty('Your journey begins today','Finish your first daily lesson to see your history.')}</div>`;}
function renderSettings(){const st=state.settings;
 const option=(key,val,label)=>`<option value="${esc(val)}" ${st[key]===val?'selected':''}>${esc(label)}</option>`;
 const row=(title,sub,body)=>`<div class="pref-row"><div class="pref-copy"><strong>${title}</strong><small>${sub}</small></div><div class="pref-control">${body}</div></div>`;
 const toggle=(key,title,sub)=>row(title,sub,`<label class="ios-switch"><input type="checkbox" data-setting="${key}" ${st[key]?'checked':''} aria-label="${title}"><span></span></label>`);
 const picker=(key,options)=>`<select data-setting="${key}" class="pref-select" aria-label="${key}">${options.map(([v,l])=>option(key,v,l)).join('')}</select>`;
 const section=(ico,name,items)=>`<section class="pref-section"><h2>${icon(ico)} ${name}</h2><div class="pref-group">${items}</div></section>`;
 VIEW.innerHTML=`<div class="native-settings"><div class="settings-intro"><h1>Settings</h1></div>
 <div class="profile-banner">${star()}<div><strong>Talagh V5.1 · طلاقة</strong><span>Personal learning • Offline first</span></div>${icon('shield-check')}</div>
 ${section('graduation-cap','Learning',row('Weekly schedule','4 learning days · 2 optional reviews · Saturday off','<span class="schedule-label">Sun · Mon · Wed · Thu</span>')+row('Weekly word goal','6–10 words per learning day',`<select class="pref-select" data-setting="weeklyGoal">${goalOptions('unified',st.weeklyGoal)}</select>`)+row('Vacation','Protect the rest of this week through Saturday',button(isVacation()?'Vacation active':'Take a break','vacation','outline',isVacation()?'disabled':''))+row('Your name','Personalize your greeting',`<input class="pref-select" data-setting="name" value="${esc(st.name)}" maxlength="40" aria-label="Your name">`))}
 ${section('books','Vocabulary',row('Word source','New lessons only',picker('source',[['mixed','Built-in + mine'],['builtin','Built-in only'],['manual','My words only']]))+row('Level','New lessons only',picker('level',[['all','All levels'],['A2','A2'],['B1','B1'],['B2','B2']]))+row('Topic','New lessons only',picker('focus',[['all','All topics'],...[...new Set(state.words.map(w=>w.topic).filter(Boolean))].map(c=>[c,c])]))+row('Review activities','Recall, spelling, listening and context',''))}
 ${section('palette','Appearance',row('Color mode','Match your iPhone or choose a theme',picker('theme',[['system','System'],['light','Light'],['dark','Dark']]))+row('Accent','Your interface highlight',picker('accent',[['purple','RAZHRAN Purple'],['teal','Teal'],['indigo','Indigo']]))+row('Spacing','Set the density of interface elements',picker('density',[['comfortable','Comfortable'],['compact','Compact']])))}
 ${section('magic-wand','Experience',toggle('splash','Opening screen','Show the Talagh introduction')+toggle('sound','Sound effects','Feedback after diagnostic and review questions')+toggle('motion','Interactive background','Stars, soft glows and transitions · respects device settings')+toggle('autoPronounce','Auto pronunciation','Listen when you open a word card'))}
 ${section('database','Your data',`<div class="data-note">${icon('lock')} Your words and progress live on this device in IndexedDB. Export a backup before changing browsers.</div><div class="data-buttons">${button(icon('download')+' Export backup','export','outline')}<label class="btn btn-outline file-picker">${icon('folder-open')} Choose JSON<input id="backup-file" type="file" accept="application/json,.json"></label>${button(icon('upload')+' Import backup','import','outline')}</div><div class="reset-row"><strong>Reset learning history</strong><small>Preserves your custom words and settings.</small>${button('Reset progress','reset','danger')}</div>`)}
 <div class="settings-footnote">Changes save automatically. Learning preferences apply to the next generated daily plan; ongoing quizzes are preserved.</div></div>`;
}
function openStreakDetails(){
 const current=today(),start=weekStart(current),streak=consecutiveDays(state.days,current);
 const timeline=Array.from({length:7},(_,i)=>{const day=shiftDate(start,i),r=dayById(day),kind=learning.scheduledKind(day,state.settings);
 const status=r?.completed?'Done':r?.streakSkipped||['rest','vacation','review'].includes(kind)?'Protected':day>=current?'Pending':'Missed';
 return `<div class="streak-week-day ${r?.completed?'done':status==='Protected'?'skip':day===current?'today':'future'}"><small>${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][i]}</small><strong>${day.slice(-2)}</strong><span>${r?.completed?'✓':status==='Protected'?'–':kind==='words'?'•':'↻'}</span><em>${status}</em></div>`;}).join('');
 showModal(`<div class="streak-details"><div class="streak-detail-hero"><span>${icon("flame")}</span><div><strong>${streak} <small>days</small></strong><p>Current streak</p></div></div><div class="streak-detail-section"><h3>This week</h3><div class="streak-week-grid">${timeline}</div></div><p class="streak-detail-note">Complete four learning days. Missing one breaks your streak. Optional review, Saturday and vacation protect it without increasing it unless you complete a review.</p></div>`);
}
function showModal(content){const overlay=document.createElement('div');overlay.className='modal-backdrop';overlay.id='modal';overlay.innerHTML=`<div class="modal" role="dialog" aria-modal="true" aria-label="Talagh details"><button class="modal-close" data-action="close-modal" aria-label="Close">×</button>${content}</div>`;document.body.append(overlay);overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.remove();});}
function wordUsage(w){if(!w)return '';const register=w.register?`<span class="usage-pill">${esc(w.register.toUpperCase())}</span>`:'';const figurative=w.figurativeMeaning?`<div class="usage-extra"><strong>FIGURATIVE MEANING</strong><p>${esc(w.figurativeMeaning)}</p></div>`:'';return register||figurative?`<div class="word-usage">${register}${figurative}</div>`:'';}
function dictionarySenses(w,compact=false){const senses=Array.isArray(w?.otherMeanings)?w.otherMeanings.filter(m=>m&&typeof m.arabic==='string'&&typeof m.definition==='string'):[];if(!senses.length)return '';const displayed=compact?senses.slice(0,2):senses;return `<div class="dictionary-senses ${compact?'dictionary-senses-preview':''}"><span class="dictionary-senses-heading">${compact?'OTHER MEANINGS':'OTHER COMMON MEANINGS'}</span>${displayed.map((m,i)=>`<div class="dictionary-sense"><span class="dictionary-sense-num">${i+1}</span><div><strong dir="rtl">${esc(m.arabic)}</strong><p>${esc(m.definition)}</p></div></div>`).join('')}${compact&&senses.length>2?`<span class="dictionary-more">+${senses.length-2} in details</span>`:''}</div>`;}
function viewWord(id){
 const w=getWord(id);if(!w)return;const p=state.progress[id];
 showModal(`<div class="eyebrow">${esc(w.topic||w.category)} · ${esc(w.level||'Custom')}</div><div class="word-title-row"><h2 class="modal-title">${htmlWord(w)}</h2>${starButton(w)}</div><p class="arabic" dir="rtl">${esc(w.arabic)}</p><p>${esc(w.definition||'')}</p>${dictionarySenses(w)}${wordUsage(w)}${exampleCards(w)}${p?`<div class="soft-note">Recall stage: ${p.stage} · Next review: ${esc(p.dueDate||'—')}</div>`:''}<div class="button-row">${button(icon('audio')+' Listen','pronounce','outline',`data-word="${esc(w.word)}"`)}${w.source==='custom'?button('Delete custom word','delete-word','danger',`data-id="${esc(w.id)}"`):''}</div>`);
}
function addModal(){showModal(`<div class="eyebrow">YOUR PERSONAL WORD BANK</div><h2>Add your own word.</h2><p class="muted">Add a useful expression. Examples and definitions are optional.</p><form id="new-word-form" class="word-form"><label>English word or phrase <input name="word" required maxlength="80" placeholder="e.g. Impediment"/></label><label>Arabic meaning <input name="arabic" required maxlength="180" placeholder="عائق" dir="auto"/></label><label>Definition (optional) <textarea name="definition" rows="2" maxlength="350" placeholder="Something that makes progress difficult"></textarea></label><label>Example (optional) <textarea name="example" rows="2" maxlength="350" placeholder="Use the expression in a sentence."></textarea></label><label>Arabic translation <textarea name="exampleAr" rows="2" maxlength="350" dir="auto"></textarea></label><label>Second example <textarea name="example2" rows="2" maxlength="350"></textarea></label><label>Arabic translation <textarea name="example2Ar" rows="2" maxlength="350" dir="auto"></textarea></label><label>Category <select name="category">${CATEGORIES.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select></label><label>Approximate level <select name="level"><option>A2</option><option selected>B1</option><option>B2</option><option>B2+</option><option>C1</option><option>C2</option></select></label><button class="btn btn-primary" type="submit">Save word</button></form>`);}
async function addWord(form){const word=String(form.get('word')||'').trim(),arabic=String(form.get('arabic')||'').trim();if(!word||!arabic)return;if(state.words.some(w=>normalize(w.word)===normalize(word))){notify('That word already exists in the bank.');return;}const w={id:'custom-'+crypto.randomUUID(),word:word.slice(0,80),arabic:arabic.slice(0,180),definition:String(form.get('definition')||'').slice(0,350),example:String(form.get('example')||'').slice(0,350),category:CATEGORIES.includes(form.get('category'))?form.get('category'):'General',level:['A2','B1','B2','B2+','C1','C2'].includes(form.get('level'))?form.get('level'):'B1',source:'custom',examples:[{en:String(form.get('example')||'').slice(0,350),ar:String(form.get('exampleAr')||'').slice(0,350)},{en:String(form.get('example2')||'').slice(0,350),ar:String(form.get('example2Ar')||'').slice(0,350)}].filter(e=>e.en.trim())};await db.put('words',w);state.words.push(w);if(state.today?.dayKind==='words'&&!state.today.plan.length&&!state.today.completed)await saveDay({...state.today,plan:planForDay(today())});document.querySelector('#modal')?.remove();notify(`${word} added to your word bank.`);if(state.route==='bank')renderBank();}
async function exportBackup(){const payload={format:'vocablab-backup-v1',exportedAt:new Date().toISOString()};for(const key of db.STORE_NAMES)payload[key]=await db.all(key);const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`vocablab-backup-${today()}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),500);}
async function importBackup(){if(!state.importFile){notify('Choose a JSON backup file first.');return;}if(!confirm('Replace ALL current local data with this backup? Export your current progress first.'))return;const data=JSON.parse(await state.importFile.text());if(data.format!=='vocablab-backup-v1'||!db.STORE_NAMES.every(k=>Array.isArray(data[k]))||data.words.length>10000||Object.values(data).some(v=>Array.isArray(v)&&v.some(row=>!row||typeof row.id!=='string'||row.id.length>150)))throw new Error('Invalid backup file.');await db.replaceAll(data);await mergeBuiltInWords();state.cardIndex=0;state.search='';state.importFile=null;await sync();route();notify('Backup imported.');}
async function resetProgress(){if(!confirm('Delete your lesson history and answers? Custom words and preferences will be kept. This cannot be undone without a backup.'))return;await db.replaceAll({words:state.words,progress:[],days:[],attempts:[],meta:[{id:'settings',...state.settings},{id:'starred-words',ids:[...state.stars]},{id:'known-skipped',ids:[...state.skippedWords]}]});await sync();route();notify('Progress reset. Your word bank was preserved.');}
async function replaceTodayWord(id){
 const d=state.today;if(d.completed||d.training||d.diagnostic?.answers?.length||d.dayKind!=='words')return;
 const replacement=learning.freshPlan(eligibleWords(),state.progress,state.days,today(),1,[...state.skippedWords,...d.plan])[0];
 if(!replacement){notify('No fresh replacement available.');return;}
 const ids=new Set(state.skippedWords);ids.add(id);
 const newDay={...d,plan:d.plan.map(x=>x===id?replacement:x)};
 await db.commitLearning({day:newDay,meta:[{id:'known-skipped',ids:[...ids]}]});
 state.skippedWords=ids;state.today=newDay;state.days=state.days.map(x=>x.id===newDay.id?newDay:x);renderLearn();
}
async function handle(action,el){
 switch(action){
 case'vacation':await vacation();break;
 case'onboard-next':await onboardNext();break;
 case'open-streak-details':openStreakDetails();break;
 case'start-learn':await startTrainingFlow();break;
 case'start-day-review':await startQuiz('dayReview');break;
 case'start-extra':await startQuiz('extra');break;
 case'open-quick':state.quiz=null;state.feedback=null;renderQuickReviewSetup();break;
 case'quick-size':state.quickReviewSize=el.dataset.size==='all'?'all':Number(el.dataset.size);renderQuickReviewSetup();break;
 case'start-quick':case'repeat-quick':await startQuickReview();break;
 case'back-quick':state.quiz=null;state.feedback=null;location.hash='practice';route();break;
 case'replace-word':await replaceTodayWord(el.dataset.id);break;
 case'go-learn':case'go-practice':case'go-progress':location.hash=action.slice(3);break;
 case'training-next':await advanceTraining();break;
 case'training-choice':await trainingInput(el.dataset.choice);break;
 case'training-exit':state.training=null;renderLearn();break;
 case'training-skip-personal':await advanceTraining();break;
 case'listening-fallback':await listeningFallback();break;
 case'answer-choice':await submitAnswer(el.dataset.choice);break;
 case'next-question':await nextQuestion();break;
 case'exit-quiz':state.quiz=null;state.feedback=null;render();break;
 case'pronounce':{
  if(!('speechSynthesis'in window)){notify('Pronunciation is not supported by this browser.');break;}
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(el.dataset.word);u.lang='en-US';u.rate=.85;
  const local=speechSynthesis.getVoices().find(v=>v.localService&&v.lang==='en-US');if(local)u.voice=local;
  u.onerror=()=>notify('Audio is unavailable on this device.');speechSynthesis.speak(u);break;}
 case'filter-stars':state.starOnly=!state.starOnly;state.bankPage=0;renderBank();break;
 case'toggle-star':await toggleStar(el.dataset.id);break;
 case'open-add':addModal();break;
 case'delete-word':await deleteCustom(el.dataset.id);break;
 case'view-word':viewWord(el.dataset.id);break;
 case'close-modal':document.querySelector('#modal')?.remove();break;
 case'prev-bank':state.bankPage=Math.max(0,state.bankPage-1);renderBankList();break;
 case'next-bank':state.bankPage++;renderBankList();break;
 case'theme':await toggleTheme();break;
 case'export':await exportBackup();break;
 case'import':await importBackup();break;
 case'reset':await resetProgress();break;
 }
}
async function toggleTheme(){state.settings.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';applyPreferences();await saveSettings();if(state.route==='settings')renderSettings();}

function isVacation(){return learning.scheduledKind(today(),state.settings)==='vacation';}
function goalOptions(mode,selected){return [24,28,32,36,40].map(v=>`<option value="${v}" ${v===Number(selected)?'selected':''}>${v} words</option>`).join('');}
function weeklyCard(){
 const start=weekStart(today()),target=state.settings.weeklyGoal,count=learning.weeklyLearnedCount(state.days,state.progress,start,today());
 const kindLabel={words:'Learn',review:'Review',rest:'Rest',vacation:'Vacation'};
 const symbol=kind=>kind==='words'?star():kind==='review'?icon('refresh'):icon('rest');
 return `<section class="weekly-card" aria-label="Weekly schedule"><div class="section-head"><h2>This week</h2><div class="weekly-total"><strong>${count} / ${target}</strong><small>words</small></div></div>${progressBar(Math.min(count,target),target)}
 <div class="week-track">${Array.from({length:7},(_,i)=>{const key=shiftDate(start,i),r=dayById(key),kind=learning.scheduledKind(key,state.settings),current=key===today(),label=kindLabel[kind]||kind;return `<span class="week-kind-${kind} ${r?.completed?'week-done':''} ${current?'week-today':''}" title="${key}: ${label}${r?.completed?', completed':''}" aria-label="${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][i]}: ${label}${r?.completed?', completed':''}" ${current?'aria-current="date"':''}><small>${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][i]}</small><b aria-hidden="true">${r?.completed?icon('check'):symbol(kind)}</b><i class="today-dot" aria-hidden="true"></i></span>`;}).join('')}</div><div class="week-legend"><span class="legend-learn">${symbol('words')} Learn</span><span class="legend-review">${symbol('review')} Review</span><span class="legend-rest">${symbol('rest')} Rest / vacation</span></div></section>`;
}
function reviewIds(){return learning.reviewQueue(state.progress,state.days,today(),state.words.map(w=>w.id),[...state.stars]);}
function renderSpecialDay(home){
 const d=state.today;if(!d)return false;const kind=learning.scheduledKind(today(),state.settings);
 if(!['review','rest','vacation'].includes(kind))return false;
 setDayMood();
 const review=kind==='review',n=d.reviewQueue?.length||reviewIds().length,offset=d.reviewOffset||0;
 const title=review?(d.completed?'Review complete':'Today’s review'):kind==='vacation'?'Vacation':'Rest day';
 const desc=review?(d.completed?'Your scheduled review is complete.':n?'Recall words from your last two learning sessions.':'No words to review yet.'):'Your streak is protected. No required lesson today.';
 const primary=review&&n&&!d.completed?button(offset||d.dayReview?'Resume review':'Start review','start-day-review'):button('Quick Review','open-quick');
 VIEW.innerHTML=`<div class="home-layout">${home?homeGreeting():''}
 ${dayModule({status:d.completed?'complete':kind,label:review?(d.completed?'Today · Complete':'Today · Optional review'):kind==='vacation'?'Today · Vacation':'Today · Rest',title,description:desc,progress:review&&n&&!d.completed?`<div class="hero-progress"><div class="progress-caption"><span>Reviewed</span><strong>${offset} / ${n}</strong></div>${progressBar(offset,n)}</div>`:'',action:primary})}${home?weeklyCard()+homeLinks(review&&n&&!d.completed):review&&n&&!d.completed?button('Quick Review','open-quick','outline'):''}</div>`;return true;
}
async function vacation(){
 if(isVacation())return;
 if(!confirm('Protect your streak from today through Saturday? No new lessons will open during vacation.'))return;
 state.settings.vacations=[...(state.settings.vacations||[]),{start:today(),end:shiftDate(weekStart(today()),6)}];await saveSettings();
 if(state.today&&!state.today.completed)await saveDay({...state.today,dayKind:'vacation'});state.quiz=null;state.training=null;renderSettings();notify('Vacation active through Saturday.');
}
let introStep=0,intro={name:'',goal:24};
function onboard(){
 const step=introStep;
 VIEW.innerHTML=`<section class="panel onboarding">${star()}<span class="eyebrow">TALAGH V5.1</span><div class="intro-dots">${[0,1,2].map(i=>`<span class="${i<=step?'active':''}"></span>`).join('')}</div><h1>${['What should we call you?','Your weekly rhythm.','Set your weekly goal.'][step]}</h1><p>${['Make your learning space yours.','Four days of new words. Two optional reviews. Saturday off.','Learn fewer words. Use them better.'][step]}</p>${step===0?`<input id="intro-name" aria-label="Your name" placeholder="Your name" maxlength="40" value="${esc(intro.name)}" autocomplete="given-name">`:step===1?`<div class="intro-schedule">${[['Sun–Mon','Learn'],['Tue','Review · optional'],['Wed–Thu','Learn'],['Fri','Review · optional'],['Sat','Rest']].map(([d,k])=>`<div><strong>${d}</strong><span>${k}</span></div>`).join('')}</div>`:`<select id="intro-goal" aria-label="Weekly word goal">${goalOptions('unified',intro.goal)}</select><p class="muted">6–10 new words on learning days.</p>`}${button(step===2?'Let’s begin':'Continue','onboard-next')}</section>`;document.body.classList.add('onboarding-active');
}
async function onboardNext(){
 if(!state.isNew)return;
 if(introStep===0){intro.name=document.querySelector('#intro-name').value.trim();if(!intro.name){notify('Enter your name to continue.');return;}}
 if(introStep===2){intro.goal=Number(document.querySelector('#intro-goal').value);Object.assign(state.settings,{name:intro.name,weeklyGoal:intro.goal,dailyGoal:intro.goal/4});await saveSettings();await ensureToday();state.isNew=false;document.body.classList.remove('onboarding-active');route();return;}
 introStep++;onboard();
}
function diagnosticList(){return learning.diagnosticIds(state.progress,state.days,today(),state.words.map(w=>w.id),[...state.stars]);}
function starButton(w){
 const active=state.stars.has(w.id);
 return `<button type="button" data-action="toggle-star" data-id="${esc(w.id)}" class="star-toggle ${active?'starred':''}" aria-label="${active?'Remove star':'Star word'}" aria-pressed="${active}">${active?'★':'☆'}</button>`;
}
async function toggleStar(id){
 if(!getWord(id))return;
 const stars=new Set(state.stars);if(stars.has(id))stars.delete(id);else stars.add(id);
 await db.put('meta',{id:'starred-words',ids:[...stars]});state.stars=stars;
 for(const el of document.querySelectorAll('[data-action="toggle-star"]'))if(el.dataset.id===id){
  el.textContent=stars.has(id)?'★':'☆';el.classList.toggle('starred',stars.has(id));el.setAttribute('aria-pressed',String(stars.has(id)));el.setAttribute('aria-label',stars.has(id)?'Remove star':'Star word');
 }
 if(state.route==='bank'&&state.starOnly)renderBankList();
}
function highlightTerm(text,term){
 const lower=text.toLowerCase(),needle=term.toLowerCase(),index=lower.indexOf(needle);
 if(index<0)return esc(text);
 return esc(text.slice(0,index))+'<mark>'+esc(text.slice(index,index+term.length))+'</mark>'+esc(text.slice(index+term.length));
}
function exampleCards(w){
 return learning.examplesFor(w).map(e=>`<div class="context-example"><div><p>${highlightTerm(e.en,w.word)}</p>${e.ar?`<small dir="rtl">${esc(e.ar)}</small>`:''}</div><button class="audio-tap" data-action="pronounce" data-word="${esc(e.en)}" aria-label="Listen to sentence">${icon("audio")}</button></div>`).join('');
}
async function startTrainingFlow(){
 const d=state.today;if(!d||d.id!==today()||learning.scheduledKind(today(),state.settings)!=='words'||!d.plan.length)return;
 if(!d.completed&&!d.diagnostic?.done&&diagnosticList().length){await startQuiz('diagnostic');return;}
 beginTraining(d.completed);
}
function beginTraining(repeat){
 const d=state.today;
 if(!d||d.id!==today()||learning.scheduledKind(today(),state.settings)!=='words'||!d.plan.length)return;
 state.quiz=null;state.feedback=null;state.training={day:d.id,repeat,wordIndex:repeat?0:d.training?.wordIndex||0,step:repeat?0:d.training?.step||0,errors:0,feedback:'',contextQuestion:null};
 renderTraining();
}
function currentTraining(){
 const t=state.training;if(!t||t.day!==today())return null;
 const w=getWord(state.today.plan[t.wordIndex]);if(!w)return null;
 // Freeze the generated context choices as long as this stage is open.
 const steps=learning.trainingSteps(w,state.words);
 if(steps[t.step]?.type==='context'){
  t.contextQuestion ||= steps[t.step].question;steps[t.step].question=t.contextQuestion;
 }
 return {t,w,steps,step:steps[t.step]};
}
function renderTraining(){
 const curr=currentTraining();if(!curr){state.training=null;renderLearn();return;}
 const {t,w,steps,step}=curr;
 const previousInput=t.feedback&&document.activeElement?.id==='training-input'?document.activeElement.value:null;
 if(!step){state.training=null;renderLearn();return;}
 const labels={copy:'Write what you see',letters:'Complete the missing letters',recall:'Recall the expression',examples:'See it in context',fill:'Complete the sentence',context:'Choose the right expression',personal:'Make it yours'};
 const typed=['copy','letters','recall','fill'].includes(step.type);
 const showWord=['copy','examples','personal'].includes(step.type);
 const actions=`<div class="training-actions">${button('Continue','training-next') }</div>`;
 const form=(placeholder='Type the full English expression')=>`<form id="training-form" autocomplete="off"><input id="training-input" class="answer-input" required autocapitalize="off" spellcheck="false" placeholder="${esc(placeholder)}" aria-label="Your answer"><button type="submit" class="btn btn-primary">Continue</button></form>`;
 VIEW.innerHTML=`<section class="native-study training-flow" data-stage="${t.wordIndex}-${t.step}-${t.errors}"><div class="quiz-top"><div><span class="eyebrow">${t.repeat?'REPEAT PRACTICE':'INTERACTIVE LEARNING'}</span><h2>Word ${t.wordIndex+1} <span>/ ${state.today.plan.length}</span></h2></div>${button('Exit','training-exit','quiet')}</div>${progressBar(t.wordIndex,state.today.plan.length)}
 <div class="training-steps" aria-label="Activity progress">${steps.map((_,i)=>`<span class="${i<=t.step?'active':''}"></span>`).join('')}</div>
 <section class="panel training-card"><div class="section-head"><span class="question-type">${labels[step.type]}</span>${starButton(w)}</div>
 ${showWord?`<div class="training-word"><h1>${htmlWord(w)}</h1><button class="audio-tap" data-action="pronounce" data-word="${esc(w.word)}" aria-label="Listen to word">${icon("audio")}</button></div>`:''}
 ${['copy','letters','recall','personal'].includes(step.type)?`<p class="training-meaning" dir="rtl">${esc(w.arabic)}</p>`:''}
 ${step.type==='copy'?`<p class="muted">${esc(w.definition||'')}</p>`:''}
 ${step.type==='letters'?`<div class="letter-pattern">${esc(learning.missingLetters(w.word))}</div>`:''}
 ${step.type==='fill'?`<h2 class="training-prompt">${esc(step.prompt)}</h2><p class="muted" dir="rtl">${esc(step.translation||w.arabic)}</p>`:''}
 ${step.type==='context'?`<h2 class="training-prompt">${esc(step.question.prompt)}</h2><p class="muted" dir="auto">${esc(step.question.hint)}</p>`:''}
 ${step.type==='examples'?exampleCards(w)+actions:''}
 ${step.type==='personal'?`<p class="muted">Try a sentence that you might actually say. This is private practice, not a grammar test.</p><form id="training-form"><textarea id="training-input" rows="3" maxlength="400" placeholder="Write your own sentence..." aria-label="Personal sentence" required></textarea><button class="btn btn-primary" type="submit">Continue</button></form>${button('Skip this activity','training-skip-personal','quiet')}`:''}
 ${t.feedback?`<div class="training-hint" role="status">${esc(t.feedback)}</div>`:''}
 ${typed?form():''}
 ${step.type==='context'?(step.question.choices?`<div class="choice-list">${step.question.choices.map(c=>`<button class="choice" data-action="training-choice" data-choice="${esc(c.value)}">${esc(c.label)}</button>`).join('')}</div>`:form()):''}
 </section><p class="quiz-footer">Training only · no points or penalties</p></section>`;
 if(previousInput!==null){const field=document.querySelector('#training-input');if(field){field.value=previousInput;field.focus?.({preventScroll:true});field.select?.();}}
 if(step.type==='copy'&&state.settings.autoPronounce&&t.errors===0&&'speechSynthesis'in window){const u=new SpeechSynthesisUtterance(w.word);u.lang='en-US';speechSynthesis.speak(u);}
}
async function trainingInput(choice){
 const curr=currentTraining();if(!curr)return;
 const {t,w,step}=curr,raw=choice??document.querySelector('#training-input')?.value.trim();if(!raw)return;
 if(step.type==='personal'){
  // A free-form sentence is not automatically graded. Its contents are not saved.
  await advanceTraining();return;
 }
 const correct=step.type==='context'?learning.checkAnswer(step.question,raw):normalize(raw)===normalize(w.word);
 if(correct){await advanceTraining();return;}
 t.errors++;t.feedback=t.errors>=3?'Try again with the expression: '+w.word:'Try again. Hint: '+learning.hintFor(w.word,t.errors);
 renderTraining();
}
async function advanceTraining(){
 const curr=currentTraining();if(!curr)return;
 const {t,w,steps}=curr;
 let wordIndex=t.wordIndex,step=t.step+1;
 if(step>=steps.length){wordIndex++;step=0;}
 const completed=wordIndex>=state.today.plan.length;
 if(!t.repeat){
  const d={...state.today,training:{wordIndex,step},completed};
  // Existing progress is never incremented by interactive practice.
  if(completed){
   const persisted=await db.get('days',d.id);
   if(persisted?.completed){await sync();renderLearn();return;}
   d.completedAt=new Date().toISOString();
   const fresh=await db.all('progress'),known=new Set(fresh.map(p=>p.id));
   const updates=d.plan.filter(id=>!known.has(id)).map(id=>learning.initialProgress(id,d.id));
   await db.commitLearning({day:d,progress:updates});
   for(const p of updates)state.progress[p.id]=p;
   state.today=d;state.days=state.days.map(x=>x.id===d.id?d:x);
  }else await saveDay(d);
 }
 if(completed){
  state.training=null;VIEW.innerHTML=`<div class="native-study"><section class="panel lesson-overview completion-screen"><div class="recall-icon">${star()}</div><h1>${t.repeat?'Practice complete.':'Today is complete.'}</h1><p>${t.repeat?'Your progress is unchanged.':'Your new words are saved. Revisit them anytime today.'}</p>${button('Practice again','start-learn')}${button('Back to Learn','training-exit','outline')}</section></div>`;return;
 }
 Object.assign(t,{wordIndex,step,errors:0,feedback:'',contextQuestion:null});renderTraining();
}

async function listeningFallback(){
 const quiz=state.quiz;if(!quiz||quiz.day!==today()||state.feedback)return;
 const i=quiz.answers.length,q=quiz.questions[i];if(q?.type!=='listening')return;
 const w=getWord(q.wordId);if(!w)return;
 const questions=[...quiz.questions];questions[i]={...q,type:'typing',prompt:w.arabic,hint:'Write the expression from memory.',skill:'writing'};
 if(quiz.mode==='extra')await db.put('meta',{id:'unified-extra-quiz',...quiz,questions});
 else if(quiz.mode!=='quick')await saveDay({...state.today,[quiz.mode]:{...state.today[quiz.mode],questions}});
 quiz.questions=questions;renderQuiz();
}
async function deleteCustom(id){
 const w=getWord(id);if(w?.source!=='custom')return;
 if(state.progress[id]||state.days.some(d=>d.plan?.includes(id))){notify('This word is part of your learning history and cannot be deleted.');return;}
 if(!confirm('Delete this personal word?'))return;
 await db.remove('words',id);state.words=state.words.filter(w=>w.id!==id);
 if(state.stars.has(id)){state.stars.delete(id);await db.put('meta',{id:'starred-words',ids:[...state.stars]});}
 document.querySelector('#modal')?.remove();renderBank();
}

init();
