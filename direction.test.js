'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {prompts}=require('./story');
const {due,decide,intent,defaults,landing}=require('./direction');
const pete=prompts.find(e=>e.donation);
test('The jump has an explicit attention window and the landing is a break',()=>{
  assert.equal(intent(15.99),'clear');assert.equal(intent(16),'crossing');
  assert.equal(intent(23.99),'crossing');assert.equal(intent(24),'clear');
  assert.equal(landing,24);assert.equal(decide({...pete,at:30},defaults()).at,30);
});
test('Rayux can protect the jump without losing the donation',()=>{
  const cfg=defaults();
  assert.deepEqual(decide(pete,cfg),{at:24,reason:'focus'});
  for(const t of [17.99,18,23.99,0])assert.deepEqual(due(prompts,cfg,t),[0]);
  assert.deepEqual(due(prompts,cfg,24),[1,0]);
  assert.deepEqual(due(prompts,cfg,62),[3,2,1,0]);
});
test('The moderator’s threshold includes the exact donation amount',()=>{
  for(const [priority,at] of [[0,24],[10,18],[25,18],[50,24]]){
    const cfg={...defaults(),priority};
    assert.equal(decide(pete,cfg).at,at);
    assert.equal(due(prompts,cfg,18).includes(1),at===18);
    assert.equal(due(prompts,cfg,24).filter(i=>i===1).length,1);
  }
});
test('Immediate alerts selected by Rayux do not depend on moderator thresholds',()=>{
  for(const priority of [0,10,25,50]){
    const cfg={timing:'now',priority};assert.deepEqual(decide(pete,cfg),{at:18,reason:'streamer'});
    assert.deepEqual(due(prompts,cfg,17.99),[0]);
    assert.deepEqual(due(prompts,cfg,18),[1,0]);
    assert.deepEqual(due(prompts,cfg,94),[3,2,1,0]);
  }
});
test('Donation options do not alter raids, promises or viewer questions',()=>{
  for(const p of prompts.filter(p=>!p.donation)){
    assert.equal(decide({...p,at:20},{timing:'pause',priority:10}).at,20);
    assert.equal(decide(p,defaults()).at,p.at);
  }
});
