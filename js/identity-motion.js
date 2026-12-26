// Presentation only. No imports from the engine, no storage, no lesson state mutation.
// A single coalesced pointer frame, a single reusable burst and CSS transforms.
export function resolveScene(view, dayMood='words'){
  if(view.querySelector('.completion-screen,.quick-review-result'))return 'complete';
  if(view.querySelector('.training-flow'))return 'training';
  if(view.querySelector('.quiz-page'))return view.querySelector('[data-quiz-mode="diagnostic"]')?'diagnostic':'review';
  if(view.querySelector('.onboarding'))return 'intro';
  if(view.querySelector('.home-layout,.native-study'))return dayMood;
  return 'quiet';
}
export function clampPointer(x,y,w,h){return {x:Math.max(0,Math.min(1,x/Math.max(1,w))),y:Math.max(0,Math.min(1,y/Math.max(1,h)))};}
export function motionAllowed(root,media,hidden){return root.dataset.motion!=='off'&&!media.matches&&!hidden;}
export function installIdentityMotion(){
  const root=document.documentElement, view=document.querySelector('#view'), sky=document.querySelector('#identity-sky'), burst=document.querySelector('#sky-burst');
  if(!view||!sky||!burst)return ()=>{};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0, point={x:.5,y:.3}, lastSignature='',lastScene='',burstTimer=0, keyboardTimer=0, layoutHeight=window.innerHeight||0, layoutWidth=window.innerWidth||0;
  const active=()=>motionAllowed(root,reduced,document.hidden);
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;clearTimeout(burstTimer);burst.classList.remove('flash');root.style.setProperty('--pointer-x','0px');root.style.setProperty('--pointer-y','0px');}
  function eventPoint(event){point=clampPointer(event.clientX,event.clientY,innerWidth,innerHeight);if(!frame&&active())frame=requestAnimationFrame(paint);}
  function paint(){frame=0;if(!active())return;root.style.setProperty('--pointer-x',((point.x-.5)*65).toFixed(1)+'px');root.style.setProperty('--pointer-y',((point.y-.5)*85).toFixed(1)+'px');}
  function pulse(x,y,kind='step'){
    if(!active())return;
    burst.style.left=(x*100)+'%';burst.style.top=(y*100)+'%';burst.dataset.kind=kind;
    burst.classList.remove('flash');
    // Restart the one CSS animation on demand, never create particles or timers per pointer move.
    void burst.offsetWidth;burst.classList.add('flash');
    clearTimeout(burstTimer);burstTimer=setTimeout(()=>burst.classList.remove('flash'),850);
  }
  function tap(event){
    if(!active())return;
    const target=event.target;
    if(target.closest?.('input,textarea,select,[contenteditable],.modal'))return;
    const p=clampPointer(event.clientX,event.clientY,innerWidth,innerHeight);pulse(p.x,p.y,'touch');
  }
  function syncScene(){
    const scene=resolveScene(view,root.dataset.dayMood||'words');
    root.dataset.scene=scene;
    const training=view.querySelector('.training-flow'),quiz=view.querySelector('.quiz-page');
    const signature=training?.dataset.stage||quiz?.dataset.question||scene;
    // Scene changes and step advances are actual rendered transitions, not answer scoring.
    if(lastSignature&&signature!==lastSignature&&(scene==='training'||scene==='review'||scene==='diagnostic'||scene==='complete'))pulse(.78,.22,scene==='complete'?'complete':(signature.endsWith('-hint')||view.querySelector('.training-hint,.feedback.incorrect'))?'hint':'step');
    if(scene==='complete'&&lastScene!=='complete')pulse(.52,.27,'complete');
    lastSignature=signature;lastScene=scene;
    root.dataset.immersive=String(!!(training||quiz||view.querySelector('.completion-screen')));
    if(!active())stop();
  }
  function keyboard(){
    clearTimeout(keyboardTimer);
    const focused=document.activeElement;
    const typing=!!focused?.matches?.('input:not([type="checkbox"]),textarea');
    const vv=window.visualViewport;
    const width=window.innerWidth||layoutWidth;
    if(!typing||Math.abs(width-layoutWidth)>100){layoutHeight=window.innerHeight||layoutHeight;layoutWidth=width;}
    const compact=!!(typing&&vv&&vv.height<Math.max(layoutHeight,window.innerHeight||0)-100);
    if(compact)root.style.setProperty('--visual-height',Math.round(vv.height)+'px');
    else root.style.removeProperty?.('--visual-height');
    root.dataset.typing=String(typing);
    root.dataset.keyboard=String(!!compact);
    if(typing&&compact)keyboardTimer=setTimeout(()=>focused?.scrollIntoView?.({block:'nearest',behavior:'auto'}),80);
  }
  const observer=new MutationObserver(syncScene);observer.observe(view,{childList:true,subtree:false});
  const settingObserver=new MutationObserver(()=>{if(!active())stop();});settingObserver.observe(root,{attributes:true,attributeFilter:['data-motion']});
  const visibility=()=>{root.dataset.motionPaused=String(!active());if(!active())stop();};
  document.addEventListener('pointermove',eventPoint,{passive:true});document.addEventListener('pointerdown',tap,{passive:true});
  document.addEventListener('focusin',keyboard);const onFocusOut=()=>setTimeout(keyboard,0);document.addEventListener('focusout',onFocusOut);
  document.addEventListener('visibilitychange',visibility);reduced.addEventListener?.('change',visibility);
  window.visualViewport?.addEventListener('resize',keyboard,{passive:true});
  syncScene();
  return ()=>{stop();clearTimeout(keyboardTimer);observer.disconnect();settingObserver.disconnect();document.removeEventListener('pointermove',eventPoint);document.removeEventListener('pointerdown',tap);document.removeEventListener('focusin',keyboard);document.removeEventListener('focusout',onFocusOut);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener?.('change',visibility);window.visualViewport?.removeEventListener('resize',keyboard);};
}
if(typeof document!=='undefined')installIdentityMotion();
