'use strict';
const Producer=(()=>{
  // A mic concern needs two people, close together. Only accepted lines
  // count. No inference from held text, and no device or audio access.
  function reports(rows){
    const low=/\b(?:(?:(?:i|we) )?(?:can (?:barely|hardly) hear you|(?:can[’']?t|cannot) hear (?:you|your (?:microphone|mic|voice)))(?: over the (?:game|music))?|(?:(?:your|ur|the|rayux[’']?s) )?(?:mic|microphone|voice)(?:[’']s| is| sounds| seems)? (?:(?:too|very|so|really|pretty|way|super|a little|kinda|a bit) )?(?:quiet|low|down|soft|faint|muted)|music (?:is )?(?:drowning you out|louder than (?:you|your voice)))\b/i;
    const otherSubject=/\b(?:my|our|his|her|their|my own|(?!rayux[’']s)[a-z]+[’']s) (?:(?:own|new|old|game|friends?) )?(?:mic|microphone|voice)\b/i;
    // A question, a correction or a listener-side problem cannot corroborate
    // a stream-wide issue. Check the entire line before selecting a quote.
    const uncertain=/[?？]|\b(?:if|maybe|unless|wonder|asking|someone said|people say|thought|actually fine|false alarm|never ?mind|just me|only (?:one|person|viewer)|(?:just|only) (?:for|to) me|(?:i |we )?(?:don[’']?t|do not|didn[’']?t|did not) (?:think|agree|believe|feel)|(?:not|isn[’']?t) true|on my (?:end|side)|my fault|my (?:own )?(?:audio|headset|headphones?|speakers?|volume|earbuds?|sound|device|computer|laptop|pc|tablet|desktop|phone|tv|connection|internet|bluetooth)|i (?:have |had )?(?:muted|turned down)|(?:volume|sound) (?:is )?(?:off|at zero)|no issues?)\b/i;
    const correction=/\b(?:(?:you|it|audio|mic|voice|everything)(?:[’']?s|[’']?re| is| are| sounds?| seems?)? |sounds? |hearing you |hear you (?:just )?)(?:(?:really|just|perfectly|totally|absolutely|all) )?(?:fine|good|great|clear|clearly|ok|okay|fixed|better|normal|perfect|perfectly|loud)\b|\b(?:fixed now|fine now|all good|(?:now|actually|wait|but|again) (?:i|we) (?:can|could) hear you|(?:i|we) (?:can|could) hear you (?:now|though|again)|was (?:just )?me|my bad|not (?:too )?(?:low|quiet|soft))\b/i;
    // Rebuild the evidence at the selected point in the replay. A viewer
    // can withdraw their own report, even in a separate chat message.
    const withdraw=/\b(?:never ?mind|nvm|false alarm|all good now|my bad|i (?:had|have|got) (?:you|the stream|twitch|the tab) (?:on mute|muted)|ignore (?:me|that|my (?:last )?(?:message|comment))|(?:was|is|its) (?:just |only )?(?:me|my (?:speakers?|headset|headphones?|volume|audio|laptop|pc|device|phone|earbuds?))|on my (?:end|side)|my fault|i (?:had )?muted (?:you|the stream))\b/i;
    const evidence=[];
    for(const r of rows){
      if(r.held||r.unlocked||r.user==='Rayux')continue;
      const line=r.msg.normalize('NFKC').replace(/\s+/g,' ').trim();
      const corrected=correction.test(line.replace(/\b(?:the )?(?:game|music|soundtrack|game audio) sounds? (?:fine|good|great|clear|ok|perfect)\b/ig,''));
      const retracted=withdraw.test(line)||!otherSubject.test(line)&&corrected&&/\b(?:mic|microphone|voice|audio|hear|sounds?|you|fixed|fine now)\b/i.test(line);
      if(retracted&&!/[?？]/.test(line)){
        for(let n=evidence.length-1;n>=0;n--)if(evidence[n].user===r.user)evidence.splice(n,1);
        continue;
      }
      if(uncertain.test(line)||otherSubject.test(line)||corrected)continue;
      const snippet=line.match(low)?.[0];
      if(!snippet)continue;
      evidence.push({...r,msg:r.user==='you'?snippet:r.msg});
    }
    const recent=new Map();
    for(const r of evidence){
      for(const [who,prior] of recent)if(r.at-prior.at>12)recent.delete(who);
      recent.set(r.user,r);
      if(recent.size===2)return [...recent.values()];
    }
    return [];
  }

  function alerts(story,guests,asOf=story.duration){
    const input=story.lines.map(([at,user,msg])=>({at,user,msg})).concat(guests.filter(r=>r.at<=asOf));
    const rows=story.moderate(input,story.duration).map(({row,initial})=>({
      at:row.at,user:row.user,held:initial.held,msg:initial.held?'':row.msg
    }));
    const proof=reports(rows);
    if(!proof.length)return story.prompts;
    return [...story.prompts,{
      at:proof.at(-1).at, user:'nightowl',proof,short:'Mic check',
      title:'Your voice may be too quiet',action:'Try +3 dB & ask chat',
      say:'I raised my mic a little. Can you hear me better now?',
      reply:'Much clearer now. Your voice is above the game again!'
    }];
  }

  // All recap text describes events Rayux has already seen. No viewer
  // questions, future chapter labels, held chat or unfinished guesses.
  function recap(story,t){
    const points=[
      [0,'You set out for the citadel. This is your first run.'],
      [5,'You’re heading to the citadel. You asked chat to let you explore on your own.'],
      [10,'You’re on your way to the citadel. Someone in blue waved you over.'],
      [14,'You reached Moonrise Falls with your guide. You’re still headed for the citadel.'],
      [19,'You’re at Moonrise Falls. You asked chat for one hint to make the jump.'],
      [24,'You landed the jump at Moonrise Falls. You wanted to explore the rest on your own.'],
      [34,'You found a passage behind the falls. You’re still on your way to the citadel.'],
      [story.heardAt,'You found the passage. You’ve heard of the lost crown and still don’t know where it is.'],
      [story.foundAt,'You found the lost crown inside the passage. Your guide is still with you.'],
      [65,'You found the lost crown. Your guide just asked you to hand it over.'],
      [70,'Your guide asked for the crown. You told her you trust her.'],
      [74,'You found the lost crown and learned your guide is the missing queen.'],
      [79,'Your guide was the missing queen. She led you back to her own castle.']
    ];
    const [at,summary]=points.findLast(([at])=>at<=t);
    return {at,summary,quote:story.quote(at)};
  }

  function tools(){
    return `<div class="ruleText"><b>${icon('settings',17)} Producer rules</b><span id="whyNow"></span></div>
      <label><span>Rayux · First priority</span>
        <select id="firstPriority" aria-label="Rayux’s priority for open alerts">
          <option value="audio">Check audio first</option>
          <option value="raid">Welcome raids first</option>
        </select></label>
      <label><span>Rayux · Donations</span>
        <select id="timing" aria-label="Rayux’s donation timing">
          <option value="pause">Wait for a break</option><option value="now">Show immediately</option>
        </select></label>
      <label><span>Moderator · Urgent tips</span>
        <select id="priority" aria-label="Moderator priority donation threshold">
          <option value="0">No override</option><option value="10">$10 and up</option><option value="25">$25 and up</option><option value="50">$50 and up</option>
        </select></label>
      <button id="jumpReplay">${icon('reset',16)} Replay jump</button>`;
  }
  function describe(d,p){
    if(d.reason==='moderator')return 'The moderator marked $'+p.priority+'+ as urgent.';
    if(d.reason==='streamer')return 'Rayux chose immediate alerts.';
    return 'Rayux landed the jump. L&D waited six seconds.';
  }
  function update(t,d,settings,viewer,actioned,preferences){
    const el=document.getElementById('timingBar');
    const received=t>=Story.prompts.find(e=>e.donation).at, crossing=Direction.intent(t)==='crossing';
    const delayed=d.reason==='focus';
    el.hidden=viewer||!el.classList.contains("expanded");
    if(!viewer){
      let label;
      const changed=preferences.timing!==settings.timing||preferences.priority!==settings.priority;
      if(changed)label='Settings changed. Replay the jump to try them on Pete’s donation.';
      else if(actioned)label='Pete thanked. His reply is in live chat.';
      else if(crossing&&delayed)label='Rayux is focused on the jump. Alerts are quiet.';
      else if(received&&t<40)label=describe(d,settings);
      else if(!delayed) label=d.reason==='moderator'?'The moderator’s priority rule takes precedence.':'Donation alerts appear as soon as they arrive.';
      else label='L&D waits through intense gameplay before alerting Rayux.';
      const why=document.getElementById('whyNow');
      if(why.textContent!==label)why.textContent=label;
      el.dataset.phase=changed?'changed':crossing&&delayed&&!actioned?'quiet':received&&t<40?'landed':'normal';
    }
    return {description:describe(d,settings)};
  }
  return {tools,update,reports,alerts,recap};
})();
if(typeof module!=='undefined')module.exports=Producer;
