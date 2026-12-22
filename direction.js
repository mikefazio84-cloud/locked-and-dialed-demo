'use strict';
// All cue times are seconds on Emberfall's existing, seekable 30 fps story clock.
const Direction=(()=>{
  const jump={at:14,prep:2,lift:8.4,land:10,reset:13};
  const landing=jump.at+jump.land;
  const intent=t=>t>=jump.at+jump.prep && t<landing?'crossing':'clear';
  const defaults=()=>({timing:'pause',priority:0});
  // Evaluate context when the event arrived, not when the dashboard was opened.
  function decide(event,settings){
    const immediately={at:event.at,reason:'normal'};
    if(!event.donation)return immediately;
    if(settings.timing==='now')return {at:event.at,reason:'streamer'};
    if(settings.priority>0&&event.donation>=settings.priority)return {at:event.at,reason:'moderator'};
    if(intent(event.at)==='crossing')return {at:landing,reason:'focus'};
    return immediately;
  }
  const due=(events,settings,time)=>events.map((event,id)=>({id,...decide(event,settings)}))
    .filter(e=>e.at<=time).sort((a,b)=>b.at-a.at||b.id-a.id).map(e=>e.id);
  // Eligibility is frozen at arrival. Ordering can change as the streamer
  // handles work or changes the live priority. Never rank a future event.
  function plan(events,settings,time,answered,first='audio'){
    const available=due(events,settings,time);
    const open=available.filter(i=>!answered(i));
    const category=e=>e.proof?'audio':e.raiders?'raid':e.donation?'tip':e.promise?'promise':'question';
    const order=first==='raid'?['raid','audio']:['audio','raid'];
    // Give a pending thank-you precedence over a welcome after one minute.
    const tier=e=>{
      if(e.donation&&settings.priority>0&&e.donation>=settings.priority)return 0;
      if(e.proof)return order.indexOf('audio')===0?1:3;
      if(e.donation&&time-e.at>=60)return 2;
      if(e.raiders)return order.indexOf('raid')===0?1:3;
      return e.donation?4:e.promise?5:6;
    };
    open.sort((a,b)=>tier(events[a])-tier(events[b])||events[a].at-events[b].at||a-b);
    const winner=events[open[0]], second=events[open[1]];
    let why='';
    if(second){
      switch(category(winner)){
        case 'audio':why=second.raiders?'Orbit’s raid brought '+second.raiders+' viewers. Check that they can hear your welcome.':second.donation?'Check the audio before thanking Pete so he can hear you.':'A possible audio problem affects the whole stream. Check it before replying.';break;
        case 'raid':why=second.proof?'You put raid welcomes first. The mic check is next.':second.donation?'Welcome the new arrivals while they’re here. Pete’s thank-you can wait.':'Welcome the new arrivals while they’re still here.';break;
        case 'tip':why=tier(winner)===0?'This tip meets your moderator’s $'+settings.priority+' priority rule.':time-winner.at>=60?'Pete has waited a minute for a thank-you.':'Pete hasn’t been thanked for his donation yet.';break;
        case 'promise':why='You made Luna a promise last stream. Hex’s question can wait.';break;
      }
    }
    return {open,why,order:[...open,...available.filter(i=>answered(i))]};
  }
  return {jump,landing,intent,defaults,decide,due,plan};
})();
if(typeof module!=='undefined')module.exports=Direction;
