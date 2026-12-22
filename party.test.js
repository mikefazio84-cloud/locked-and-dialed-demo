'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const Story=require('./story');
const Party=require('./party');
const crowd=Story.lines.map(([at,user,msg])=>({at,user,msg}));
const guest=(msg,at=8)=>({at,user:'you',msg});
function snapshot(t,extra=[],viewer=true,base=crowd){
  const decisions=Story.moderate([...base,...extra],t);
  const rows=decisions.map(d=>{
    const row=Party.project(d,t);
    if(viewer&&d.result.at!=null)row.opens=d.result.needs;
    return row;
  });
  return Party.group(rows,t,viewer,Story.memory);
}
const read=({items})=>items.flatMap(item=>item.row?[item.row]:item.party.rows);
const releases=[34,54,74];
test('Viewer shortcut follows the actual scripted releases',()=>{
  assert.deepEqual(Party.schedule(Story),releases);
  assert.deepEqual(releases.map(t=>t-Party.lead),[30,50,70]);
  assert.equal(read(snapshot(94)).length,crowd.length);
});
for(const [index,t] of releases.entries()){
  const visitor=guest(Story.samples[index]);
  test('Saved chat opens together on both sides at '+t,()=>{
    const watch=now=>snapshot(now,[visitor]);
    const host=now=>snapshot(now,[visitor],false);
    assert.equal(watch(t-Party.lead-.01).current,undefined);
    const ready=watch(t-Party.lead).current;
    assert.equal(ready.waiting,true);
    assert.equal(ready.rows.length,4);
    assert.equal(new Set(ready.rows.map(r=>r.user)).size,4);
    assert(ready.rows.every(r=>r.held&&!r.unlocked&&r.msg==='Spoiler hidden'));
    const before=host(t-.01);
    assert(!before.current);
    assert(!JSON.stringify(before).includes(visitor.msg));
    const opened=watch(t).current;
    assert.equal(opened.waiting,false);
    assert.equal(opened.at,t);
    assert(opened.rows.every(r=>!r.held&&r.unlocked&&r.sortAt===t));
    assert.deepEqual(opened.rows.map(r=>[r.user,r.at]),ready.rows.map(r=>[r.user,r.at]));
    assert.equal(opened.rows.find(r=>r.user==='you').msg,visitor.msg);
    assert.deepEqual(host(t).current,opened);
    assert.deepEqual(host(t-.01),before);
    assert.deepEqual(watch(t).current,opened);
    assert.equal(watch(t+Party.highlight).current,undefined);
    assert.equal(watch(94).parties.filter(p=>p.at===t).length,1);
  });
}
test('A new message at or after the cue is live, never part of the saved group',()=>{
  const sent=[guest(Story.samples[0],33.9),guest(Story.samples[0],34),guest(Story.samples[0],34.1)];
  const now=snapshot(35,sent);
  const visible=read(now).filter(row=>row.user==='you');
  assert.equal(visible.length,3);
  assert.deepEqual(visible.filter(r=>r.unlocked).map(r=>r.at),[33.9]);
  assert.equal(now.current.rows.filter(r=>r.user==='you').length,1);
});
test('A two-fact comment waits for the last fact even when it names the first',()=>{
  const messages=['The guide is the queen in the hidden passage','She is the crown’s rightful owner','The crown is on the guide’s head',Story.quote(79)];
  const rows=messages.map(m=>guest(m));
  for(const t of [34,54,65,73.99]){
    const host=snapshot(t,rows,false);
    assert(!JSON.stringify(host).includes('rightful owner'));
    assert(!JSON.stringify(host).includes('queen'));
    assert(host.parties.every(p=>p.rows.every(r=>r.user!=='you')));
  }
  assert.deepEqual(snapshot(74,rows).current.rows.filter(r=>r.user==='you').map(r=>r.msg),messages);
});
test('Advice, links, abuse and unscripted endings have no release',()=>{
  const messages=['Grab the crown','Pick up the crown','Check the crown','Bring her the crown','Watch her','Jump through the waterfall','Give her the crown','The guide dies','She’ll betray you','https://example.com/queen','You idiot, the guide is the queen','queen queen queen queen'];
  for(const t of [34,54,74,94]){
    const host=snapshot(t,messages.map(m=>guest(m)),false);
    assert(host.parties.every(p=>p.rows.every(r=>r.user!=='you')));
    assert(read(host).filter(r=>r.user==='you').every(r=>r.held&&!r.unlocked));
  }
});
test('Two visitors can start a party even at an unscripted chat checkpoint',()=>{
  for(const [at,lines] of [[14,['Moonrise Falls','They’re at Moonrise Falls!']],[65,['The guide wants the crown','She wants me to hand it over.']]]){
    const messages=lines.map(m=>guest(m));
    const single=snapshot(at,[messages[0]],true,[]);
    assert.equal(single.parties.length,0);
    assert.equal(read(single)[0].unlocked,true);
    assert.deepEqual(snapshot(at,messages,false,[]).current.rows.map(r=>r.msg),lines);
  }
});
test('Keep original order and one copy per send, including identical lines and ties',()=>{
  const rows=Array.from({length:20},()=>guest('The lost crown!',19));
  const now=snapshot(39,rows);
  assert.equal(now.current.rows.length,20);
  assert.equal(snapshot(54,rows).current.rows.length,3);
  const locations=Array.from({length:20},()=>guest('The lost crown is here!',19));
  assert.equal(snapshot(54,locations).current.rows.length,23);
  assert.equal(read(now).filter(r=>r.user==='you').length,20);
  assert.equal(read(snapshot(94,rows)).length,crowd.length+20);
  assert.deepEqual(snapshot(39,rows),now);
});
test('A later sentence cannot smuggle an attack into a release',()=>{
  for(const message of ['I hate you, Rayux. The guide is the queen.','Idiot! The lost crown is here','You suck. Check the waterfall.']){
    for(const t of [0,34,54,74,94])assert.equal(Story.check(message,t).rejected,true,message);
  }
});
test('Exclude unrelated titles without clearing a separate spoiler',()=>{
  const plain=['The Crown on Netflix is excellent','The passage is the best part of the book'];
  for(const msg of plain){
    assert.equal(Story.check(msg,0).held,false,msg);
    assert.equal(Story.check(msg+'. The guide is the queen.',0).at,74);
  }
  const demand='The crown is what the guide wants';
  assert.equal(Story.check(demand,54).at,65);
  assert.equal(Story.check(demand,65).held,false);
});
