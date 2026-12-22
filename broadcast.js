'use strict';
/* The tour replays a separate first run. Scrubbing never edits the visitor's run. */
const Broadcast = (() => {
  const chapters=[[0,'First visit'],[5,'Spoiler hidden'],[22,'Discovery'],[31,'Second run'],[39,'Luna returns'],[46,'Clip review']];
  const limit=60;
  const scenes=[
    [0,'First playthrough','You’ve reached Moonrise Falls.','L&D knows you’ve seen the falls. Watch what happens when a viewer gets ahead of you.'],
    [5,'Spoiler detected','One spoiler stays out of your chat.','Emberfox mentioned something you haven’t discovered. The rest of the conversation stays readable.'],
    [11,'You ask for help','“Just tell me how to make this jump.”','Movement tips can come through for this crossing. The earlier spoiler stays hidden.'],
    [16,'Keep playing','You get to find it yourself.','Your friend joins you at the falls. Watch the water on the right.'],
    [21.5,'Streamer confirmation','“Wait. There’s a passage back here!”','The player confirms the discovery. Look at Emberfox’s original message again.'],
    [26,'Same message · New decision','The passage is safe to discuss now.','A second viewer gives away what’s inside. L&D still hides that part.'],
    [31,'Playthrough 2','Start over. The secret stays a secret.','The second run has only reached the falls. The same message is hidden again, without changing the first run.'],
    [36,'Back to Playthrough 1','Your first run still remembers.','The passage is known here. The next discovery is still yours.'],
    [39,'Community memory','Luna’s back. You promised her a spot.','Last stream you said, “Luna, you’ve got the first spot next time we play co-op.”'],
    [46,'Earlier in the stream','“Find the moment I finally beat the guardian.”','Try twelve. One last jump. Watch the chat when the guardian disappears.'],
    [51,'Editorial Desk','Chat found the moment, too.','Your reaction, a burst of chat and a clip request point to the same few seconds. L&D suggests keeping the setup.'],
    [56,'First playthrough','One more secret stays yours.','You found the passage. Until you see what’s inside, L&D keeps the next reveal out of your view.'],
    [60,'End of demo','What would change your chat?','Try the same message yourself. Confirm a discovery, undo it, or start a second playthrough.']
  ];
  const script=[
    [0,'mossbyte','The lighting here is unreal.'],
    [1,'orbit_7','I could listen to this all day.'],
    [2,'nightowl','You made it to Moonrise Falls!'],
    [5,'emberfox',Session.events[18][2]],
    [8,'pixelpete','First playthrough is always the best.'],
    [12,'hexrunner','Go left and jump twice'],
    [15,'nightowl','Nice jump!'],
    [26,'orbit_7',Companion.examples[0][1]],
    [39,'lunabloom',Session.events[19][2]]
  ];
  function sample(t) {
    const second=t>=31&&t<36,cut=t>=46&&t<56;
    const r=Companion.createRun();r.help=t>=11&&t<21.5;
    if(t>=21.5&&!second)Companion.change(r,'passage',true,'Sample streamer confirmation');
    const event=script[3][2];
    const lines=cut?Session.events.slice(0,5).map(([stamp,user,text])=>[stamp-1077+50,user,text]):script;
    const visible=lines.filter(row=>row[0]<=t).filter(row=>!second||row[0]<=8);
    if(t>=56)visible.pop();
    const chat=visible.map(([s,user,msg])=>{
      // Keep a requested tip visible once the crossing is over.
      const c=Companion.review(msg,s===12?{...r,help:true}:r);
      return {s,user,hidden:c.held,msg:c.held?'Hidden in your view':msg,primary:msg===event,kind:c.kind};
    });
    const chapter=chapters.findLastIndex(([a])=>t>=a);
    return {t,chapter,second,cut,chat,scene:scenes.findLast(([s])=>t>=s),
      run:r,known:r.known.includes('passage'),preview:cut?['bridge',1077+t-50]:['falls',second?t-31:t]};
  }
  return {sample,chapters,limit};
})();

