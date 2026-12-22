'use strict';
const Stream=(()=>{
  const {duration,chapters,lines,history,check,quote,chapter,samples}=Story;
  const stamp=t=>'0'+Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0');
  const get=id=>document.getElementById(id);
  const emblem=i=>'<i class="sceneThumb shot'+i+'" aria-hidden="true"></i>';
  let t=0,active=false,mounted=false,view='viewer',raf,epoch,beat,signal,focus=-1,selectedAt=-1;
  const preferences=Direction.defaults();
  // Hold the arrival policy fixed until a replay crosses back before the event.
  let settings=preferences;
  let prompts=Producer.alerts(Story,[]);
  let lastEvidenceCount=-1;
  function refreshEvidence(){
    // Keep the original decision on an answered check. Rewind before
    // the reply to reconstruct only the evidence available at that time.
    const answered=replies.find(r=>r.id===Story.prompts.length&&r.at<=t);
    const cutoff=answered?.at??t;
    const count=entries.filter(r=>r.at<=cutoff).length;
    if(count!==lastEvidenceCount){
      prompts=Producer.alerts(Story,entries,cutoff);lastEvidenceCount=count;
    }
  }
  const donation=prompts.find(p=>p.donation),raid=prompts.find(p=>p.raiders);
  const decision=()=>Direction.decide(donation,settings);
  const nextEvent=()=>prompts.map(p=>Direction.decide(p,settings).at).sort((a,b)=>a-b).find(x=>x>t);
  let savedPlace=null, contextId=-1;
  const place=()=>savedPlace!==null&&savedPlace<=t?savedPlace:null;
  let first='audio';
  const priorityPlan=()=>Direction.plan(prompts,settings,t,handled,first);
  const activity=()=>priorityPlan().order.map(key=>({key,event:prompts[key],replied:handled(key),shown:Direction.decide(prompts[key],settings).at}));
  let stopAt=null,tipReplay=false,compareTip=false,fromStory=false,timingPreview=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const partyFor=rows=>Party.group(rows,t,viewer(),Story.memory);
  const askedAt=Story.hintRules.find(r=>r.hints==='jump').at;
  let entries=[], blocks=[], replies=[],receipt=null,privateDraft='', lastFeed='',lastPanel='',lastSuggestion='',lastReadout='';
  const viewer=()=>view==='viewer';
  const handled=i=>replies.some(row=>row.id===i&&row.at<=t&&Direction.decide(prompts[i],settings).at<=t);
  const ready=()=>Direction.due(prompts,settings,t);
  const pending=()=>priorityPlan().open;
  const nextSample=()=>Story.crownAt(t)==='heard'?Story.mention:
    samples.find(m=>check(m,t).held)||samples.at(-1);
  const streamButton=(id,label,glyph)=>'<button type="button" id="'+id+'" title="'+label+'" aria-label="'+label+'">'+icon(glyph,19)+'</button>';
  function mount(){
    mounted=true;
    signal=new AbortController();
    lastFeed=lastPanel=lastSuggestion=lastReadout='';
    document.title='Emberfall · Interactive stream | Locked & Dialed';
    get('top').innerHTML=`<div class="simBar">
      <a class="brand" href="#stream"><img src="assets/mark.svg" alt="" width="32" height="34">Locked <span>&amp;</span> Dialed</a>
      <div class="views" role="group" aria-label="Stream perspective">
        <button id="viewerMode">${icon('eye',17)} Viewer</button>
        <button id="hostMode">${icon('mic',16)} Streamer <span id="badge"></span></button>
      </div>
      <div class="demoLinks"><a href="#case-study" class="authorLink"><b>Michael Fazio</b><span>AI evaluation case study ${icon('arrow',13)}</span></a></div></div>`;
    get('main').className='simMain';
    get('main').innerHTML=`
    <section id="deskHeader" aria-label="Producer controls" hidden></section>
    <section id="timingBar" aria-label="Alert rules" hidden>${Producer.tools()}</section>
    <div class="streamGrid">
      <section class="broadcastArea" aria-label="Simulated broadcast">
        <div class="streamTitle">
          <div id="storyHook"></div>
        </div>
        <div class="movie">
          <div id="previewHead" hidden><h2>${icon('game',19)} Stream preview</h2><span>Emberfall · Blind run</span></div>
          <div class="viewport">
            <canvas id="runGame" width="1280" height="720" role="img" aria-label="Emberfall gameplay"></canvas>
            <div class="channelStamp"><span class="simPill">Simulation</span><span class="liveTag" id="liveLabel"></span><span>${icon('eye',14)} <span id="watchNumber"></span></span></div>
            <div class="gameTitle" aria-hidden="true">EMBERFALL</div>
            <div class="camBox"><canvas id="webcam" width="480" height="270" aria-label="Simulated camera reactions from Rayux"></canvas>
            <div class="camWord"><svg viewBox="0 0 22 18" width="17" fill="currentColor" aria-hidden="true"><path d="M0 5 4 1h17l-7 9 6 7h-7l-6-8h3l3-4ZM5 8l3 4-4 5H0Z"/></svg>RAYUX</div></div>
            <div class="said"><div id="subtitles"></div></div>
          </div>
          <div class="transport">${streamButton('playShow','Pause','pause')}${streamButton('rewindShow','Restart story','reset')}
          <time id="runAt"></time><input type="range" id="seekShow" min="0" max="${duration}" step=".1" aria-label="Seek playthrough">
          <time>${stamp(duration)}</time>${streamButton('volumeShow','Play music','mute')}</div>
        </div>
        <section id="guardPanel" aria-label="Stream recap" hidden></section>
      </section>
      <section class="storyBox" id="sidePanel" aria-label="Perspective tools"></section>
      <aside class="streamRoom" aria-label="Stream chat">
        <div class="chatStack"><div class="roomHead"><h2>${icon('chat',19)} <span id="roomName">Stream chat</span></h2><button id="shieldLog" hidden></button><button id="protection">${icon('shield',16)} L&amp;D on</button></div>
        <div id="partyStatus" class="srParty" role="status"></div>
        <div class="feedHolder"><div id="streamFeed" tabindex="0" aria-label="Chat messages"></div><button id="catchUp" hidden>Latest ${icon('down',15)}</button></div>
        </div><div id="chatBottom"></div>
      </aside>
    </div>
    <div id="assistantPeek"><button id="startStory" hidden>Replay the blind run</button><button id="peekNow">${icon('mic',15)} Producer view</button><button id="showDecision">${icon('play',14)} Test alert timing</button></div>`;
    get('foot').innerHTML=`<div class="simFoot"><span>Fictional stream · Scripted scenes and local rules</span><div><a class="resultLink" href="#case-study">Why I questioned 79 “safe” verdicts ${icon('arrow',15)}</a><a class="moreLD" href="#companion">Earlier demo ${icon('arrow',15)}</a><button id="helpShow">${icon('info',15)} How it works</button></div></div>`;
    const listen=(el,name,fn)=>el.addEventListener(name,fn,{signal:signal.signal});
    listen(document,'click',click);
    listen(document,'focusin',e=>{if(e.target.id==='myLine'&&active)pause()});
    listen(document,'input',e=>{if(e.target.id==='myLine'&&active)pause()});
    listen(window,'resize',()=>{if(get('catchUp').hidden)feed(true)});
    listen(document,'visibilitychange',()=>{if(document.hidden)pause()});
    listen(get('seekShow'),'input',e=>seek(+e.target.value));
    listen(get('streamFeed'),'scroll',()=>{get('catchUp').hidden=nearBottom()});
    listen(document,'submit',e=>{
      if(e.target.id!=='sendLine')return;
      e.preventDefault();const m=get('myLine').value.trim();
      if(!m){get('myLine').value='';get('myLine').focus();return}
      privateDraft='';get('myLine').value='';
      submitChat(m);get('myLine').focus();
    });
    listen(document,'keydown',e=>{
      if(get('dialog').open||e.target.closest('button,input,a,textarea,select,[contenteditable],[tabindex="0"]'))return;
      if(e.code==='Space'){e.preventDefault();active?pause():play()}
      if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();seek(t+(e.key==='ArrowLeft'?-5:5))}
    });
    get('firstPriority').value=first;
    get('timing').value=preferences.timing;get('priority').value=preferences.priority;
    listen(get('timingBar'),'change',e=>{
      if(e.target.id==='firstPriority'){
        first=e.target.value;timingPreview=false;focus=-1;render();return;
      }
      if(!['priority','timing'].includes(e.target.id))return;
      preferences.timing=get('timing').value;preferences.priority=Number(get('priority').value);
      render(true);
    });
    const localSignal=signal.signal;
    Cinema.load(()=>{if(mounted&&!localSignal.aborted)frameArt()});
    if(location.hash==='#crown'){
      t=Story.heardAt;view='viewer';receipt=null;stopAt=null;
    }
    perspective(location.hash==='#streamer'?'streamer':'viewer');sync();
    // Start on a still frame. Both play and the guided reveal are explicit choices.
  }
  function unmount(){
    if(!mounted)return;
    if(viewer())privateDraft=get('myLine').value;
    pause();signal.abort();mounted=false;stopAt=null;tipReplay=fromStory=false;
    document.body.classList.remove('hosting');
  }
  function perspective(name){
    if(get('myLine'))privateDraft=get('myLine').value;
    view=name;focus=-1;contextId=-1;timingPreview=false;
    if(viewer())fromStory=false;
    else tipReplay=false;
    get('timingBar').classList.remove('expanded');
    get('shieldLog').hidden=viewer();get('protection').hidden=!viewer();
    get('shieldLog').replaceChildren();
    document.body.classList.toggle('hosting',!viewer());
    for(const id of ['guardPanel','deskHeader','previewHead']){
      get(id).hidden=viewer();
      if(viewer()&&id!=='previewHead')get(id).replaceChildren();
    }
    get('assistantPeek').hidden=!viewer();
    get('storyHook').innerHTML=viewer()?
      '<h1>You know the twist. <em>Can chat wait?</em></h1><p>Send a spoiler. Then see how L&amp;D handles a $25 tip and a raid.</p>':'';
    get('roomName').textContent='Live chat';
    get('protection').innerHTML=icon('shield',16)+(viewer()?' L&amp;D on':' Protected');
    get('sidePanel').setAttribute('aria-label',viewer()?'Story timeline':'Producer recommendation');
    document.title=(viewer()?'Emberfall · Interactive stream':'Producer view')+' | Locked & Dialed';
    get('viewerMode').setAttribute('aria-pressed',viewer());
    get('hostMode').setAttribute('aria-pressed',!viewer());
    get('chatBottom').innerHTML=viewer()?`
      <div class="flowBox"><div id="receipt" role="status"></div><div id="suggestLine"></div></div>
      <div class="otherChat"><button type="button" id="hintLine" title="${Story.hint}">Send a jump hint</button><button id="openMemory">${icon('layers',14)} What Rayux knows</button></div>
      <form id="sendLine"><input type="text" id="myLine" aria-label="Your chat message" autocomplete="off" maxlength="240" placeholder="Or type your own message…" required>
      <button aria-label="Send message">${icon('send',19)}</button></form>`:'';
    Dashboard.reset();
    if(viewer())get('myLine').value=privateDraft;
    lastPanel=lastReadout=lastSuggestion=lastFeed='';
    render(true);
  }
  function submitChat(message){
    stopAt=null;tipReplay=false;
    if(active)pause();
    const initial=check(message,t);
    // Never put rejected text into a row, a retry, a profile or a saved log.
    if(initial.rejected){
      blocks.push({at:t});
      receipt={at:t,initial};
    }else{
      const entry={at:t,msg:message,user:'you'};
      entries.push(entry);
      lastEvidenceCount=-1;
      receipt={...entry,entry,initial};
    }
    lastReadout='';
    render(true);
  }
  const blockedSoFar=()=>blocks.filter(b=>b.at<=t);
  function chatRows(){
    const rows=lines.filter(([at])=>at<=t).map(([at,user,msg])=>{
      const id=prompts.findIndex(p=>!p.proof&&p.at===at&&p.user===user);
      const quiet=id>=0&&!viewer()&&Direction.decide(prompts[id],settings).at>t;
      // A visitor can supply the first report early. If Rayux has already
      // acted by the next scripted report, keep the follow-up consistent.
      const checked=prompts.findIndex(p=>p.proof);
      const confirmed=user==='mossbyte'&&at===12&&replies.some(r=>r.id===checked&&r.at<at);
      return {at,user,msg:confirmed?'Voice and game sound balanced now.':msg,event:quiet?-1:id};
    });
    for(const {at,id} of replies){
      const p=prompts[id];
      const shown=Math.max(at,Direction.decide(p,settings).at);
      if(t>=shown)rows.push({at:shown,user:'Rayux',msg:p.say},{at:shown,user:p.user,msg:p.reply});
    }
    rows.push(...entries);
    return Story.moderate(rows,t).map(({row,initial,result})=>{
      if(row===receipt?.entry)Object.assign(receipt,{initial,current:result});
      const visible=Party.project({row,initial,result},t);
      // Only the viewer sees the connection to an undiscovered fact.
      if(viewer()&&visible.user!=='Rayux')Object.assign(visible,{
        chip:Mind.chip(result,t),asked:result.asked,opens:result.at===null?null:result.needs
      });
      return visible;
    }).sort((a,b)=>a.sortAt-b.sortAt);
  }
  function personTag(user){
    if(user==='Rayux')return '<span class="personName creatorChat"><i class="portrait"></i><b>Rayux</b></span>';
    const id=people[user]?.[0]||'user';
    const attr=people[user]?'button type="button" data-profile="'+user+'"':'span';
    return `<${attr} class="personName" style="color:${sprites[id][0]}">${portrait(id)}<b>${user==='you'?(viewer()?'You':'Guest'):user}</b></${people[user]?'button':'span'}>`;
  }
  function nearBottom(){const f=get('streamFeed');return f.scrollHeight-f.scrollTop-f.clientHeight<28}
  function feed(force,rows=chatRows(),batch=partyFor(rows)){
    const current=batch.current;
    get('streamFeed').classList.toggle('pastPassage',viewer()&&t>=Story.heardAt);
    const key=JSON.stringify([viewer()?-1:contextId,rows,current?.at,current?.waiting]);
    if(lastFeed===key&&!force)return;
    lastFeed=key;
    const el=get('streamFeed'),follow=force||nearBottom(),scroll=el.scrollTop;
    const selected=el.contains(document.activeElement)?document.activeElement.dataset:null;
    const status=current&&!current.waiting?current.rows.length+' messages unlocked together at '+stamp(current.at):'';
    if(get('partyStatus').textContent!==status)get('partyStatus').textContent=status;
    function renderRow(r,party){
      const {event,user,msg,held,unlocked,chip,asked}=r;
      const pin=prompts[event]?.donation||prompts[event]?.raiders;
      if(party){
        const line=party.waiting?'Sent '+stamp(r.at):msg;
        return `<div class="chatRow partyRow ${user==='you'?'myRow':''}">
          ${personTag(user)}<span class="chatBody">${party.waiting?icon('lock',13):''}${safe(line)}</span></div>`;
      }
      return `<div class="chatRow ${pin?'eventRow':''} ${user==='you'?'myRow':''}">${personTag(user)}
        ${unlocked?'<span class="eventFlag">'+icon('check',13)+' Unlocked</span> ':''}${asked&&viewer()?'<span class="eventFlag">'+icon('check',13)+' He asked</span> ':''}${pin?'<span class="eventFlag">'+prompts[event].short+'</span>':''}<span class="chatBody ${held?'mutedLine':''}">${held?icon(chip?'lock':'hide',15):''} ${safe(held&&chip||msg)}</span></div>`;
    }
    el.innerHTML=batch.items.map(({row,party})=>party?Party.card(party,t,stamp,renderRow):renderRow(row)).join('');
    if(selected?.profile)el.querySelector('[data-profile="'+selected.profile+'"]')?.focus({preventScroll:true});
    if(selected?.party)el.querySelector('[data-party="'+selected.party+'"]')?.focus({preventScroll:true});
    const board=el.querySelector('.celebrating,.queued');
    const holder=el.parentElement;
    if(board)holder.style.setProperty('--party-height',Math.ceil(board.offsetHeight+34)+'px');
    else holder.style.removeProperty('--party-height');
    el.scrollTop=follow?el.scrollHeight:scroll;
    get('catchUp').hidden=nearBottom();
  }
  // Replay the same event on the game clock. The comparison is a preview
  // and never overwrites either person's actual settings.
  function tipCard(){
    const policy=decision(), at=policy.at, sent=donation.at;
    const landed=t>=Direction.landing;
    const key='tip-'+[landed,policy.reason,compareTip].join();
    if(lastReadout===key)return;
    lastReadout=key;
    get('suggestLine').hidden=true;
    get('chatBottom').classList.add('withReceipt');
    const urgent=Direction.decide(donation,{timing:'pause',priority:donation.donation});
    const delayed=Direction.decide(donation,Direction.defaults());
    const headline=compareTip?'Same tip, different rules':!landed?'Pete tipped $25 mid-jump':at===sent?'Pete’s alert went straight through':'L&D waited '+(at-sent)+' seconds';
    const copy=compareTip?
      `Rayux’s quiet setting shows the alert at <b>${stamp(delayed.at)}</b>. A moderator’s $25 rule moves it to <b>${stamp(urgent.at)}</b>.`:
      !landed?(at===sent?'An immediate alert is enabled. Rayux sees it during the jump.':'Chat sees his message. Rayux’s alert waits until he lands.'):
      at===sent?Producer.describe(policy,settings):`Pete tipped at <b>${stamp(sent)}</b>. L&amp;D queued the thank-you when Rayux landed at <b>${stamp(at)}</b>.`;
    get('receipt').innerHTML=`<div class="decision tipDecision">
      <button id="dismissResult" aria-label="Leave replay">${icon('close',15)}</button>
      <strong>${icon('radio',17)} ${headline}</strong><p>${copy}</p>
      <div class="flowActions">${landed?
        `<button id="tourHost" class="guideAction">See Rayux’s view ${icon('arrow',15)}</button>
          <button id="compareTip" class="guideAlt" aria-pressed="${compareTip}">${compareTip?'Actual timing':'Compare rules'}</button>`:
        `<button id="finishJump" class="guideAction">Skip to landing ${icon('next',14)}</button>`}</div></div>`;
  }
  function composer(rows,batch){
    if(tipReplay&&t<=Direction.landing)return tipCard();
    tipReplay=false;
    const current=nextSample(), held=check(current,t).held;
    const crown=Story.crownAt(t), nameExample=current===Story.mention;
    const tryCrown=chapter(t)===2&&crown==='unknown';
    const compact=!!receipt&&receipt.at<=t;
    get('chatBottom').classList.toggle('withReceipt',compact);
    get('suggestLine').hidden=compact;
    if(current!==lastSuggestion||get('sampleLine')?.dataset.held!==String(held)){
      lastSuggestion=current;
      get('suggestLine').innerHTML=`<button type="button" id="sampleLine" title="Copy this example into your message" data-held="${held}"><span>${icon('spark',17)} ${nameExample?'Can you mention the crown?':held?'Try a spoiler':'Try a discovered fact'} ${icon('plus',16)}</span><q>${safe(current)}</q></button>
        <button id="sendExample">${icon('send',17)} ${nameExample?'Mention the crown':held?'Send spoiler':'Send message'}</button>`;
    }
    if(!receipt||receipt.at>t){
      if(lastReadout)get('receipt').replaceChildren();
      lastReadout='';return;
    }
    const {msg,initial}=receipt;
    if(initial.rejected){
      if(lastReadout==='blocked')return;
      lastReadout='blocked';
      get('receipt').innerHTML=`<div class="decision blocked"><button id="dismissResult" aria-label="Dismiss result">${icon('close',16)}</button>
        <strong>${icon('shield',18)} Blocked before chat</strong>
        <p>Rayux didn’t see it. Remove ${initial.kind==='Profanity'?'profanity':initial.kind==='Threat'?'threats':'personal attacks'} and try again.</p></div>`;
      return;
    }
    const d=receipt.current, hinted=d.kind==='Backseating'&&!d.nudge;
    const retry=hinted&&receipt.at<askedAt&&check(msg,askedAt).asked&&!rows.some(r=>r.asked)
      &&!entries.some(r=>r.at===askedAt&&check(r.msg,askedAt).asked);
    const group=initial.at&&batch.parties.find(p=>!p.waiting&&p.at===initial.at);
    const compare=crown==='heard'&&d.mention&&!d.held;
    const key=JSON.stringify([msg,d,initial,retry,t<askedAt,group?.rows.length,stopAt,crown,tryCrown]);
    if(key===lastReadout)return;
    lastReadout=key;
    const status=d.held?'Hidden from Rayux':initial.held?'Now visible to Rayux':'Visible to Rayux';
    const reason=d.held?
      d.kind==='Unconfirmed'?'The story hasn’t confirmed this. It stays hidden, even after the last reveal.':
      d.reason==='answered'?'Rayux asked for one hint. He already got it.':
      d.reason==='unrelated'?'Rayux only asked how to make this jump.':
      d.reason==='mixed'?'This also tells Rayux what to do. It stays hidden.':
      hinted?(receipt.at>=Direction.landing?'Rayux landed at 00:24. Hints are off again.':'Rayux had asked for no hints when this was sent. It stays hidden.'):
      d.needs==='crownName'?'Rayux hasn’t heard of the lost crown yet. Chat won’t be the first to tell him.':
      d.at===Story.foundAt&&crown==='heard'?(msg===samples[1]?'He knows the name. <b>The location is still a spoiler.</b>':'He’s heard of the crown. Details wait until he finds it.'):
      d.needs?'He doesn’t know <b>'+Mind.fact(d.needs).until+'</b> yet. '+(d.at?'It goes through when he finds out.':'It also tells him what to do.'):
      d.nudge?'It directs Rayux’s attention. He didn’t ask for that.':'This message was held by chat safety rules.':
      compare?'Rayux knows the name. Try adding the location.':
      initial.at===Story.foundAt?'Rayux found the crown. '+(group?'Your message went through with '+(group.rows.length-1)+' other'+(group.rows.length===2?'':'s')+'.':'Your message went through.'):
      group?'Delivered with '+(group.rows.length-1)+' other'+(group.rows.length===2?'':'s')+' at '+stamp(group.at)+'.':
      initial.held?'Rayux just found out. The same words can go through.':
      d.asked?'Rayux asked for one jump hint. Yours got through first.':
      d.kind==='Discovered'?'Rayux already knows this.':
      d.kind==='Advice'&&receipt.at<Story.hintRules[1].at?'Rayux hasn’t said anything about hints yet.':'No spoiler detected.';
    const bridge=initial.needs==='passage'&&!d.held&&tryCrown;
    const primary=bridge?
      `<button id="tipTour" class="guideAction">${icon('play',15)} Replay Pete’s $25 tip</button>`:
      compare?
      `<button id="sendLocation">${icon('send',16)} Send the location</button>`:
      d.at?
      `<button id="revealAt">${icon(stopAt?'next':'play',15)} ${stopAt?'Jump to reveal':'Watch the reveal'} · ${stamp(d.at)}</button>`:
      retry?`<button id="whenAsked">Send it when he ${t<askedAt?'asks':'asked'} · ${stamp(askedAt)} ${icon('next',13)}</button>`:
      !held&&!d.held&&initial.held?`<button id="seeHost">See Rayux’s view ${icon('arrow',15)}</button>`:
      `<button id="nextExample">${tryCrown?'Try the crown':nameExample?'Try a mention':held?'Try another spoiler':'Try another message'} ${icon('arrow',15)}</button>`;
    get('receipt').innerHTML=`<div class="decision ${d.held?'stop':''}"><button id="dismissResult" aria-label="Dismiss result">${icon('close',15)}</button>
      <strong>${icon(d.held?'lock':'check',16)} ${status}</strong>
      <p>${reason}</p>
      ${bridge?'<button id="againLine" class="retryCopy" aria-label="Try same line" title="Try same line">'+icon('reset',15)+'</button>':''}
      ${compare?'<q class="nextText">'+safe(samples[1])+'</q>':''}
      ${d.held?'<div class="sentText">“'+safe(msg)+'”</div>':''}
      <div class="flowActions">${primary}${bridge?'<button id="nextExample" class="guideAlt">Try the crown</button>':!d.held&&!compare?'<button id="againLine">Try same line '+icon('reset',13)+'</button>':''}</div></div>`;
  }
  function panel(rows){
    const i=chapter(t),plan=priorityPlan(),{open}=plan,all=ready();
    // Keep a past item selected until a genuinely new alert arrives.
    if(focus>=0&&Direction.decide(prompts[all[0]],settings).at>selectedAt)focus=-1;
    const d=decision(), beatInfo=Producer.update(t,d,settings,viewer(),handled(prompts.indexOf(donation)),preferences);
    const el=get('sidePanel');
    get('badge').textContent='';
    if(viewer()){
      if(lastPanel===i)return;
      lastPanel=i;
      const plot=['A stranger offers to guide Rayux.','They reach the waterfall.','A hidden path opens behind the falls.','Rayux finds the lost crown.','The guide is the missing queen.'];
      el.innerHTML=`<div class="storyHead"><h2>${icon('book',16)} Story timeline</h2><span>${icon('eye',14)} Viewer only</span></div>
       <div class="chapterList">${chapters.map(([at,title],n)=>`<button data-cue="${at}" class="${n<i?'doneCue':''}" aria-current="${n===i?'step':'false'}" aria-label="Jump to ${title} at ${stamp(at)}. ${plot[n]}">
        <span class="cueLabel"><span class="emblem">${emblem(n)}</span><time><span>${stamp(at)}</span></time></span>
        <b>${title}</b><small>${plot[n]}</small></button>`).join('')}</div>
        `;
      return;
    }
    const timingReview=timingPreview&&get('timingBar').classList.contains('expanded')&&t>=d.at&&t<40&&open.includes(prompts.indexOf(donation));
    const id=all.includes(focus)?focus:timingReview?prompts.indexOf(donation):open[0]??all[0];
    contextId=id;
    const blocks=blockedSoFar().length;
    const shield=get('shieldLog');
    if(shield.dataset.count!==String(blocks)||!shield.childElementCount){
      shield.dataset.count=blocks;
      shield.innerHTML=icon('shield',16)+' Protection log'+(blocks?`<span class="abuseCount"><b>${blocks}</b> blocked</span>`:'');
    }
    const saved=place();
    const following=open.length?prompts[open[(open.indexOf(id)+1)%open.length]]:null;
    const nextLabel=following?.proof?'Check audio':following?.raiders?'Review raid':following?.donation?'Review tip':following?.promise?'Review promise':'Review question';
    Dashboard.render({id,p:prompts[id],open,next:nextEvent()!==undefined,rows,stamp,
      why:id===open[0]?plan.why:'',nextLabel,fromStory,
      tipId:prompts.indexOf(donation),tipAmount:donation.donation,
      nextDecision:fromStory&&t>=Direction.landing&&t<raid.at,
      expanded:!get('timingBar').hidden,decision:d,explanation:beatInfo.description,
      saved,atSaved:saved===t,recap:Producer.recap(Story,saved??t)});
  }
  function frameArt(){
    const reply=replies.findLast(r=>r.at<=t&&t<r.at+4&&chapter(t)===chapter(r.at)&&Story.canCaptionReply(r.at,t)&&handled(r.id));
    const spoken=reply?prompts[reply.id].say:quote(t);
    if(get('subtitles').textContent!==spoken)get('subtitles').textContent=spoken;
    Cinema.render(get('runGame'),get('webcam'),t,reply);
    get('runGame').setAttribute('aria-label','Emberfall · '+chapters[chapter(t)][1]);
    get('seekShow').value=t;
    get('seekShow').style.setProperty('--played',100*t/duration+'%');
    get('runAt').textContent=stamp(t);
  }
  function render(force=false){
    refreshEvidence();
    if(t>raid.at)fromStory=false;
    if(t<donation.at)settings=preferences;
    else if(settings===preferences)settings={...preferences};
    beat=Math.floor(t);
    frameArt();
    const follow=force||nearBottom(),rows=chatRows(),stats=Dashboard.totals(prompts.filter(p=>Direction.decide(p,settings).at<=t));
    const batch=partyFor(rows);
    panel(rows);
    if(viewer())composer(rows,batch);
    feed(force,rows,batch);
    if(follow){get('streamFeed').scrollTop=get('streamFeed').scrollHeight;get('catchUp').hidden=true}
    get('watchNumber').textContent=stats.viewers.toLocaleString('en-US');
  }
  function sync(){
    const done=t===duration;
    if(get('startStory'))get('startStory').hidden=!done;
    get('liveLabel').textContent=active?'LIVE':done?'REPLAY':'PAUSED';
    get('liveLabel').classList.toggle('idle',!active);
    for(const [id,label,iconName] of [
      ['playShow',active?'Pause':done?'Replay':'Play',active?'pause':done?'reset':'play'],
      ['volumeShow',sound?'Mute music':'Play music',sound?'sound':'mute']
    ]){
      const b=get(id);b.setAttribute('aria-label',label);b.title=label;b.innerHTML=icon(iconName,19);
    }
  }
  function pause(){active=false;cancelAnimationFrame(raf);stopSound();sync()}
  function play(){
    if(active)return;
    if(t===duration)seek(0);
    if(tipReplay&&t>=Direction.landing){tipReplay=false;render()}
    active=true;epoch=performance.now()-1000*t;sync();
    let previous=0;
    function tick(now){
      if(!active)return;
      if(now-previous>=1000/30){
        previous=now;const previousTime=t;
        const end=stopAt??duration;
        t=Math.min(end,Math.max(0,(now-epoch)/1000));
        if(Math.floor(t)!==beat||entries.some(r=>r.at>previousTime&&r.at<=t)||replies.some(r=>r.at>previousTime&&r.at<=t))render();else frameArt();
        if(t===end){
          const guided=stopAt!==null;stopAt=null;pause();
          if(guided)showAction();
          return;
        }
      }
      raf=requestAnimationFrame(tick);
    }
    raf=requestAnimationFrame(tick);
  }
  function showAction(){
    if(viewer()&&innerWidth<=820){
      const card=get('chatBottom').querySelector('.flowBox');
      if(card.getBoundingClientRect().bottom>innerHeight-8)card.scrollIntoView({block:'end'});
    }
  }
  function watchReveal(at){
    const skip=stopAt!==null||reduced.matches;
    pause();
    if(skip)seek(at);
    else{
      seek(Math.max(t,at-Party.lead),at);
      play();
    }
    get('playShow').focus({preventScroll:true});
    const film=get('runGame');
    if(film.getBoundingClientRect().top<0)film.scrollIntoView({block:'start'});
    showAction();
  }
  function seek(value,until=null,replayingTip=false,guided=false){
    tipReplay=replayingTip;fromStory=guided;
    // A native dialog's close event can arrive after a same-frame rewind.
    // Clear stale details synchronously, before drawing the earlier snapshot.
    const dialog=get('dialog');
    if(dialog.open)dialog.close();
    dialog.replaceChildren();
    stopAt=until;
    t=Math.max(0,Math.min(duration,value));
    focus=-1;epoch=performance.now()-1000*t;
    render(true);if(t===duration)pause();else sync();
  }
  function partyDetail(at){
    // Recompute on open so a stale button can never retrieve a future release.
    const group=partyFor(chatRows()).parties.find(p=>p.at===at&&!p.waiting);
    if(!group)return;
    const title=Party.glyph(false)+' Reveal party';
    const story=Story.memory.find(m=>m.at===at);
    const line=story?'<blockquote>“'+safe(quote(at))+'”<small>Rayux · '+stamp(at)+'</small></blockquote>':'';
    const list=group.rows.map(r=>`<li><div><b>${r.user==='you'?viewer()?'You':'Guest':safe(r.user)}</b><time>Sent ${stamp(r.at)}</time></div>${safe(r.msg)}</li>`).join('');
    openInfo(`<div class="partyDetail"><h2 id="modalTitle">${title}</h2>
      <p>L&amp;D saved ${group.rows.length} messages and delivered them together at <b>${stamp(at)}</b>.</p>
      ${line}<ol>${list}</ol></div>`);
  }
  function showInfo(user){
    const content=user==='guard'?Dashboard.log(chatRows(),stamp,blockedSoFar()):user?`<h2 id="modalTitle">${portrait(people[user][0])} ${user}</h2>
      ${viewer()?'':'<p>'+safe(history[user][0])+'<br>'+safe(history[user][1])+'</p>'}<h3>In this stream</h3>
      ${chatRows().filter(x=>x.user===user).map(x=>'<p><time>'+stamp(x.sortAt)+'</time> '+safe(x.msg)+'</p>').join('')}
      ${viewer()?'':prompts.map((p,i)=>p.user===user&&Direction.decide(p,settings).at<=t?'<p>'+p.short+' · '+(handled(i)?'Replied':'Awaiting a reply')+'</p>':'').join('')}`:
      `<h2 id="modalTitle">${viewer()?'Try the blind run':'Streamer controls'}</h2>
       ${viewer()?`<p>Send a spoiler or type a message. Open <b>What Rayux knows</b> for his current discoveries and hint rule.</p>
         <p><b>Watch the reveal</b> pauses when Rayux catches up. Select the green group to see the original send times. A message about two twists waits for both discoveries.</p>
         <p>At 00:39 Rayux mentions the lost crown. Try saying its name, then its location. He discovers those details at different times.</p>
         <p>After the first reveal, replay Pete’s donation. Compare what Rayux’s timing rule and the moderator’s threshold would do, then see the producer view.</p>
         <p>Use the player’s Play button for a continuous run. Typing pauses the story.</p>`:
         `<p>Use <b>Next alert</b> to step through the stream. <b>Activity</b> keeps earlier requests and replies. Select a name to open their history.</p>
         <p>Two people reporting low voice audio within 12 seconds trigger a mic check. Viewers can retract a report. The boost and replies are simulated.</p>
         <p><b>Save my place</b> keeps a checkpoint for this replay. Rewinding hides later notes. Refresh clears the session.</p>
         <p>Producer rules let Rayux prioritize sound or raid welcomes. Urgent tips go first. Other tips move ahead of a welcome after a minute when sound comes first. Changes to donation timing take effect on replay.</p>
         <p>The protection log shows what L&amp;D held or released without quoting hidden messages.</p>`}
       <p>This fictional stream uses scripted scenes and local English phrase rules. They can miss spoilers or block harmless comments. No live camera, microphone or Twitch connection is involved.</p>`;
    openInfo(content);
  }
  function openInfo(content){
    const d=get('dialog'),resume=active;
    pause();d.innerHTML='<button class="closeSim" id="closeInfo" aria-label="Close">'+icon('close',19)+'</button>'+content;
    d.addEventListener('close',()=>{
      if(!mounted||d.open)return;
      d.replaceChildren();
      if(resume)play();
    },{once:true,signal:signal.signal});
    d.showModal();
  }
  function focusAssistant(){
    const card=document.querySelector('.deskFeature');
    (card.querySelector('.replyActions button')||card.querySelector('.seeHistory'))?.focus({preventScroll:true});
    const box=card.getBoundingClientRect();
    if(box.top<0||box.bottom>innerHeight)card.scrollIntoView({block:'start'});
  }
  function click(e){
    const b=e.target.closest('button');if(!b)return;
    const {cue,answer,profile,prompt}=b.dataset;
    if(b.dataset.party){partyDetail(Number(b.dataset.party));return}
    if(cue!==undefined){pause();seek(+cue);get('sidePanel').querySelector('[data-cue="'+cue+'"]').focus({preventScroll:true});return}
    if(profile){showInfo(profile);return}
    if(prompt!==undefined){
      if(viewer()||!ready().includes(+prompt))return;
      if(get('dialog').open)get('dialog').close();
      pause();stopAt=null;focus=+prompt;selectedAt=t;render();focusAssistant();return;
    }
    if(answer!==undefined){
      const id=+answer;
      if(viewer()||!pending().includes(id))return;
      pause();stopAt=null;
      replies=replies.filter(r=>r.id!==id);replies.push({at:t,id});
      focus=id;selectedAt=t;render(true);focusAssistant();return;
    }
    switch(b.id){
      case 'tipTour':{
        pause();compareTip=false;settings=preferences;
        if(reduced.matches)seek(Direction.landing,null,true);
        else{seek(donation.at,Direction.landing,true);play()}
        const movie=get('runGame');
        if(movie.getBoundingClientRect().top<0)movie.scrollIntoView({block:'start'});
        (get('tourHost')||get('playShow')).focus({preventScroll:true});showAction();break;
      }
      case 'finishJump':pause();seek(Direction.landing,null,true);get('tourHost').focus({preventScroll:true});showAction();break;
      case 'compareTip':compareTip=!compareTip;tipCard();get('compareTip').focus({preventScroll:true});showAction();break;
      case 'tourHost':
        pause();fromStory=true;perspective('streamer');window.scrollTo(0,0);focusAssistant();break;
      case 'nextDecision':
        pause();timingPreview=false;get('timingBar').classList.remove('expanded');
        seek(raid.at,null,false,true);window.scrollTo(0,0);focusAssistant();break;
      case 'continueRun':case 'storyReturn':
        pause();receipt=null;seek(Math.max(t,Story.heardAt));perspective('viewer');window.scrollTo(0,0);
        get('sendExample').focus({preventScroll:true});showAction();break;
      case 'openQueue':
        pause();stopAt=null;openInfo(Dashboard.queue(activity(),contextId,stamp,priorityPlan().why));break;
      case 'recapSource':{
        const recap=Producer.recap(Story,place()??t);
        openInfo(`<div class="partyDetail"><h2 id="modalTitle">${icon('mic',19)} My words</h2><p>${safe(recap.summary)}</p><blockquote>“${safe(recap.quote)}”<small>Rayux · ${stamp(recap.at)}</small></blockquote></div>`);
        break;
      }
      case 'savePlace':savedPlace=t;render();break;
      case 'clearPlace':savedPlace=null;render();break;
      case 'returnPlace':
        if(place()!==null){pause();seek(savedPlace);get('playShow').focus({preventScroll:true})}
        break;
      case 'toggleTiming':
        timingPreview=false;get('timingBar').classList.toggle('expanded');render();
        get('toggleTiming').focus({preventScroll:true});break;
      case 'showDecision':case 'jumpReplay':{
        const guided=fromStory;
        if(viewer())perspective('streamer');
        timingPreview=true;get('timingBar').classList.add('expanded');
        seek(17,Direction.landing,false,guided);play();get('jumpReplay').focus({preventScroll:true});get('timingBar').scrollIntoView({block:'start'});break;
      }
      case 'viewerMode':pause();stopAt=null;perspective('viewer');break;
      case 'hostMode':case 'peekNow':case 'seeHost':
        pause();stopAt=null;perspective('streamer');
        if(b.id!=='hostMode'){window.scrollTo(0,0);get('hostMode').focus({preventScroll:true})}
        break;
      case 'nextAlert':{
        // A recorded correction may retract an alert before this jump lands.
        let next=nextEvent();
        while(next!==undefined){
          pause();seek(next);
          const latest=ready()[0];
          if(Direction.decide(prompts[latest],settings).at===t){
            focus=latest;selectedAt=t;render();focusAssistant();break;
          }
          next=nextEvent();
        }
        break;
      }
      case 'shieldLog':showInfo('guard');break;
      case 'playShow':active?pause():play();break;
      case 'rewindShow':pause();seek(0);break;
      case 'startStory':receipt=null;seek(0);play();get('playShow').focus({preventScroll:true});break;
      case 'volumeShow':if(sound)stopSound();else {play();enableSound()}sync();break;
      case 'sendLocation':case 'sendExample':
        submitChat(b.id==='sendLocation'?samples[1]:lastSuggestion);
        (get('revealAt')||get('sendLocation')||get('nextExample'))?.focus({preventScroll:true});showAction();break;
      case 'hintLine':submitChat(Story.hint);break;
      case 'whenAsked':{const m=receipt.msg;pause();seek(askedAt);submitChat(m);get('againLine')?.focus({preventScroll:true});break}
      case 'sampleLine':case 'againLine':get('myLine').value=b.id==='sampleLine'?lastSuggestion:receipt.msg;get('myLine').focus();break;
      case 'revealAt':watchReveal(receipt.current.at);break;
      case 'nextExample':case 'dismissResult':
        pause();stopAt=null;receipt=null;
        if(tipReplay)seek(chapters[2][0]);
        else if(b.id==='nextExample'&&chapter(t)===2&&t<Story.heardAt)seek(Story.heardAt);
        else render(true);
        get(b.id==='nextExample'?'sendExample':'myLine')?.focus({preventScroll:true});showAction();break;
      case 'openMemory':
        openInfo('<section id="mindPanel" aria-label="What Rayux knows"></section>');
        Mind.mount();Mind.render(t,chatRows());break;
      case 'catchUp':get('streamFeed').scrollTop=get('streamFeed').scrollHeight;break;
      case 'protection':case 'helpShow':showInfo();break;
      case 'closeInfo':get('dialog').close();get('dialog').replaceChildren();break;
    }
  }
  return {mount,unmount};
})();
