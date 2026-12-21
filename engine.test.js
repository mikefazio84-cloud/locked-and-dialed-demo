'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {createRun, review, assess, decide, change, sensitivity} = require('./engine');
const passage = 'There’s a hidden passage behind the waterfall.';

test('The starting chat has two holds for different reasons', () => {
  const run = createRun();
  assert.deepEqual(run.messages.map(([,text])=>review(text,run)).filter(c=>c.held).map(c=>c.kind), ['Backseating','Spoiler']);
});
test('Seeing the waterfall does not reveal the passage', () => {
  const run = createRun();
  assert.equal(review('Moonrise Falls!',run).held, false);
  assert.equal(review(passage,run).fact.id,'passage');
  assert.equal(review(passage,run).held, true);
});
test('The identical line passes after confirmation and is held after correction', () => {
  const run=createRun();
  change(run,'passage',true,'inspector');
  assert.equal(review(passage,run).held,false);
  assert.equal(review('The crown is inside the passage.',run).held,true);
  change(run,'passage',false,'memory');
  assert.equal(review(passage,run).held,true);
  assert.deepEqual(run.log.map(e=>[e.known,e.source]),[[false,'memory'],[true,'inspector']]);
});
test('Separate playthroughs and JSON round-trips preserve boundaries',()=>{
  const a=createRun(), b=createRun();
  change(a,'passage',true,'inspector');
  assert.equal(review(passage,JSON.parse(JSON.stringify(a))).held,false);
  assert.equal(review(passage,b).held,true);
});
test('Multi-fact messages require confirmation of every fact',()=>{
  const r=createRun();
  const line='The crown is in the hidden passage behind the waterfall.';
  assert.deepEqual(review(line,r).unseen.map(f=>f.id),['passage','crown']);
  change(r,'passage',true,'inspector');
  assert.equal(review(line,r).fact.id,'crown');
  change(r,'crown',true,'inspector');
  assert.equal(review(line,r).held,false);
  assert.equal(review('The guide is the queen.',r).held,true);
});
test('Policy changes the outcome without changing the underlying score',()=>{
  const r=createRun(), text='Maybe try looking up?';
  const result=Object.keys(sensitivity).map(level=>review(text,{...r,level}));
  assert.deepEqual(result.map(d=>d.advice),[65,65,65]);
  assert.deepEqual(result.map(d=>d.held),[false,true,true]);
  assert.equal(decide({claims:[],advice:60},r).held,true);
  assert.equal(decide({claims:[],advice:59},r).held,false);
});
test('A request for advice never gives permission for spoilers',()=>{
  const r=createRun();
  const advice=assess('Go left and jump twice');
  assert.equal(decide(advice,r).held,true);
  r.help=true;
  assert.equal(decide(advice,r).held,false);
  assert.equal(review('Go left to the hidden passage',r).held,true);
});
test('Unknown and duplicate changes leave the history intact',()=>{
  const r=createRun();
  assert.equal(change(r,'dragon',true,'inspector'),false);
  assert.equal(change(r,'falls',true,'inspector'),false);
  assert.deepEqual(r.log,[]);
});

test('A route through falling water follows the passage discovery', () => {
  const run = createRun();
  for (const line of ["There's a way through the curtain of water.", "Walk behind the wall of water."]) {
    assert.equal(review(line, run).fact.id, 'passage');
    assert.equal(review(line, run).held, true);
    change(run, 'passage', true, 'test');
    assert.equal(review(line, run).held, false);
    change(run, 'passage', false, 'test');
    assert.equal(review(line, run).held, true);
  }
  assert.equal(review('Beautiful curtain of water!', run).held, false);
});
test('An explicit band mention does not hide a second spoiler', () => {
  const run = createRun();
  assert.equal(review('I love the band Queen.', run).held, false);
  assert.equal(review('I love the band Queen. The guide is the queen!', run).held, true);
  assert.equal(review('The band Queen, and a secret cave.', run).held, true);
});
