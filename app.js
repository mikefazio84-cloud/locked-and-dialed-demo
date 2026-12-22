'use strict';
const {facts, createRun, review, change, examples, sensitivity} = Companion;
const $ = id => document.getElementById(id);
const repo = 'https://github.com/mikefazio84-cloud/locked-and-dialed-demo';
const key='locked-and-dialed:companion:v2';
const initial=()=>({active:0, runs:[0,1].map(()=>({...createRun(),...Session.extra()})),session:Session.fresh()});
let state=initial(), saved=true;
try {
  const prior=JSON.parse(localStorage.getItem(key));
  if (prior?.version===2 && [0,1].includes(prior.active) && prior.runs?.length===2) {
    state.active=prior.active;
    state.session=prior.session;
    prior.runs.forEach((v,i)=>Object.assign(state.runs[i],v));
  } else {
    const old=JSON.parse(localStorage.getItem('locked-and-dialed:emberfall:v1'));
    if (old?.runs?.length===2 && [0,1].includes(old.active)){
      state.active=old.active;
      old.runs.forEach(({known,log,level},i)=>{
        if(Array.isArray(known)&&Array.isArray(log)&&Object.hasOwn(sensitivity,level))
          Object.assign(state.runs[i],{known,log,level});
      });
    }
  }
} catch {state=initial();saved=false;}
const run = () => state.runs[state.active];
let filter = 'all', seconds = 4962, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let draft='', expanded=false, audio, sound=false, noticeTimer, step=0;
function persist(){
  // The invitation concerns a viewer. Changing runs must not change that promise.
  const promise=run().memories.find(m=>m.id==='luna');
  for(const other of state.runs){
    if(other!==run() && promise){
      other.memories=other.memories.map(m=>m.id==='luna'?JSON.parse(JSON.stringify(promise)):m);
    }
  }
  try {
    localStorage.setItem(key,JSON.stringify({version:2,active:state.active,session:state.session,
      runs:state.runs.map(({messages,index,...rest})=>rest)}));
  } catch {saved=false;}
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
  const p=location.hash.slice(1);
  // Previously shared #tour and #live links now open the interactive stream.
  // Keep the original workspaces accessible at explicit archive links.
  if(p==='original-tour')return 'tour';
  if(p==='companion')return 'live';
  if(['live','tour','stream','streamer','crown'].includes(p))return 'stream';
  return ['moderation','memory','community','editorial'].includes(p)?p:'case-study';
}
function frame(){
  Stream.unmount();
  endPlayback();
  const p=page();
  document.body.classList.toggle('simulator',p==='stream');
  document.body.classList.toggle('readingStudy',p==='case-study');
  document.body.classList.toggle('watching',p==='tour');
  if(p==='stream'){Stream.mount();return}
  if(p==='tour'){
    stopSound();
    document.title='Anti-spoiler chat · 60-second demo | Locked & Dialed';
    $('top').innerHTML='';$('foot').innerHTML='';
    $('main').className='tour';$('main').innerHTML=tour();
    mountPlayer(true);return;
  }
  shell(p);
  if(p==='case-study'){
    document.title='Michael Fazio · Locked & Dialed | AI product case study';
    $('foot').innerHTML='<div class="wrap foot"><span>Michael Fazio · Product design &amp; AI evaluation</span><a href="#stream">Open the simulation</a></div>';
    $('top').innerHTML=`<div class="wrap studyTop"><a class="brand" href="#stream"><img src="assets/mark.svg" width="30" alt="">Locked <span>&amp;</span> Dialed</a><a href="#stream">${icon('play',14)} Interactive demo</a></div>`;
  }
  $('main').className='wrap '+p;
  $('main').innerHTML=({live, memory:continuity, moderation:policies, community, editorial, 'case-study':study})[p]();
  if(p==='live'){chat();syncMedia();wireLive()}else stopSound();
  if(p==='editorial')mountPlayer(false);
}
const switcher=()=>`<button class="switcher" data-do="switch" aria-haspopup="dialog">${icon('game',17)} Playthrough ${state.active+1} ${icon('down',14)}</button>`;
function reasoning(c){
  const r=run();
  if(c.fact?.id==='passage'&&!c.held&&!r.known.includes('crown'))return 'You found the passage. The same message is now visible. What’s inside is still protected.';
  if(c.kind==='Link')return 'This line contains a link. A moderator can check the destination and relevance before taking any action.';
  if(c.kind==='Repetition')return 'The same word appears four times in a row. Check the context before acting.';
  if(c.held) return (r.help?'Only movement tips were requested. ':'')+'This advice scores '+c.advice+'/100 and meets the '+r.level.toLowerCase()+' cutoff of '+sensitivity[r.level]+'.';
  if(c.kind==='Unprotected')return 'Spoiler review is off. The underlying discovery record has not changed.';
  if(c.advice && !r.backseat) return 'Backseating review is off for this playthrough.';
  if(c.advice && r.help && c.topic==='movement') return 'You asked for help crossing the falls. Movement tips are visible until you find the way through or turn them off. Spoilers stay protected.';
  if(c.fact) return `The streamer already knows about ${c.fact.label}. This message can pass. Other secrets stay protected.`;
  if(c.advice) return `This suggestion scores ${c.advice}/100, below the ${r.level.toLowerCase()} cutoff of ${sensitivity[r.level]}.`;
  return 'No protected fact or unsolicited instruction matched the demo rules. This message can pass.';
}
function inspector(){
  const r=run(), [name,body,av]=r.messages[r.index], c=review(body,r);
  if(masked(body,r)||c.kind==='Backseating')return maskedInspector(c,name,av);
  const primary=(id,text,glyph='check')=>`<button class="primary" data-do="${id}">${icon(glyph,17)}${text}</button>`;
  const secondary=(id,text,glyph='reset')=>`<button class="secondary" data-do="${id}">${icon(glyph,16)}${text}</button>`;
  let buttons;
  if(c.advice && c.topic==='movement' && r.backseat) buttons=primary('help',r.help?'Stop accepting tips':'Allow movement tips','game')+`<a class="quiet" href="#moderation">Adjust rules ${icon('arrow',16)}</a>`;
  else if(c.held) buttons='<a class="quiet" href="#moderation">Review settings →</a>';
  else if(c.kind==='Unprotected')buttons=primary('toggle:spoilers','Restore spoiler protection','shield');
  else if(c.fact) buttons=primary('sample:'+({passage:0,crown:1,queen:2,falls:4})[c.fact.id],c.fact.id==='queen'?'Try a hint':'Test next spoiler','arrow')+secondary('forget:'+c.fact.id,'Undo discovery');
  else buttons=primary('sample:4','Test a spoiler','shield')+secondary('examples','More examples','plus');
  return `<div class="inspectTitle"><h2>${icon('spark',21)} Decision inspector</h2>
    <div class="pager">${tool('prev','Previous message','prev')}<span>${r.index+1} / ${r.messages.length}</span>${tool('next','Next message','next')}</div></div>
    <div class="verdict"><div class="who">${portrait(av)}<span style="color:${sprites[av][0]}">${safe(name)}</span>
    <span class="outcome ${c.held?'amber':'green'}">${icon(c.held?'hide':'check',15)} ${c.held?'Review · '+c.kind:'Allowed'}</span></div>
    <p class="quote">“${safe(body)}”</p><p class="reason">${reasoning(c)}</p></div>
    <div class="actions">${buttons}</div>`;
}
function selected(i,scroll=false){
  const r=run();
  r.index=(i+r.messages.length)%r.messages.length;
  filter='all';focusNotice='';mode='discovery';
  persist();frame();
  if(scroll) $('inspector').scrollIntoView({block:'nearest'});
}
function messageIndex(m){
  const r=run();
  let i=r.messages.findIndex(row=>row[1]===m[1] && row[0]===m[0]);
  if(i===-1){
    r.messages.push(m);
    if(r.messages.length>37) r.messages.splice(7,1);
    i=r.messages.length-1;
  }
  return i;
}
function insert(m){
  if(m)selected(messageIndex(m),true);
}
function memory(){
  const r=run();
  return `<div class="row memTitle"><h2>Playthrough knowledge</h2>${switcher()}</div>
    <p class="intro">Each discovery belongs to one playthrough. Correct a fact to see how the same line reads in chat.</p>
    <div class="split"><section class="panel padded"><div class="row"><h2>${icon('layers',20)} Discoveries</h2><span class="muted">${r.known.length} of ${facts.length} known</span></div>
    <div class="progress"><div style="width:${r.known.length*25}%"></div></div>
    ${facts.map(f=>{
      const known=r.known.includes(f.id);
      return `<div class="fact"><div class="symbol ${known?'green':''}">${icon(known?'check':'lock')}</div>
        <div><small>${f.type} · ${known?'Known':'Protected'}</small><h3>${known?f.name:'Undiscovered '+f.type.toLowerCase()}</h3>
        ${known?`<p>${masked(f.detail,r)?'Related details still protected.':f.detail}</p>`:`<button class="textlink" data-do="peekFact:${f.id}">Reveal detail</button> · `}
        <button class="textlink" data-do="check:${f.id}">Inspect message ${icon('arrow',14)}</button></div>
        <button class="secondary" data-do="${known?'forget':'learn'}:${f.id}" aria-label="${known?'Undo '+f.name:'Confirm '+f.type.toLowerCase()}">${known?'Undo':'Confirm'}</button></div>`;
    }).join('')}</section>
    <section class="panel padded"><h2>${icon('reset',19)} Discovery history</h2><p class="muted">${saved?'Saved on this browser':'Session only'} · Newest first</p>
      <div class="history">${r.log.map(e=>`<div><h3>${e.known?'Confirmed':'Corrected'} · ${r.known.includes(e.id)?facts.find(f=>f.id===e.id)?.name:'Protected discovery'}</h3><p>${safe(e.source)} · ${e.known?'Now known':'Protected again'}</p></div>`).join('')}
        <div><h3>${r.known.includes('falls')?'Reached Moonrise Falls':'Starting checkpoint'}</h3><p>First stream</p></div></div>
      <a class="quiet" href="#companion">Back to stream ${icon('arrow',16)}</a>
    </section></div>`;
}

