'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const Companion=require('./engine');
const Session=require('./session');

// Render the real templates and exercise state transitions independently of browser layout.
function fixture(storage={}){
  const nodes={},listeners={};
  const stub=()=>({classList:{toggle(){},remove(){}},setAttribute(){},focus(){},showModal(){},close(){},scrollIntoView(){},querySelector(){return null},addEventListener(){}});
  const env=vm.createContext({
    document:{getElementById:id=>nodes[id]??=stub(),querySelector:stub,querySelectorAll:()=>[],
      addEventListener:(k,cb)=>(listeners[k]??=[]).push(cb),body:stub()},
    window:stub(),location:{hash:'#companion'},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},
    matchMedia:()=>({matches:false}),setInterval(){},setTimeout(){},clearTimeout(){}
  });
  const run=script=>vm.runInContext(script,env);
  const src=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
  for(const [,script] of src('previous.html').matchAll(/<script src="([^"?]+)/g))run(src(script));
  function act(code){run('action('+JSON.stringify(code)+')')}
  function nav(page){env.location.hash='#'+page;run('frame()')}
  function save(kind,value){
    const target={id:'entry',dataset:{kind},querySelector:()=>({value})};
    listeners.submit.forEach(cb=>cb({target,preventDefault(){}}));
  }
  return {run,act,nav,nodes,save};
}
test('Public demo links reach Rayux and archived routes keep the original workspaces',()=>{
  const {run}=fixture();
  const routes={'':'case-study','case-study':'case-study',live:'stream',tour:'stream',
    stream:'stream',streamer:'stream',crown:'stream',companion:'live','original-tour':'tour'};
  for(const [hash,expected] of Object.entries(routes)){
    assert.equal(run('location.hash='+JSON.stringify('#'+hash)+';page()'),expected,hash);
  }
});
test('Five workspaces retain their navigation and the case study returns to the interactive demo',()=>{
  const {nodes,nav}=fixture();
  assert.match(nodes.main.innerHTML,/Play blind. Keep chat open/);
  for(const [id,label] of Object.entries({companion:'Recall a promise',memory:'Active memories',community:'Here tonight',moderation:'Decision preview',editorial:'Moments','case-study':'181'})){
    nav(id);assert.ok(nodes.main.innerHTML.includes(label));
    if(id==='case-study'){
      assert.match(nodes.top.innerHTML,/Interactive demo/);
      assert.match(nodes.main.innerHTML,/href="#stream">.*Try the simulation/);
      assert.match(nodes.main.innerHTML,/79 reached the model/);
    }else{
      assert.match(nodes.top.innerHTML,/Team/);assert.match(nodes.top.innerHTML,/Session protections/);
    }
  }
});
test('The promise, chat and follow-up agree across reloads',()=>{
  const storage={};const {nodes,act,nav}=fixture(storage);
  act('proof:luna');assert.ok(nodes.dialog.innerHTML.includes(Session.promise));
  assert.match(nodes.dialog.innerHTML,/free for co-op/);
  act('invited');nav('community');assert.match(nodes.main.innerHTML,/Invitation handled/);
  const back=fixture(storage);back.act('mode:promise');assert.match(back.nodes.main.innerHTML,/invite is handled/);
});
test('Voice samples require confirmation, and corrections retain the old words',()=>{
  const {act,run,nav,save,nodes}=fixture();nav('memory');
  act('resolve:no');assert.equal(run('run().memories.length'),3);
  act('resolve:yes');assert.equal(run('run().memories.length'),4);
  save('correct:0','Three bars');act('memo:0');
  assert.match(nodes.dialog.innerHTML,/Three bars/);assert.match(nodes.dialog.innerHTML,/two more bars/);
  act('archive:0');assert.equal(run('run().memories[0].hidden'),true);
  act('archive:0');assert.equal(run('run().memories[0].hidden'),false);
});
test('Discovery, correction, and playthrough isolation from the first screen',()=>{
  const {act,nodes}=fixture();
  assert.match(nodes.main.innerHTML,/Simulate discovery/);
  act('learn:passage');assert.match(nodes.main.innerHTML,/same message is now visible/);
  act('sample:0');assert.match(nodes.main.innerHTML,/still a secret/);
  act('run:1');act('sample:4');assert.match(nodes.main.innerHTML,/Spoiler hidden/);
  act('run:0');assert.match(nodes.main.innerHTML,/same message is now visible/);
  act('forget:passage');assert.match(nodes.main.innerHTML,/Spoiler hidden/);
});
test('Help covers movement only, excluding other advice and unknown facts',()=>{
  const r={...Companion.createRun(),...Session.extra(),help:true};
  assert.equal(Companion.review('Go left and jump twice',r).held,false);
  assert.equal(Companion.review('Use the jar',r).held,true);
  assert.equal(Companion.review('Jump to the hidden passage',r).kind,'Spoiler');
  assert.equal(Companion.review('https://example.com',r).kind,'Link');
  assert.equal(Companion.review('wow wow wow wow',r).kind,'Repetition');
});
test('Notices retain time-stamped evidence and clearing keeps history',()=>{
  const {act,nodes,run}=fixture();act('proof:audio');
  assert.equal((nodes.main.innerHTML.match(/class="excerpt"/g)||[]).length,4);
  act('clear:audio');assert.equal(run('sess().cleared[0]'),'audio');
  act('history');assert.match(nodes.dialog.innerHTML,/Check your mic/);
});
test('Follow status controls priority chat, and notes are escaped',()=>{
  const {act,nav,nodes,save}=fixture();
  act('filter:priority');assert.match(nodes.feed.innerHTML,/lunabloom/);
  nav('community');act('follow');save('note','<script>test</script>');
  assert.doesNotMatch(nodes.main.innerHTML,/<script>/);
  nav('companion');act('filter:priority');assert.doesNotMatch(nodes.feed.innerHTML,/lunabloom/);
});
test('Editorial time ranges, decisions, auto-advance and undo use one queue',()=>{
  const {act,nav,nodes,run}=fixture();nav('editorial');
  act('tab:words');assert.match(nodes.main.innerHTML,/Wait. Wait./);
  act('tab:reaction');assert.match(nodes.main.innerHTML,/Clip that last dodge/);
  act('trim:startLess');assert.equal(run('sess().moments[0].start'),1060);
  act('judge:keep');assert.equal(run('clip'),1);assert.match(nodes.main.innerHTML,/Kept for edit/);
  act('undo');assert.equal(run('clip'),0);assert.match(nodes.main.innerHTML,/4 remaining/);
  for(const m of Session.moments)assert.ok(m.start<=m.hero&&m.end>m.hero&&m.ids.every(k=>Session.events[k]));
});
test('Ask L&D uses the sample record and never guesses an unknown discovery',()=>{
  const {run,act,nodes}=fixture();act('ask:0');assert.match(nodes.dialog.innerHTML,/Invite Luna/);
  act('ask:4');assert.doesNotMatch(nodes.dialog.innerHTML,/hidden passage|queen/i);
  run('getAnswer("Unrelated question")');assert.match(nodes.dialog.innerHTML,/sample stream/);
});
test('Freeform test chat is escaped and excluded from persistent storage',()=>{
  const storage={};const {run,nodes}=fixture(storage);
  run("insert(['you','<script>untrusted</script>','user'])");
  assert.doesNotMatch(nodes.main.innerHTML,/<script>/);assert.doesNotMatch(JSON.stringify(storage),/untrusted/);
});
test('A corrected viewer promise follows the viewer across playthroughs',()=>{
  const {act,nav,save,run}=fixture();nav('memory');
  save('correct:0','Invite Luna after the next break.');
  act('learn:passage');act('run:1');
  assert.equal(run("run().memories.find(m=>m.id==='luna').text"),'Invite Luna after the next break.');
  assert.equal(run("run().known.includes('passage')"),false);
});
test('Three starting paths are visible and refer to one session',()=>{
  const {act,nodes}=fixture();
  assert.match(nodes.main.innerHTML,/Recall a promise/);
  assert.match(nodes.main.innerHTML,/Anti-spoiler chat/);
  assert.match(nodes.main.innerHTML,/Find a highlight/);
  assert.match(nodes.feed.innerHTML,/free for co-op/);
  act('mode:clip');assert.match(nodes.main.innerHTML,/00:17:58/);
  assert.match(nodes.main.innerHTML,/Review the moment/);
});

