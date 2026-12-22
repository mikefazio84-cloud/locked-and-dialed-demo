'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Story=require('./story'),Party=require('./party'),Producer=require('./producer'),Direction=require('./direction');
const guest=(msg,at,user='you')=>({msg,at,user});
// Each sample has an independent send, discovery and rewind.
function snapshot(line,sentAt,t){
  const [record]=Story.moderate([guest(line,sentAt)],t);
  return Party.project(record,t);
}
function waitsFor(msg,sentAt,reveal){
  for(const t of [sentAt,reveal-.1,reveal,94,reveal-.1]){
    const row=snapshot(msg,sentAt,t);
    assert.equal(row.held,t<reveal,msg+' @ '+t);
    if(t<reveal)assert.equal(row.msg,'Spoiler hidden');
    else {assert.equal(row.msg,msg);assert.equal(row.sortAt,reveal)}
  }
}
test('A route through the water is different from a compliment',()=>{
  for(const line of ['You can go in that waterfall','The waterfall is hollow','There’s a door in the water',
    'The waterfall is just an illusion','You can get in those falls','That waterfall is actually a way through']) waitsFor(line,14,34);
  for(const msg of ['I love the waterfall','The waterfall is gorgeous','That water is so blue','The waterfall looks beautiful.'])
    assert.equal(snapshot(msg,14,14).msg,msg);
});
test('Directions are still advice when the player has not asked for them',()=>{
  for(const msg of ['Look to your right','Keep going straight','You just walked past it','Look over to the left']){
    for(const t of [14,39,54])assert.equal(Story.check(msg,t).kind,'Backseating',msg);
  }
});
test('Questions about location still spoil the find',()=>{
  for(const line of ['Wait, isn’t it on the pedestal?','Could it be on this altar?','Is it in the passage?',
    'It’s sitting on the pedestal'])waitsFor(line,39,54);
});
test('The person who wore the crown is hidden across name, find and request',()=>{
  for(const line of ['That crown used to sit on your guide’s head','Your guide wore that crown before',
    'She’s the one who wore it','The crown was once on her head','She was the one who wore it',
    'The crown belongs to the lady in blue','It belongs to the girl in blue',
    'She used to be the one in charge of the kingdom','She used to rule this kingdom','The guide used to rule this place'])
    for(const start of [39,54,65])waitsFor(line,start,74);
});
test('The color royal blue is ordinary chat. Additional claims still face every check',()=>{
  for(const msg of ['I love that royal blue cloak','She has royal blue eyes','That royal-blue dress looks great'])
    for(const t of [0,39,54,74])assert.equal(snapshot(msg,t,t).msg,msg);
  for(const line of ['The royal blue cloak belongs to the queen','I love that royal blue cloak. She’s royalty.',
    'The woman in royal blue used to wear it.'])waitsFor(line,54,74);
  assert.equal(snapshot('The guide in royal blue dies',14,94).held,true);
});
const mic=(rows,at)=>Producer.alerts(Story,rows,at).find(e=>e.proof);
const low=guest('Your mic is too quiet',6);
test('Retractions are scoped to the speaker, even before corroboration',()=>{
  for(const line of ['Never mind, it was my speakers. Your mic is fine.','Sorry, I had you muted','All good now!','It was on my end.','nvm','False alarm']){
    const input=[low,guest(line,7)];
    assert.equal(mic(input,6).at,9);
    assert.equal(mic(input,9).at,12,line);
    assert.deepEqual(mic(input,12).proof.map(x=>x.user),['nightowl','mossbyte']);
    assert.equal(mic([low,guest(line,7,'someoneElse')],9).at,9,line);
  }
});
test('A different subject, an unrelated follow-up or a held correction cannot retract evidence',()=>{
  for(const msg of ['My mic sounds good','The music is nice','The game sounds great','Never mind. The guide is the queen.',
    'Your mic sounds fine?','The sky looks nice','My voice is fine.'])assert.equal(mic([low,guest(msg,7)],11).at,9,msg);
});
test('A later correction revises an open check and rewind restores the earlier evidence',()=>{
  const rows=[low,guest('Your mic sounds fine now.',10)];
  for(const t of [9,10,12,9.9,11,13]){
    const p=mic(rows,t);
    assert.equal(p.at,t<10?9:12);
    assert.equal(p.proof.some(r=>r.user==='you'),t<10);
  }
  assert.equal(mic([...rows,guest('Your voice is too quiet again',11)],11).at,11);
});
test('An independent scripted pair survives a guest retraction',()=>{
  const p=mic([low,guest('Sorry, I had you muted.',13)],14);
  assert.deepEqual(p.proof.map(r=>r.user),['nightowl','mossbyte']);
  assert.equal(p.at,12);
});
test('The same tip remains queued while the priority changes with the raid and actions',()=>{
  const events=Producer.alerts(Story,[]);
  const plan=(time,done=[],first='audio')=>Direction.plan(events,Direction.defaults(),time,i=>done.includes(i),first);
  assert(!plan(23).open.includes(1));
  assert.match(plan(24).why,/Pete/);
  assert.doesNotMatch(plan(24).why,/raid|142/);
  assert.deepEqual(plan(40).open,[4,2,1,0]);
  assert.match(plan(40).why,/142/);
  assert.deepEqual(plan(40,[4]).open,[2,1,0]);
  assert.deepEqual(plan(40,[],'raid').open,[2,4,1,0]);
  assert.deepEqual(plan(40,[1]).open,[4,2,0]);
});
