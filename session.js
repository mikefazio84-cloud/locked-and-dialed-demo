/* Fictional broadcasts. A single source links chat, people and editorial notes. */
const Session = (() => {
  const people = {
    lunabloom:['bunny','Luna','Returning','Joined three co-op runs last month. You promised her the next one.'],
    orbit_7:['ghost','Orbit','Raider','Brought 142 viewers over after the bridge fight.'],
    nightowl:['owl','Nightowl','Regular','Helped check your audio mix on the last two streams.'],
    pixelpete:['bear','Pete','Supporter','Gifted five subscriptions on opening night.'],
    mossbyte:['frog','Moss','Regular','Named the bridge challenge on your first run.'],
    hexrunner:['robot','Hex','New here','First appeared in chat during the bridge fight.'],
    emberfox:['fox','Ember','Regular','Has followed this playthrough since the first stream.']
  };
  const events=[
    [1062,'mossbyte','One more attempt on the bridge?'],
    [1066,'hexrunner','First time here. How many tries so far?'],
    [1071,'nightowl','That was attempt eleven.'],
    [1078,'mossbyte','TWELVE TRIES. YOU DID IT!'],
    [1080,'pixelpete','Clip that last dodge!'],
    [1085,'orbit_7','Bringing 142 friends over to celebrate!'],
    [2643,'pixelpete','Thanks for keeping me company on the night shift.'],
    [2649,'nightowl','Pete just dropped $25!'],
    [4812,'orbit_7','Did the mic cut out on the scene change?'],
    [4840,'mossbyte','Game sounds fine. Your voice is way down.'],
    [4874,'nightowl','Can barely hear you over the music.'],
    [4910,'hexrunner','Same here. Voice is really quiet.'],
    [4931,'mossbyte','The lighting here is unreal'],
    [4936,'orbit_7','That castle looks so far away'],
    [4941,'lunabloom','You made it to Moonrise Falls!'],
    [4946,'hexrunner','Go left and jump twice'],
    [4951,'pixelpete','First playthrough is always the best'],
    [4956,'nightowl','I could listen to this all day'],
    [4961,'emberfox','There’s a hidden passage behind the waterfall.'],
    [4962,'lunabloom','Hey! I’m free for co-op if that spot’s still open.']
  ];
  const promise = 'Luna, you’ve got the first spot next time we play co-op.';
  const moments = [
    {name:'The twelfth attempt',tag:'Boss win',start:1061,end:1085,hero:1078,lines:[[1062,'If I miss that last dodge again…'],[1073,'Wait. Wait.'],[1077,'We did it! Twelve tries.']],ids:[0,1,2,3,4],why:'Eleven misses set up one last dodge. Chat called for a clip two seconds after the win.',risk:'Start before the dodge so the payoff makes sense.',audience:'912 → 1,010 viewers · 16 → 69 messages/min'},
    {name:'A surprise raid',tag:'Raid',start:1085,end:1106,hero:1085,lines:[[1088,'Orbit, you brought the whole crew!'],[1098,'Welcome in. You just missed the best part.']],ids:[5],why:'Orbit brought 142 viewers in just after the win. The welcome works as a second beat.',risk:'Keep the welcome if you include the raid.',audience:'1,010 → 1,152 viewers · 69 → 88 messages/min'},
    {name:'The night shift',tag:'$25 gift',start:2637,end:2660,hero:2643,lines:[[2639,'We’ve been at this for a while.'],[2654,'All right, on to the falls.']],ids:[6,7],why:'Pete left a personal message with his donation while you were changing scenes.',risk:'There’s no thank-you in this excerpt. Follow up with Pete before sharing.',audience:'1,185 → 1,190 viewers · 21 → 29 messages/min'},
    {name:'First look at Moonrise Falls',tag:'The falls',start:4908,end:4945,hero:4931,lines:[[4912,'That’s the citadel up there.'],[4930,'Look at the light on the water.']],ids:[11,12,13,14],why:'The first glimpse of the falls stands on its own. Chat noticed the light at the same time.',risk:'Check the mix. Four viewers reported low voice audio after the scene changed.',audience:'1,262 → 1,284 viewers · 18 → 33 messages/min'}
  ];
  function fresh(){
    return {following:['lunabloom','nightowl'],notes:{},cleared:[],invited:false,
      moments:moments.map(({start,end})=>({start,end,status:'To review'}))};
  }
  function extra(){
    return {memories:[{text:'Invite Luna to the next co-op run.',who:'Streamer · Last stream · 01:08:14',quote:promise,kind:'Promise',id:'luna',history:[]},
      {text:'Go back to the bridge after reaching the falls.',kind:'Open thread',who:'Streamer · 00:19:14',quote:'Let’s go back to the bridge once we get to the falls.',history:[]},
      {text:'Keep the first run blind, even when I ask for directions.',kind:'Preference',who:'Streamer · Before the stream',history:[]}],
      help:false,proposed:true,spoilers:true,backseat:true,links:true,safety:true};
  }
  function answer(q,r,s){
    const text=q.toLowerCase();
    if (/promise|inv[i]|luna|co-?op/.test(text)) {
      const m=r.memories.find(x=>x.id==='luna');
      if (!m||m.hidden) return ['No active invitation saved. Check the change history in Continuity.','memory'];
      return [m.text+' '+(s.invited?'You marked the invitation as handled.':'Luna just checked in at 01:22:42.'),'luna'];
    }
    if (/sound|audio|mic|quiet/.test(text)) return ['Four people reported low voice audio after the scene change. The first report was at 01:20:12.','audio'];
    if (/raid|orbit/.test(text)) return ['Orbit brought 142 people over just after the bridge win at 00:18:05.','raid'];
    if (/pete|gift|donat|support/.test(text)) return ['Pete sent $25 at 00:44:03 and left a note about the night shift.','gift'];
    if (/clip|bridge|win|won|moment|dodge|attempt/.test(text)) return ['You beat the bridge guardian on try 12. The last dodge is at 00:17:58.','clip'];
    if (/spoiler|discover|progress|where|playthrough|game/.test(text)) return ['Confirmed on this run — '+(r.known.map(id=>Companion.facts.find(f=>f.id===id)?.name).join(', ')||'no discoveries yet')+'. Other facts stay private in this answer.','memory'];
    if (/miss|catch up/.test(text)) return [s.invited?'Luna’s invitation is handled. Check the audio reports and Pete’s donation.':'Luna is back for co-op. Pete donated $25 and four viewers flagged your audio.','audio'];
    const found=r.memories.find(m=>!m.hidden&&text.split(/[^a-z0-9]+/).some(w=>w.length>3&&!['what','about','that','have','were','with','this','need','when','does','said'].includes(w)&&m.text.toLowerCase().includes(w)));
    return found?[found.text,'memory']:['I can look up the co-op promise, audio reports, donation, raid, discoveries or bridge win in this sample stream.',null];
  }
  return {people,events,moments,promise,fresh,extra,answer};
})();
if(typeof module!=='undefined') module.exports=Session;
