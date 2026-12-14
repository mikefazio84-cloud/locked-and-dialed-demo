'use strict';
const {facts, createRun, review, change, examples, sensitivity} = Companion;
const $ = id => document.getElementById(id);
const repo = 'https://github.com/mikefazio84-cloud/locked-and-dialed-demo';
const key = 'locked-and-dialed:emberfall:v1';
const initial = () => ({runs:[createRun(),createRun()], active:0});
let state = initial(), saved = true;
try {
  const previous = JSON.parse(localStorage.getItem(key));
  if (previous && [0,1].includes(previous.active) && previous.runs?.length===2 &&
      previous.runs.every(r => Array.isArray(r.known) && r.log instanceof Array &&
        Object.hasOwn(sensitivity,r.level) && Number.isInteger(r.index) && r.messages[r.index] &&
        r.messages.every(m => Array.isArray(m) && typeof m[1]==='string' && Object.hasOwn(sprites,m[2]))))
    state=previous;
} catch { saved = false; }
const run = () => state.runs[state.active];
let filter = 'all', seconds = 4962, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let draft='', expanded=false, audio, sound=false, noticeTimer, step=0;
function persist(){
  // Only store the fictional discoveries and moderator settings. Typed chat is session-only.
  try {
    localStorage.setItem(key, JSON.stringify({active:state.active, runs:state.runs.map(r=>({
      ...r, messages:createRun().messages, index:Math.min(6,r.index)
    }))}));
  } catch { saved = false; }
}
function announce(text) {
  clearTimeout(noticeTimer);
  $('notice').textContent = text;
  $('notice').className = 'show';
  noticeTimer=setTimeout(()=>$('notice').className='',3000);
}
function clock(time){
  return [Math.floor(time/3600),Math.floor(time/60)%60,time%60].map(n=>String(n).padStart(2,'0')).join(':');
}
function page() {
  const p = location.hash.slice(1);
  return ['moderation','memory','case-study'].includes(p)?p:'live';
}
function frame() {
  const p=page();
  const nav=(id, glyph, label) => `<a href="#${id}" ${id===p?'aria-current="page"':''}>${icon(glyph,19)}${label}</a>`;
  $('top').innerHTML=`<div class="bar wrap">
    <a class="brand" href="#live"><img src="assets/mark.svg" width="34" height="36" alt="">Locked <span>&amp;</span> Dialed</a>
    <nav aria-label="Workspace">${nav('live','radio','Live Companion')}${nav('memory','layers','Game Memory')}${nav('moderation','shield','Moderation')}</nav>
    <div class="links"><a class="study" href="#case-study" ${p==='case-study'?'aria-current="page"':''}>${icon('book',17)} Case study</a>
    <a href="${repo}" aria-label="Source on GitHub" title="Source on GitHub" target="_blank" rel="noopener">${icon('git',22)}</a></div>
  </div>`;
  $('foot').innerHTML=`<div class="wrap foot"><span>By <a href="#case-study">Michael Fazio</a></span>
    <button data-do="info">${icon('info',15)} Simulated chat &amp; game · Local rules</button>
    <button data-do="reset">${icon('reset',15)} Reset demo</button></div>`;
  document.title=({live:'Interactive stream companion',memory:'Game memory',moderation:'Moderation', 'case-study':'AI evaluation case study'})[p]+' | Locked & Dialed · Michael Fazio';
  $('main').className='wrap '+p;
  $('main').innerHTML=({live,memory,moderation,'case-study':study})[p]();
  if (p==='live') {
    chat();
    syncMedia();
  } else stopSound();
}
const switcher=()=>`<button class="switcher" data-do="switch" aria-haspopup="dialog">${icon('game',17)} Playthrough ${state.active+1} ${icon('down',14)}</button>`;
function live(){
  return `<div class="stage"><section id="scene" aria-label="Emberfall simulated stream">
    <img class="art" src="assets/vale.webp" fetchpriority="high" alt="A traveler in a red cape looks across a valley toward a castle and its waterfalls at sunset.">
    <div class="motes" aria-hidden="true">${Array.from({length:28},(_,i)=>`<i style="left:${(i*71)%100}%;bottom:${(i*17)%49}%;animation-delay:-${i*.47}s;animation-duration:${4+i%5}s"></i>`).join('')}</div>
    <div class="hud"><div class="liveLabel"><i></i> DEMO</div><span id="time">${clock(seconds)}</span><span>${icon('eye',16)} 1,284</span></div>
    <div class="sceneBottom"><div><h1>Emberfall</h1>${switcher()}</div><div id="controls"></div></div>
  </section>
  <section class="panel" id="inspector" aria-label="Decision inspector">${inspector()}</section></div>
  <aside class="panel" id="chat" aria-label="Live chat simulator">
    <div class="chatTitle"><h2>${icon('chat',20)} Live chat</h2><span class="sim"><i></i> Simulated</span>
    <a class="tool" href="#moderation" title="Moderation settings" aria-label="Moderation settings">${icon('settings')}</a></div>
    <div id="filters" role="group" aria-label="Filter chat"></div>
    <div id="feed"></div>
    <form id="tester"><button type="button" class="tool" title="Try a sample message" aria-label="Try a sample message" data-do="examples">${icon('plus',20)}</button>
      <input id="draft" placeholder="Test a message…" aria-label="Test a chat message" autocomplete="off" maxlength="140" value="${safe(draft)}" required>
      <button type="submit" aria-label="Send test message">${icon('send',19)}</button></form>
  </aside>`;
}

