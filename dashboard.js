'use strict';
/* Present only the current run. Rows are already screened by Stream.chatRows.
   Never pass the raw viewer draft, verdict text or future story into this view. */
const Dashboard=(()=>{
  const glyphs={
    heart:'<path d="M12 21 3.5 12.5A5.6 5.6 0 0 1 12 5.3a5.6 5.6 0 0 1 8.5 7.2Z"/>',
    coins:'<circle cx="12" cy="12" r="9"/><path d="M15 8.5c-1-1.8-6-1.4-6 1 0 3.4 6 1.5 6 5 0 2.5-4.9 2.7-6 .8M12 6v1.4m0 9.2V18"/>',
    raid:'<path d="m13 2-10 12h8l-1 8 11-13h-9z"/>',
    recent:'<path d="M3 11a9 9 0 1 1 1.4 6M3 5v6h6m3-4v5l3 2"/>',
    fast:'<path d="m5 6 8 6-8 6zM18 5v14"/>',
    open:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M9 10V7a4 4 0 0 1 8 0"/>'
  };
  function mark(name,size=18){
    if(!glyphs[name])return icon(name,size);
    return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]}</svg>`;
  }
  const initials=user=>portrait(people[user][0]);
  const get=id=>document.getElementById(id);
  function totals(events){
    const sum=field=>events.reduce((n,e)=>n+(e[field]||0),0);
    return {viewers:1284+sum('raiders'),donations:sum('donation'),raiders:sum('raiders')};
  }
  // Keep the real node if its content is unchanged, including focus and scroll.
  let painted=new WeakMap();
  function paint(id,html){
    const el=get(id);if(painted.get(el)===html)return;
    const {activeElement:a}=document;
    const key=el.contains(a)?a.getAttribute('data-keep'):null;
    el.innerHTML=html;painted.set(el,html);
    if(key)el.querySelector('[data-keep="'+key+'"]')?.focus({preventScroll:true});
  }
  function header({open,expanded,fromStory}){
    paint('deskHeader',`<div class="deskTitle"><h1>Producer view</h1><span>${icon('lock',14)} Private to Rayux</span></div>
      <div class="deskTools">
        ${fromStory?`<button id="storyReturn" data-keep="return">Continue story ${icon('arrow',14)}</button>`:''}
        <button type="button" id="openQueue" data-keep="queue">${mark('layers',16)} Activity <b>${open.length?open.length+' open':'All clear'}</b></button>
        <button type="button" id="toggleTiming" data-keep="time" aria-controls="timingBar" aria-expanded="${expanded}">${mark('settings',16)} Producer rules</button>
      </div>`);
  }
  function queue(items,id,stamp,why){
    return `<section class="deskActivity"><h2 id="modalTitle">${mark('layers',19)} Stream activity</h2>
      ${why?'<p class="priorityCopy">'+safe(why)+'</p>':''}
      <div class="activityList">${items.map(({key,event,replied,shown},index)=>`<button class="deskItem" data-prompt="${key}" aria-pressed="${id===key}">
        ${event.proof?mark('mic',24):initials(event.user)}<span><b>${event.short}</b><small>${stamp(shown)} · ${event.proof?'Audio reports':event.user}</small></span>
        <span class="eventState ${replied?'complete':''}">${replied?icon('check',14)+' Done':index===0?'First':id===key?'Viewing':'Open'}</span>${icon('next',16)}</button>`).join('')}</div></section>`;
  }

  function recommendation({id,p,open,next,rows,stamp,decision,explanation,why,nextLabel,fromStory,nextDecision,tipId,tipAmount}){
    const done=!open.includes(id), audio=!!p.proof;
    const original=rows.find(r=>r.event===id&&!r.held);
    const person=people[p.user][1];
    const category=audio?'Audio check':p.donation?'Donation':p.raiders?'Raid':p.at===0?'A promise you made':'First chat';
    const glyph=audio?'mic':p.donation?'coins':p.raiders?'raid':p.at===0?'heart':'chat';
    const title=done?(audio?'Nightowl can hear you clearly':p.donation?'You thanked Pete':p.raiders?'You welcomed Orbit’s crew':p.at===0?'Luna’s in for co-op':'You answered Hex'):
      p.at===0?'Luna’s back for her co-op spot':p.title;
    const proof=p.proof?.map(row=>`<div class="report"><b>${row.user==='you'?'Guest':people[row.user][1]}</b><span>“${safe(row.msg)}”</span></div>`).join('');
    const evidence=done?`<div class="quoteBlock"><b>${person}</b><p>“${safe(p.reply)}”</p></div>`:
      audio?`<div class="reports">${proof}</div>`:
      p.at===0?`<div class="promiseLine"><b>You, last stream</b><q>${safe(Session.promise)}</q></div>`:
      `<p class="eventWhy">${p.donation?'Pete is watching from the night shift. He gifted five subs on opening night.':safe(p.why)}</p>`;
    const after=done?open[0]:open.length>1?open[(open.indexOf(id)+1)%open.length]:null;
    const more=after!=null&&(fromStory||!next||done);
    const waiting=open.includes(tipId)&&id!==tipId?
      `<button type="button" class="pendingTip" data-keep="tip" data-prompt="${tipId}">
          ${mark('coins',16)}<span><b>Waiting</b> Pete’s $${tipAmount} tip</span><span>Review ${icon('next',14)}</span>
        </button>`:'';
    const advance=nextDecision?`<button type="button" id="nextDecision" data-keep="skip">Next decision ${icon('arrow',16)}</button>`:
      fromStory&&!more?`<button type="button" id="continueRun">Continue story ${icon('arrow',16)}</button>`:more?`<button type="button" class="nextPending" data-keep="skip" data-prompt="${after}">${safe(nextLabel)} ${icon('arrow',16)}</button>`:next?`<button type="button" data-keep="skip" id="nextAlert">Next alert ${icon('arrow',16)}</button>`:
      done?`<a href="#case-study" class="reviewWork">How I tested it ${icon('arrow',16)}</a>`:'';
    const reply=`<div class="replyPreview"><span>${done?'You sent':audio?'Simulated mic boost · Send to chat':'Suggested reply'}</span>
        <p>“${safe(p.say)}”</p></div>`;
    const info=p.donation&&!done?`<div class="decisionReason">${icon('radio',17)}<div><strong>Received ${stamp(p.at)} · Shown ${stamp(decision.at)}</strong><span>${safe(explanation)}</span></div></div>`:'';
    const profile=`<button data-keep="history" class="seeHistory" data-profile="${p.user}" aria-label="View ${person}’s history">${initials(p.user)} ${p.user} ${icon('next',13)}</button>`;
    const action=done?`<span class="sentAck">${icon('check',16)} ${audio?'Mic +3 dB · Simulated':'Sent to chat'}</span>`:
      `<button data-keep="reply${id}" class="answerNow" data-answer="${id}">${icon(audio?'mic':'send',17)} ${p.action}</button>`;
    paint('sidePanel',`<section class="deskFeature ${done?'answered':''}" aria-labelledby="eventTitle">
      <div class="eventMeta">
        <div class="eventCategory">${mark(done?'check':glyph,18)} ${done&&!open.length&&!next?'All caught up':done?'Follow-up':category}</div>
        ${audio&&!done?`<span class="reportCount">${p.proof.length} viewers</span>`:profile}
      </div>
      <div class="eventContent" role="status">
        <h2 id="eventTitle">${title}</h2>
        ${why?`<p class="whyFirst"><b>Why first?</b> ${safe(why)}</p>`:''}
        ${waiting}${evidence}${info}
        ${!done&&p.at===0&&original?`<p class="nowAsks"><b>Luna, now</b><q>${safe(original.msg)}</q></p>`:''}
        ${reply}
      </div>
      <div class="replyActions">${action}${advance}</div>
    </section>`);
  }
  function continuity({recap,saved,atSaved,stamp}){
    paint('guardPanel',`<div class="returnTitle">
       <h2>${mark('recent',18)} Where I left off</h2>
       <button data-keep="source" id="recapSource">My words ${icon('next',14)}</button>
      </div>
      <p>${safe(recap.summary)}</p>
      <div class="returnActions">
         ${saved==null?
           `<button id="savePlace" data-keep="mark">${icon('flag',15)} Save my place</button>`:
           `<span role="status">${icon('flag',15)} Saved at ${stamp(saved)}</span>
           ${atSaved?'':`<button id="returnPlace" data-keep="return">Jump back ${icon('reset',14)}</button>`}
           <button data-keep="mark" id="clearPlace">Remove</button>`}
      </div>`);
  }
  function render(data){
    header(data);
    recommendation(data);
    continuity(data);
    paint('chatBottom','');
  }
  function log(rows,stamp,blocks){
    const events=blocks.map(({at})=>[at,'','Abuse blocked']);
    for(const row of rows){
      if(row.held||row.unlocked)events.push([row.at,row.user,row.held?row.msg:'Spoiler hidden']);
      if(row.unlocked)events.push([row.sortAt,row.user,'Spoiler released']);
    }
    const list=events.sort((a,b)=>b[0]-a[0]).map(([at,user,label])=>
      `<div class="shieldEvent ${!label.endsWith('released')?'hold':''}">${mark(!label.endsWith('released')?'hide':'open',15)} <span>${label}</span><b>${user==='you'?'Guest':user}</b><time>${stamp(at)}</time></div>`).join('');
    return `<h2 id="modalTitle">${icon('shield',20)} Protection log</h2>
      <p>Passed messages appeared immediately. Hidden messages are still held. Unlocked messages appeared after a discovery. Abusive messages are rejected separately and cannot unlock. Rayux’s replies are excluded.</p>${list||'<p>No messages hidden so far.</p>'}`;
  }
  return {render,totals,log,queue,reset(){painted=new WeakMap()}};
})();
if(typeof module!=='undefined')module.exports=Dashboard;
