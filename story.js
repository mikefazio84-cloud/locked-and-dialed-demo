/* One seekable story clock in seconds. Only the viewer sees future cues. */
const Story = ((rules, session, direction) => {
  const chapters = [
    [0, 'The overlook', 'See the citadel', null],
    [14, 'Moonrise Falls', 'Reach the water', 'falls'],
    [34, 'Secret passage', 'Step through the falls', 'passage'],
    [54, 'Lost crown', 'Find the treasure', 'crown'],
    [74, 'Queen revealed', 'Learn who the guide is', 'queen']
  ];
  const duration = 94;
  const samples = [
    'There’s a hidden passage behind the waterfall.',
    'The lost crown is inside the passage.',
    'The guide is the missing queen!'
  ];
  const mention = 'I’ve heard of the lost crown too!';
  const prompts = [
    {at:0, user:'lunabloom', promise:true, short:'Luna is back', title:'Luna is here for co-op', why:'Last stream you promised Luna the first spot. She just asked if it’s still open.', action:'Invite Luna', say:'Luna, that co-op spot is yours! Glad you made it.', reply:'YES! Getting my controller ready.'},
    {at:18, user:'pixelpete', donation:25, short:'$25 donation', title:'Pete donated $25', why:'Pete is watching from the night shift. You were crossing the falls when his message came in.', action:'Thank Pete', say:'Pete! Thank you for the $25. How’s the night shift?', reply:'So much better with this stream on!'},
    {at:40, user:'orbit_7', raiders:142, short:'142 raiders', title:'Orbit brought 142 viewers', why:'New viewers arrived mid-run. Welcome them and mention the blind playthrough rule.', action:'Welcome raid', say:'Welcome, Orbit and crew! First run here. Please let me figure it out.', reply:'We’re here for the blind run!'},
    {at:62, user:'hexrunner', short:'First chat', title:'Hex asked about the next stream', why:'It’s Hex’s first night here. Their question slipped by while chat was celebrating.', action:'Answer Hex', say:'Hex, welcome! We’re back tomorrow at six Pacific.', reply:'Perfect. See you tomorrow!'}
  ];
  const history = {
    lunabloom:['3 co-op runs last month', 'Last stream, you said “'+session.promise+'”'],
    mossbyte:['Regular since the first stream', 'Named your last bridge challenge “One More Try.”'],
    nightowl:['Audio checks on 2 streams', 'Helped you fix a quiet microphone last week.'],
    emberfox:['Here since opening night', 'Usually joins the Friday story streams.'],
    pixelpete:['Gifted 5 subscriptions on opening night', 'Often watches on breaks during the night shift.'],
    orbit_7:['Fellow streamer', 'You met during a charity stream last month.'],
    hexrunner:['New viewer', 'This is their first chat in your channel.']
  };
  const cues = [
    [[0,'I’ve never played this. That’s where we’re headed?'],[5,'Chat, no hints. I want to find everything myself.'],[10,'Someone in blue is waving me down. Let’s go.']],
    [[0,'Moonrise Falls! Where’s my guide taking me?'],[5,'One hint, chat. How do I make this jump?'],[10,'One, two… made it!'],[15,'Wait. Did the water just move?']],
    [[0,'There’s a passage behind the waterfall!'],[5,'I’ve heard of the lost crown. No idea where it is.'],[10,'My guide’s gone quiet. That’s reassuring.'],[15,'What’s lighting up over there?']],
    [[0,'The lost crown! We actually found it!'],[5,'Why is my guide looking at me like that?'],[11,'She wants me to hand it over.'],[16,'Okay. I trust you.']],
    [[0,'Our guide was the missing queen?!'],[5,'She walked us all the way back to her own castle.'],[11,'Chat, how long did you all know?'],[16,'That was worth going in blind.']]
  ];
  const lines = [
    [0,'emberfox','Wait, this is your FIRST time?!'],
    [0,'orbit_7','Blind run. No hints, chat. 💜'],
    [0,'mossbyte','That sky is unreal.'],[0,'nightowl','Game audio sounds great tonight!'],
    [0,'pixelpete','First playthrough hype 🔥'],[0,'lunabloom','Hey! Still got that co-op spot for me?'],
    [2,'emberfox','I wish I could play this for the first time again.'],[4,'orbit_7','Look at that castle!'],
    [6,'mossbyte','My favorite passage in the game 💜'],[8,'emberfox','Go left and jump twice'],[9,'nightowl','Can barely hear you over the music.'],[12,'mossbyte','Game sounds fine. Your voice is way down.'],
    [14,'lunabloom','You made it to Moonrise Falls!'],[16,'mossbyte','I love this soundtrack.'],
    [18,'pixelpete','Thanks for keeping me company on the night shift.'],[20,'nightowl','Pete!! 💜'],
    [21,'nightowl','That waterfall is a doorway 😭'],[22,'emberfox','Go left and jump twice'],[24,'mossbyte','Clean jump!'],[27,'lunabloom','My hands are sweating.'],
    [28,'orbit_7','That tunnel took me three runs to find'],[29,'emberfox','The water sounds so real.'],[35,'mossbyte','HE FOUND IT'],
    [36,'lunabloom','That passage reveal is so good.'],[38,'pixelpete','There’s a crown in there!!'],
    [40,'orbit_7','Bringing 142 friends over!'],[41,'nightowl','RAID! Welcome in 💜'],[43,'mossbyte','Welcome Orbit crew!'],
    [45,'mossbyte','That crown took me forever to find'],[46,'emberfox','The echo in here is wild.'],[49,'orbit_7','We love a blind run.'],[50,'lunabloom','The lost crown is so pretty ✨'],
    [55,'lunabloom','THE CROWN 👑'],[56,'mossbyte','Clip that!'],[57,'pixelpete','Knew you’d find it!'],
    [59,'emberfox','That’s the queen under that hood'],[62,'hexrunner','Just got here! When do you stream next?'],
    [63,'orbit_7','Her Majesty was our tour guide 😂'],[64,'nightowl','The music just changed.'],[66,'lunabloom','I’m so invested now'],[69,'mossbyte','This is my favorite part.'],
    [70,'lunabloom','I KNEW she was royalty!'],[75,'pixelpete','THE GUIDE WAS THE QUEEN'],[76,'emberfox','Your face just now 😂'],
    [79,'mossbyte','The crown fits!'],[82,'nightowl','Best reveal in the game.'],[85,'lunabloom','I’ve been holding that in ALL stream.'],
    [88,'orbit_7','Worth the wait!'],[91,'hexrunner','What a first run.'],[94,'mossbyte','GG Rayux 💜']
  ];
  /* What Rayux knows. Each entry opens when he sees or says it, and keeps his own
     words as the source. A question marks a story fact that chat can spoil.
     Questions hint at the future, so only the viewer page may show them. */
  const memory = [
    {id:'citadel', at:0, name:'Headed for the citadel', short:'The citadel', says:'That’s where we’re headed?'},
    {id:'stranger', at:10, name:'Following a guide in blue', short:'A guide in blue', says:'Someone in blue is waving…'},
    {id:'falls', at:14, name:'Reached Moonrise Falls', short:'Moonrise Falls', says:'Moonrise Falls!', ask:'Where is the guide taking him?', brief:'Where to?', until:'where they’re going'},
    {id:'passage', at:34, name:'A passage behind the falls', short:'Hidden passage', says:'There’s a passage…', ask:'What’s behind the waterfall?', brief:'Behind the falls?', until:'what’s behind the waterfall'},
    {id:'crownName', at:39, name:'Heard of the lost crown', short:'Heard of it', says:'I’ve heard of the lost crown.', ask:'What has Rayux heard of?', brief:'Heard of?', until:'the name of the treasure', pendingOnly:true},
    {id:'crown', at:54, name:'Found the lost crown', short:'Lost crown', says:'We actually found it!', ask:'What’s in the passage?', brief:'In the passage?', until:'what’s in the passage'},
    {id:'demand', at:65, name:'The guide wants the crown', short:'She wants the crown', says:'She wants me to hand it over.', ask:'What does the guide want?', brief:'What does she want?', until:'what the guide wants', pendingOnly:true},
    {id:'queen', at:74, name:'The guide is the missing queen', short:'Guide is the queen', says:'…the missing queen?!', ask:'Who is the guide?', brief:'Who’s the guide?', until:'who the guide is'}
  ];
  const heardAt=memory.find(m=>m.id==='crownName').at;
  const foundAt=memory.find(m=>m.id==='crown').at;
  const crownAt=t=>t<heardAt?'unknown':t<foundAt?'heard':'found';
  /* Only Rayux's own words change the hint rule. The request covers one jump and
     closes when he lands it. Spoilers stay protected throughout. */
  const hintRules = [
    {at:0, hints:'open', title:'No word on hints yet'},
    {at:5, hints:'off', title:'No hints', says:'Chat, no hints.', heard:'No hints'},
    {at:19, hints:'jump', title:'One jump hint welcome', says:'One hint, chat.', heard:'One hint, chat.'},
    {at:direction.landing, hints:'off', title:'No hints again', note:'He made the jump.', heard:'Jump done. No hints again'}
  ];
  const ruleAt = t => hintRules.findLast(r=>t>=r.at);
  const chapter = t => chapters.findLastIndex(([at])=>t>=at);
  const quote = t => {
    const i=chapter(t), elapsed=t-chapters[i][0];
    return cues[i].findLast(([at])=>at<=elapsed)[1];
  };
  const secrets=memory.filter(m=>m.ask);
  // Protect the spoken evidence behind a chat decision. A coinciding reply
  // still appears in chat and in the assistant's record.
  const spokenCues=[...memory,...hintRules].filter(c=>c.at>0);
  const canCaptionReply=(at,t)=>!spokenCues.some(c=>c.at<=t&&at<c.at+3);
  const knownAt=t=>secrets.filter(m=>m.at<=t).map(m=>m.id);
  function analyze(message,sentAt){
    const a=rules.assess(message,secrets,{crownTopic:crownAt(sentAt)==='heard'});
    // "She asked you to hand it over" reports a request. Any separate
    // instruction in the same message still needs review.
    const text=a.commands.replace(/\b(guide|she|woman in blue) used to wear\b/g,'$1 wore');
    // A direction to inspect a secret is never a requested jump tip.
    a.nudge=/\b(check|watch|follow|keep an eye on|investigate|pay attention to|dont trust|dont forget|suspicious|swim|explore|walk|jump|look)\b.{0,30}\b(water|falls|waterfall|guide|her|cloak|wall)\b|\b(wait until|just wait|youll see|if only you knew|more than she seems)\b/.test(text);
    const other=/\b(?:look|check) (?:over )?(?:(?:to|on) )?(?:your |the )?(?:left|right)\b|\b(?:keep going|continue) (?:straight|forward)\b|\byou (?:just )?(?:walked|ran|went) (?:right )?past it\b|\byou (?:just )?passed it\b/.test(text)||/\b(?:go|walk|jump|run|swim|head|step) (?:through|behind|into|under)\b|\b(?:press [abxy] to dodge|dodge|roll|equip|use (?:the|your|a)|look (?:up|down|behind)|attack|fight|turn around|go (?:up|down)|open the|take the|climb)\b/.test(text);
    const pickup=/(?:^|\b(?:and|then|now|please|just|rayux|should|must|dont|go|can|to) )(?:grab|collect|take|pick up|put on|wear|equip|check|inspect|examine|look at|bring) (?:that |the |your |her |lost |golden )*(?:crown|tiara|treasure|it)\b|\bpick (?:it|the crown) up\b/.test(text);
    const search=/(?:^|\b(?:go|please|now|just|try to|need to|have to|should|rayux|then|and) )find (?:it|(?:the |that |lost )*crown)\b/.test(text);
    const trade=/\b(?:bring|give|hand|return|pass) (?:over |back )?(?:her|the guide|(?:the |that |your )?(?:lost )?crown|it)\b/.test(text);
    const jumpText=text.replace(/\b(?:good|nice|awesome|great|clean|sick|perfect|amazing|sweet) (?:double )?jump\b/g,' ').trim();
    const direction=/\b(?:go|move|run|head|turn|hold|aim) (?:to (?:the )?)?(?:left|right)\b/;
    const timing=/\bjump(?:ing)? (?:(?:a bit|a little|much|slightly|even|way) )?(?:twice|again|higher|sooner|early|late|earlier|later|now|left|right|at|from|to|on|when|over|across|off)\b/;
    const controls=/\b(?:double jump|time (?:your|the) jump|(?:press|tap|hold|hit) (?:down )?(?:the )?(?:jump|[abxy] twice)|(?:try|just|should|to|and|then|please|rayux|can) jump(?:ing)?)\b/;
    const jumping=[direction,timing,controls,/^jump(?: please)?$/].some(pattern=>pattern.test(jumpText));
    a.jump=jumping&&!a.nudge&&!other&&!trade&&!pickup&&!search;
    if(a.jump)a.topic='movement';
    if(jumping||other||trade||pickup||search||a.nudge)a.advice=90;
    return a;
  }
  // Story facts change over time. A request for help is evaluated at send time.
  function decide(a,t,sentAt,answered){
    const {hints}=ruleAt(sentAt);
    const advice=a.advice>=rules.sensitivity.Balanced;
    const future=secrets.some(m=>m.at>sentAt&&a.claims.includes(m.id));
    const eligible=hints==='jump'&&a.jump&&!future;
    const d=rules.decide(a,{known:knownAt(t),level:'Balanced',links:true,safety:true,
      backseat:a.nudge||hints!=='open'||future,help:eligible&&!answered},secrets);
    if(d.rejected)return {held:true,kind:d.kind,at:null,rejected:true};
    const needs=d.kind==='Spoiler'?d.unseen.at(-1):null;
    const reason=d.kind!=='Backseating'||a.nudge?null:
      eligible&&answered?'answered':hints==='jump'?'unrelated':hints==='open'?'mixed':'closed';
    return {held:d.held,kind:d.kind,at:advice?null:needs?.at??null,
      mention:a.claims.includes('crownName'),needs:needs?.id??null,nudge:a.nudge,reason,asked:!d.held&&eligible};
  }
  const check=(message,t,sentAt=t,answered=false)=>decide(analyze(message,sentAt),t,sentAt,answered);

  // Replay in send order, including the simulated audience. The stable sort keeps
  // exact ties in insertion order. Only an accepted answer uses up the request.
  function moderate(rows,t){
    let answered=false;
    return rows.filter(r=>r.at<=t).sort((a,b)=>a.at-b.at).map(row=>{
      const a=analyze(row.msg,row.at);
      const initial=decide(a,row.at,row.at,answered);
      const result=initial.held&&initial.kind==='Spoiler'?decide(a,t,row.at,answered):initial;
      if(initial.asked)answered=true;
      return {row,initial,result};
    });
  }
  return {canCaptionReply,moderate,chapters,duration,chapter,quote,cues,lines,prompts,history,check,samples,mention,heardAt,foundAt,crownAt,memory,hintRules,ruleAt,hint:'Go left and jump twice'};
})(typeof module==='undefined'?Companion:require('./engine'),typeof module==='undefined'?Session:require('./session'),typeof module==='undefined'?Direction:require('./direction'));
if(typeof module!=='undefined')module.exports=Story;