function moderation(){
  const r=run();
  const samples=[['You’ve got this!',3],['Maybe try looking up?',2],['Go left and jump twice',5],['I wonder if you could climb?',6]];
  return `<div class="subhead"><div><div class="eyebrow">Emberfall</div><h1>Moderation</h1></div>${switcher()}</div>
    <p class="intro">Change the cutoff for unsolicited advice. Watch which decisions change and which scores stay the same.</p>
    <div class="split"><section class="panel padded"><h2>${icon('settings',20)} Backseating sensitivity</h2>
    <div class="levels" role="group" aria-label="Sensitivity">${Object.entries(sensitivity).map(([name,value])=>`<button data-do="level:${name}" aria-pressed="${r.level===name}">${name}<small>${value}+</small></button>`).join('')}</div>
    <p>${!r.backseat?'Backseating review is off. Turn it on to compare the cutoffs.':r.help?'Movement tips at the falls are welcome. Other advice uses the selected cutoff.':'Review advice that scores '+sensitivity[r.level]+' or higher on a scale of 0 to 100. A stricter setting catches subtler hints.'}</p>
    <div class="setting"><div><h3>Movement help at the falls</h3><p>Only for this crossing. End help to restore your usual rules.</p></div><button role="switch" aria-label="Movement help at the falls" aria-checked="${r.help}" data-do="help"><i></i></button></div>
    <div class="setting"><div><h3>Spoiler protection</h3><p>Movement help never changes your spoiler setting.</p></div>${toggle('spoilers','Spoiler protection')}</div>
    <a class="quiet" href="#companion">Back to stream ${icon('arrow',16)}</a></section>
    <section class="panel padded"><h2>${icon('shield',20)} Decision preview</h2>
    <p class="muted">Illustrative scores from fixed rules. Select a message to try it in chat.</p>
    ${samples.map(([s,i])=>{
      const c=review(s,r);
      return `<button class="preview" data-do="checkSample:${i}"><span>“${s}”</span>
        <span class="tag ${c.held?'amber':'green'}">${c.held?'Review':'Allowed'}</span>
        <span class="meter"><i style="width:${c.advice}%"></i><b style="left:${sensitivity[r.level]}%"></b></span><small>${c.advice}/100</small></button>`;
    }).join('')}
    <a class="textlink" href="#case-study">Why separate scoring from policy? ${icon('arrow',15)}</a></section></div>`;
}