function masked(text,r=run()){
  const a=Companion.assess(text);
  return a.unconfirmed||r.spoilers!==false && a.claims.some(k=>!r.known.includes(k));
}
function chatCopy(text){
  if(review(text,run()).kind==='Unconfirmed')return '<span class="shielded">Message hidden</span>';
  if(masked(text))return `<span class="shielded">${icon('hide',14)} Spoiler hidden in your view</span>`;
  if(review(text,run()).kind==='Backseating')return `<span class="shielded">${icon('hide',14)} Unrequested advice hidden</span>`;
  return safe(text);
}
function maskedInspector(c,name,av){
  if(c.kind==='Unconfirmed')return `<div class="coverCase"><h2>Message hidden</h2>
    <p>This message stays out of your chat.</p><div class="pager">${tool('prev','Previous message','prev')}${tool('next','Next message','next')}</div></div>`;
  const r=run(), selectedFact=c.claims.find(k=>!r.known.includes(k));
  const passage=selectedFact==='passage'&&r.known.includes('falls');
  const next=selectedFact==='crown'&&r.known.includes('passage');
  const tip=c.kind==='Backseating';
  const header=tip?'You haven’t asked for this advice.':passage?'You’ve seen the falls. Chat is ahead of you.':next?'You found the passage. What’s inside is still a secret.':'This message gives away a new discovery.';
  return `<div class="coverCase"><div class="row"><span class="outcome amber">${icon('hide',15)} ${tip?'Advice':'Spoiler'} hidden</span>
      <div class="pager">${tool('prev','Previous message','prev')}<span>${r.index+1} / ${r.messages.length}</span>${tool('next','Next message','next')}</div></div>
    <h2>${header}</h2>
    <div class="shieldRow">${portrait(av)}<span style="color:${sprites[av][0]}">${safe(name)}</span><i></i><button data-do="reveal">Reveal message</button></div>
    <p>${tip?reasoning(c):passage?'Simulate finding what this viewer mentioned. Watch the same line appear in chat.':'This line stays out of your view until you confirm the discovery.'}</p>
    <div class="actions">${tip?(
      (c.topic==='movement'?'<button class="primary" data-do="help">Allow movement tips</button>':'<a class="primary" href="#moderation">Adjust advice settings</a>')+
      '<button class="quiet" data-do="sample:4">Check the spoiler →</button>'
    ):`<button class="primary" data-do="learn:${selectedFact}">${icon('check',15)} Simulate discovery</button>${next?'<button class="quiet" data-do="sample:4">Check the first line</button>':'<a class="quiet" href="#memory">What do I know? →</a>'}${passage&&r.backseat?'<button class="quiet" data-do="sample:5">Try a hint →</button>':''}`}</div></div>`;
}
const timecode=t=>clock(Math.floor(t)).slice(3);
const playControls=(end,start,tag)=>`<div class="playerBar">
  <button id="playFilm" data-do="film:play" aria-label="Play">${icon('play',16)}</button>
  <time id="played">00:00</time>
  <input type="range" id="scrub" min="0" max="${end-start}" value="0" step="0.05" aria-label="Seek ${tag}">
  <time>${timecode(end-start)}</time>
  <button data-do="film:restart" aria-label="Replay from start">${icon('reset',17)}</button>
  <button data-do="film:sound" aria-label="Play music" id="filmMusic">${icon('mute',17)}</button>
</div>`;
function filmSurface(){
  return `<div class="picture">
    <canvas id="animation" width="432" height="216" role="img" aria-label="Animated Emberfall gameplay"></canvas>
    <div class="slug"><span id="filmTitle"></span><time id="filmClock"></time></div>
    <div id="dialogue"></div>
  </div>`;
}
function tour(){
  return `<div class="watchHead"><a class="brand" href="#case-study"><img src="assets/mark.svg" alt="" width="31" height="33">Locked <span>&amp;</span> Dialed</a><span>60-second demo</span><a href="#stream" class="quiet">Exit ${icon('close',17)}</a></div>
   <div class="watchGrid"><section class="watchFilm panel">${filmSurface()}${playControls(60,0,'demo')}</section>
    <section class="panel readout"><div id="narration" aria-live="polite"></div></section>
    <aside class="panel streamChat"><div class="row"><h2>${icon('chat',18)} Your chat</h2><span class="sim"><i></i> Simulation</span></div>
    <div id="tourFeed"></div><div id="boundary"></div></aside>
   </div>
   <div class="chapters" aria-label="Jump to scene">${Broadcast.chapters.map(([t,l],i)=>`<button id="jump${i}" data-do="jump:${t}"><time>${timecode(t)}</time>${l}</button>`).join('')}</div>
   <div class="tourFoot"><span>Local simulation · Streamer view only · Nothing changes on Twitch</span><a href="#case-study">Michael Fazio’s Twitch tests ${icon('arrow',15)}</a></div>`;
}
function playbackCard(d){
  return `<div class="clipFilm">${filmSurface()}${playControls(d.end,d.start,'clip')}</div>`;
}
function tourFeed(view){
  const {chat,known}=view;
  const visible=chat.filter(l=>!l.primary).slice(-3);
  const key=chat.find(l=>l.primary);
  if(key)visible.push(key);
  visible.sort((a,b)=>a.s-b.s);
  return visible.map(l=>{
    const av=people[l.user][0];
    const tag=l.hidden?'Hidden':l.primary&&known?'Now visible':l.kind==='Advice'?'Requested tip':'';
    return `<div class="tourLine ${l.primary?'mainLine':''} ${l.hidden?'covered':''}">${portrait(av)}<div><div class="byline"><span style="color:${sprites[av][0]}">${l.user}</span>${tag?`<small>${tag}</small>`:''}</div>
      <div class="bodytext">${l.hidden?`<span class="veil">${icon('hide',15)} ${l.kind==='Backseating'?'Advice':'Spoiler'} hidden</span>`:safe(l.msg)}</div></div></div>`;
  }).join('');
}
function narrate(v){
  const [,k,title,copy]=v.scene;
  const call=v.t>=60?'':v.cut?'':v.second?'Same viewer · Same line · Different playthrough':v.t>=26&&v.t<39?'One message revealed · One still hidden':v.t>=5&&v.t<21.5?'Only your view changes. The message stays on Twitch.':'';
  return `<div class="eyebrow">${icon('spark',16)} ${k}</div><h1>${title}</h1><p>${copy}</p>${call?`<small>${call}</small>`:''}
    ${v.t>=60?'<div class="actions"><a class="primary" href="#stream">Try it yourself</a><a class="quiet" href="#editorial">Review the clip →</a></div>':''}`;
}
let playback=null;
function endPlayback(){
  if(!playback)return;
  playback.active=false;
  if(playback.raf)cancelAnimationFrame(playback.raf);
  playback=null;stopSound();
}
function renderPlayback(p){
  const {start,end,t,canvas,isTour}=p;
  const t0=Math.min(end,start+t);
  const display=timecode(t);
  // All scripted transitions fall on half seconds. Draw continuously, evaluate chat only on transitions.
  const beat=Math.floor(t*2);
  if(isTour&&p.beat!==beat){p.beat=beat;p.view=Broadcast.sample(beat/2)}
  const v=p.view;
  const [scene,base]=v?v.preview:Emberfall.shot(Math.min(t0,end-.05));
  const stamp=v?base+t-v.t:base;
  Emberfall.draw(canvas,scene,stamp);
  $('scrub').value=t;
  $('scrub').style.setProperty('--position',100*t/(end-start)+'%');
  $('played').textContent=display;
  const stampSec=Math.floor(stamp);
  const key=v?[v.scene[0],v.chat.length,v.known,v.cut,v.chapter,stampSec].join('/'):'editor'+stampSec;
  if(key===p.last)return;
  p.last=key;
  $('filmTitle').textContent=v?(v.cut?'Replay · Bridge':v.second?'Playthrough 2':'Playthrough 1'):moments[clip].tag;
  $('filmClock').textContent=v?(v.cut?clock(stampSec):'Moonrise Falls'):clock(Math.floor(t0));
  const quote=v?(v.cut?moments[0].lines.findLast(([at])=>stamp>=at&&stamp<at+2.8):null):moments[clip].lines.findLast(([at])=>t0>=at&&t0<at+3.25);
  $('dialogue').textContent=quote?'“'+quote[1]+'”':v?.t>=21.5&&v.t<25?'“There’s a passage back here!”':v?.t>=11&&v.t<14?'“Just a hint for this jump.”':'';
  if(!v)return;
  if(v.scene[0]!==p.scene){p.scene=v.scene[0];$('narration').innerHTML=narrate(v)}
  const messages=tourFeed(v);
  if(p.messages!==messages){p.messages=messages;$('tourFeed').innerHTML=messages}
  $('boundary').innerHTML=v.cut?`<small>Suggested clip</small><p>00:17:41 – 00:18:05</p><a href="#editorial">Open Editorial Desk →</a>`:
    `<small>Confirmed in this run</small><p>${icon('check',15)} Moonrise Falls ${v.known?' · Passage':''}</p><span>${icon('lock',13)} ${v.known?'Contents still protected':'Next discovery protected'}</span>`;
  Broadcast.chapters.forEach((c,i)=>$('jump'+i).setAttribute('aria-pressed',String(i===v.chapter)));
}
function syncButton(p){
  const done=p.t>=p.end-p.start;
  const b=$('playFilm');
  b.setAttribute('aria-label',p.active?'Pause':done?'Replay':'Play');
  b.innerHTML=icon(p.active?'pause':done?'reset':'play',17);
  $('filmMusic').innerHTML=icon(sound?'sound':'mute',17);
  $('filmMusic').setAttribute('aria-label',sound?'Mute music':'Play music');
}
function mountPlayer(isTour){
  const canvas=$('animation');
  if(!canvas?.getContext)return;
  const d=isTour?{start:0,end:60}:sess().moments[clip];
  const p=playback={canvas,start:d.start,end:d.end,t:0,isTour,active:false,last:'',scene:-1,raf:null};
  renderPlayback(p);syncButton(p);
  if(isTour&&!matchMedia('(prefers-reduced-motion: reduce)').matches)startPlayer(p);
}
function pausePlayer(p){
  if(p.raf)cancelAnimationFrame(p.raf);
  p.active=false;p.raf=null;stopSound();syncButton(p);
}
function startPlayer(p){
  if(p.active)return;
  if(p.t>=p.end-p.start)p.t=0;
  p.active=true;p.epoch=performance.now()-1000*p.t;syncButton(p);
  let previous=-100;
  function tick(ts){
    if(p!==playback||!p.active)return;
    if(ts-previous>=1000/30){
      previous=ts;p.t=Math.min(p.end-p.start,Math.max(0,(ts-p.epoch)/1000));
      renderPlayback(p);
      if(p.t>=p.end-p.start){pausePlayer(p);return}
    }
    p.raf=requestAnimationFrame(tick);
  }
  p.raf=requestAnimationFrame(tick);
}
function seekPlayer(p,t){
  p.t=Math.max(0,Math.min(p.end-p.start,t));p.epoch=performance.now()-p.t*1000;
  renderPlayback(p);
  if(p.t===p.end-p.start)pausePlayer(p);
  else syncButton(p);
}
function playerAction(name,arg){
  const p=playback;if(!p)return;
  if(name==='jump'){seekPlayer(p,Number(arg));startPlayer(p);return}
  if(arg==='play'){if(p.active)pausePlayer(p);else startPlayer(p)}
  if(arg==='restart'){seekPlayer(p,0);startPlayer(p)}
  if(arg==='sound'){if(sound)stopSound();else {startPlayer(p);enableSound()}syncButton(p)}
}
document.addEventListener('input',e=>{if(e.target.id==='scrub'&&playback)seekPlayer(playback,Number(e.target.value))});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playback?.active)pausePlayer(playback)});
window.addEventListener('keydown',e=>{
  if(!playback||$('dialog').open||e.target.closest('button,a,input,textarea,select'))return;
  if(e.code==='Space'){e.preventDefault();playerAction('film','play')}
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();seekPlayer(playback,playback.t+(e.key==='ArrowRight'?5:-5));
  }
});
