const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const audio=document.getElementById('portfolio-audio');
const soundToggle=document.getElementById('sound-toggle');
const silenceButton=null;
const themeToggle=document.getElementById('theme-toggle');
const menuButton=document.getElementById('mobile-menu');
const nav=document.getElementById('main-nav');
const header=document.querySelector('.top');
const navLinks=[...document.querySelectorAll('[data-nav]')];
const railLinks=[...document.querySelectorAll('[data-rail]')];
let soundEnabled=false,fadeFrame=0,spaceScene=null,sceneLoading=false;
let activeSection='home';
let scrollFrame=0;

function setTheme(value){
  const theme=value==='light'?'light':'dark';
  document.documentElement.dataset.theme=theme;
  themeToggle?.setAttribute('aria-label',theme==='dark'?'Switch to light theme':'Switch to dark theme');
  const themeGlyph=themeToggle?.querySelector('.theme-glyph');if(themeGlyph)themeGlyph.textContent=theme==='dark'?'☼':'◐';
  try{localStorage.setItem('rutvik-theme',theme)}catch{}
}
try{setTheme(localStorage.getItem('rutvik-theme')||'dark')}catch{setTheme('dark')}
themeToggle?.addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));

async function startScene(){
  if(spaceScene||sceneLoading)return;
  sceneLoading=true;
  try{
    const {mountSpaceScene}=await import('./space-scene.js');
    spaceScene=mountSpaceScene(document.getElementById('sky'));
    spaceScene?.setSection(activeSection);
    delete document.documentElement.dataset.sceneDisabled;
  }catch(error){
    document.documentElement.dataset.sceneDisabled='true';
    console.warn('The optional 3D scene is unavailable; using the CSS fallback.',error);
  }
  finally{sceneLoading=false}
}
startScene();

function fadeVolume(target,duration=1.5,done){
  if(!audio){done?.();return}
  cancelAnimationFrame(fadeFrame);
  const from=audio.volume,start=performance.now(),ms=Math.max(1,duration*1000);
  const tick=now=>{
    const t=Math.min(1,(now-start)/ms),e=t*t*(3-2*t);
    audio.volume=from+(target-from)*e;
    if(t<1)fadeFrame=requestAnimationFrame(tick);
    else{fadeFrame=0;audio.volume=target;done?.()}
  };
  fadeFrame=requestAnimationFrame(tick);
}
function updateSoundUI(){
  soundToggle?.setAttribute('aria-pressed',String(soundEnabled));
  soundToggle?.setAttribute('aria-label',soundEnabled?'Turn background music off':'Turn background music on');
  soundToggle?.setAttribute('title',soundEnabled?'Turn background music off':'Turn background music on');
  soundToggle?.classList.toggle('is-on',soundEnabled);
  if(silenceButton)silenceButton.hidden=!soundEnabled;
}
async function ensureAudioMetadata(){
  if(Number.isFinite(audio.duration)&&audio.duration>3915)return;
  audio.preload='metadata';
  await new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>finish(new Error('Timed out loading background audio metadata')),15000);
    const finish=error=>{
      clearTimeout(timeout);
      audio.removeEventListener('loadedmetadata',onLoaded);
      audio.removeEventListener('error',onError);
      if(error)reject(error);else resolve();
    };
    const onLoaded=()=>finish();
    const onError=()=>finish(audio.error||new Error('Background audio could not be loaded'));
    audio.addEventListener('loadedmetadata',onLoaded,{once:true});
    audio.addEventListener('error',onError,{once:true});
    audio.load();
  });
  if(!Number.isFinite(audio.duration)||audio.duration<=3915)throw new Error('The background audio is shorter than the selected segment.');
}
async function startSound(){
  if(!audio)return false;
  try{
    cancelAnimationFrame(fadeFrame);
    audio.volume=0;
    audio.loop=false;
    await ensureAudioMetadata();
    audio.currentTime=3795;
    if(Math.abs(audio.currentTime-3795)>.5){
      await new Promise((resolve,reject)=>{
        const timeout=setTimeout(resolve,4500);
        audio.addEventListener('seeked',()=>{clearTimeout(timeout);resolve()},{once:true});
        audio.addEventListener('error',()=>{clearTimeout(timeout);reject(audio.error||new Error('Audio seek failed'))},{once:true});
      });
    }
    await audio.play();
    soundEnabled=true;
    updateSoundUI();
    fadeVolume(.24,2.2);
    return true;
  }catch(error){
    soundEnabled=false;
    updateSoundUI();
    audio.pause();
    console.warn('Background audio could not start:',error);
    return false;
  }
}
function silenceSound(){
  soundEnabled=false;
  updateSoundUI();
  fadeVolume(0,.6,()=>audio?.pause());
}
soundToggle?.addEventListener('click',()=>soundEnabled?silenceSound():startSound());
silenceButton?.addEventListener('click',silenceSound);
audio?.addEventListener('timeupdate',()=>{
  if(soundEnabled&&audio.duration>3915&&audio.currentTime>=3915){
    fadeVolume(0,.9,async()=>{
      try{audio.currentTime=3795;await audio.play();fadeVolume(.24,1.4)}
      catch{silenceSound()}
    });
  }
});
audio?.addEventListener('ended',()=>{if(soundEnabled)silenceSound()});