function chat() {
  const {messages,index}=run();
  const cases=messages.map(m=>review(m[1],run()));
  const count=cases.filter(c=>c.held).length;
  $('filters').innerHTML=Object.entries({all:'All messages',held:'Held',allowed:'Allowed'}).map(([k,v])=>
    `<button data-do="filter:${k}" aria-pressed="${filter===k}">${v}${k==='held'?`<span>${count}</span>`:''}</button>`
  ).join('');
  $('feed').innerHTML=messages.map(([name,body,av],i)=>{
    const c=cases[i];
    if(filter!=='all' && (filter==='held')!==c.held) return '';
    const stamp=clock(4931+Math.min(i,6)*5).slice(3);
    return `<button class="message ${c.held?'held':''}" data-do="pick:${i}" aria-pressed="${i===index}">
      ${portrait(av)}<span class="msgbody"><span class="byline"><span class="author" style="color:${sprites[av][0]}">${safe(name)}</span>
      ${c.held?`<span class="tag">${icon('hide',13)} ${c.kind}</span>`:i===index?`<span class="tag green">${icon('check',13)} Allowed</span>`:''}
      <time>${i>6?'Test':stamp}</time></span><span class="bodytext">${safe(body)}</span></span></button>`;
  }).join('') || `<div class="empty">${icon('check',24)} No messages here.<button data-do="filter:all">See all messages</button></div>`;
  const el=$('feed').querySelector('[aria-pressed=true]');
  if (el && (el.offsetTop<$('feed').scrollTop || el.offsetTop+el.offsetHeight>$('feed').scrollTop+$('feed').clientHeight))
    $('feed').scrollTop=el.offsetTop+el.offsetHeight-$('feed').clientHeight+5;
}

