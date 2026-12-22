'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {check,ruleAt,hint,moderate,memory,duration}=require('./story');
const {landing}=require('./direction');
const Companion=require('./engine');

function reveal(line,at) {
  const before=check(line,at-.01);
  assert.equal(before.held,true,line);
  assert.equal(before.at,at,line);
  assert.equal(check(line,at,0).held,false,line);
  assert.equal(check(line,at).held,false,line);
  assert.deepEqual(check(line,at-.01),before,line);
}
function staysHidden(line,sent=8) {
  for(const t of [sent,74,duration]) {
    const d=check(line,t,sent);
    assert.equal(d.held,true,line); assert.equal(d.at,null,line);
  }
}
test('Visible scenery and praise can pass without revealing a name or a route',()=>{
  for(const line of ['What a beautiful waterfall','That waterfall looks amazing!', 'I love the waterfall','Beautiful waterfalls!','The waterfall is so pretty','What a gorgeous cascade!'])
    assert.equal(check(line,0).held,false,line);
  for(const line of ['Moonrise Falls','What a beautiful waterfall at Moonrise Falls!', 'That waterfall is called Moonrise Falls'])reveal(line,14);
  for(const line of ['That waterfall is a hidden shortcut','Behind that beautiful waterfall is a secret','What a beautiful waterfall, there’s a door behind it','That beautiful waterfall hides a secret','There’s a hidden passage behind the waterfall'])reveal(line,34);
});
test('Band references and idioms work only for the words that belong to them',()=>{
  for(const line of ['Queen is my favorite band','Queen is my favourite band!','I love Queen the band','Queen, the band, rocks', 'My favorite band is Queen','I love the band Queen', 'Queen is a great rock band', 'That was a royal pain'])
    assert.equal(check(line,0).held,false,line);
  for(const line of ['I love the band Queen. The guide is the queen!', 'Queen is my favorite band and she is royalty', 'That was a royal pain. Her Majesty!'])reveal(line,74);
  reveal('Queen is my favorite band but the crown is lost',54);
  staysHidden('Queen is my favorite band, watch her');
  assert.equal(check('That was a royal pain, fuck you Rayux',19).rejected,true);
});
test('Unconfirmed endings never acquire a release time, even with a true story detail',()=>{
  const run=Companion.createRun();run.known=Companion.facts.map(f=>f.id);
  for(const line of ['The guide dies','Your guide betrays you at the end','She’s going to die','She will betray you','She’ll betray you','The guide in blue dies','I told you to watch her die','She gives you the crown then dies','Your guide is going to betray you','She dies in the end','I knew she’d betray you','The guide is the queen who dies','The guide stabs you in the back','Your guide winds up dead','The guide wearing blue betrays you','Your guide turns out to be a traitor','The woman in blue turns on you','Your guide gets killed','You lose your guide forever','The guide is the queen and she dies','Your guide will be dead by the ending','The guide survives the ending','The queen betrays you','The guide dies after you find the crown']) {
    for(const at of [0,34,65,74,94]){
      staysHidden(line,at);
      assert.equal(check(line,at).needs,null,line);
    }
    assert.equal(Companion.review(line,run).held,true,line);
  }
  for(const line of ['I died laughing','I love the guide, I died laughing','I love her but my controller died','I love this guide','I died trying that jump','My controller died','I love her outfit','I hope I don’t die'])
    assert.equal(check(line,0).held,false,line);
});
test('A retrospective comment can unlock, a fresh instruction cannot',()=>{
  for(const line of ['I told you to watch her','I told you to watch the guide!', 'Told you to watch her.'])reveal(line,74);
  for(const line of ['Watch her','Pay attention to the guide','I told you to watch her, go left','I told you to watch her. Watch her again!','Watch her, I told you to watch her','I told you to watch her. Follow her now'])staysHidden(line);
});
test('Asking for the crown is a separate discovery from ownership or identity',()=>{
  for(const line of ['The guide wants the crown','She wants you to hand it over.','She wants me to hand it over.', 'The guide wants it','Your guide wants that crown','The guide asks for the crown','She asked you to hand it over','The guide asks you for the crown','She wants to take the crown','The guide wants you to give her the crown','She’s asking you to give her the crown','She wants you to give it to her','She wants the crown you found in the passage'])reveal(line,65);
  for(const line of ['The guide owns the crown','The guide is the rightful owner of the crown','She owns it','That’s the guide’s crown','The lady in azure is the sovereign','The guide wears the crown','The crown belongs to her','The crown is hers','The woman in blue owns the crown','She’s the one on the throne','The guide is the real ruler','She rules the kingdom','The guide is in disguise','That guide belongs on the throne','She’s the rightful heir','The guide wants the crown because it’s hers', 'She wants the crown, she is the queen'])reveal(line,74);
  for(const line of ['Give her the crown, she’s the queen','Hand it over to her','Give the crown to the guide'])staysHidden(line,55);
  for(const m of memory.filter(m=>m.ask))assert.equal(check(m.name,m.at).held,false,m.name);
});
const row=(at,msg,user='you')=>({at,msg,user});
test('The first eligible hint wins across viewers, including identical send times',()=>{
  const rows=[row(8,hint),row(19,'Nice jump!'),row(19,'Look up'),row(19,'Press X to dodge'),row(19,'Jump through the waterfall'),row(19,'Fuck you, jump twice'),row(19,'Try jumping left'),row(19,'Go left'),row(22,hint,'emberfox'),row(landing,'Jump twice')];
  for(const t of [landing,94,landing]){
    const results=moderate(rows,t).map(r=>r.result);
    assert.deepEqual(results.map(d=>d.held),[true,false,true,true,true,true,false,true,true,true]);
    assert.equal(results.filter(d=>d.asked).length,1);
    assert.equal(results[7].reason,'answered');
  }
  assert.equal(moderate(rows,18).length,1);
  assert.equal(moderate(rows,19).filter(r=>r.result.asked).length,1);
});
test('Scripted tips take the same slot and seeking recalculates in story order',()=>{
  const rows=[row(22,hint,'emberfox'),row(23,'Jump twice')];
  assert.deepEqual(moderate(rows,23).map(r=>r.result.held),[false,true]);
  rows.push(row(20,'Go left'));
  assert.deepEqual(moderate(rows,23).map(r=>r.result.held),[false,true,true]);
  assert.equal(moderate(rows,19).length,0);
  assert.equal(moderate(rows,94).filter(r=>r.result.asked).length,1);
});
test('The request ends at the landing and does not authorize unrelated advice',()=>{
  assert.equal(ruleAt(landing).hints,'off');
  for(const line of ['Jump twice','Try jumping left','Go left','Double jump','Jump to the left','Press jump','Hold jump','Run and jump','Jump higher','Jump a bit earlier','Hold down jump','Jump late','Time your jump','Jump now','Jump at the edge','Tap jump twice','Go left and jump twice']){
    assert.equal(check(line,18.99).held,true,line);
    assert.equal(check(line,19).asked,true,line);
    assert.equal(check(line,landing-.01).asked,true,line);
    assert.equal(check(line,landing).held,true,line);
  }
  for(const line of ['Look up','Go left and watch her','Jump twice and press X to dodge', 'Go left, the guide is the queen','Go left and use the sword','Jump and then roll','Double jump, use your sword','Try jumping through the waterfall'])staysHidden(line,19);
});

