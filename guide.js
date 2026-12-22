const el=id=>document.getElementById(id);
const names={luna:'Eight hours live. One spot left.',spoiler:'When is it safe to say it?',audio:'Who needs your attention?'};
const intros={
 luna:'When streaming is your business, every regular counts. L&D privately flags who’s back and why it matters.',
 spoiler:'It’s your first playthrough. L&D holds spoilers until you’ve made the discovery yourself.',
 audio:'A crowd just arrived. L&D checks the chat for problems before you welcome them.'
};
let mode='luna',pos=0,choice='',ready=false,tab='desk',nextTarget=null;
const memory=Session.extra().memories.find(m=>m.id==='luna');
const arrival=Story.prompts.find(p=>p.raiders);
const offer=memory.quote;
const reportLines=[{at:37,user:'mossbyte',msg:'Your mic is too quiet'},{at:39,user:'nightowl',msg:'Can barely hear you over the music.'}];
const proof=Producer.reports(reportLines);
function pick(order){
 const events=[arrival,{at:39,proof}];
 const plan=Direction.plan(events,Direction.defaults(),40,()=>false,order);
 return events[plan.open[0]].proof?'mic':'welcome';
}
const nameFor={lunabloom:'Luna',mossbyte:'Moss',nightowl:'Nightowl',pixelpete:'Pete',orbit_7:'Orbit',hexrunner:'Hex',emberfox:'Ember'};
const tonight=[
 ['Ember','Welcome in, everyone!'],['Reed','First time here. What a view.'],
 ['Moss','That jump took me an hour'],['Orbit','You’ve got this.'],
 ['Hex','Can I join the next game?'],['Luna','hey'],
 ['Skye','Don’t look down'],['Pete','I’m ready if you need one.']
];
const turn=[['Ember','What a finish!'],['Moss','Nice save!'],['Hex','Room for one more?'],['Luna','I’m still here!'],['Pete','All set on my end.']];
function regular(){
 if(pos===0)return {
  t:19,face:4,time:'08:14:29',label:'Only you',voice:'Welcome, Orbit! Let me land this jump.',chat:tonight,
  headline:'You saved this spot for someone.',
  action:'Show me who',step:1
 };
 if(pos===1)return {
  t:21,face:4,time:'08:14:30',label:'Only you',voice:'One second, chat. Almost there.',chat:tonight,
  headline:'You promised Luna a spot.',detail:'Back after 14 days · 3 games together',
  quote:offer,action:'Invite Luna',option:'After this round',step:2
 };
 if(pos===2)return {
  t:26,face:5,time:'08:16:02',label:'Round over',voice:'Okay, who’s joining us?',chat:turn,
  headline:'Luna’s still here.',detail:'Round over. Her spot’s open.',
  action:'Invite Luna',step:2
 };
 return {
  t:29,face:8,time:choice==='later'?'08:16:09':'08:14:37',label:'Promise kept',
  voice:'Luna! I saved you the first spot. You in?',
  chat:[...(choice==='later'?turn:tonight).slice(-3),['Luna','You remembered! Grabbing my controller.'],['Moss','Welcome back, Luna.']],
  headline:'Promise kept.',detail:'Two weeks later, all it took was “hey.”',
  action:'Why I built L&D',option:'Replay',step:3
 };
}
function spoiler(){
 const t=pos?34:29;
 const m=Party.project(Story.moderate([{at:21,user:'nightowl',msg:'That waterfall is a doorway.'}],t)[0],t);
 const chat=[['Luna','This music is so good'],['Pete','First playthrough, no hints'],['Moss','Clean jump!'],['Ember','Look at that water.'],m.held?['','Message held']:['Nightowl',m.msg]];
 return {t,face:pos?6:7,time:pos?'02:21:34':'02:21:29',label:'First playthrough',voice:Story.quote(t),chat,
 headline:m.held?'One message held.':'Message released.',detail:m.held?'Chat stays open.':'You found the passage.',
 action:pos?'Back to the stream':'Keep playing',option:pos?'Replay':null,step:pos+1};
}
function audio(){
 const audioFirst=pick(choice||'audio')==='mic';
 const lines=[['Luna','Here they come!'],...reportLines.map(r=>[nameFor[r.user],r.msg]),['Orbit','Brought 142 friends with me!'],['Hex','Welcome, everyone.']];
 if(pos)lines.push(['Nightowl',audioFirst?'We can hear you now!':'Sorry, what did you say?']);
 return {t:pos?43:40,face:pos&&audioFirst?8:3,time:pos?'03:10:46':'03:10:40',label:'New arrivals',voice:pos?(audioFirst?'How’s that? Can you hear me?':'Orbit! Welcome in, everyone!'):'Hang on, chat. What did I miss?',chat:lines,
 headline:pos?(audioFirst?'They can hear you now.':'Your mic’s still too quiet.'):'Mic too quiet.',
 detail:pos?(audioFirst?'You’re ready to welcome Orbit’s crew.':'Two viewers flagged it.'):'2 reports · 142 new viewers',
 action:pos?'Back to the stream':'Check my mic',option:pos?'Replay':'Greet first',step:pos+1};
}
function scene(){return mode==='luna'?regular():mode==='spoiler'?spoiler():audio()}
function artwork(m){
 if(!ready)return;
 const face=el('face');
 Cinema.render(el('game'),face,m.t,false);Cinema.face(face,m.face);
}
function draw(){
 const m=scene();
 el('desk').querySelector('h1').textContent=names[mode];
 el('setup').textContent=intros[mode];
 el('clock').textContent=m.time;el('spoken').textContent=m.voice;
 el('game').setAttribute('aria-label',m.t===34?'The player finds the passage':m.t<23?'The player is mid-jump':'A scene from the game');
 const chat=el('chat');chat.replaceChildren();
 const rush=mode==='luna' && pos<2;
 el('arrival').hidden=!rush;
 el('arrival').textContent=rush?'Orbit brought '+arrival.raiders+' viewers to your stream':'';
 chat.classList.toggle('rush',rush);
 for(const [name,body] of m.chat){
  const li=document.createElement('li');
  if(name==='Luna'&&mode==='luna'&&pos===3)li.className='luna';
  if(name){const b=document.createElement('b');b.textContent=name;b.dataset.user=name;li.append(b)}else li.className='hiddenLine';
  li.append(document.createTextNode(body));chat.append(li);
 }
 el('detail').hidden=!m.detail;
 el('headline').textContent=m.headline;el('detail').textContent=m.detail||'';
 const quote=el('promise');
 el('history').open=false;
 el('history').hidden=!m.quote;
 quote.textContent=m.quote?'“'+m.quote+'”':'';
 el('act').textContent=m.action;el('alt').hidden=!m.option;el('alt').textContent=m.option||'';
 const count=mode==='luna'?3:2;
 el('step').textContent=m.step+' / '+count;
 el('bars').innerHTML=Array.from({length:count},(_,i)=>'<i class="'+(i<m.step?'on':'')+'"></i>').join('');
 el('back').disabled=!pos;el('reset').disabled=!pos;
 document.querySelectorAll('#examplesList button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.story===mode)));
 artwork(m);
}
function move(n){pos=n;draw();el('act').focus({preventScroll:true})}
function begin(name){
 mode=name;pos=0;choice='';el('examples').open=false;
 if(tab!=='desk'){nextTarget=name;location.hash='desk'}else {draw();window.scrollTo(0,0)}
}
el('act').onclick=()=>{
 if(mode!=='luna'){if(pos)begin('luna');else {choice='audio';move(1)}return}
 if(pos===3){location.hash='project';return}
 move(pos===0?1:3);
};
el('alt').onclick=()=>{
 if(mode==='audio'&&!pos){choice='raid';move(1);return}
 if(mode==='luna'&&pos===1){choice='later';move(2);return}
 begin(mode);
};
el('back').onclick=()=>{
 if(!pos)return;
 if(mode==='luna'&&pos===3){move(choice==='later'?2:1);return}
 choice='';move(pos-1);
};
el('reset').onclick=()=>begin(mode);
document.querySelectorAll('[data-story]').forEach(b=>b.onclick=()=>begin(b.dataset.story));
const score=Companion.assess('Maybe try looking up?').advice;
function policy(){const n=+el('cutoff').value;el('number').textContent=n;el('verdict').innerHTML='<span>Hint score '+score+'/100</span><strong>'+(score>=n?'Hold the hint':'Show the hint')+'</strong>'}
el('cutoff').oninput=policy;
function route(){
 tab=['tests','project'].includes(location.hash.slice(1))?location.hash.slice(1):'desk';
 for(const id of ['project','desk','tests'])el(id).hidden=id!==tab;
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(tab==='desk'){begin(nextTarget||'luna');nextTarget=null}
 document.querySelector('#'+tab+' h1').setAttribute('tabindex','-1');
 document.querySelector('#'+tab+' h1').focus({preventScroll:true});
 if(tab==='tests')document.querySelectorAll('details').forEach(d=>d.open=false);
 document.title=({desk:'Experience L&D',tests:'How I Built It',project:'The Idea'})[tab]+' · Locked & Dialed';
 window.scrollTo(0,0);
}
window.onhashchange=route;policy();route();
Cinema.load(()=>{ready=true;artwork(scene());Cinema.render(el('origin'),document.createElement('canvas'),29,false)});