function reasoning(c){
  const r=run();
  if(c.held && c.fact){
    if(c.fact.id==='passage' && r.known.includes('falls')) return 'The streamer has seen the waterfall, but hasn’t found the passage behind it yet.';
    if(c.fact.id==='crown' && r.known.includes('passage')) return 'Finding the passage didn’t reveal what’s inside. The crown is still a spoiler.';
    return `The streamer hasn’t discovered ${c.fact.label} on this playthrough. Revealing it now would spoil the game.`;
  }
  if(c.held) return `The streamer hasn’t asked for help. This advice scores ${c.advice}/100, above the ${r.level.toLowerCase()} cutoff of ${sensitivity[r.level]}.`;
  if(c.advice && r.help) return 'The streamer asked for tips. Advice can pass while undiscovered story details stay protected.';
  if(c.fact) return `The streamer already knows about ${c.fact.label}. This message can pass. Other secrets stay protected.`;
  if(c.advice) return `This suggestion scores ${c.advice}/100, below the ${r.level.toLowerCase()} cutoff of ${sensitivity[r.level]}.`;
  return 'No protected fact or unsolicited instruction matched the demo rules. This message can pass.';
}
function inspector(){
  const r=run(), [name,body,av]=r.messages[r.index], c=review(body,r);
  const primary=(id,text,glyph='check')=>`<button class="primary" data-do="${id}">${icon(glyph,17)}${text}</button>`;
  const secondary=(id,text,glyph='reset')=>`<button class="secondary" data-do="${id}">${icon(glyph,16)}${text}</button>`;
  let buttons;
  if(c.fact && c.held) buttons=primary('learn:'+c.fact.id,'Mark as discovered')+`<a class="quiet" href="#memory">View memory ${icon('arrow',16)}</a>`;
  else if(c.advice) buttons=primary('help',r.help?'Stop accepting tips':'Request tips','game')+`<a class="quiet" href="#moderation">Adjust rules ${icon('arrow',16)}</a>`;
  else if(c.fact) buttons=primary('sample:'+({passage:0,crown:1,queen:2,falls:4})[c.fact.id],c.fact.id==='queen'?'Try a hint':'Test next spoiler','arrow')+secondary('forget:'+c.fact.id,'Undo discovery');
  else buttons=primary('sample:4','Test a spoiler','shield')+secondary('examples','More examples','plus');
  return `<div class="inspectTitle"><h2>${icon('spark',21)} Decision inspector</h2>
    <div class="pager">${tool('prev','Previous message','prev')}<span>${r.index+1} / ${r.messages.length}</span>${tool('next','Next message','next')}</div></div>
    <div class="verdict"><div class="who">${portrait(av)}<span style="color:${sprites[av][0]}">${safe(name)}</span>
    <span class="outcome ${c.held?'amber':'green'}">${icon(c.held?'hide':'check',15)} ${c.held?'Held · '+c.kind:'Allowed'}</span></div>
    <p class="quote">“${safe(body)}”</p><p class="reason">${reasoning(c)}</p></div>
    <div class="actions">${buttons}</div>`;
}
function selected(i,scroll=false){
  const r=run();
  r.index=(i+r.messages.length)%r.messages.length;
  if (filter!=='all' && (filter==='held')!==review(r.messages[r.index][1],r).held) filter='all';
  $('inspector').innerHTML=inspector();
  chat();
  persist();
  if(scroll && matchMedia('(max-width: 850px)').matches) $('inspector').scrollIntoView({block:'nearest'});
}
function insert(m){
  if(m===undefined) return;
  const r=run();
  let i=r.messages.findIndex(row=>row[1]===m[1] && row[0]===m[0]);
  if(i===-1){
    r.messages.push(m);
    if(r.messages.length>37) r.messages.splice(7,1);
    i=r.messages.length-1;
  }
  selected(i,true);
}
function memory(){
  const r=run();
  return `<div class="subhead"><div><div class="eyebrow">Emberfall</div><h1>Game Memory</h1></div>${switcher()}</div>
    <p class="intro">A discovery only applies to this playthrough. Change a fact and check the same chat message again.</p>
    <div class="split"><section class="panel padded"><div class="row"><h2>${icon('layers',20)} Discoveries</h2><span class="muted">${r.known.length} of ${facts.length} known</span></div>
    <div class="progress"><div style="width:${r.known.length*25}%"></div></div>
    ${facts.map(f=>{
      const known=r.known.includes(f.id);
      return `<div class="fact"><div class="symbol ${known?'green':''}">${icon(known?'check':'lock')}</div>
        <div><small>${f.type} · ${known?'Known':'Protected'}</small><h3>${f.name}</h3><p>${f.detail}</p>
        <button class="textlink" data-do="check:${f.id}">Inspect message ${icon('arrow',14)}</button></div>
        <button class="secondary" data-do="${known?'forget':'learn'}:${f.id}" aria-label="${known?'Undo':'Confirm'} ${f.name}">${known?'Undo':'Confirm'}</button></div>`;
    }).join('')}</section>
    <section class="panel padded"><h2>${icon('reset',19)} Discovery history</h2><p class="muted">${saved?'Saved on this browser':'Session only'} · Newest first</p>
      <div class="history">${r.log.map(e=>`<div><h3>${e.known?'Confirmed':'Corrected'} · ${facts.find(f=>f.id===e.id)?.name||'Discovery'}</h3><p>${safe(e.source)} · ${e.known?'Now known':'Protected again'}</p></div>`).join('')}
        <div><h3>Reached Moonrise Falls</h3><p>Starting checkpoint · Landmark known</p></div></div>
      <a class="quiet" href="#live">Back to stream ${icon('arrow',16)}</a>
    </section></div>`;
}

