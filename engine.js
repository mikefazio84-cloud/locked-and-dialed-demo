/* An intentionally small, deterministic teaching model for the portfolio.
 * It only understands the fictional examples below. No chat leaves the page.
 */
const Companion = (() => {
  'use strict';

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
  function assess(text) {
    const t = text.toLowerCase().replace(/[’']/g, '');
    const claims = [];
    if (/\b(moonrise falls|waterfalls?)\b/.test(t)) claims.push('falls');
    const waterRoute = /\b(?:way|path|route|tunnel|door|entrance|passage|go|walk|jump|step|run)\s+(?:through|behind|beyond)\s+(?:the |a )?(?:curtain of water|wall of water|water curtain|waterfalls?|falls)\b/.test(t);
    if (waterRoute || /\b(passages?|tunnels?|caves?|secret doors?|hidden paths?|behind (the )?(waterfall|falls))\b/.test(t)) claims.push('passage');
    if (/\bcrown\b/.test(t)) claims.push('crown');
    // Exclude explicit band references without suppressing a second story reference.
    const story = t.replace(/\b(?:the )?(?:rock )?band queen\b/g, '');
    if (/\bqueen\b/.test(story)) claims.push('queen');
    const direct = /\b(go (left|right|up|down)|jump twice|press [abxy]|you (need|have) to|use the|turn (left|right))\b/.test(t);
    const hint = /\b(maybe|try|look (up|down|behind)|hint|you should)\b/.test(t);
    const topic = /\b(jump|climb|look(ing)? up|ledge|crossing|move(ment)?)\b/.test(t) ? 'movement' : 'other';
    const link = /https?:\/\/|www\./.test(t);
    const spam = /(\b\w+\b)(?:\s+\1){3,}/.test(t);
    return {claims, topic, link, spam, advice: direct ? 90 : hint ? 65 : /\b(consider|what if|wonder if)\b/.test(t) ? 40 : 0};
  }

  function decide({claims, advice,topic,link,spam}, run) {
    const unseen = facts.filter(f => claims.includes(f.id) && !run.known.includes(f.id));
    if ((link && run.links) || (spam && run.safety)) return {held:true,kind:link && run.links?'Link':'Repetition'};
    if (unseen.length && run.spoilers!==false) return {held: true, kind: 'Spoiler', fact: unseen[0], unseen};
    if (run.backseat!==false && !(run.help && topic==='movement') && advice >= sensitivity[run.level]) return {held: true, kind: 'Backseating'};
    if (unseen.length) return {held:false,kind:'Unprotected'};
    if (claims.length) return {held: false, kind: 'Discovered', fact: facts.slice().reverse().find(f => claims.includes(f.id))};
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
  return {facts, sensitivity, examples, createRun, assess, decide, review, change};
})();
if (typeof module !== 'undefined') module.exports = Companion;
