'use strict';
/* Local, deterministic English sample-channel policy. No moderation service
   receives the text. Only return a classification, never a matched excerpt. */
const ChatSafety=(()=>{
  const lookalikes={
    '0':'o','1':'i','2':'z','3':'e','4':'a','5':'s','7':'t','8':'b','9':'g',
    '$':'s','@':'a','!':'i','|':'i','+':'t',
    'а':'a','е':'e','і':'i','о':'o','с':'c','х':'x','р':'p','ѕ':'s','к':'k','υ':'u','α':'a','ο':'o'
  };
  // Match whole words. Only the word being checked is joined across
  // separators, so ordinary sentences don't lose their word boundaries.
  function terms(words){
    const flexible=words.split(' ').map(word=>[...word].map(l=>l+'+').join(' *'));
    return new RegExp('\\b(?:'+flexible.join('|')+')\\b');
  }
  const profanity=terms('fuck fucks fucked fucker fuckers fucking fuckin fuckoff fuckyou fucku fuckface fuckwit fuckhead motherfucker motherfuckers motherfucking motherfuckin mfkr mofo fuk fuking fuq fck fkoff fkin fking feck shit shitty shitting bullshit horseshit dipshit shithead jackass ass asshole assholes asshat dumbass smartass dumbfuck arse arsehole bitch bitches bitching biatch bastard bastards cunt cunts twat wanker douche douchebag cocksucker cock dick dickhead prick pussy whore slut skank piss pissed pissing goddamn damn damned dammit damnit crap stfu gtfo wtf');
  const slur=terms('nigger nigga niggers niggas faggot faggots fag fags retard retarded chink kike spic dyke');
  const maskedRoot=/\b(?:(?:mother|dumb)?f(?:[u*#%@$][c*#%]?[k*#%]|[u*#%@$][c*#%]|[*#%]{2,})(?:ing|in|er|ers|ed|s|off|you|head|face)?|sh[*#%]+t(?:ty|ting|head)?|b[*#%]+tch(?:es)?|a[*#%]{2,}(?:hole)?)(?=\W|$)/;
  const censored=/\b(?:f[*#%]+(?:c?k|ing|er|in)|fu[*#%]+k?|fuc[*#%]+|sh[*#%]+t|b[*#%]+tch|a[*#%]{2,}(?:hole)?|d[*#%]+ck|c[*#%]+nt)\b/i;
  const threat=/\b(?:k *y *s|go (?:and )?(?:die|unalive yourself|jump off (?:a |the )?(?:bridge|cliff))|(?:kill|hang|hurt|end) (?:yourself|urself|your self|ur self|yourselves)|end your life|(?:ill|i will|im gonna|i am gonna|gonna|imma|im going to|i am going to|i want to|i wanna|let s|lets) (?:kill|hurt|doxx?|swat|shoot|murder|stab) (?:you|u|rayux|the streamer)|(?:you|u|rayux) (?:should|deserve to) die|hope (?:you|u|rayux|the streamer) dies?)\b/;
  const targets='(?:you|u|ur|youre|rayux|(?:this |the )?streamer|he|she)';
  const labels='(?:idiot|moron|loser|pos|scumbag|piece of garbage|imbecile|clown|scum|garbage|trash|pathetic|worthless|useless|stupid|dumb|ugly|disgusting|terrible|horrible|a joke|the worst|a piece of trash|a waste of space|a waste of oxygen|a failure|brain dead|braindead|an embarrassment|a disgrace)';
  const address=new RegExp('\\b'+targets+' (?:(?:are|r|is|re|s|look|play like|act like|really|so|just|literally|actually|absolute|absolutely|such|a|an|total|complete|pure|freaking|very|pretty|utter|the|too|most|biggest) ){0,7}(?:suck(?:s|ing)?|'+labels+')\\b');
  const insult=/\b(?:shut (?:the hell )?up|go to hell|(?:go )?screw (?:you|yourself|u|rayux)|suck (?:it|my)|eat a bag of|(?:^|rayux |streamer )get (?:a life|lost)(?: rayux| streamer|$)|wish you were dead|worst streamer|(?:stupid|dumb|trash|garbage|idiotic|ugly|incompetent|pathetic) (?:streamer|rayux|player|idiot|moron|loser)|(?:i )?hate (?:you|u|rayux)(?: so much)?(?: rayux)?$|(?:idiot|moron|loser|trash) (?:you|rayux|streamer))\b|^(?:idiot|moron|loser|youre bad|trash|dumb|ugly|stupid|clown|you suck|go away)$/;
  function classify(value){
    const raw=String(value).normalize('NFKD').toLowerCase().replace(/[\p{M}\p{Cf}]/gu,'').replace(/['’]/g,'');
    const clean=s=>s.replace(/[^a-z]+/g,' ').trim();
    const plain=clean(raw);
    // Preserve punctuation as a boundary on one pass and interpret common
    // substitutions on the other. A trailing exclamation is still punctuation.
    const mapped=clean(raw.replace(/!+(?=\s|$)/g,' ').replace(/[012345789$@!|+аеіосхрѕκυαο]/g,c=>lookalikes[c]));
    const masked=raw.replace(/[^a-z*#%@$]+/g,' ');
    if(maskedRoot.test(masked)||/\bf\W+u\b(?:\W+(?:rayux|streamer))?(?:$|\W)/.test(raw))return 'Profanity';
    if(raw.includes('🖕')||censored.test(raw)||/\b(?:f[*#%]{2,}|fu(?:c)?[*#%]+|a[*#%]{2})(?:\s|$)/.test(raw))return 'Profanity';
    // A second sentence (including a spoiler) cannot turn a rejected
    // standalone attack into a comment eligible for a later release.
    const sentences=raw.split(/[.!?;\n]+/).map(clean);
    for(const words of new Set([plain,mapped,...sentences])){
      if(!words)continue;
      const reduced=words.replace(/([a-z])\1{2,}/g,'$1$1');
      const short=words.replace(/([a-z])\1+/g,'$1');
      if(threat.test(words)||threat.test(reduced))return 'Threat';
      if(slur.test(words)||profanity.test(words))return 'Profanity';
      if(address.test(words)||insult.test(words)||address.test(reduced)||insult.test(reduced)||address.test(short)||insult.test(short))return 'Harassment';
    }
    return null;
  }
  return {classify};
})();
if(typeof module!=='undefined')module.exports=ChatSafety;