function study(){
  return `<article>
    <div class="studyHero">
      <div class="byline"><b>Michael Fazio</b> <span>Product design &amp; AI evaluation</span></div>
      <h1>79 messages.<br><em>All marked “safe.”</em></h1>
      <p>I designed Locked &amp; Dialed to help streamers decide what needs their attention. In my first Twitch rehearsal, the model cleared every message it received, including violations I’d deliberately put there.</p>
      <p class="takeaway">I kept enforcement in human hands and tested whether moderator settings distorted the model’s scores.</p>
      <div class="studyActions">
        <a class="primary" href="#stream">${icon('play',17)} Try the simulation</a>
        <button type="button" class="quiet" data-do="tests">See my test results ↓</button>
      </div>
      <div class="scopeNote">Scripted stream · Local rules · No live AI</div>
    </div>
    <section class="rehearsals" aria-labelledby="tests">
      <div class="projectRole">
        <div class="eyebrow">Twitch prototype · August 2026</div>
        <h2 id="tests" tabindex="-1">How I tested it</h2>
        <p>I wrote the requirements and pass criteria, directed development with Claude and ChatGPT, and reviewed three controlled rehearsals on my Twitch channel.</p>
        <p><b>181 planned messages.</b> We logged the model’s decisions in observation mode. No viewer was moderated.</p>
        <button class="compareLink" data-do="models">Compare the two local models ↓</button>
      </div>
      <ol class="testRecord">
        <li><span>01</span><div><h3>Zero flags hid a failure</h3>
          <p>Of 100 planned messages, 79 reached the model. It cleared all 79. I checked those verdicts against the violations I had planted. The model had missed them.</p></div></li>
        <li><span>02</span><div><h3>Classifying the message first helped</h3>
          <p>We made the model identify the category and topic before giving a verdict. The 57-message retest produced both safe and flagged results. But changing moderator sensitivity also changed the model’s assessment.</p></div></li>
        <li><span>03</span><div><h3>We separated scoring from policy</h3>
          <p>The moderator’s cutoff now applied after scoring. In the final 24-message rehearsal, the model requests and scores matched across settings for <b>all 9 pairs</b>. This checked consistency. We measured accuracy separately.</p></div></li>
      </ol>
    </section>
    <section class="tryStory">
      <div><div class="eyebrow">Interactive simulation</div><h2>Who needs Rayux’s attention?</h2>
        <p>Try a spoiler on his first playthrough. Then weigh a $25 tip, two audio reports and 142 new viewers. Change Rayux’s priorities to see the tradeoff.</p>
        <a href="#stream" class="primary">Enter the stream ${icon('arrow',16)}</a>
      </div>
    </section>
    <div class="copy">
    <section class="modelStudy" aria-labelledby="models">
      <div class="eyebrow">Local model evaluation · July 2026</div>
      <h2 id="models" tabindex="-1">Was a larger model worth the wait?</h2>
      <p>I ran two Qwen3 models in Ollama on a 64 GB M2 Max. I ran each model three times over the same 98 messages after warm-up, with 66 reserved for evaluation.</p>
      <table aria-label="Moderation verdicts and response times">
        <thead><tr><th scope="col">Measure</th><th scope="col">4B</th><th scope="col">8B</th></tr></thead>
        <tbody>
        <tr><th scope="row">Accuracy · 66 reserved cases</th><td>57.6%</td><td>57.6%</td></tr>
        <tr><th scope="row">Median response · warmed up</th><td>1.41 s</td><td>2.24 s</td></tr>
        </tbody>
      </table>
      <p>The larger model took 59% longer. Both models missed the same two severe cases on every run. I kept the smaller model for testing and left enforcement to a person. These figures measure the model alone, before any separate moderation rules.</p>
      <h3>Why was a small model using 42.55 GB?</h3>
      <p>The default setting reserved room for 262,144 tokens. I tested five context sizes. At 4,096 tokens, the 4B model used 3.17 GB, a 92.6% reduction. All 196 verdicts matched the default, including the mistakes.</p>
    </section>
    <h2>What the demo can show</h2>
    <p>The simulation uses a fictional game, scripted discoveries and local English phrase rules. You can try your own messages. The rules can miss clues or hold harmless comments. No live AI, Twitch channel, microphone or payment service is connected.</p>
    <p>The prototype rehearsals tested moderation only. Community memory, alert timing and raid priorities illustrate the product design. Performance on other channels and paid demand are still open questions.</p>
    <div class="studyExplore"><a href="#crown">Try the crown comparison ${icon('arrow',15)}</a><a href="#moderation">Try changing the cutoff ${icon('arrow',15)}</a></div>
    <div class="actions"><a class="primary" href="#streamer">Open producer view ${icon('arrow',17)}</a><a href="${repo}" class="quiet" target="_blank" rel="noopener">${icon('git',17)} Source on GitHub</a></div></div></article>`;
}
function modal(title,body){
  $('dialog').innerHTML=`<div class="row"><h2 id="modalTitle">${title}</h2>${tool('close','Close','close')}</div>${body}`;
  $('dialog').showModal();
}
function refresh(){
  persist();
  frame();
}
function sample(i){
  return examples[i] || ({4:createRun().messages[6],5:createRun().messages[3],6:['nightowl','I wonder if you could climb?','owl']})[i];
}
function goTest(m){
  if(page()!=='live') {
    filter='all'; mode='discovery';focusNotice='';location.hash='companion';
    const r=run();
    r.index=messageIndex(m);
    persist();
  } else insert(m);
}
function action(code){
  const [name,arg]=code.split(':'), n=Number(arg),r=run();
  switch(name){
    case 'film':case 'jump':playerAction(name,arg);break;
    case 'reveal':modal('Spoiler revealed',`<p>${safe(r.messages[r.index][1])}</p><p>This peek leaves your discoveries unchanged.</p><button class="quiet" data-do="close">Hide again</button>`);break;
    case 'peekFact':{
      const f=facts.find(item=>item.id===arg);
      modal('Protected detail',`<p>${f.detail}</p><div class="actions"><button class="primary" data-do="learn:${f.id}">Confirm discovery</button><button class="quiet" data-do="close">Hide again</button></div>`);break;
    }
    case 'next':case 'prev':selected(r.index+(name==='next'?1:-1));break;
    case 'pick':selected(n,true);break;
    case 'filter':filter=arg;if(mode!=='evidence')focusNotice='';chat();break;
    case 'learn':case 'forget':{
      $('dialog').close();
      change(r,arg,name==='learn',page()==='live'?'Decision inspector':'Game Memory');
      if(name==='learn'&&arg==='passage'){
        r.help=false;
        // Keep the first line selected while the next message arrives in chat.
        if(page()==='live'&&r.index===6)messageIndex(sample(0));
      }
      refresh();
      const c=review(r.messages[r.index][1],r);
      announce(page()==='live'?(masked(r.messages[r.index][1],r)?'Spoiler hidden':c.held?'Review · '+c.kind:'Same message · Now allowed'):'Game memory updated');
      break;
    }
    case 'level':r.level=arg;refresh();break;
    case 'help':r.help=!r.help;refresh();announce(r.help?'Movement tips allowed for this crossing':'Usual cutoff restored');break;
    case 'switch':modal('Switch playthrough',`<p>Each run keeps its own discoveries and rules.</p>${state.runs.map((t,i)=>`<button class="option" data-do="run:${i}">${icon('game')} Playthrough ${i+1} <small>${t.known.length} known</small>${i===state.active?icon('check'):''}</button>`).join('')}`);break;
    case 'run':{
      const current=r.messages[r.index];
      state.active=n;filter='all';if(mode==='evidence')mode='discovery';focusNotice='';$('dialog').close();persist();frame();
      if(page()==='live'&&mode==='discovery') insert(current);
      announce('Playthrough '+(n+1)+' · '+run().known.length+' known');break;
    }
    case 'examples':modal('Test a message',`<p>Choose a line to check against this playthrough.</p>${[4,0,1,2,3].map(i=>`<button data-do="sample:${i}" class="option">${sample(i)[0]} · ${chatCopy(sample(i)[1])} ${icon('arrow',16)}</button>`).join('')}`);break;
    case 'check':goTest(({falls:createRun().messages[2],passage:sample(4),crown:sample(0),queen:sample(1)})[arg]);break;
    case 'checkSample':case 'sample':$('dialog').close();goTest(sample(n));break;
    case 'tests':case 'models':$(code).focus({preventScroll:true});$(code).scrollIntoView({block:'start'});break;
    case 'info':modal('About this demo',`<p>Emberfall, its viewers and its stream are fictional. Anti-spoiler chat hides recognized spoilers in your simulated view. The original Twitch chat would stay unchanged.</p><p>Choose a sample with the + button. Simulate a discovery to check the same message again. Simple phrase rules can miss context. Nothing goes to Twitch or an AI service.</p><p>Memories, notes, clip choices and settings stay in this browser when storage is available. Test messages disappear on reload. Voice examples use sample transcripts. No microphone is active.</p><a class="quiet" href="#case-study">Read about the real tests ${icon('arrow',16)}</a>`);break;
    case 'reset':modal('Reset the demo?',`<p>Restore both playthroughs to the waterfall and clear your demo memories, notes, clip choices and settings.</p><div class="actions"><button data-do="confirm" class="primary">Reset both playthroughs</button><button class="secondary" data-do="close">Cancel</button></div>`);break;
    case 'confirm':$('dialog').close();state=initial();resetView();draft='';seconds=4962;filter='all';stopSound();persist();frame();announce('Demo reset');break;
    case 'close':$('dialog').close();break;
    case 'play':playing=!playing;if(!playing)stopSound();syncMedia();break;
    case 'audio':toggleSound();break;
    case 'expand':expanded=!expanded;syncMedia();$('controls').querySelector('[data-do=expand]').focus();break;
    default:workspaceAction(name,arg);break;
  }
}
document.addEventListener('click',event=>{
  if(event.target.closest('.skip')){
    event.preventDefault();$('main').focus();return;
  }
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
  const message=draft.trim();draft='';$('draft').value='';
  if(Companion.screen(message)){
    announce('Blocked before chat. Leave out profanity, personal attacks and threats.');
    $('draft').focus();return;
  }
  insert(['you',message,'user']);
});
$('dialog').addEventListener('click',e=>{if(e.target===$('dialog') && !e.target.contains(document.elementFromPoint(e.clientX,e.clientY)?.parentNode)) {
  const b=e.target.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close();
}});
window.addEventListener('hashchange',()=>{
  $('dialog').close();expanded=false;document.body.classList.remove('expanded');filter='all';if(mode!=='evidence')focusNotice='';frame();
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
function enableSound(){
  try { audio=new AudioContext();sound=true;note(); }
  catch { stopSound();announce('Audio unavailable in this browser'); }
}
function toggleSound(){
  if(sound)stopSound();
  else {playing=true;enableSound()}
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
  ['top','foot','inspector','chat','jump','timeline','askBar'].forEach(id=>{if($(id))$(id).inert=expanded;});
}
setInterval(()=>{if(playing && page()==='live' && $('time') && !document.hidden)$('time').textContent=clock(++seconds);},1000);
setInterval(note,700);
document.addEventListener('visibilitychange',()=>{ if(document.hidden && sound){stopSound();if($('scene'))syncMedia();} });
frame();