function moderation(){
  const r=run();
  const samples=[['You’ve got this!',3],['Maybe try looking up?',2],['Go left and jump twice',5],['I wonder if you could climb?',6]];
  return `<div class="subhead"><div><div class="eyebrow">Emberfall</div><h1>Moderation</h1></div>${switcher()}</div>
    <p class="intro">Change the cutoff for unsolicited advice. Watch which decisions change and which scores stay the same.</p>
    <div class="split"><section class="panel padded"><h2>${icon('settings',20)} Backseating sensitivity</h2>
    <div class="levels" role="group" aria-label="Sensitivity">${Object.entries(sensitivity).map(([name,value])=>`<button data-do="level:${name}" aria-pressed="${r.level===name}">${name}<small>${value}+</small></button>`).join('')}</div>
    <p>${r.help?'The streamer requested help, so advice is allowed at every score.':'Hold advice that scores '+sensitivity[r.level]+' or higher on a scale of 0 to 100. A stricter setting catches subtler hints.'}</p>
    <div class="setting"><div><h3>Streamer requested tips</h3><p>Allow advice until you turn this off.</p></div><button role="switch" aria-label="Streamer requested tips" aria-checked="${r.help}" data-do="help"><i></i></button></div>
    <div class="setting"><div><h3>Spoiler protection</h3><p>Keep undiscovered facts private even when tips are welcome.</p></div><span class="green tag">${icon('lock',13)} On</span></div>
    <a class="quiet" href="#live">Back to stream ${icon('arrow',16)}</a></section>
    <section class="panel padded"><h2>${icon('shield',20)} Decision preview</h2>
    <p class="muted">Illustrative scores from fixed rules. Select a message to try it in chat.</p>
    ${samples.map(([s,i])=>{
      const c=review(s,r);
      return `<button class="preview" data-do="checkSample:${i}"><span>“${s}”</span>
        <span class="tag ${c.held?'amber':'green'}">${c.held?'Held':'Allowed'}</span>
        <span class="meter"><i style="width:${c.advice}%"></i><b style="left:${sensitivity[r.level]}%"></b></span><small>${c.advice}/100</small></button>`;
    }).join('')}
    <a class="textlink" href="#case-study">Why separate scoring from policy? ${icon('arrow',15)}</a></section></div>`;
}

