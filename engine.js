/* An intentionally small, deterministic teaching model for the portfolio.
 * It only understands the fictional examples below. No chat leaves the page.
 */
const Companion = (() => {
  'use strict';

  const safety=typeof module==='undefined'?ChatSafety:require('./safety');
  const dialogue=typeof module==='undefined'?Dialogue:require('./dialogue');
  const facts = [
    {id: 'falls', name: 'Moonrise Falls', label: 'the waterfall', type: 'Landmark',
      detail: 'The streamer has reached the waterfall below the citadel.'},
    {id: 'passage', name: 'Hidden passage', label: 'the passage', type: 'Location',
      detail: 'There is a hidden passage behind the waterfall.'},
    {id: 'crown', name: 'The lost crown', label: 'the crown', type: 'Treasure',
      detail: 'The lost crown is inside the passage.'},
    {id: 'queen', name: 'The queen’s identity', label: 'the queen’s identity', type: 'Story',
      detail: 'The guide is the missing queen.'}
  ];
  const sensitivity = {Relaxed: 80, Balanced: 60, Strict: 35};
  const guide = [
    ['mossbyte', 'The lighting here is unreal', 'frog'],
    ['orbit_7', 'That castle looks so far away', 'ghost'],
    ['lunabloom', 'You made it to Moonrise Falls!', 'bunny'],
    ['hexrunner', 'Go left and jump twice', 'robot'],
    ['pixelpete', 'First playthrough is always the best', 'bear'],
    ['nightowl', 'I could listen to this all day', 'owl'],
    ['emberfox', 'There’s a hidden passage behind the waterfall.', 'fox']
  ];
  const examples = [
    ['orbit_7', 'The lost crown is inside the passage.', 'ghost'],
    ['lunabloom', 'The guide is the missing queen!', 'bunny'],
    ['nightowl', 'Maybe try looking up?', 'owl'],
    ['mossbyte', 'You’ve got this!', 'frog']
  ];
  function createRun() {
    return {known: ['falls'], log: [], level: 'Balanced', help: false, messages: guide.map(m => [...m]), index: guide.length-1};
  }

  // Annotate independently of the streamer's settings. Scores are illustrative.
  function assess(text, discoveries=facts, context) {
    const {plot,commands,unconfirmed,...found}=dialogue.read(text,context);
    // The earlier, manual companion has only four discoveries.
    if(found.demand && discoveries===facts)found.queen=true;
    // A name can be familiar before the item is found. The manual companion
    // has no such checkpoint and continues to protect the entire subject.
    if(found.crownName&&discoveries.some(f=>f.id==='crownName'))found.crown=false;
    const claims=discoveries.filter(f=>found[f.id]).map(f=>f.id);
    const t=plot.replace(/\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|\d+(?:st|nd|rd|th)|last|great|good|nice|another|one more) try\b|\bmaybe (next|last) (stream|time|week)\b/g,'');
    const direct = /\b(go (left|right|up|down)|jump twice|press [abxy]|you (need|have) to|use the|turn (left|right))\b/.test(t);
    const hint = /\b(maybe|try|look (up|down|behind)|hint|you should)\b/.test(t);
    const topic = /\b(jump|climb|look(ing)? up|ledge|crossing|move(ment)?)\b/.test(t) ? 'movement' : 'other';
    const link = /https?:\/\/|www\./i.test(text.normalize("NFKC"));
    const spam = /(\b\w+\b)(?:\s+\1){3,}/.test(t);
    return {claims, commands, unconfirmed, topic, link, spam, blocked:safety.classify(text), advice: direct ? 90 : hint ? 65 : /\b(consider|what if|wonder if)\b/.test(t) ? 40 : 0};
  }

  function decide({claims, advice,topic,link,spam,blocked,unconfirmed}, run, discoveries=facts) {
    if(blocked)return {held:true,kind:blocked,rejected:true};
    if(unconfirmed)return {held:true,kind:'Unconfirmed'};
    const unseen = discoveries.filter(f => claims.includes(f.id) && !run.known.includes(f.id));
    if ((link && run.links) || (spam && run.safety)) return {held:true,kind:link && run.links?'Link':'Repetition'};
    if (unseen.length && run.spoilers!==false) return {held: true, kind: 'Spoiler', fact: unseen[0], unseen};
    if (run.backseat!==false && !(run.help && topic==='movement') && advice >= sensitivity[run.level]) return {held: true, kind: 'Backseating'};
    if (unseen.length) return {held:false,kind:'Unprotected'};
    if (claims.length) return {held: false, kind: 'Discovered', fact: discoveries.slice().reverse().find(f => claims.includes(f.id))};
    return {held: false, kind: advice ? 'Advice' : 'Chat'};
  }

  function review(text, run) {
    const analysis = assess(text);
    return {...analysis, ...decide(analysis, run)};
  }

  function change(run, id, known, source) {
    if (!facts.some(f => f.id === id) || run.known.includes(id) === known) return false;
    run.known = known ? [...run.known, id] : run.known.filter(k => k !== id);
    run.log.unshift({id, known, source});
    run.log = run.log.slice(0, 40);
    return true;
  }
  return {facts, sensitivity, examples, createRun, assess, decide, review, change, screen:safety.classify};
})();
if (typeof module !== 'undefined') module.exports = Companion;
