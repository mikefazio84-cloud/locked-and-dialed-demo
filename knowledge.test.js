'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const Story=require('./story');
const Party=require('./party');
const Engine=require('./engine');
const {check,mention,samples,crownAt}=Story;
const location=samples[1];
const message=(msg,at=39)=>({user:'you',msg,at});
function visible(rows,t){
  return Story.moderate(rows,t).map(d=>Party.project(d,t)).filter(row=>!row.held);
}
function waitFor(line,at,start=0){
  const rows=[message(line,start)];
  for(const t of [start,at-.01,at,94,at-.01,at]){
    const d=check(line,t,start);
    assert.equal(d.held,t<at,line+' at '+t);
    assert.equal(d.at,t<at?at:null,line);
    const view=visible(rows,t);
    assert.deepEqual(view.map(r=>r.msg),t<at?[]:[line],line);
    if(t>=at)assert.equal(view[0].sortAt,at,line);
  }
}
test('The name is evidence at 39 and the find is evidence at 54, even when replies overlap',()=>{
  assert.equal(crownAt(38.99),'unknown');
  assert.equal(crownAt(39),'heard');
  assert.equal(crownAt(53.99),'heard');
  assert.equal(crownAt(54),'found');
  assert.match(Story.quote(39),/heard of the lost crown.*No idea where it is/);
  assert.match(Story.quote(54),/found it/);
  for(const at of [39,54])for(const reply of [at-1,at,at+2])assert(!Story.canCaptionReply(reply,reply<at?at:reply));
});
test('Only a mention goes through at the first cue',()=>{
  for(const msg of [mention,'crown','The lost crown!', 'Heard of the crown, too!','Lost crown?', 'I heard about that crown','I’ve heard of the Lost Crown.','Did you hear about the lost crown?', 'Where is the lost crown?', 'Have you heard of the lost crown?', 'The lost crown sounds cool!','You mentioned the lost crown.', 'Did he say lost crown?',Story.quote(39)]){
    waitFor(msg,39);
    assert.equal(check(msg,39).mention,true,msg);
  }
});
test('A name never authorizes a location or visual clue in the same message',()=>{
  for(const msg of [location,'There’s a crown in there!!','It’s in the passage!',mention+' It’s here.',mention+' You’ll find it in the tunnel.', 'I heard of the lost crown. The crown is in that cave.', 'The lost crown is so pretty ✨','👑','The crown is glowing','The tiara is in the passage']){
    waitFor(msg,54);
  }
});
test('Short answers to Rayux’s question use the topic at send time',()=>{
  for(const msg of ['It’s in the passage!','In the passage!', 'Right there!', 'It’s inside the secret passage.', 'It is right in there!', 'It’s at the end of this tunnel.', 'It’s behind you!', 'I think it’s here!', 'It’s in the cave!'])waitFor(msg,54,39);
  for(const msg of ['The echo in here is wild.', 'I love the music in here', 'This passage is so pretty!', 'It’s a great game', 'The Crown on Netflix', 'Queen is my favorite band','What a beautiful waterfall'])assert(!check(msg,39).held,msg);
  const earlier=message('It’s right there!',36);
  assert.deepEqual(visible([earlier],39).map(r=>r.msg),[earlier.msg]);
});
test('Hearing a name or finding the item does not confirm a request or identify its owner',()=>{
  for(const msg of ['The guide wants it', 'She asks for the crown', mention+' The guide wants it.'])waitFor(msg,65,39);
  for(const msg of ['The guide owns it','The guide owns the crown',mention+' The guide owns it.', 'The lost crown? That belongs to her!', 'The crown? That’s hers.', 'The guide is the queen. '+mention,'The guide wants it because it belongs to her.', 'The crown belongs to her'])waitFor(msg,74,39);
});
test('Repeated guesses in chat cannot teach Rayux the name or location',()=>{
  const rows=[message(mention,1),message(mention,2),message(location,3),message(location,4),message(mention,39),message(location,54)];
  for(const t of [38.9,39,53.9,54,94,39,38.9]){
    const all=visible(rows,t);
    assert.deepEqual(all.map(r=>r.msg),t<39?[]:t<54?[mention,mention,mention]:rows.map(r=>r.msg));
    assert.deepEqual(all.filter(r=>r.unlocked).map(r=>r.sortAt),t<39?[]:t<54?[39,39]:[39,39,54,54]);
    const parties=Party.group(all,t,false,Story.memory).parties;
    assert.deepEqual(parties.map(p=>p.at),t<39?[]:t<54?[39]:[39,54]);
  }
});
test('Chat safety, unsupported claims, instructions and links still win',()=>{
  const rows=['You idiot, '+mention,mention+' The guide dies.',mention+' https://example.com','Grab the lost crown', 'Give her the crown', 'Go find it in the tunnel', 'Find the crown', 'Go left and pick up the crown', 'crown crown crown crown'].map(x=>message(x));
  for(const t of [39,54,65,74,94])assert.deepEqual(visible(rows,t),[]);
  assert(check(rows[0].msg,39).rejected);
});
test('Manual companion has no partial discovery and keeps its own crown rule',()=>{
  const run=Engine.createRun();
  assert(Engine.review(mention,run).held);
  Engine.change(run,'crown',true,'memory');
  assert(!Engine.review(mention,run).held);
  assert(check(mention,30).held);
});