function study(){
  return `<article><div class="studyHero"><div class="eyebrow">Michael Fazio &nbsp; / &nbsp; AI evaluation case study</div>
    <h1>When does a spoiler stop being a spoiler?</h1>
    <p>When the player learns the secret. I designed Locked &amp; Dialed to remember exactly what a streamer has discovered, so a moderator can protect the rest.</p>
    <a class="primary" href="#live">Try the simulator ${icon('arrow',18)}</a></div>
    <div class="stats"><div><strong>181</strong>planned messages</div><div><strong>3</strong>Twitch rehearsals</div><div><strong>9 / 9</strong>matched score pairs</div><div><strong>0</strong>actions on viewers</div></div>
    <div class="copy"><h2>My role</h2><p>I set the product requirements, defined what counted as a pass, directed AI-assisted development with Claude and ChatGPT, and reviewed the results. I ran the tests on my own Twitch channel in observation mode. The system logged decisions without moderating viewers.</p>
    <h2>The first run failed quietly</h2>
    <p>Of 100 planned messages, 79 reached the model. It marked every one safe, including intentional violations. A dashboard reporting zero flags could have looked like success. The test messages told a different story.</p>
    <p>We traced the problem to the order of the model’s output. We changed the format so it identified the category and topic before giving a verdict. In a 57-message retest, the model started distinguishing between messages again.</p>
    <h2>A setting was changing the evidence</h2>
    <p>Adjusting sensitivity also changed the model’s assessment. That made it hard to tell whether a decision changed because of the message or the moderator’s preference.</p>
    <p>We separated the two steps. First, score the message. Then apply the streamer’s cutoff. In the final 24-message rehearsal, all nine pairs of model requests and scores matched across settings. This tested consistency. It did not measure overall accuracy.</p>
    <a class="textlink" href="#moderation">Try changing the cutoff ${icon('arrow',16)}</a>
    <h2>What you can try here</h2>
    <p>Confirm that the player found the hidden passage. The same sentence now passes, while the treasure inside stays protected. Undo the discovery or switch playthroughs to see the difference.</p>
    <p>This browser demo uses a fictional game, scripted chat and small, inspectable rules. The figures above come from the separate August 2026 Twitch prototype tests. No live model runs here. Performance with outside streamers remains untested.</p>
    <div class="actions"><a class="primary" href="#live">Open Live Companion ${icon('arrow',17)}</a><a href="${repo}" class="quiet" target="_blank" rel="noopener">${icon('git',17)} Demo source</a></div></div></article>`;
}
function modal(title,body){
  $('dialog').innerHTML=`<div class="row"><h2 id="modalTitle">${title}</h2>${tool('close','Close','close')}</div>${body}`;
  $('dialog').showModal();
}
function refresh(){
  persist();
  if(page()==='live') selected(run().index);
  else frame();
}
function sample(i){
  return examples[i] || ({4:createRun().messages[6],5:createRun().messages[3],6:['nightowl','I wonder if you could climb?','owl']})[i];
}
function goTest(m){
  if(page()!=='live') {
    filter='all'; location.hash='live';
    const r=run();
    const i=r.messages.findIndex(t=>t[1]===m[1]);
    if(i<0) r.messages.push(m);
    r.index=i<0?r.messages.length-1:i;
    persist();
  } else insert(m);
}
function action(code){
  const [name,arg]=code.split(':'), n=Number(arg),r=run();
  switch(name){
    case 'next':case 'prev':selected(r.index+(name==='next'?1:-1));break;
    case 'pick':selected(n,true);break;
    case 'filter':filter=arg;chat();break;
    case 'learn':case 'forget':{
      change(r,arg,name==='learn',page()==='live'?'Decision inspector':'Game Memory');
      refresh();
      const c=review(r.messages[r.index][1],r);
      announce(page()==='live'?(c.held?'Message held · '+c.kind:'Same message · Now allowed'):'Game memory updated');
      break;
    }
    case 'level':r.level=arg;refresh();break;
    case 'help':r.help=!r.help;refresh();announce(r.help?'Tips allowed · Spoilers still protected':'Advice cutoff restored');break;
    case 'switch':modal('Switch playthrough',`<p>Each run keeps its own discoveries and rules.</p>${state.runs.map((t,i)=>`<button class="option" data-do="run:${i}">${icon('game')} Playthrough ${i+1} <small>${t.known.length} known</small>${i===state.active?icon('check'):''}</button>`).join('')}`);break;
    case 'run':{
      const current=r.messages[r.index];
      state.active=n;filter='all';$('dialog').close();persist();frame();
      if(page()==='live') insert(current);
      announce('Playthrough '+(n+1)+' · '+run().known.length+' known');break;
    }
    case 'examples':modal('Test a message',`<p>Choose a line to check against this playthrough.</p>${[4,0,1,2,3].map(i=>`<button data-do="sample:${i}" class="option">${sample(i)[1]} ${icon('arrow',16)}</button>`).join('')}`);break;
    case 'check':goTest(({falls:createRun().messages[2],passage:sample(4),crown:sample(0),queen:sample(1)})[arg]);break;
    case 'checkSample':case 'sample':$('dialog').close();goTest(sample(n));break;
    case 'info':modal('About this demo',`<p>Emberfall, its viewers and its stream are fictional. The chat shows a moderator’s view, including messages held back from viewers.</p><p>Pick a message to inspect it. Try “hidden passage”, “crown”, “queen” or “go left”. Simple phrase rules can miss context. Nothing goes to Twitch or an AI service.</p><p>Discoveries and preferences stay in this browser. Typed messages disappear on reload.</p><a class="quiet" href="#case-study">Read about the real tests ${icon('arrow',16)}</a>`);break;
    case 'reset':modal('Reset the demo?',`<p>Restore both playthroughs to the waterfall and clear your local test messages, decisions and settings.</p><div class="actions"><button data-do="confirm" class="primary">Reset both playthroughs</button><button class="secondary" data-do="close">Cancel</button></div>`);break;
    case 'confirm':$('dialog').close();state=initial();draft='';seconds=4962;filter='all';stopSound();persist();frame();announce('Demo reset');break;
    case 'close':$('dialog').close();break;
    case 'play':playing=!playing;if(!playing)stopSound();syncMedia();break;
    case 'audio':toggleSound();break;
    case 'expand':expanded=!expanded;syncMedia();$('controls').querySelector('[data-do=expand]').focus();break;
  }
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-do]');
  if(!button)return;
  const code=button.dataset.do,keyboard=event.detail===0;
  action(code);
  if(keyboard && !button.isConnected && !$('dialog').open)
    (document.querySelector('[data-do="'+code+'"]')||document.querySelector('#inspector .primary'))?.focus({preventScroll:true});
});
document.addEventListener('input',e=>{if(e.target.id==='draft')draft=e.target.value;});
document.addEventListener('submit',e=>{
  if(e.target.id!=='tester')return;
  e.preventDefault();
  if(!draft.trim()){ $('draft').focus();return; }
  insert(['you',draft.trim(),'user']);draft='';$('draft').value='';
});
$('dialog').addEventListener('click',e=>{if(e.target===$('dialog') && !e.target.contains(document.elementFromPoint(e.clientX,e.clientY)?.parentNode)) {
  const b=e.target.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close();
}});
window.addEventListener('hashchange',()=>{
  $('dialog').close();expanded=false;document.body.classList.remove('expanded');filter='all';frame();
  window.scrollTo(0,0);$('main').focus({preventScroll:true});
});
window.addEventListener('keydown',e=>{if(e.key==='Escape' && expanded)action('expand')});

