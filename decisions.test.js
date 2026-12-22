'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const Story=require('./story'),Producer=require('./producer'),Direction=require('./direction'),Party=require('./party');
const entry=(msg,at=39)=>({msg,at,user:'you'});
function opens(msg,at,ready){
  for(const t of [at,ready-.1,ready,94,ready-.1,ready]){
    const [d]=Story.moderate([entry(msg,at)],t);
    const projected=Party.project(d,t);
    assert.equal(d.initial.at,ready,msg);
    assert.equal(projected.held,t<ready,msg+' @ '+t);
    if(t<ready)assert(!JSON.stringify(projected).includes(msg),msg);
    else {assert.equal(projected.msg,msg);assert.equal(projected.sortAt,ready)}
  }
}
test('Ownership survives changes of tense, the find, the request, and rewind',()=>{
  for(const msg of ['The crown belongs to your guide','The crown belonged to your guide',
    'It once belonged to her','The crown was your guide’s','The crown used to be hers',
    'The crown is owned by your guide','Your guide is its owner','Your guide used to wear the crown.',
    'She lost the crown','Is this the crown that she used to wear?',
    'I’ve never heard of the lost crown but your guide owned it.'])opens(msg,39,74);
  assert.equal(Story.check('Your guide used to wear the crown. Now wear it.',74,39).held,true);
});
test('A personal reaction to the name does not grant permission to share a location',()=>{
  const reaction='I’ve never heard of the lost crown.';
  opens(reaction,0,39);
  assert(!Story.check(reaction,39).held);
  for(const msg of ['It’s further down this passage','It’s in this very passage!','It’s deeper in the tunnel','It’s on that pedestal.',
    'I’ve never heard of the lost crown on the pedestal.'])opens(msg,39,54);
});
test('Waterfall clues are separate from ordinary reactions',()=>{
  for(const msg of ['The waterfall isn’t just decoration.',"There's more to that waterfall."])opens(msg,0,34);
  for(const msg of ['What a beautiful waterfall','Queen is my favorite band.'])assert(!Story.check(msg,0).held);
});
const report=msg=>Producer.alerts(Story,[entry(msg,7)]).find(p=>p.proof);
test('An ambiguous report or correction cannot be clipped into corroboration',()=>{
  for(const msg of ['Your mic is quiet? Sounds fine to me!', 'Your mic is quiet. Wait, it’s fine.',
     'I can’t hear you. My laptop is muted.', 'Your mic is quiet. Now I can hear you.',
     'I don’t think your mic is quiet', 'I’m the only one who can’t hear you',
     'Your voice is quiet, but only for me', "I can't hear you because my speakers are off.",
     'My mic is quiet', 'Your mic is quiet. The crown used to be hers.']){
    const p=report(msg);
    assert.equal(p.at,12,msg);
    assert.deepEqual(p.proof.map(r=>r.user),['nightowl','mossbyte'],msg);
  }
  assert.equal(report('Your mic is quiet!').at,9);
});
const events=Producer.alerts(Story,[]);
const defaults=Direction.defaults();
const plan=(time,done=[],first='audio',settings=defaults)=>Direction.plan(events,settings,time,id=>done.includes(id),first);
test('Default and urgent alerts follow the landing, arrival and rewind boundaries',()=>{
  for(const t of [12,18,23.9,24,40,62,74,23.9,18]){
    const a=plan(t),b=plan(t,[],'audio',{...defaults,priority:25});
    assert.equal(a.open.includes(1),t>=24);
    assert.equal(b.open[0],t<18?4:1);
    if(t<40)assert(!/142|raid|Orbit/.test(a.why));
    assert.deepEqual(a.order.slice().sort(),Direction.due(events,defaults,t).sort());
  }
  assert.match(plan(74,[],'raid',{...defaults,priority:25}).why,/moderator/);
  assert.equal(plan(74,[],'audio',{...defaults,priority:50}).open[0],4);
});
test('The selected live priority changes both the recommendation and its reason',()=>{
  assert.deepEqual(plan(74).open,[4,2,1,0,3]);
  assert.match(plan(74).why,/142/);
  assert.deepEqual(plan(74,[],'raid').open,[2,4,1,0,3]);
  assert.match(plan(74,[],'raid').why,/raid welcomes/);
  assert.deepEqual(plan(74,[4,2]).open,[1,0,3]);
  assert.deepEqual(plan(74,[4,2,1]).open,[0,3]);
  assert.deepEqual(plan(74,[4,2,1,0,3]).open,[]);
  assert.equal(plan(74,[4,2,1,0]).why,'');
});
test('A minute-old tip moves up behind the first priority without mutating the past',()=>{
  assert.deepEqual(plan(78).open,[4,1,2,0,3]);
  assert.match(plan(78,[4]).why,/minute/);
  assert.deepEqual(plan(78,[],'raid').open,[2,1,4,0,3]);
  assert.deepEqual(plan(77.9).open,[4,2,1,0,3]);
});
