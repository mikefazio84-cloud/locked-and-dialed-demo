'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const Story=require('./story'),Producer=require('./producer'),Direction=require('./direction'),Party=require('./party');
const entry=(msg,at=3,user='you')=>({at,msg,user});
const mic=(...rows)=>Producer.alerts(Story,rows).find(p=>p.proof);
const audio='Your mic is quiet!';
test('Normal sequence includes Luna, audio, delayed donation, raid and a first question',()=>{
  const events=Producer.alerts(Story,[]);
  assert.deepEqual([0,8,9,11.9,12,18,23.99,24,40,62].map(t=>Direction.due(events,Direction.defaults(),t)[0]),[0,0,0,0,4,4,4,1,2,3]);
  assert.deepEqual(Direction.due(events,{timing:'pause',priority:25},18),[1,4,0]);
  assert.equal(events[0].say.includes('co-op'),true);
  assert.deepEqual(mic().proof.map(r=>[r.user,r.at]),[['nightowl',9],['mossbyte',12]]);
});
test('Audio needs two distinct corroborating sources within 12s',()=>{
  const report=(user,t)=>entry(audio,t,user);
  assert.deepEqual(Producer.reports([report('a',1),report('a',2)]),[]);
  assert.deepEqual(Producer.reports([report('a',1),report('b',13.01)]),[]);
  assert.equal(Producer.reports([report('a',1),report('b',13)]).length,2);
  for(const opt of [{held:true},{unlocked:true},{user:'Rayux'}]){
    assert.deepEqual(Producer.reports([report('a',1),{...report('b',2),...opt}]),[]);
  }
});
test('The guest can corroborate a problem but only the relevant words appear in proof',()=>{
  for(const msg of ['Your mic is quiet','Rayux’s mic is too low','I can barely hear you','Your voice is really quiet','I can’t hear your microphone']){
    const p=mic(entry(msg+'! This game is wild.'),entry(msg,4));
    assert.equal(p.at,9,msg);
    assert.equal(p.proof[0].msg,msg);
  }
});
test('Self-reports, other voices, positive audio, abuse and withheld lines are not mic evidence',()=>{
  for(const msg of ['My mic is muted.','My own microphone is quiet','Their mic is low','His voice is too quiet','Your mic sounds good','The music is quiet','Your mic is not quiet','Your voice is quiet. You idiot.',audio+' The guide dies.',audio+' Go left and jump twice',audio+' https://example.com']){
    assert.equal(mic(entry(msg,7)).at,12,msg);
  }
});
test('Indirect spoilers never enter the recommendation or surface before a discovery on rewind',()=>{
  for(const phrase of ['Your guide owns the castle.', 'Your guide runs this kingdom.', 'The castle is hers.', 'Your guide is the owner of this castle.', 'She runs the realm.', 'The realm belongs to the guide.', 'The guide is the queen.']){
    const row=entry(audio+' '+phrase);
    assert.equal(mic(row).at,12,phrase);
    assert(!JSON.stringify(mic(row).proof).includes(phrase));
    for(const t of [3,9,12,73.99,74,94,73,9]){
      const result=Party.project(Story.moderate([row],t)[0],t);
      assert.equal(result.held,t<74,phrase);
      assert.equal(result.msg,t<74?'Spoiler hidden':row.msg);
    }
  }
  for(const line of ['Look at that castle!', 'That castle is amazing.', 'The castle is huge!'])assert(!Story.check(line,0).held,line);
});
test('Recap has a past source at every frame and respects discoveries on rewind',()=>{
  for(let f=0;f<=Story.duration*30;f++){
    const t=f/30;
    const note=Producer.recap(Story,t);
    assert(note.at<=t);
    assert.equal(note.quote,Story.quote(note.at));
  }
  for(const [at,term] of [[14,/moonrise/i],[34,/passage/i],[39,/crown/i],[54,/found the lost crown/i],[65,/hand it over/i],[74,/queen/i]]){
    for(const t of [at-.1,at,at-.1])assert.equal(term.test(JSON.stringify(Producer.recap(Story,t))),t>=at,at+' '+term);
  }
});
test('Chat transcript choices and reports are spoiler safe at their earliest times',()=>{
  const data=Producer.alerts(Story,[]);
  for(const p of data)for(const m of [p.say,p.reply,...(p.proof||[]).map(r=>r.msg)]){
    assert(!Story.check(m,p.at).held,m);
  }
});
