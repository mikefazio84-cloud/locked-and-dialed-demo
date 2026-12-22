'use strict';
/* A reveal is a presentation of already-moderated rows. It grants no permissions.
   All times come from the story clock, including the four-second preview. */
const Party=(()=>{
  const lead=4, highlight=7;

  function release(initial,result,sentAt,now){
    return initial.kind==='Spoiler'&&initial.held&&!result.held&&
      Number.isFinite(initial.at)&&sentAt<initial.at&&initial.at<=now?initial.at:null;
  }

  function project({row,initial,result},now){
    const {at,user,event}=row;
    const released=release(initial,result,at,now);
    const placeholder=result.kind==='Spoiler'?'Spoiler hidden':result.kind==='Backseating'?'Advice hidden':'Message hidden';
    return {at,user,event,sortAt:released??at,unlocked:released!==null,
      held:result.held,msg:result.held?placeholder:row.msg};
  }

  // Waiting rows have no original text. Streamer rows have no future target.
  function group(rows,now,viewer,memory){
    const byTime=new Map();
    for(const row of rows){
      if(row.at>now)continue;
      const open=row.unlocked&&!row.held&&row.sortAt<=now&&row.at<row.sortAt;
      const waiting=viewer&&row.held&&row.opens&&memory.find(m=>m.id===row.opens);
      const at=open?row.sortAt:waiting?.at;
      if(at==null||!open&&(at<=now||now<at-lead))continue;
      if(!byTime.has(at))byTime.set(at,{at,waiting:!open,rows:[]});
      byTime.get(at).rows.push(row);
    }
    const parties=[...byTime.values()].filter(p=>p.rows.length>1).sort((a,b)=>a.at-b.at);
    const members=new Set(parties.flatMap(p=>p.rows));
    const items=rows.filter(row=>row.at<=now&&!members.has(row)).map(row=>({at:row.sortAt,row}));
    // Keep ordinary chat separate even if it arrived at the exact reveal.
    for(const party of parties)items.push({at:party.at,party});
    items.sort((a,b)=>a.at-b.at);
    const current=parties.findLast(p=>p.waiting||now-p.at<highlight);
    return {parties,items,current};
  }

  // This shortcut is a viewer-only tour of the scripted crowd. Actual delivery
  // always uses the current chat, including the visitor's own messages.
  function schedule(story){
    const counts=new Map();
    for(const [at,,msg] of story.lines){
      const time=story.check(msg,at).at;
      if(time!=null)counts.set(time,(counts.get(time)||0)+1);
    }
    return [...counts].filter(([,n])=>n>=2).map(([at])=>at).sort((a,b)=>a-b);
  }

  function glyph(locked){
    return locked?icon('lock',21):`<svg class="partyPop" width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="m4 28 5-16 11 11-16 5Z" fill="#fff3bd" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="m7 19 6 6m-4-13 11 11m-3-8c6-8 5 0 11-8M14 10c0-4 4-3 3-7m5 15c4-2 4 1 7-1" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M24 1v6m-3-3h6M5 5v4M3 7h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;
  }
  function card(p,now,stamp,renderRow){
    const n=p.rows.length, fresh=!p.waiting&&now-p.at<highlight;
    const title=p.waiting?'Waiting for the reveal':'Reveal party';
    const description=p.waiting?n+' hidden from Rayux':n+' unlocked together';
    const tag=p.waiting?'div':'button';
    const button=p.waiting?'':` type="button" data-party="${p.at}" aria-label="Read all ${n} messages unlocked together at ${stamp(p.at)}"`;
    return `<section class="partyCard ${p.waiting?'queued':'opened'}${fresh?' celebrating':''}" data-at="${p.at}" aria-label="${title}">
      <${tag} class="partyHead"${button}>${glyph(p.waiting)}
        <span><b>${title}</b><small>${description}</small></span>
        <time>${stamp(p.at)}</time>${p.waiting?'':icon('next',16)}
      </${tag}>
      ${p.rows.map(r=>renderRow(r,p)).join('')}
    </section>`;
  }

  return {lead,highlight,project,group,schedule,card,glyph};
})();
if(typeof module!=='undefined')module.exports=Party;
