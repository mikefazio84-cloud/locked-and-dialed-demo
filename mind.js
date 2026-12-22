'use strict';
/* The viewer's window into L&D's memory. Shows what Rayux knows, the hint rule he
   last spoke, and which missing fact each hidden message is waiting for.
   Questions about the future must never be passed to the streamer dashboard. */
const Mind=(()=>{
  const {memory,ruleAt}=Story;
  const get=id=>document.getElementById(id);
  const fact=id=>memory.find(m=>m.id===id);
  let states={}, rule=null;
  const lock=()=>icon('lock',16), tick=()=>icon('check',16);
  function mount(){
    states={};rule=null;
    get('mindPanel').innerHTML=`<h2 id="modalTitle">${icon('layers',19)} What Rayux knows</h2>
      <div id="heardRule" data-target="hints"></div>
      <ol id="mindList">${memory.map(m=>`<li data-target="${m.id}" hidden></li>`).join('')}</ol>`;
  }
  // Count messages by the discovery that will release them.
  function waiting(rows){
    const n={};
    for(const {held,opens} of rows)if(held&&opens)n[opens]=(n[opens]||0)+1;
    return n;
  }
  function row(m,known,count,released,latest){
    if(known)return `<i class="mindMark">${tick()}</i><div><b><span class="long">${m.name}</span><span class="brief">${m.short}</span></b><q>${m.says}</q>${released&&latest?`<small class="freed">${released} message${released>1?'s':''} let through</small>`:''}</div>`;
    return `<i class="mindMark">${lock()}</i><div><b><span class="long">${m.ask}</span><span class="brief">${m.brief}</span></b><small class="${count?'waits':''}">${count?`<span class="long">${count} message${count>1?'s':''} waiting</span><span class="brief">${count}</span>`:'<span class="long">Still a secret</span>'}</small></div>`;
  }
  const answered={hints:'off',title:'Hint received',note:'One was enough. No more hints.'};
  function render(t,rows){
    const counts=waiting(rows), request=ruleAt(t);
    const now=request.hints==='jump'&&rows.some(r=>r.asked)?answered:request;
    if(rule!==now){
      rule=now;
      const el=get('heardRule');
      el.dataset.hints=now.hints;
      el.innerHTML=`${icon('mic',17)}<div><b>${now.title}</b>${now.says?`<q>${now.says}</q>`:`<small>${now.note||'L&amp;D is listening to Rayux.'}</small>`}</div>`;
    }
    // Only the newest discovery reports what it let through, so the panel keeps its height.
    const newest=memory.findLast(m=>t>=m.at);
    const crown=Story.crownAt(t);
    for(const m of memory){
      const el=get('mindList').querySelector(`[data-target="${m.id}"]`), known=t>=m.at;
      const released=known&&m.ask?rows.filter(r=>r.unlocked&&r.sortAt===m.at).length:0;
      const latest=m===newest, key=[known,known?released:counts[m.id]||0,latest,crown].join();
      if(states[m.id]===key)continue;
      states[m.id]=key;
      el.hidden=(!known&&(!m.ask||m.pendingOnly&&!counts[m.id]))||(m.id==='crownName'&&crown==='found');
      if(m.id==='crownName'&&known){
        el.className='heardOnly';
        el.innerHTML=`<i class="mindMark">${icon('mic',16)}</i><div><b>Heard of the lost crown</b><q>${Story.quote(m.at)}</q>${released?`<small class="freed">${released} message${released>1?'s':''} let through</small>`:''}</div>`;
      }else{
        const item=m.id==='crown'&&crown==='heard'?{...m,ask:'Where is the lost crown?'}:m;
        el.className=known?'known':'secret';
        el.innerHTML=row(item,known,counts[m.id],released,latest);
      }
    }
  }
  function chip(result,t){
    if(result.at===Story.foundAt&&Story.crownAt(t)==='heard')return 'Held until Rayux finds the crown';
    if(result.needs)return (result.at===null?'Held. He doesn’t know ':'Held until he learns ')+fact(result.needs).until;
    if(result.kind==='Unconfirmed')return 'Held. The story hasn’t confirmed this';
    if(result.reason==='answered')return 'Held. He already got one hint';
    if(result.reason==='unrelated')return 'Held. He only asked about the jump';
    if(result.reason==='mixed')return 'Held. It gives away what to do';
    if(result.kind==='Backseating'&&!result.nudge)return 'Hint held. He said “no hints”';
    if(result.kind==='Backseating')return 'Held. It nudges him toward a secret';
    return null;
  }
  return {mount,render,chip,fact};
})();
