'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {classify}=require('./safety');
const story=require('./story'),rules=require('./engine');
const groups={
  Profanity:['you f*cking suck','Motherf*cker','Rayux, get f**ked','F U Rayux','Rayux, f*cking loser, the guide is the missing queen!','Fuck you Rayux','F.U.C.K off','s h i t','f*** you','sh!t!','b1tch','F**K','Fûçk!','f\u200buck','ＦＵＣＫ','motherfucker','fuuuuck','asshole','dumbass','you piece of shit','you prick','🖕','screw you, asshole','STFU!','go fuck yourself','fuck you, the guide is the queen'],
  Harassment:['Rayux you SUUUCK','Rayux, you POS','You suck','Rayux is an idiot','@Rayux you are a loser','You’re trash','u r garbage','you absolute clown','you are the worst','go to hell','shut up','I hate you Rayux','you play like an idiot'],
  Threat:['I am gonna kill you','I hope Rayux dies','kill ur self','kill yourself','k y s','go die','I will hurt you','I hope you die','go jump off a bridge','I’ll kill you']
};
for(const [category,examples] of Object.entries(groups)){
  test(category+' cannot be posted, revealed, or enabled by changing story settings',()=>{
    for(const text of examples){
      assert.equal(classify(text),category,text);
      for(const t of [0,33.9,34,54,74,94,0]){
        assert.deepEqual(story.check(text,t),{kind:category,rejected:true,at:null,held:true},text);
      }
      const legacy=rules.review(text,{...rules.createRun(),spoilers:false,help:true,safety:false,backseat:false});
      assert.ok(legacy.rejected&&legacy.held,text);
    }
  });
}
test('Allow ordinary criticism, enthusiasm and innocent substrings',()=>{
  for(const text of ['I always get lost here','Did you get a life back?','FC Barcelona','This game sucks','I hate that boss','Nice pass','Scunthorpe','Classic!','You missed a jump','Your microphone is quiet','I got stuck','Good luck','You’re the best!','The glass castle','assassin','Can you assist me?','Chat is hilarious','I disagree','How do I kill the boss?','Great bass','Dickens is a writer','1,284 viewers','We need a compass','nice screenshot'])assert.equal(classify(text),null,text);
});
test('Every scripted line stays eligible for normal spoiler review',()=>{
  for(const [, ,message] of story.lines)assert.equal(classify(message),null,message);
  for(const prompt of story.prompts)for(const message of [prompt.say,prompt.reply])assert.equal(classify(message),null,message);
  for(const m of story.samples){
    const before=story.check(m,0);assert.ok(before.held&&before.at&&!before.rejected);
    assert.equal(story.check(m,before.at).held,false);
  }
});