// Web Audio generates a quiet original arpeggio only after an explicit gesture.
function stopSound(){
  sound=false;
  if(audio){audio.close();audio=null;}
}
function note(){
  if(!sound||!audio)return;
  const t=audio.currentTime;
  const osc=audio.createOscillator(), gain=audio.createGain();
  osc.frequency.value=220*2**([0,7,12,15,10,7,3,7,-5,2,7,10,3,2,0,-5][step++%16]/12);
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(.045,t+.06);
  gain.gain.exponentialRampToValueAtTime(.0001,t+2.4);
  osc.connect(gain).connect(audio.destination);
  osc.start();osc.stop(t+2.5);
}
function toggleSound(){
  if(sound)stopSound();
  else {
    try { audio=new AudioContext();sound=true;playing=true;note(); }
    catch { stopSound();announce('Audio unavailable in this browser'); }
  }
  syncMedia();
}
function syncMedia(){
  document.body.classList.toggle('expanded',expanded);
  $('scene').classList.toggle('paused',!playing);
  $('controls').innerHTML=tool('play',playing?'Pause simulation':'Resume simulation',playing?'pause':'play')+
    tool('audio',sound?'Mute music':'Play music',sound?'sound':'mute')+
    tool('expand',expanded?'Close expanded view':'Expand scene',expanded?'close':'expand');
  $('time').textContent=playing?clock(seconds):'Paused';
  $('scene').setAttribute('role',expanded?'dialog':'region');
  ['top','foot','inspector','chat'].forEach(id=>$(id).inert=expanded);
}
setInterval(()=>{if(playing && page()==='live' && $('time') && !document.hidden)$('time').textContent=clock(++seconds);},1000);
setInterval(note,700);
document.addEventListener('visibilitychange',()=>{ if(document.hidden && sound){stopSound();if($('scene'))syncMedia();} });
frame();
