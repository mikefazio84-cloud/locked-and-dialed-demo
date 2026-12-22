'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Story=require('./story');
const {check,chapter,chapters,cues,quote,prompts,samples,duration}=Story;
for(const [text,at] of [
  ['Moonrise Falls',14],[samples[0],34],[samples[1],54],[samples[2],74],
  ['The waterfall has a door',34],['The waterfall looks suspicious',34],['That water looks pretty suspicious',34],['The waterfall is fake',34],
  ['The guide wears the 👑',74],['Her majesty!',74],
  ['There is a tunnel through the wall of water',34],
  ['A crown in the cave belongs to the missing queen',74],
  ['The guide is royalty',74],['👑',54]
])test('Reveal at '+at+' · '+text,()=>{
  const before=check(text,at-.01),after=check(text,at);
  assert.equal(before.held,true);assert.equal(before.at,at);
  assert.equal(after.held,false);assert.deepEqual(check(text,at-.01),before);
});
test('Unrequested advice and implicit hints stay hidden',()=>{
  for(const text of ['Try checking behind the waterfall','Pay attention to the guide','Wait until you see the guide','Look behind the water','You should check the waterfall']){
    assert.equal(check(text,20).held,true,text);
    assert.equal(check(text,20).at,null,text);
  }
});
test('Ordinary chat and celebrations pass',()=>{
  for(const text of ['Nice jump!','Maybe next stream!','You did it on your first try!','Love the band Queen','Heck of a view','I love the guide','This music is fantastic','My first time too!'])
    assert.equal(check(text,0).held,false,text);
});
test('No dialogue, history or assistant prompt reveals undiscovered facts',()=>{
  chapters.forEach(([t],i)=>{
    for(const [offset,line] of cues[i]){
      assert.equal(quote(t+offset),line);
      assert.equal(check(line,t+offset).kind==='Spoiler',false,line);
    }
  });
  for(const p of prompts)for(const text of [p.why,p.title,p.reply,p.say,...Story.history[p.user]])
    assert.equal(check(text,p.at).held,false,text);
});
test('Every story cue and neighboring frame has a defined state',()=>{
  for(const [i,[t]] of chapters.entries()){
    assert.equal(chapter(t),i);
    if(i)assert.equal(chapter(t-.01),i-1);
    assert.equal(chapter(t+.01),i);
    for(const [offset,line] of cues[i]){
      assert.equal(quote(t+offset+.01),line);
      if(t+offset>0)assert.notEqual(quote(t+offset-.01),line);
    }
  }
  assert.equal(chapter(duration),4);assert.ok(quote(duration));
});
test('Chat safety is independent of narrative progress',()=>{
  for(const t of [0,34,74,94]){
    assert.equal(check('https://example.com',t).held,true);
    assert.equal(check('echo echo echo echo',t).held,true);
  }
});
test('Implicit clues follow the discovery, including disguise clues',()=>{
  for(const [text,at] of [['The waterfall isn’t a wall.',34],['The woman in blue owns the crown',74],['The guide is wearing a disguise',74]]){
    assert.equal(check(text,at-.01).held,true);
    assert.equal(check(text,at).held,false);
    assert.equal(check(text,at-.01).held,true);
  }
  assert.equal(check('Congrats on your third try!',33.99).held,false);
});
test('Streamer totals reflect only events reached, regardless of replies',()=>{
  const {totals}=require('./dashboard');
  const at=t=>totals(prompts.filter(p=>p.at<=t));
  assert.deepEqual(at(17.99),{viewers:1284,donations:0,raiders:0});
  assert.deepEqual(at(18),{viewers:1284,donations:25,raiders:0});
  assert.deepEqual(at(40),{viewers:1426,donations:25,raiders:142});
  assert.deepEqual(at(94),at(40));assert.deepEqual(at(39.99),at(18));
});
test('Indirect passage and identity references unlock only at their own discovery',()=>{
  for(const [message,at] of [['Waterfall has a passageway',34],['That waterfall is a portal',34],['The guide is the missing 👸',74],['q u e e n',74]]){
    assert.equal(check(message,at-.1).held,true);
    assert.equal(check(message,at).held,false);
    assert.equal(check(message,at-.1).held,true);
  }
});

// ---- What Rayux knows, and the hint rule he speaks (added with mind.js)
const {memory,hintRules,ruleAt,hint}=Story;
const plain=s=>s.replace(/…/g,'').trim();
test('Every memory and spoken rule quotes the caption on screen at that moment',()=>{
  for(const m of memory)assert.ok(quote(m.at).includes(plain(m.says)),m.id+' · '+quote(m.at));
  for(const r of hintRules)if(r.says)assert.ok(quote(r.at).includes(plain(r.says)),r.title);
});
test('Chapter discoveries, the name and the spoken request match their story cues',()=>{
  const asked=memory.filter(m=>m.ask&&!m.pendingOnly);
  assert.deepEqual(memory.filter(m=>m.pendingOnly).map(m=>[m.at,m.id]),[[39,'crownName'],[65,'demand']]);
  assert.deepEqual(asked.map(m=>[m.at,m.id]),chapters.slice(1).map(c=>[c[0],c[3]]));
  assert.ok(memory.filter(m=>!m.ask).every(m=>!m.until&&!m.brief));
});
test('One hint gets three answers because of what Rayux said',()=>{
  assert.equal(check(hint,3).held,false);
  assert.equal(check(hint,5).held,true);
  assert.equal(check(hint,18.9).held,true);
  assert.equal(check(hint,19).held,false);assert.equal(check(hint,19).asked,true);
  assert.equal(check(hint,27).held,true);assert.equal(check(hint,80).held,true);
});
test('The rule in force when a hint was sent keeps deciding it',()=>{
  assert.equal(check(hint,50,10).held,true);
  assert.equal(check(hint,20,10).held,true);
  assert.equal(check(hint,50,20).held,false);
});
test('Asking for help never opens spoilers, other advice or nudges',()=>{
  for(const text of [...samples,'Jump through the waterfall','Pay attention to the guide','Watch the water','press X to dodge','https://example.com'])
    assert.equal(check(text,20).held,true,text);
  for(const text of ['dont trust the guide','Wait until you see the guide'])assert.equal(check(text,1).held,true,text);
});
test('A held spoiler names the discovery that releases it',()=>{
  for(const [text,id] of [[samples[0],'passage'],[samples[1],'crown'],[samples[2],'queen']]){
    const d=check(text,6);assert.equal(d.needs,id);
    assert.equal(memory.find(m=>m.id===id).at,d.at);assert.equal(check(text,d.at).needs,null);
  }
});
