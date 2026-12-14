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
    window:stub(),location:{hash:'#live'},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},
    matchMedia:()=>({matches:false}),setInterval(){},setTimeout(){},clearTimeout(){}
  });
  const run=script=>vm.runInContext(script,env);
  const src=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
  for(const [,script] of src('index.html').matchAll(/<script src="([^"?]+)/g))run(src(script));
  function act(code){run('action('+JSON.stringify(code)+')')}
  function nav(page){env.location.hash='#'+page;run('frame()')}
  function save(kind,value){
    const target={id:'entry',dataset:{kind},querySelector:()=>({value})};
    listeners.submit.forEach(cb=>cb({target,preventDefault(){}}));
  }
  return {run,act,nav,nodes,save};
}
test('Five workspaces and the case study render with persistent navigation',()=>{
  const {nodes,nav}=fixture();
  assert.match(nodes.main.innerHTML,/Your stream has a memory/);
  for(const [id,label] of Object.entries({live:'Recall a promise',memory:'Active memories',community:'Here tonight',moderation:'Decision preview',editorial:'Moments','case-study':'181'})){
    nav(id);assert.ok(nodes.main.innerHTML.includes(label));
    assert.match(nodes.top.innerHTML,/Team/);assert.match(nodes.top.innerHTML,/Session protections/);
  }
});
test('The promise, chat and follow-up agree across reloads',()=>{
  const storage={};const {nodes,act,nav}=fixture(storage);
  act('proof:luna');assert.ok(nodes.dialog.innerHTML.includes(Session.promise));
  assert.match(nodes.dialog.innerHTML,/free for co-op/);
  act('invited');nav('community');assert.match(nodes.main.innerHTML,/Invitation handled/);
  assert.match(fixture(storage).nodes.main.innerHTML,/invite is handled/);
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
  act('mode:discovery');assert.match(nodes.main.innerHTML,/Mark as discovered/);
  act('learn:passage');assert.match(nodes.main.innerHTML,/already knows/);
  act('sample:0');assert.match(nodes.main.innerHTML,/crown is still/);
  act('run:1');act('sample:4');assert.match(nodes.main.innerHTML,/hasn’t found/);
  act('run:0');assert.match(nodes.main.innerHTML,/already knows/);
  act('forget:passage');assert.match(nodes.main.innerHTML,/hasn’t found/);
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
  nav('live');act('filter:priority');assert.doesNotMatch(nodes.feed.innerHTML,/lunabloom/);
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
  assert.match(nodes.main.innerHTML,/Test a spoiler/);
  assert.match(nodes.main.innerHTML,/Find a highlight/);
  assert.match(nodes.feed.innerHTML,/free for co-op/);
  act('mode:clip');assert.match(nodes.main.innerHTML,/00:17:58/);
  assert.match(nodes.main.innerHTML,/Review the moment/);
});