test('Hidden chat stays covered in filters, examples, profiles and discovery history',()=>{
  const {nodes,act,nav}=fixture();
  const hidden=/hidden passage|lost crown|missing queen|behind the waterfall/i;
  for(const k of ['all','held','priority','allowed']){
    act('filter:'+k);assert.doesNotMatch(nodes.feed.innerHTML,hidden);
  }
  assert.doesNotMatch(nodes.main.innerHTML,hidden);
  act('examples');assert.doesNotMatch(nodes.dialog.innerHTML,hidden);
  act('close');act('reveal');assert.match(nodes.dialog.innerHTML,/hidden passage/);
  act('close');nav('community');act('person:emberfox');
  assert.match(nodes.main.innerHTML,/Spoiler hidden/);assert.doesNotMatch(nodes.main.innerHTML,hidden);
  nav('memory');assert.doesNotMatch(nodes.main.innerHTML,hidden);
  act('learn:passage');act('forget:passage');assert.doesNotMatch(nodes.main.innerHTML,hidden);
});
test('Only the first chat line opens and corrections immediately protect it again',()=>{
  const {act,nodes}=fixture();
  act('learn:passage');
  assert.ok(nodes.feed.innerHTML.includes(Session.events[18][2]));
  assert.match(nodes.feed.innerHTML,/Spoiler hidden in your view/);
  assert.doesNotMatch(nodes.feed.innerHTML,/crown/i);
  act('forget:passage');
  assert.doesNotMatch(nodes.feed.innerHTML,/passage|crown/i);
  assert.equal(nodes.feed.innerHTML.match(/Spoiler hidden in your view/g).length,2);
});
test('Movement help only opens a requested tip and expires on finding the passage',()=>{
  const {act,nodes,run}=fixture();
  act('sample:5');assert.doesNotMatch(nodes.main.innerHTML+nodes.feed.innerHTML,/jump twice/i);
  act('help');assert.match(nodes.feed.innerHTML,/jump twice/);
  assert.doesNotMatch(nodes.feed.innerHTML,/hidden passage/i);
  act('sample:4');act('learn:passage');
  assert.equal(run('run().help'),false);
  assert.doesNotMatch(nodes.feed.innerHTML,/jump twice/i);
});
test('An unsupported question cannot turn a promise to Luna into one to Pete',()=>{
  const {run,act,nodes}=fixture();
  act('questions');assert.match(nodes.dialog.innerHTML,/Sample questions/);
  assert.equal(run("Session.answer('What did we promise Pete?',run(),sess())[1]"),null);
  for(const q of Session.queries)assert.ok(run(`Session.answer(${JSON.stringify(q)},run(),sess())[1]`));
});
test('The 60-second broadcast rechecks one line per run and preserves the next secret',()=>{
  const {nav,run,nodes,act}=fixture();
  act('learn:queen');const before=run('JSON.stringify(state)');
  nav('original-tour');assert.match(nodes.main.innerHTML,/Seek demo/);
  const at=t=>run(`Broadcast.sample(${t})`);
  const line=t=>at(t).chat.find(x=>x.primary);
  assert.equal(line(0),undefined);
  for(const t of [5,12,21,31,35.9]){
    assert.ok(line(t).hidden);assert.doesNotMatch(run(`tourFeed(Broadcast.sample(${t}))`),/hidden passage/);
  }
  for(const t of [21.5,26,36,41,56,60]){
    assert.equal(line(t).msg,Session.events[18][2]);assert.equal(line(t).hidden,false);
    if(t>=26)assert.ok(at(t).chat.some(x=>!x.primary&&x.hidden));
  }
  for(const t of [12,27,36])assert.ok(at(t).chat.some(x=>x.msg==='Go left and jump twice'&&!x.hidden));
  assert.equal(at(41).chat.at(-1).user,'lunabloom');
  assert.equal(at(50).preview[1],1077);
  assert.match(at(53).chat.at(-1).msg,/Clip that/);
  assert.match(run('narrate(Broadcast.sample(60))'),/Try it yourself/);
  assert.equal(run('JSON.stringify(state)'),before);
});
test('A URL with an undiscovered detail stays covered even when link review takes precedence',()=>{
  const {run,nodes}=fixture();
  run("insert(['you','https://example.com/spoiler the guide is the missing queen','user'])");
  assert.doesNotMatch(nodes.main.innerHTML+nodes.feed.innerHTML,/missing queen/);
  assert.match(nodes.main.innerHTML,/Spoiler hidden/);
});
test('Every chapter and clip has a rendered preview, including a separate original download',()=>{
  const {run,act,nav,nodes}=fixture();
  nav('original-tour');
  assert.equal(nodes.main.innerHTML.match(/data-do="jump:/g).length,6);
  for(let i=0;i<4;i++){
    nav('editorial');act('edit:'+i);
    assert.match(nodes.main.innerHTML,/canvas id="animation"/);
    assert.equal(nodes.main.innerHTML.includes('assets/bridge.mp4'),i===0);
    assert.equal(run('Emberfall.shot(moments[clip].start)[0]'),['bridge','bridge','camp','falls'][i]);
  }
});


test('An unsupported ending never appears in the inspector or gets a clear summary',()=>{
  const {run,nodes,save}=fixture();
  run("run().messages.push(['emberfox','The guide in blue dies','fox']); run().index=run().messages.length-1; refresh()");
  assert.doesNotMatch(nodes.feed.innerHTML,/guide in blue dies/i);
  const decision=run('inspector()');
  assert.match(decision,/Message hidden/);
  assert.doesNotMatch(decision,/guide in blue dies|Reveal message|Simulate discovery/i);
  save('catchup','The guide in blue dies');
  assert.match(nodes.dialog.innerHTML,/Message hidden/);
  assert.doesNotMatch(nodes.dialog.innerHTML,/No unknown facts|guide in blue dies/i);
});
