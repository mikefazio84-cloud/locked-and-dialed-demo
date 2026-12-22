'use strict';
/* English phrases for Emberfall's scripted story. Check facts independently.
   Removing a harmless phrase must leave the rest of the message intact. */
const Dialogue=(()=>{
  const character=String.raw`\b(?:guide|(?:woman|lady|girl|one) in (?:blue|azure)|blue cloak|she|her|queen|princess|companion|stranger|he)(?:s|ll|d)?\b`;
  // Keep looking across a short clause ("the guide in blue ... who dies").
  // A switch to the chatter's own experience breaks the association.
  const intervening=String.raw`(?: (?!i\b|im\b|we\b|my\b|our\b)[a-z0-9]+){0,10} `;
  const outcome=String.raw`(?:dies?|died|dying|dead|killed|murdered|executed|sacrifices?|betray(?:s|ed|ing)?|backstabs?|stabs? you in the back|turns? (?:on|against) you|double crosses?|a traitor|the villain|the final boss|survives?|doesnt make it|evil)\b`;
  const fate=new RegExp(character+intervening+outcome);
  const otherFate=/\b(?:death|betrayal|fate|murder|execution) of (?:the |your )?(?:guide|queen|woman in blue)\b|\b(?:guides|queens|her|his) (?:death|betrayal|fate|execution|funeral|demise)\b|\b(?:kills?|murder(?:s|ed)?|lose|betray(?:s|ed)?) (?:the |your )?(?:guide|queen|woman in blue|her|him)\b|\b(?:guide|queen|she) (?:will )?(?:not |doesnt |wont )?makes? it (?:out|to the end)\b/;
  const band=/\b(?:(?:the |my |our )?(?:favou?rite |fave? |best )?(?:rock )?band (?:is |called |named )?queen|queen(?:s| (?:is|was)) (?:my |our |the |a |an )?(?:all time )?(?:favou?rite |fave? |best |great |awesome |amazing |legendary )?(?:rock )?band|(?:listening to|listen to|songs? by) queen|queen (?:the (?:rock )?band|songs?|albums?|fans?))\b/g;
  const retrospect=/\b(?:i |we )?told (?:you|ya|u) to (?:watch|keep an eye on|pay attention to) (?:her|(?:the |your )?guide)\b/g;
  const request=new RegExp(character+String.raw` (?:(?:in blue|in azure|is|was|really|just|clearly|now|still|only|going to|will|gonna) ){0,4}(?:wants?|wanted|ask(?:s|ed|ing)?|demands?|needs?|requests?|wants? back|tells?|told) (?:(?:me|you|him|rayux|us) )?(?:(?:to|for) )?(?:(?:hand|give|return|pass|take|have|get)(?: over| back)? )?(?:her )?(?:(?:the|that|this|your|lost|golden|my|his) ){0,3}(?:crown|it)\b`);
  const ownership=/\b(?:crowns? (?:rightful |true |real |actual |original |previous |first )?owner|(?:she|guide|woman in blue|lady in blue)(?:s| is| was| used to be) (?:(?:actually|really|still|once|originally) )?(?:its|the) (?:rightful |true |real |original |previous |first )?owner)\b|\b(?:owns?|wears?|wearing|wore|gets? back|owner of) (?:the |that |a |her |lost )*crown\b|\b(?:she|guide|woman in blue) (?:(?:really|actually|rightfully) )?(?:owns|wears|wore|gets back) (?:it|that|this)\b|\b(?:her|guides) (?:lost |own )*crown\b|\b(?:crown|throne|it|that|this)(?:s| (?:(?:once|originally|previously|actually|really) )?(?:is|was|used to be|has been|had been)) (?:(?:actually|really|rightfully|once|originally|previously|always) )*(?:hers|(?:the|your|our) guides|her own|the woman in blues)\b|\b(?:crown|throne|it|that|this) (?:(?:actually|really|rightfully|once|originally|previously|always|still|used to|has|had) )*(?:belong|belongs|belonged) to (?:her|(?:the|your|our) guide|the woman in blue)\b|\b(?:crown|throne|it|that|this) (?:is |was |goes )?(?:on |onto )(?:her|(?:the |your )?guides?(?: head)?|the woman in blue)\b/;
  // Ownership is a later fact even when someone describes the past.
  const previousOwner=/\b(?:guide|woman in blue|lady in blue|she) (?:(?:was|is|the|one|who|that|once|originally|previously|used to|actually|really|has|had) )*(?:lost|owned|wear|wore|wearing|owned by) (?:a |that |the |this |lost |very |same )*(?:crown|tiara|diadem|it)\b|\b(?:crown|tiara|diadem) (?:that |which )?(?:she|your guide|the guide) (?:once |used to |originally )?(?:wear|wore|lost|owned)\b|\b(?:crown|tiara|diadem) (?:was |is |goes |went |went back |goes back |returns )?(?:originally |once |previously )?(?:owned by |worn by |back to |to )(?:her|the guide|your guide|the woman in blue)\b/;
  // A clue can name the wearer without using the word "queen".
  const wearer=/\b(?:she|shes|guide|woman in blue|lady in blue) (?:(?:is|was|the|one|who|that|used to|once|originally|really|actually|always|has|had|first|last) )*(?:wore|wear|wears|worn|owned|owns|lost) (?:it|that|this|the (?:lost )?crown)\b|\b(?:crown|tiara|diadem|it|that|this)(?:s| (?:(?:used to|once|originally|actually|always|previously|really|is|was|had|has) )*(?:sat|sit|sits|rested|rest|rests|been|be|belonged|belongs|went|goes|placed|put|perched|sitting|resting|once|originally|previously)) (?:right )?(?:atop|on|upon) (?:top of )?(?:her|(?:(?:the|your|our) )?(?:guides|woman in blues|lady in blues)) (?:head|hair|brow)\b/;
  const formerRuler=/\b(?:she|guide|woman in blue) (?:(?:once|originally|previously|used to|actually|is|was|be|the one|who) )*(?:rule[ds]?|in charge of|govern(?:ed|s)?|reign(?:ed|s)? over|ran|runs?) (?:this |that |the |our |whole |entire )*(?:place|land|city|world|castle|realm|kingdom|empire)\b/;
  const identity=/\b(?:q *u *e *e *n(?:s)?|royal(?:ty)?|monarch|majesty|empress|princess|ruler|rightful heir|her (?:own )?(?:throne|castle|kingdom)|blue cloak is missing|the throne|lost heir|sovereign|of royal blood|no commoner)\b|\b(?:guide|blue cloak|(?:woman|lady|girl|one) in blue|she|her)(?:s)?\b.{0,42}\b(?:throne|identity|reveal|(?:in|wearing) (?:a )?disguise|disguised|is missing|isnt who|is hiding|has a secret|rules|reigns|is sus|looks sus|the one they(?:re| are) (?:looking|searching) for|not who (?:she|you)|(?:runs?|owns?|rules?|reigns? over|governs?|controls?) (?:the |this |that |her |entire |whole )*(?:kingdom|realm|castle|palace|citadel|throne|land|empire))\b/;
  // Recognize a mention only if it accounts for the whole line. A location,
  // instruction, visual detail or second sentence must face the full checks.
  const subject=String.raw`(?:(?:a|the|that|this) )?(?:lost )?crown`;
  const mention=new RegExp('^(?:(?:oh|ooh|ah|yeah|wait|hey|wow|lol|rayux|chat) )?(?:'+[
    '(?:(?:i|we|ive|weve) )?(?:(?:have|had) )?(?:never|havent|hadnt|not) (?:even )?heard (?:of|about) '+subject+'(?: before| either| until now)?',
    '(?:i|ive|we|weve|have you|has he|has rayux) (?:just |ever )?read about '+subject+'(?: before)?',
    '(?:where is|wheres|where was) '+subject+' (?:again|anyway|though)',
    '(?:heard (?:of|about)|ever heard of|did (?:you|he|rayux) (?:ever )?hear (?:of|about)) '+subject+'(?: too| before| as well)?',
    '(?:where is|wheres|what is|whats|who mentioned|does anyone know about|do you know about) '+subject,
    subject+' (?:sounds|seems) (?:really |so |pretty )?(?:cool|interesting|familiar|awesome)',
    '(?:i|ive) heard of '+subject+' (?:but )?(?:no idea where it is|where is it|i dont know where it is)',
    subject+'(?: huh| eh| right| lol| rings a bell| where is it)?',
    '(?:i|ive|we|weve|you|youve|he|hes|rayux|chat) (?:also |already |just )?(?:(?:have |has |had )?heard (?:about|of)|mentioned|said|remember|remembered|know about) '+subject+'(?: too| before| as well)?',
    '(?:have you|has he|has rayux|anyone|anybody|who else has) heard (?:about|of) '+subject+'(?: too| before)?',
    '(?:did (?:you|he|rayux) (?:just )?(?:say|mention)|you mean|what about|what|i love|i like) '+subject,
    subject+' (?:i|ive|we|weve) (?:have )?heard (?:of|about) (?:it|that)(?: too| before)?'
  ].join('|')+')$');
  // While Rayux is wondering where the crown is, chat can answer without
  // naming it. Interpret short replies against the subject at send time.
  const distance=String.raw`(?:(?:right|just|actually|literally|hidden|sitting|over|deeper|deep|further|farther|somewhere|far|a bit|a little|way) )*`;
  const landmark=String.raw`(?:the |that |this |a )?(?:(?:very|same|hidden|secret|long|dark|exact) )*`;
  const route=String.raw`(?:passage(?:way)?|tunnel|cave|cavern)`;
  const within=String.raw`(?:in|inside|inside of|down|along|through|at the (?:far )?end of|at the back of)`;
  const place=distance+String.raw`(?:(?:${within}|on|at|behind|under|beyond|past) ${landmark}(?:${route}|hallway|hall|pedestal|altar|plinth|room|door|falls|waterfall|water|there|here)|here|there|up ahead|ahead|in front of you|behind you)\b`;
  const locator=String.raw`\b(?:its|it is|it was|itll be|find it|see it|youll get it|it should be|is it|isnt it|was it|wasnt it|could it be|might it be|would it be|is that|isnt that) `;
  const locationReply=new RegExp(String.raw`(?:${locator}|\b(?:thats|that is) |^(?:(?:hey |lol |rayux |bro )*)(?!(?:here|there)\b))`+place);
  const namedHidingPlace=new RegExp(locator+distance+within+' '+landmark+route+'\\b');
  function read(message,{crownTopic=false}={}){
    const text=message.normalize('NFKC').toLowerCase().replace(/👑/gu,' crown ').replace(/👸/gu,' queen ')
      .replace(/[’'\p{Cf}]/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
    // Exclude explicit off-topic references locally. A second story phrase
    // in the same line is still checked.
    const media=/\b(?:(?:the )?crown on netflix|netflix(?:s)? (?:series )?(?:the )?crown|passage of (?:music|poetry|text)|passage (?:is (?:my favou?rite|the best) part )?(?:of|from|in) (?:the |this |that |a )?(?:book|novel|poem))\b/g;
    const story=text.replace(band,' ').replace(media,' ').replace(/\broyal pain\b/g,' ').replace(/\broyal (?=blue\b)/g,'')
      .replace(/\b(?:lady|girl|woman|one) in (?:the )?(?:blue|azure)(?: cloak)?\b/g,'woman in blue');
    const plot=story.replace(retrospect,' ');
    const unconfirmed=fate.test(story)||otherFate.test(story);
    const commands=plot.replace(request,' ');
    const demand=commands!==plot||/\b(?:crown|it|that)(?:s| is| was)? (?:what |that )?(?:the guide|your guide|she) (?:really )?(?:wants?|wanted|asked for|is asking for)\b/.test(plot);
    const domain=/\b(?:kingdom|castle|palace|citadel|realm|throne|empire)(?:s| (?:is|was)) (?:(?:actually|really|rightfully) )?(?:hers|her own|the guides|your guides)\b|\b(?:kingdom|castle|palace|citadel|realm|throne|empire) (?:belongs? to|is owned by) (?:her|the guide|your guide|the woman in blue)\b|\b(?:she|her|guide|woman in blue)(?:s| is| was)? (?:actually |really |the |rightful |true )*(?:owner|head|leader|ruler|heir) of (?:the |that |this |her |entire |whole )*(?:castle|kingdom|citadel|palace|realm|throne|empire|crown)\b|\b(?:her|guides) (?:own )?(?:castle|kingdom|palace|throne|realm|empire)\b/.test(plot);
    const queen=identity.test(plot)||ownership.test(plot)||previousOwner.test(plot)||wearer.test(plot)||formerRuler.test(plot)||story!==plot||domain;
    // The water is visible in the opening frame. Its name and the route
    // through it are separate discoveries, even in a sentence full of praise.
    const falls=/\b(?:moonrise|moon rise)(?: (?:falls|water ?falls?|cascade))?\b/.test(plot);
    const entrance=/\b(?:go|walk|run|jump|swim|move|step|enter|head|get|pass|slip|climb) (?:(?:right|straight|directly|actually|even|just) )*(?:in|into|through|inside) (?:the |this |that |those )?(?:water ?falls?|falls|cascade)\b|\b(?:door|doorway|entrance|opening|gap|path|hidden room) (?:is )?(?:in|by|behind|under) (?:the |that |this )?(?:water|falls|water ?falls?)\b|\b(?:water ?falls?|falls) (?:is |are |looks? )(?:actually |really |just )?(?:hollow|an illusion|an entrance|a way in|a way through|a fake wall|passable|a shortcut)\b/.test(plot);
    const passage=entrance||/\b(?:theres|there is|theres a lot|there is a lot) more to (?:the |that |this )?(?:falls|waterfall)\b/.test(plot)
      ||/\b(?:waterfall|falls|water) (?:isnt|is not|aint) (?:just |only )?(?:decoration|decorative|scenery|for show|for decoration|there for show)\b/.test(plot)
      ||/\b(?:passageways?|passages?|tunnels?|caves?|hidden portals?|doorways?|grotto|cavern|secret doors?|hidden paths?)\b/.test(plot)
      ||/\b(?:behind|beneath|past|under|through|beyond|inside|back of|other side of|into)\b.{0,38}\b(?:falls|water ?falls?|water|cascade)\b/.test(plot)
      ||/\b(?:hidden|secret) (?:shortcut|route|entrance|doorway|room|way|opening|hall|gate|corridor)\b/.test(plot)
      ||/\b(?:falls|water ?falls?|water|cascade)\b.{0,34}\b(?:shortcut|portal|opening|entrance|doors?|corridor|gateway|hides|opens|parts|is hiding|isnt (?:solid|a wall|a barrier)|is not (?:solid|a wall|a barrier)|has a secret|has an? (?:path|way|room)|looks (?:(?:pretty|really|very|kinda) )?(?:suspicious|sus|odd|weird|fake)|is (?:fake|suspicious)|conceals|behind it)\b/.test(plot);
    const crown=namedHidingPlace.test(plot)||(crownTopic&&locationReply.test(plot))||/\b(?:crowns?|tiara|diadem|headpiece|treasure|golden circlet)\b/.test(plot);
    const crownName=crown&&!message.includes('👑')&&mention.test(text);
    return {plot,commands,falls,passage,crown,crownName,demand,queen,unconfirmed};
  }
  return {read};
})();
if(typeof module!=='undefined')module.exports=Dialogue;