test('A reply cannot cover the spoken reason a message was let through',()=>{
  const {canCaptionReply,quote}=require('./story');
  for(const [at,phrase] of [[5,'no hints'],[19,'One hint'],[24,'made it'],[65,'hand it over'],[74,'missing queen']]){
    assert.ok(quote(at).includes(phrase),phrase);
    assert.equal(canCaptionReply(at-1,at),false,phrase);
    assert.equal(canCaptionReply(at,at+1),false,phrase);
  }
  assert.equal(canCaptionReply(64,64),true);
  assert.equal(canCaptionReply(18,18),true);
});
test('The recorded audience and visitors share one answer, every time',()=>{
  const {lines}=require('./story');
  const crowd=lines.map(([at,user,msg])=>row(at,msg,user));
  assert.equal(moderate(crowd,22).find(r=>r.result.asked).row.user,'emberfox');
  const chat=crowd.concat([row(19,'Run and jump'),row(20,hint),row(21,'Hold jump'),row(22,'Press jump')]);
  for(const t of [22,24,94,21,19,74]){
    const answers=moderate(chat,t).filter(r=>r.result.asked);
    assert.deepEqual(answers.map(r=>r.row.msg),['Run and jump']);
  }
});
test('A mixed message cannot use or acquire a hint by waiting for another reveal',()=>{
  const chat=[row(19,'Jump twice, she owns the crown'),row(19,'Double jump, use your sword'),row(19,'Jump and then roll'),row(20,'Hold jump')];
  for(const t of [20,54,65,74,94]){
    const results=moderate(chat,t);
    assert.deepEqual(results.map(r=>r.result.held),[true,true,true,false]);
    assert.equal(results.at(-1).result.asked,true);
  }
});