menuButton?.addEventListener('click',()=>{
  const open=!nav?.classList.contains('open');
  nav?.classList.toggle('open',open);
  menuButton.setAttribute('aria-expanded',String(open));
  menuButton.setAttribute('aria-label',open?'Close navigation':'Open navigation');
});
navLinks.forEach(link=>link.addEventListener('click',()=>{
  nav?.classList.remove('open');
  menuButton?.setAttribute('aria-expanded','false');
  menuButton?.setAttribute('aria-label','Open navigation');
}));
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
    nav?.classList.remove('open');
    menuButton?.setAttribute('aria-expanded','false');
    menuButton?.setAttribute('aria-label','Open navigation');
    menuButton?.focus();
  }
});

const skillData={
 endpoint:{
  code:'FIELD NOTE / 01',kind:'EDR / XDR · ENDPOINT',
  title:'Endpoint detection and response',
  description:'Moving beyond the alert: establish process context, validate suspicious behavior and support a defensible response. This work draws on enterprise endpoint protection support and EDR/XDR investigations.',
  points:['EDR/XDR alert triage and investigation','Parent-child process and command-line analysis','IOC/IOA validation and false-positive assessment','Containment and remediation verification'],
  processes:['explorer.exe','powershell.exe','child-process.exe'],labels:['USER','PROCESS','CHILD'],art:'process'
 },
 forensics:{
  code:'FIELD NOTE / 02',kind:'WINDOWS · DIGITAL FORENSICS',
  title:'Build a reliable host timeline',
  description:'Correlate Windows Event Logs, Sysmon and execution artifacts into a time-ordered account. Separate directly observed evidence from interpretation, and document where the available evidence ends.',
  points:['Windows Event Logs and Sysmon telemetry','Process execution and persistence artifacts','Registry, Prefetch and Amcache analysis','Timeline correlation and evidence notes'],
  processes:['Security.evtx','Sysmon / Event 1','Prefetch / Amcache'],labels:['EVENT LOG','TELEMETRY','ARTIFACT'],art:'timeline'
 },
 detection:{
  code:'FIELD NOTE / 03',kind:'SIEM · DETECTION ENGINEERING',
  title:'Test the hypothesis against telemetry',
  description:'Use SIEM searches and event correlation to validate detections, investigate suspicious activity and reduce ambiguity. Map relevant behavior to MITRE ATT&CK only where the available evidence supports it.',
  points:['Splunk search and investigation patterns','Windows and Sysmon event correlation','IOC/IOA context and ATT&CK mapping','Detection validation and false-positive review'],
  processes:['index=endpoint','Event correlation','Detection / validated'],labels:['SEARCH','CORRELATE','VALIDATE'],art:'correlation'
 },
 response:{
  code:'FIELD NOTE / 04',kind:'INCIDENT RESPONSE · TRIAGE',
  title:'Make the next action defensible',
  description:'Support incident handling through structured triage, evidence review, containment validation and remediation checks. Communicate what is known, what remains uncertain and what should happen next.',
  points:['Initial alert triage and scoping','Evidence preservation and validation','Containment and remediation checks','Clear findings and customer communication'],
  processes:['Alert received','Scope and evidence','Response verified'],labels:['TRIAGE','INVESTIGATE','RESPOND'],art:'response'
 },
 engineering:{
  code:'FIELD NOTE / 05',kind:'TECHNICAL SUPPORT ENGINEERING',
  title:'Solve the behavior behind the symptom',
  description:'Reproduce endpoint, policy, deployment, performance and connectivity issues in controlled environments. Collect diagnostic evidence, isolate the cause and document a clear technical escalation.',
  points:['Sophos Central policy and deployment troubleshooting','Diagnostic collection and analysis','Controlled reproduction and product behavior','Technical escalation and documentation'],
  processes:['Customer symptom','Diagnostics collected','Root cause isolated'],labels:['REPORT','DIAGNOSE','RESOLVE'],art:'engineering'
 }
};
function setSkill(name){
  const data=skillData[name];if(!data)return;
  document.querySelectorAll('[data-skill]').forEach(button=>{
    const active=button.dataset.skill===name;
    button.classList.toggle('active',active);
    button.setAttribute('aria-selected',String(active));
    button.tabIndex=active?0:-1;
  });
  const activeTab=document.getElementById('skill-tab-'+name);
  const detailPanel=document.getElementById('skill-detail');
  if(activeTab&&detailPanel)detailPanel.setAttribute('aria-labelledby',activeTab.id);
  document.getElementById('skill-code').textContent=data.code;
  document.getElementById('skill-kind').textContent=data.kind;
  document.getElementById('skill-heading').textContent=data.title;
  document.getElementById('skill-description').textContent=data.description;
  const list=document.getElementById('skill-points');
  list.replaceChildren(...data.points.map(point=>{
    const li=document.createElement('li');li.textContent=point;return li;
  }));
  data.processes.forEach((process,index)=>{
    const item=document.getElementById('telemetry-process-'+(index+1));
    const row=item?.closest('.telemetry-row');
    if(item)item.textContent=process;
    if(row){const label=row.querySelector('small');if(label)label.textContent=data.labels[index]}
  });
  const art=document.getElementById('telemetry-art');
  art?.setAttribute('data-art',data.art);
  spaceScene?.setVisorMode(name);
}
document.querySelectorAll('[data-skill]').forEach(button=>{
  button.addEventListener('click',()=>setSkill(button.dataset.skill));
  button.addEventListener('keydown',event=>{
    if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
    event.preventDefault();
    const buttons=[...document.querySelectorAll('[data-skill]')];
    const i=buttons.indexOf(button);
    const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(i+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;
    buttons[next].focus();buttons[next].click();
  });
});
setSkill('endpoint');

document.querySelectorAll('[data-filter]').forEach(button=>{
  button.addEventListener('click',()=>{
    const filter=button.dataset.filter||'all';
    document.querySelectorAll('[data-filter]').forEach(item=>{
      const active=item===button;
      item.classList.toggle('active',active);
      item.setAttribute('aria-pressed',String(active));
    });
    document.querySelectorAll('[data-category]').forEach(item=>{
      item.hidden=filter!=='all'&&item.dataset.category!==filter;
    });
  });
});


const cyberScrollbar=document.getElementById('cyber-scrollbar');
const cyberThumb=document.getElementById('cyber-scroll-thumb');
const cyberCursor=document.getElementById('cyber-cursor');
const cyberCursorTrail=document.getElementById('cyber-cursor-trail');
const cyberScrollReadout=document.getElementById('cyber-scroll-readout');
let cyberScrollDragging=false,cyberScrollDragOffset=0,cyberScrollPointerId=null;

function scrollInstantly(top){
  const root=document.documentElement;
  root.classList.add('cyber-scroll-jump');
  window.scrollTo({top,behavior:'auto'});
  requestAnimationFrame(()=>root.classList.remove('cyber-scroll-jump'));
}
function updateCyberScrollbar(){
  if(!cyberScrollbar||!cyberThumb||innerWidth<=700)return;
  const track=cyberScrollbar.querySelector('.cyber-scroll-track');
  if(!track)return;
  const trackHeight=track.clientHeight;
  const docHeight=document.documentElement.scrollHeight;
  const maxScroll=Math.max(1,docHeight-innerHeight);
  const progress=Math.min(1,Math.max(0,scrollY/maxScroll));
  const thumbHeight=Math.min(trackHeight,Math.max(68,trackHeight*(innerHeight/Math.max(innerHeight,docHeight))));
  const travel=Math.max(0,trackHeight-thumbHeight);
  cyberScrollbar.style.setProperty('--cyber-thumb-height',thumbHeight+'px');
  cyberScrollbar.style.setProperty('--cyber-thumb-offset',(travel*progress)+'px');
  cyberScrollbar.style.setProperty('--cyber-scroll-progress',progress.toFixed(4));
  cyberScrollbar.style.setProperty('--cyber-thumb-tilt',((progress-.5)*10).toFixed(2)+'deg');
  cyberScrollbar.setAttribute('aria-valuenow',String(Math.round(progress*100)));
  cyberScrollbar.setAttribute('aria-valuetext',Math.round(progress*100)+' percent of page');
  if(cyberScrollReadout)cyberScrollReadout.textContent=String(Math.round(progress*100)).padStart(3,'0');
}
function scrollFromCyberPointer(clientY,grabOffset){
  if(!cyberScrollbar||!cyberThumb)return;
  const track=cyberScrollbar.querySelector('.cyber-scroll-track');
  if(!track)return;
  const rect=track.getBoundingClientRect();
  const thumbHeight=cyberThumb.getBoundingClientRect().height;
  const travel=Math.max(1,rect.height-thumbHeight);
  const progress=Math.min(1,Math.max(0,(clientY-rect.top-grabOffset)/travel));
  scrollInstantly(progress*Math.max(0,document.documentElement.scrollHeight-innerHeight));
}
if(cyberScrollbar&&cyberThumb){
  cyberScrollbar.addEventListener('pointerdown',event=>{
    if(event.pointerType==='touch')return;
    event.preventDefault();
    cyberScrollDragging=true;
    cyberScrollPointerId=event.pointerId;
    cyberScrollbar.classList.add('is-dragging');
    const thumbRect=cyberThumb.getBoundingClientRect();
    cyberScrollDragOffset=(cyberThumb.contains(event.target)|| (event.clientY>=thumbRect.top&&event.clientY<=thumbRect.bottom))?event.clientY-thumbRect.top:thumbRect.height/2;
    try{cyberScrollbar.setPointerCapture(event.pointerId)}catch{}
    scrollFromCyberPointer(event.clientY,cyberScrollDragOffset);
  });
  cyberScrollbar.addEventListener('pointermove',event=>{
    if(!cyberScrollDragging||event.pointerId!==cyberScrollPointerId)return;
    scrollFromCyberPointer(event.clientY,cyberScrollDragOffset);
  });
  const endCyberDrag=event=>{
    if(!cyberScrollDragging||(event.pointerId!==undefined&&event.pointerId!==cyberScrollPointerId))return;
    cyberScrollDragging=false;cyberScrollPointerId=null;cyberScrollbar.classList.remove('is-dragging');
  };
  cyberScrollbar.addEventListener('pointerup',endCyberDrag);
  cyberScrollbar.addEventListener('pointercancel',endCyberDrag);
  cyberScrollbar.addEventListener('lostpointercapture',endCyberDrag);
  cyberScrollbar.addEventListener('keydown',event=>{
    const current=scrollY,max=Math.max(0,document.documentElement.scrollHeight-innerHeight);
    let target=null;
    if(event.key==='ArrowDown')target=current+80;
    else if(event.key==='ArrowUp')target=current-80;
    else if(event.key==='PageDown')target=current+innerHeight*.82;
    else if(event.key==='PageUp')target=current-innerHeight*.82;
    else if(event.key==='Home')target=0;
    else if(event.key==='End')target=max;
    if(target===null)return;
    event.preventDefault();
    scrollInstantly(Math.min(max,Math.max(0,target)));
  });
}
function initCyberCursor(){
  if(!cyberCursor||!cyberCursorTrail)return;
  const supportsMouse=window.matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches;
  if(!supportsMouse)return;
  document.documentElement.classList.add('has-cyber-cursor');
  let hideTimer=0,scrollTimer=0,lastPointerX=null,lastPointerY=null;
  document.addEventListener('pointermove',event=>{
    if(event.pointerType&&event.pointerType!=='mouse')return;
    if(lastPointerX!==null&&lastPointerY!==null){
      const dx=event.clientX-lastPointerX,dy=event.clientY-lastPointerY;
      const distance=Math.hypot(dx,dy);
      if(distance>1){
        cyberCursor.style.setProperty('--cursor-angle',(Math.atan2(dy,dx)*180/Math.PI)+'deg');
        cyberCursor.style.setProperty('--cursor-tilt-x',Math.max(-18,Math.min(18,dx*.34))+'deg');
        cyberCursor.style.setProperty('--cursor-tilt-y',Math.max(-18,Math.min(18,-dy*.34))+'deg');
        cyberCursor.style.setProperty('--cursor-speed',Math.min(1,distance/42).toFixed(2));
      }
    }
    lastPointerX=event.clientX;lastPointerY=event.clientY;
    cyberCursor.style.transform='translate3d('+event.clientX+'px,'+event.clientY+'px,0) translate(-50%,-50%)';
    cyberCursorTrail.style.transform='translate3d('+(event.clientX-1)+'px,'+(event.clientY+2)+'px,0) translate(-50%,-50%)';
    cyberCursor.classList.add('is-visible');
    cyberCursorTrail.classList.add('is-visible');
    const interactive=event.target instanceof Element&&event.target.closest('a,button,[role="button"],input,textarea,select,label,[role="scrollbar"],[data-cursor="interactive"]');
    cyberCursor.classList.toggle('is-hovering',!!interactive);
    clearTimeout(hideTimer);
  },{passive:true});
  document.addEventListener('pointerdown',event=>{
    if(event.pointerType&&event.pointerType!=='mouse')return;
    cyberCursor.classList.add('is-pressing');
  },{passive:true});
  document.addEventListener('pointerup',()=>cyberCursor.classList.remove('is-pressing'),{passive:true});
  document.addEventListener('pointerleave',()=>{hideTimer=setTimeout(()=>{cyberCursor.classList.remove('is-visible','is-hovering');cyberCursorTrail.classList.remove('is-visible')},80)},{passive:true});
  window.addEventListener('blur',()=>{cyberCursor.classList.remove('is-visible','is-hovering','is-pressing','is-scrolling');cyberCursorTrail.classList.remove('is-visible')});
  window.addEventListener('scroll',()=>{
    if(!cyberCursor.classList.contains('is-visible'))return;
    cyberCursor.classList.add('is-scrolling');
    clearTimeout(scrollTimer);
    scrollTimer=setTimeout(()=>cyberCursor.classList.remove('is-scrolling'),240);
  },{passive:true});
}
initCyberCursor();

function updateActiveSection(){
  const sections=[...document.querySelectorAll('main section[id]')];
  let chosen='home',best=Infinity;
  for(const section of sections){
    const rect=section.getBoundingClientRect();
    const distance=Math.abs(rect.top-Math.min(innerHeight*.26,220));
    if(rect.top<innerHeight*.7&&rect.bottom>innerHeight*.25&&distance<best){
      chosen=section.id;best=distance;
    }
  }
  if(chosen!==activeSection){
    activeSection=chosen;
    spaceScene?.setSection(chosen);
  }
  [...navLinks,...railLinks].forEach(link=>{
    const id=link.dataset.nav||link.dataset.rail;
    const active=id===chosen;
    link.classList.toggle('current',active);
    link.classList.toggle('active',active);
    if(active)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
  header?.classList.toggle('scrolled',scrollY>30);
  const footerWasNear=document.body.classList.contains('footer-near');
  const footerWillBeNear=chosen==='contact';
  const wasAtBottom=scrollY+innerHeight>=document.documentElement.scrollHeight-4;
  document.body.classList.toggle('footer-near',footerWillBeNear);
  if(footerWillBeNear&&!footerWasNear&&wasAtBottom){
    scrollInstantly(document.documentElement.scrollHeight-innerHeight);
  }
  const scrollable=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  const progress=Math.min(1,scrollY/scrollable);
  document.documentElement.style.setProperty('--scroll-progress',String(progress));
  spaceScene?.setScrollProgress(progress);
  updateCyberScrollbar();
  const thumbSize=Math.max(54,Math.min(innerHeight-90,innerHeight*innerHeight/Math.max(innerHeight,document.documentElement.scrollHeight)));
  document.documentElement.style.setProperty('--scroll-thumb-size',thumbSize+'px');
}
function onScroll(){
  if(scrollFrame)return;
  scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;updateActiveSection()});
}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',updateActiveSection,{passive:true});
updateActiveSection();

const observer=('IntersectionObserver'in window)?new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(entry.isIntersecting){
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  }
},{threshold:.08,rootMargin:'0px 0px -40px 0px'}):null;
if(observer){
  document.querySelectorAll('.section-heading,.about-layout,.skill-list,.skill-detail,.tool-patch,.flight-stop,.education-orbit,.case-study,.credential,.note-poster,.contact-layout').forEach(element=>{
    element.classList.add('reveal');observer.observe(element);
  });
}else{
  document.querySelectorAll('.reveal').forEach(element=>element.classList.add('visible'));
}

document.getElementById('back-to-top')?.addEventListener('click',()=>scrollTo({top:0,behavior:reducedMotion?'auto':'smooth'}));
addEventListener('pagehide',()=>{
  cancelAnimationFrame(fadeFrame);
  audio?.pause();
  spaceScene?.destroy();
});
