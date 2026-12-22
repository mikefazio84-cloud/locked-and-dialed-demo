'use strict';
Object.assign(icons,{
  people:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M16 4a4 4 0 0 1 0 7m3 3q3 2 3 7"/>',
  film:'<rect x="2.5" y="3.5" width="19" height="17" rx="3"/><path d="m10 9 5 3-5 3zM3 7h18M3 17h18"/>',
  mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>'
});
const {events,people,moments}=Session;
const sess=()=>state.session;
let mode='discovery', focusNotice='',person='lunabloom',clip=0,clipTab='story',clipQuery='',undo=null;
let audience=false, profileQuery='',onlyFollowed=false;
const notices={
 audio:['Check your mic','Four viewers reported low voice audio.',[8,9,10,11]],
 gift:['$25 from Pete','A note from the night shift.',[6,7]],
 raid:['Orbit brought 142 viewers','The raid came in after the win.',[5]],
 luna:['Luna is back','You saved her a spot last stream.',[19]]
};
function resetView(){
  mode='discovery';focusNotice='';person='lunabloom';clip=0;clipTab='story';clipQuery='';undo=null;
  audience=false;profileQuery='';onlyFollowed=false;
}
function toggle(k,label){
  return `<button class="toggle" role="switch" aria-label="${label}" aria-checked="${!!run()[k]}" data-do="toggle:${k}"><i></i></button>`;
}
function shell(p){
  const navs=[['live','radio','Live Companion'],['moderation','shield','Moderation'],['memory','layers','Continuity'],['community','people','Community'],['editorial','film','Editorial Desk']];
  const title=navs.find(item=>item[0]===p)?.[2]||'Case study';
  document.title=(p==='live'?'Anti-spoiler chat':title)+' | Locked & Dialed · Michael Fazio';
  $('top').innerHTML=`<div class="bar">
    <a class="brand" href="#stream"><img src="assets/mark.svg" width="31" height="33" alt="">Locked <span>&amp;</span> Dialed</a>
    <nav aria-label="Workspace"><a href="#stream">${icon('game',18)} Interactive stream</a>${navs.map(([id,g,label])=>`<a href="#${id==='live'?'companion':id}" ${id===p?'aria-current="page"':''}>${icon(g,18)}${label}</a>`).join('')}</nav>
    <div class="railGroup"><div class="railHead">Team <button data-do="team">2 online</button></div>
    <button class="team" data-do="team">${portrait('user')} You <small>Owner</small></button>
    <button class="team" data-do="team">${portrait('owl')} Nightowl <small>Mod</small></button></div>
    <div class="railGroup"><div class="railHead">Session protections</div>
    ${[['spoilers','Spoilers'],['backseat','Backseating'],['safety','Repetition'],['links','Link review']].map(([k,l])=>`<div class="row prot">${l}${toggle(k,l)}</div>`).join('')}
    ${run().help?'<button class="textlink" data-do="help">End movement help</button>':''}
    </div>
    <div class="links"><a class="study" href="#case-study" ${p==='case-study'?'aria-current="page"':''}>${icon('book',16)} Case study</a>
    <a href="${repo}" aria-label="Source on GitHub" target="_blank" rel="noopener">${icon('git',20)}</a></div>
  </div>`;
  $('foot').innerHTML=`<div class="wrap foot"><span>By <a href="#case-study">Michael Fazio</a></span>
    <button data-do="info">${icon('info',15)} Simulated stream · Local rules</button>
    <button data-do="reset">${icon('reset',15)} Reset demo</button></div>`;
}
function intro(title,kicker='Emberfall'){
  return `<div class="subhead"><div><div class="eyebrow">${kicker}</div><h1>${title}</h1></div>${switcher()}</div>`;
}
function actions(){
  return `<div id="jump" aria-label="Explore the demo">${[['discovery','shield','Anti-spoiler chat'],['promise','people','Recall a promise'],['clip','film','Find a highlight']].map(([m,g,t])=>`<button data-do="mode:${m}" aria-pressed="${mode===m}">${icon(g,17)}${t}</button>`).join('')}</div>`;
}
function live(){
  return `<div class="stage"><section id="scene" aria-label="Emberfall simulated stream">
    <img class="art" src="assets/vale.webp" fetchpriority="high" alt="A traveler looks across a valley toward Moonrise Falls at sunset.">
    <div class="motes" aria-hidden="true">${Array.from({length:22},(_,i)=>`<i style="left:${(i*71)%100}%;bottom:${(i*17)%49}%;animation-delay:-${i*.47}s;animation-duration:${4+i%5}s"></i>`).join('')}</div>
    <div class="hud"><div class="liveLabel"><i></i> DEMO</div><span id="time">${clock(seconds)}</span><span>${icon('eye',15)} 1,284</span></div>
    <div class="headline"><h1>Play blind. Keep chat open.</h1><p>Locked &amp; Dialed hides spoilers from your view until you discover them in this playthrough. Then the same message becomes safe to read.</p>
    <div class="launch"><a class="primary" href="#original-tour">${icon('play',16)} Watch the 60-second demo</a><a class="quiet" href="#case-study">How I tested it ${icon('arrow',14)}</a></div></div>
    <div class="sceneBottom"><div class="row">Emberfall <span>·</span> ${switcher()}</div><div id="controls"></div></div>
    </section>
    <div class="panel feature">${actions()}
    <section id="inspector" aria-live="polite">${feature()}</section></div>
    ${askBar()}${timeline()}</div>
    <aside id="chat"><section class="panel notices">${noticeList()}</section>
    <section class="panel feedPanel">
      <div class="chatTitle"><h2>${icon('chat',18)} Live chat</h2><button class="sim" data-do="info"><i></i> Simulation</button>
      <a class="tool" href="#moderation" aria-label="Moderation settings">${icon('settings')}</a></div>
      <div id="filters" role="group" aria-label="Filter chat"></div>
      <div id="feed"></div>
      <form id="tester">${tool('examples','Try a sample message','plus')}
      <input id="draft" aria-describedby="ruleNote" placeholder="Test a chat message…" aria-label="Test a chat message" autocomplete="off" maxlength="140" value="${safe(draft)}" required>
      <button type="submit" aria-label="Send test message">${icon('send',18)}</button></form>
      <p id="ruleNote">Local phrase rules can miss spoilers or flag harmless chat.</p>
    </section></aside>`;
}
function feature(){
  const m=run().memories.find(m=>m.id==='luna');
  if(mode==='discovery')return inspector();
  if(mode==='clip')return `<div class="featureCopy"><div class="eyebrow">Editorial Desk &nbsp; / &nbsp; 00:17:58</div>
    <h2>“Find the moment we finally beat the bridge guardian.”</h2>
    <p>On try twelve, you called the win one second before chat erupted. Pete asked for a clip. Start just before the last dodge.</p>
    <div class="actions"><button class="primary" data-do="edit:0">Review the moment ${icon('arrow',16)}</button><button class="quiet" data-do="proof:win">See chat reactions</button></div></div>`;
  if(mode==='evidence'&&notices[focusNotice])return `<div class="featureCopy"><div class="row"><div class="eyebrow">Live read · Show proof</div>${tool('mode:discovery','Close evidence','close')}</div><h2>${notices[focusNotice][0]}</h2>${quotes(notices[focusNotice][2])}<button class="textlink" data-do="clear:${focusNotice}">Clear notice</button></div>`;
  if(audience)return `<div class="featureCopy">${views()}<h2>Catch up new viewers</h2><p>${safe(catchup())}</p><button class="quiet" data-do="catchup">Edit viewer summary ${icon('next',14)}</button></div>`;
  return `<div class="featureCopy">${views()}
    <div class="hook">${portrait('bunny')}<h2>${sess().invited?'Luna’s invite is handled.':m.hidden?'Luna just returned to chat.':m.history.length?'Luna’s back. You updated the plan.':'Luna’s back. You promised her a spot.'}</h2></div>
    <p>${m.hidden?'The promise is archived. You can restore it in Continuity.':m.history.length?safe(m.text):'Last stream you told her, “'+Session.promise+'”'} ${sess().invited?'Your note now shows the follow-up.':'She just checked in.'}</p>
    <div class="actions"><button class="primary" data-do="proof:luna">Show the conversation ${icon('arrow',15)}</button><button class="quiet" data-do="profile:lunabloom">View Luna’s history</button></div></div>`;
}
const views=()=>`<div class="row tabs"><span class="eyebrow">${icon('spark',15)} Live read</span><div><button aria-pressed="${!audience}" data-do="view:me">For you</button><button aria-pressed="${audience}" data-do="view:audience">For viewers</button></div></div>`;
function catchup(){
  const r=run();
  return 'We beat the bridge guardian on try twelve. '+(r.known.includes('falls')?'We’ve reached Moonrise Falls. ':'We’re exploring the valley. ')+(r.help?'Movement tips are welcome for this crossing. ':'Please let us work out the route. ')+'Keep story reveals out of chat.';
}
function noticeList(){
  const pending=['audio','gift','raid'].filter(k=>!sess().cleared.includes(k));
  return `<div class="row"><h2>Notices <small>${pending.length}</small></h2><button class="quiet" data-do="history">History</button></div>${pending.map(k=>`<div class="alertLine"><button data-do="proof:${k}" aria-pressed="${focusNotice===k}"><i></i>${notices[k][0]}</button>${tool('clear:'+k,'Clear '+notices[k][0],'close')}</div>`).join('')||'<p class="muted">No open notices.</p>'}`;
}
function quotes(ids){
  return ids.map(i=>{const [t,user,msg]=events[i];return `<div class="excerpt"><time>${clock(t)}</time> <button data-do="profile:${user}">@${user}</button> ${chatCopy(msg)}</div>`}).join('');
}
function askBar(){
  return `<div class="ask" id="askBar">${icon('spark',19)}<button class="askPrompt" data-do="questions">Ask L&amp;D <span>Choose a sample question</span>${icon('down',15)}</button>${tool('voice','Try a sample voice transcript','mic')}</div>`;
}

function chat(){
  const r=run(), follow=sess().following;
  const lines=events.map(([stamp,name,msg],i)=>({stamp,name,msg,av:people[name][0],id:i,idx:i>=12&&i<=18?i-12:-1}));
  r.messages.slice(7).forEach(([name,msg,av],i)=>lines.push({stamp:0,name,msg,av,idx:7+i,id:events.length+i}));
  lines.forEach(l=>l.result=review(l.msg,r));
  const count=lines.filter(l=>l.result.held).length;
  const ids=notices[focusNotice]?.[2]||(mode==='promise'&&!audience?[19]:[]);
  const selectedId=mode==='discovery'?(r.index<7?r.index+12:r.index+events.length-7):-1;
  $('filters').innerHTML=Object.entries({all:'All',priority:'Priority',held:'Review',allowed:'Allowed'}).map(([k,v])=>`<button data-do="filter:${k}" aria-pressed="${filter===k}">${v}${k==='held'?'<span>'+count+'</span>':''}</button>`).join('');
  $('feed').innerHTML=lines.filter(l=>filter==='priority'?follow.includes(l.name)||[5,6,8,9,10,11].includes(l.id):filter==='all'||(filter==='held')===l.result.held).map(l=>{
    const {id,stamp,msg,av,name,result:c,idx}=l, chosen=selectedId===id||ids.includes(id);
    const tag=c.held?`<span class="tag">${c.kind==='Unconfirmed'?'Held':c.kind}</span>`:filter==='priority'?`<small>${follow.includes(name)?'Followed':'Noticed'}</small>`:'';
    return `<button class="message ${c.held?'held':''}" data-do="${idx>=0?'pick:'+idx:'event:'+id}" aria-pressed="${chosen}">
      ${portrait(av)}<span class="msgbody"><span class="byline"><span class="author" style="color:${sprites[av][0]}">${safe(name)}</span>${tag}
      <time>${stamp?clock(stamp):'Test'}</time></span><span class="bodytext">${chatCopy(msg)}</span></span></button>`;
  }).join('')||'<div class="empty">No messages here.<button data-do="filter:all">See all messages</button></div>';
  const el=$('feed').querySelector('[aria-pressed=true]');
  $('feed').scrollTop=el?Math.max(0,el.offsetTop-60):$('feed').scrollHeight;
}
function wireLive(){
  document.querySelectorAll('.alertLine button:first-child').forEach(b=>{
    const mark=on=>{if(mode==='evidence')return;focusNotice=on?b.dataset.do.split(':')[1]:'';chat()};
    b.onmouseenter=b.onfocus=()=>mark(true);
    b.onmouseleave=b.onblur=()=>mark(false);
  });
}
function timeline(){
  const values=[[27,26,27,28,28,31,46,47,48,47,48,50,49,50,51,50,51,52,53,54,54,55,55,54,54,55,56,56],[10,14,11,13,16,15,51,39,17,21,12,11,15,14,20,16,15,14,15,17,13,17,18,16,12,22,17,26]];
  return `<section id="timeline" class="panel"><div class="row"><h2>Session timeline</h2><a class="quiet" href="#editorial">Review moments ${icon('arrow',14)}</a></div>
   <div class="lines"><div>Viewers<br>Chat rate</div><svg aria-hidden="true" viewBox="0 0 540 72" preserveAspectRatio="none">${values.map((v,i)=>`<polyline stroke="${i?'#a193fa':'#53c7df'}" stroke-width="2" fill="none" points="${v.map((n,x)=>x*20+','+((i?70:38)-n*.58)).join(' ')}"/>`).join('')}</svg></div>
   <div class="pins">${moments.map((m,i)=>`<button data-do="edit:${i}" aria-pressed="${page()==='editorial'&&clip===i}"><time>${clock(m.hero)}</time>${m.tag}</button>`).join('')}</div></section>`;
}
function policies(){
  return moderation().replace('Change the cutoff for unsolicited advice. Watch which decisions change and which scores stay the same.', 'Spoilers stay hidden in your view. You decide how much advice to allow. Changing the cutoff leaves the message’s score intact.').replace('<div class="levels"','<div class="row prot">Review unsolicited advice '+toggle('backseat','Review unsolicited advice')+'</div><div class="levels"')+
    `<section class="panel padded bottomPanel"><h2>Community safety</h2>
    <div class="setting"><div><h3>Abuse filter</h3><p>Rejects recognized profanity, personal attacks and threats before chat.</p></div><b>Always on</b></div>
    <div class="setting"><div><h3>Repeated words</h3><p>Review four consecutive repeats in one message.</p></div>${toggle('safety','Repeated words')}</div>
    <div class="setting"><div><h3>Check shared links</h3><p>Flag URLs for a human to review. No link scanning or automatic removal.</p></div>${toggle('links','Check shared links')}</div>
    <div class="actions"><button class="quiet" data-do="spam">Try a repeated message</button><button class="quiet" data-do="link">Try a link</button><a href="#memory" class="quiet">Correct progress →</a></div></section>`;
}
function continuity(){
  const r=run();
  function item(m,i){
    return `<div class="memo"><div><h3>${safe(m.text)}</h3><small>${m.kind} · ${safe(m.who)}${m.id==='luna'&&sess().invited?' · Handled':''}</small></div>
     <div>${m.hidden?`<button class="quiet" data-do="archive:${i}">Restore</button>`:`<button class="quiet" data-do="memo:${i}">History</button>${tool('correct:'+i,'Edit memory '+(i+1),'settings')}${tool('archive:'+i,'Archive memory '+(i+1),'close')}`}</div></div>`;
  }
  return intro('Continuity','Across streams')+`<p class="intro">Pick up where you left off. Check the original words, correct a memory or put it away.</p>${askBar()}
  <section class="panel padded"><div class="row"><h2>Active memories</h2><button class="quiet" data-do="add">+ Add memory</button></div>
  ${r.memories.map((m,i)=>m.hidden?'':item(m,i)).join('')||'<p>No active memories.</p>'}
  ${r.proposed?`<div class="proposal"><small>Speaker unclear · Sample transcript</small><p>“Remember, we need two more bars for the gate.”</p>
    <div class="actions"><button class="quiet" data-do="resolve:yes">I said this</button><button class="quiet" data-do="resolve:no">Guest said this</button><button class="quiet" data-do="resolve:skip">Dismiss</button></div></div>`:''}
  ${r.memories.some(m=>m.hidden)?`<details><summary>Archived memories</summary>${r.memories.map((m,i)=>m.hidden?item(m,i):'').join('')}</details>`:''}</section>
  ${memory()}`;
}
function directory(){
  return Object.entries(people).filter(([id,p])=>(!onlyFollowed||sess().following.includes(id))&&(id+' '+p[1]).toLowerCase().includes(profileQuery.toLowerCase())).map(([id,p])=>`<button class="person" data-do="person:${id}" aria-pressed="${person===id}">${portrait(p[0])}<span>${p[1]} <small>@${id}</small></span><small>${p[2]}</small>${icon('next',14)}</button>`).join('')||'<p>No matching viewers.</p>';
}
function community(){
  const [av,n,tag,bio]=people[person],s=sess(),follow=s.following.includes(person);
  const current=events.map((v,i)=>v[1]===person?i:-1).filter(i=>i>=0).reverse();
  return intro('Community','People across streams')+`<p class="intro">Follow a regular to surface their messages in Priority chat. Notes are saved in this browser.</p>
  <div class="split"><section class="panel padded"><div class="row"><h2>Here tonight</h2><button class="quiet" data-do="only">${onlyFollowed?'Show all':'Followed only'}</button></div>
  <input class="input" id="search" aria-label="Find a viewer" placeholder="Find a viewer" value="${safe(profileQuery)}"><div id="people">${directory()}</div></section>
  <section class="panel padded" id="profile"><div class="row"><h2>${portrait(av)} ${n}</h2><button class="secondary" data-do="follow">${follow?'Unfollow':'+ Follow'}</button></div>
  <small>@${person} · ${tag}</small><h3>Across streams</h3><p>${bio}</p>
  ${person==='lunabloom'?`<button class="textlink" data-do="proof:luna">${s.invited?'Invitation handled':'See the co-op promise'} →</button>`:''}
  <h3>Tonight</h3>${quotes(current.slice(0,3))}
  <h3>Private note</h3><p>${safe(s.notes[person]||'No notes yet.')}</p>
  <button class="textlink" data-do="note">${s.notes[person]?'Edit':'Add'} note</button></section></div>`;
}
function queue(){
  return moments.map((m,i)=>[m,i]).filter(([m])=>[m.name,m.tag,m.why,...m.lines.map(l=>l[1]),...m.ids.map(i=>events[i][2])].join(' ').toLowerCase().includes(clipQuery.toLowerCase())).map(([m,i])=>`<button class="moment" data-do="edit:${i}" aria-pressed="${i===clip}"><time>${clock(m.hero)}</time><span>${m.name}<small>${m.tag} · ${sess().moments[i].status}</small></span>${icon('next',15)}</button>`).join('')||'<p>No matches in this stream.</p>';
}
function editorial(){
  const m=moments[clip],s=sess(),d=s.moments[clip],count=s.moments.filter(a=>a.status==='To review').length;
  const section={story:`<h3>${clip===0?'Likely worth keeping':'Worth a look'}</h3><p>${m.why}</p><p class="risk">${m.risk}</p>`,words:m.lines.map(([t,l])=>`<p><time>${clock(t)}</time> You &nbsp; “${l}”</p>`).join(''),reaction:`<p>${m.audience}</p>${quotes(m.ids)}`};
  return intro('Editorial Desk','Post-stream review')+`<p class="intro">${4-count} reviewed · ${count} remaining &nbsp; / &nbsp; Play the animated replay. Adjust the in and out points to preview your cut.</p>
  <div class="split editGrid"><section class="panel editPane">${playbackCard(d)}
  <div class="padded"><div class="row"><h2>${m.name}</h2><small>${d.end-d.start}s</small></div>
  <div class="range">${['start','end'].map(k=>`<div><small>${k==='start'?'In':'Out'}</small>${tool('trim:'+k+'Less','Decrease '+k,'prev')}<time>${clock(d[k])}</time>${tool('trim:'+k+'More','Increase '+k,'next')}</div>`).join('')}</div>
  <div class="tabs"><div>${[['story','Overview'],['words','Transcript'],['reaction','Audience']].map(([k,l])=>`<button data-do="tab:${k}" aria-pressed="${clipTab===k}">${l}</button>`).join('')}</div></div>
  <div class="read">${section[clipTab]}</div>
  <div class="actions"><button class="primary" data-do="judge:keep">${icon('check',16)} Keep for edit</button><button class="secondary" data-do="judge:skip">Not useful</button><button class="quiet" data-do="trim:reset">Reset range</button></div>
  ${clip===0?'<a class="textlink download" href="assets/bridge.mp4" download="Emberfall-bridge.mp4">Download original 24s clip · MP4</a>':''}</div></section>
  <section class="panel padded"><div class="row"><h2>Moments</h2>${undo?'<button class="quiet" data-do="undo">Undo decision</button>':''}</div>
  <input class="input" id="findClip" value="${safe(clipQuery)}" placeholder="Search moments, speech and chat" aria-label="Search moments">
  <div id="queue">${queue()}</div>
  <div class="bottomPanel"><h3>Follow up</h3><a class="quiet" href="#memory">${s.invited?'Luna’s invite is handled':'Check the promise to Luna'} →</a><br><button data-do="profile:pixelpete" class="quiet">Read Pete’s donation note →</button></div></section></div>${timeline()}`;
}
function proof(k){
  if(k==='luna') {
    modal('A promise across two streams',`<p class="eyebrow">Last stream · 01:08:14</p><h3>You</h3><p>“${Session.promise}”</p><p class="eyebrow">Tonight · 01:22:42</p>${quotes([19])}
    <p>${sess().invited?'You marked this invitation as handled.':'Luna is here for the run you mentioned.'} No invitation is sent from this demo.</p>
    <div class="actions"><button class="primary" data-do="invited">${sess().invited?'Reopen reminder':'I invited Luna'}</button><a class="quiet" href="#memory" data-do="continuity">See Continuity →</a></div>`);
  }else if(k==='win') modal('Chat at the win',quotes([3,4])+`<button class="textlink" data-do="edit:0">Review the moment →</button>`);
  else {focusNotice=k;mode='evidence';filter='all';goLive();}
}
function goLive(){
  if(page()!=='live'){location.hash='companion';return}
  frame();$('inspector').scrollIntoView({block:'nearest'});
}
function getAnswer(q){
  const [reply,next]=Session.answer(q,run(),sess());
  const route={luna:'proof:luna',audio:'proof:audio',gift:'proof:gift',raid:'proof:raid',memory:'continuity',clip:'edit:0'};
  modal('Ask L&D',`<p>${safe(q)}</p><h3>${safe(reply)}</h3>${next?`<button class="quiet" data-do="${route[next]}">${next==='memory'?'See Continuity':next==='clip'?'Open moment':'Show proof'} →</button>`:''}${prompts()}`);
}
const suggestions=Session.queries;
function prompts(){return `<p class="muted">Sample questions · Local replies</p>${suggestions.map((q,i)=>`<button class="option" data-do="ask:${i}">${q} ${icon('next',15)}</button>`).join('')}`}
function entry(title,form,text,button,desc=''){
  modal(title,`<form id="entry" data-kind="${form}"><p>${desc||'Only stored in this browser. Use fictional details.'}</p><textarea aria-label="${title}" maxlength="240" rows="4" ${form!=='note'?'required':''}>${safe(text)}</textarea><button class="primary" type="submit">${button}</button></form>`);
}
function workspaceAction(name,arg){
  const r=run(),s=sess(),i=Number(arg),m=r.memories[i];
  $('dialog').close();
  switch(name){
    case 'mode':
      mode=arg;focusNotice='';filter='all';audience=false;
      if(mode==='discovery')r.index=6;
      frame();break;
    case 'view':audience=arg==='audience';frame();break;
    case 'proof':proof(arg);break;
    case 'invited':s.invited=!s.invited;refresh();announce(s.invited?'Marked as handled · No invite sent':'Reminder reopened');break;
    case 'continuity':location.hash='memory';break;
    case 'clear':if(!s.cleared.includes(arg))s.cleared.push(arg);focusNotice='';if(mode==='evidence')mode='discovery';refresh();break;
    case 'history':modal('Notice history',Object.keys(notices).map(k=>`<button class="option" data-do="proof:${k}">${notices[k][0]} ${icon('next',16)}</button>`).join(''));break;
    case 'event':if(i===19)proof('luna');else if(i>=8&&i<12)proof('audio');else if(i===6||i===7)proof('gift');else if(i===5)proof('raid');else proof('win');break;
    case 'team':modal('Team on duty','<p>You · Owner</p><h3>Confirm discoveries and change protections</h3><p>Nightowl · Moderator</p><h3>Review messages and surface questions</h3><p>These are sample roles. No one is connected to Twitch.</p>');break;
    case 'toggle':r[arg]=!r[arg];refresh();announce('Updated for Playthrough '+(state.active+1));break;
    case 'spam':case 'link':goTest(['you',name==='spam'?'wow wow wow wow':'https://example.com','user']);break;
    case 'questions':modal('Ask L&D',prompts());break;
    case 'ask':getAnswer(suggestions[i]);break;
    case 'catchup':entry('Viewer summary','catchup',catchup(),'Check draft','Private draft for new arrivals. Nothing posts to chat.');break;
    case 'voice':modal('Sample voice transcript',`<p>“Remember, we need two more bars for the gate.”</p><h3>Who said that?</h3><p>A guest can’t change your memories. This preview uses a sample line and never activates the mic.</p>
      <button class="option" data-do="resolve:yes">I said this · remember it</button><button class="option" data-do="resolve:no">Guest said this</button>`);break;
    case 'resolve':
      r.proposed=false;
      if(arg==='yes'&&!r.memories.some(m=>m.id==='bars'&&!m.hidden))r.memories.unshift({id:'bars',text:'We need two more bars for the gate.',kind:'Open thread',who:'Confirmed by you · Sample transcript',history:[]});
      persist();if(arg==='yes'&&page()!=='memory')location.hash='memory';else frame();
      announce(arg==='yes'?'Confirmed in Continuity':'No memory added');break;
    case 'archive':m.hidden=!m.hidden;refresh();announce(m.hidden?'Moved to archive':'Restored');break;
    case 'memo':modal('Memory history',`<p>${safe(m.who)}</p><h3>${safe(m.text)}</h3>${m.history.map(h=>`<p>Previously · ${safe(h)}</p>`).join('')}${m.quote?`<p>Original words</p><h3>“${safe(m.quote)}”</h3>`:''}`);break;
    case 'add':entry('Add memory','add','','Remember');break;
    case 'correct':entry('Correct memory','correct:'+i,m.text,'Save correction');break;
    case 'only':onlyFollowed=!onlyFollowed;frame();break;
    case 'profile':profileQuery='';onlyFollowed=false;person=arg;if(page()!=='community'){location.hash='community';break}
    // Already in Community. Select the profile in the same pane.
    case 'person':person=arg;frame();$('profile').scrollIntoView({block:'nearest'});break;
    case 'follow':s.following=s.following.includes(person)?s.following.filter(id=>id!==person):[...s.following,person];refresh();announce('Priority chat updated');break;
    case 'note':entry('Private note','note',s.notes[person]||'','Save note');break;
    case 'edit':clip=i;clipTab='story';clipQuery='';if(page()!=='editorial'){location.hash='editorial';break}frame();document.querySelector('.editPane').scrollIntoView({block:'nearest'});break;
    case 'tab':{
      const t=playback?.t,wasPlaying=playback?.active;
      clipTab=arg;frame();
      if(playback&&t!=null){seekPlayer(playback,t);if(wasPlaying)startPlayer(playback)}
      break;
    }
    case 'trim':{
      const d=s.moments[clip],orig=moments[clip];
      if(arg==='reset'){d.start=orig.start;d.end=orig.end}
      else{const k=arg.startsWith('start')?'start':'end',t=d[k]+(arg.endsWith('Less')?-1:1);
        if((k==='start'?(t<=orig.hero&&t>=orig.start-30):(t>orig.hero&&t<=Math.min(4962,orig.end+30))))d[k]=t;else announce('Keep the key moment inside the range')}
      refresh();break;
    }
    case 'judge':{
      undo={clip,status:s.moments[clip].status};
      s.moments[clip].status=arg==='keep'?'Kept for edit':'Not useful';
      const next=[1,2,3].map(n=>(clip+n)%4).find(n=>s.moments[n].status==='To review');
      if(next!=null)clip=next;
      clipQuery='';clipTab='story';refresh();announce((arg==='keep'?'Kept for edit':'Dismissed')+(next==null?' · Review complete':''));break;
    }
    case 'undo':if(undo){clip=undo.clip;s.moments[clip].status=undo.status;undo=null;clipQuery='';refresh()}break;
  }
}
document.addEventListener('input',e=>{
  if(e.target.id==='search'){profileQuery=e.target.value;$('people').innerHTML=directory()}
  if(e.target.id==='findClip'){clipQuery=e.target.value;$('queue').innerHTML=queue()}
});
document.addEventListener('submit',e=>{
  const f=e.target;
  if(f.id!=='entry')return;
  e.preventDefault();
  const [key,index]=f.dataset.kind.split(':'),text=f.querySelector('textarea').value.trim(),r=run();
  if(!text&&key!=='note')return;
  $('dialog').close();
  if(key==='catchup'){
    const a=Companion.assess(text);
    if(a.unconfirmed){
      modal('Viewer summary','<h3>Message hidden</h3><p>This draft needs review. Nothing was posted.</p>');return;
    }
    const unknown=a.claims.some(id=>!r.known.includes(id));
    modal('Viewer summary',`<h3>${unknown?'Check for an undiscovered detail':'No unknown facts matched'}</h3><p>${safe(text)}</p><small>Phrase check only. Nothing was posted.</small>`);return;
  }
  if(key==='note')sess().notes[person]=text;
  if(key==='add')r.memories.unshift({text,kind:'Note',who:'Typed by you',history:[]});
  if(key==='correct'){const m=r.memories[index];if(m.text!==text){m.history.unshift(m.text);m.text=text}}
  refresh();announce(saved?'Saved in this browser':'Saved for this session');
});
