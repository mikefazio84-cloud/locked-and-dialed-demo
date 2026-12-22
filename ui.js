'use strict';
const icons = {
  radio:'<circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4m8.4 0a6 6 0 0 0 0-8.4M5 5a10 10 0 0 0 0 14m14 0a10 10 0 0 0 0-14"/>',
  book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  layers:'<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  shield:'<path d="m12 2 8.5 3v6c0 5.5-4.5 9-8.5 11-4-2-8.5-5.5-8.5-11V5zM8.5 12l2.4 2.4 4.8-5.2"/>',
  chat:'<path d="M7 19H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-6l-6 3zM7 9h10M7 13h6"/>',
  git:'<path stroke="none" fill="currentColor" d="M12 .6a11.7 11.7 0 0 0-3.7 22.8c.6.1.8-.3.8-.6v-2.3c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.9 2.7 1.4 3.4 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.4-1.3-5.4-5.8 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.2-3.2 0 0 1-.3 3.3 1.2a11 11 0 0 1 6 0C17.5 4.8 18.5 5 18.5 5c.7 1.7.3 2.9.2 3.2.8.8 1.2 1.9 1.2 3.2 0 4.5-2.8 5.5-5.4 5.8.5.4.8 1.2.8 2.3v3.3c0 .3.2.7.8.6A11.7 11.7 0 0 0 12 .6"/>',
  spark:'<path d="M10 3c1.4 7.5 2.5 8.5 9 10-6.5 1.5-7.6 2.5-9 10-1.4-7.5-2.5-8.5-9-10 6.5-1.5 7.6-2.5 9-10ZM19 1v6m-3-3h6"/>',
  eye:'<path d="M2 12Q12-4 22 12 12 28 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  hide:'<path d="M2 2l20 20M9 5.5Q17 3.5 22 12l-3 4M5 7l-3 5q5 9 14 6m-6-8a3 3 0 0 0 4 4"/>',
  game:'<path d="M8 6h8c3 0 4.5 2 5 5l1 5q.8 5-3.1 3L16 16H8l-2.9 3Q1 21 2 16l1-5q1-5 5-5ZM6 11h4M8 9v4m7-1h.1m2-2h.1"/>',
  pause:'<path fill="currentColor" stroke="none" d="M5 4h5v16H5zm9 0h5v16h-5z"/>',
  play:'<path fill="currentColor" d="M6 3v18l14-9z"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5"/>',
  sound:'<path d="M3 9h4l5-4v14l-5-4H3zm13 0q3 3 0 6m3-9q6 6 0 12"/>',
  expand:'<path d="M3 9V4h6m6 0h6v5M3 15v5h6m6 0h6v-5"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  next:'<path d="m9 6 6 6-6 6"/>',prev:'<path d="m15 6-6 6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',external:'<path d="M6 18 18 6M7 6h11v11"/>',
  reset:'<path d="M3 11a9 9 0 1 1 3 8M3 4v7h7"/>',
  settings:'<path d="M3 7h5m4 0h9M3 17h10m4 0h4"/><circle cx="10" cy="7" r="2.4"/><circle cx="15" cy="17" r="2.4"/>',
  send:'<path d="m3 3 18 9L3 21l3-9zM6 12h8"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.1"/>',
  flag:'<path d="M5 21V4q4-2 7 0t7 0v10q-4 2-7 0t-7 0"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 4v3"/>'
};
const icon = (name, size=18) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const tool = (action, label, glyph, extra='') => `<button type="button" class="tool ${extra}" data-do="${action}" aria-label="${label}" title="${label}">${icon(glyph)}</button>`;

// Each mask describes half a symmetrical pixel portrait, outside to center.
const sprites = {
  frog: ['#75dfab','#194c42','#80db70','#4ea954','..aaa. .aaaaa .awwaa .awkka aaaaaa aaappp babkkk .baaww ..bwww ..bbba'],
  fox: ['#ffad76','#673838','#ff8737','#b74c21','a..... aa.... awaa.. abaaaa .aaaaa .akkaa waakwa .wwwwk ..wwww ...bbb'],
  bunny:['#ff93cc','#643656','#ffdcf4','#ed8fb4','..aa.. .abaa. .abaa. .abaa. .aaaaa aaaaaa aakkaa appaak .aaaaa ..bbbb'],
  owl: ['#86ccff','#243e71','#85bdff','#487ae3','a....a aa..aa abbaaa .aaaab .awwwa aawkkw abwkkw .bwwwa ..bbaq ..bbba'],
  ghost:['#bb9aff','#45316e','#c6aeff','#896ee0','....aa ..aaaa .aaaaa .aaaaa .aakka .aakka .paapp .aaaaa .aaaaa .a..aa'],
  robot:['#f5cd6e','#594626','#f7be4f','#ce803b','.....q .....b .aaaaa .awwaa aakkkk bakqqk bakqqk .aaaaa ..bbbb ...aaa'],
  bear: ['#6bdada','#134b58','#61d3cd','#2ca6ad','.aaa.. abbaa. abbaaa .aaaaa .aaaaa aakkaa aaaaaw .aawwk .aawww ..bbbb'],
  user: ['#acaaff','#3a365c','#9089ff','#6865d7','....aa ...aaa ..aaaa ..awaa ..aaka ...aaa .....b ..aaaa .aaaaa aaaaaa']
};
const crests={
  fox:'<path d="m6 6 6 3 4-1 4 1 6-3-2 13-8 7-8-7Z"/><path d="m11 15 5 6 5-6m-5 6v4"/>',
  frog:'<path d="M7 23Q5 8 24 7q1 20-17 16l12-11M13 18v-4m4 0h5"/>',
  owl:'<path d="M23 20A10 10 0 0 1 12 6a10 10 0 1 0 11 14ZM22 6v7m-3.5-3.5h7"/>',
  ghost:'<circle cx="16" cy="16" r="8"/><ellipse cx="16" cy="16" rx="13" ry="4.4" transform="rotate(-35 16 16)"/>',
  robot:'<path d="m16 5 10 6v10l-10 6-10-6V11Zm0 6 5 3v5l-5 3-5-3v-5Z"/>',
  bear:'<path d="M10 25V7h7a6 6 0 1 1 0 12h-3m0-4h3a2 2 0 0 0 0-4h-3"/>',
  bunny:'<path d="M16 26V16Q6 16 9 6q7 1 7 10 0-9 7-10 3 10-7 10m0 9Q5 25 5 16q9 0 11 9 2-9 11-9 0 9-11 9Z"/>',
  user:'<circle cx="16" cy="11" r="5"/><path d="M7 26a9 8 0 0 1 18 0"/>'
};
function portrait(id) {
  if(typeof document!=='undefined'&&document.body?.classList.contains?.('simulator')){
    const [ink,bg]=sprites[id];
    return `<svg class="portrait" aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="background:${bg}">${crests[id]}</svg>`;
  }
  const [, bg, a,b, rows] = sprites[id];
  const palette = {a,b,w:'#fff5e7',k:'#17152c',p:'#fb8786',q:'#ffb934'};
  const dots = rows.split(' ').map((row,y) => [...row].map((v,x) => v==='.'?'':`<path fill="${palette[v]}" d="M${x+2} ${y+3}h1v1h-1zM${13-x} ${y+3}h1v1h-1z"/>`).join('')).join('');
  return `<svg class="portrait" shape-rendering="crispEdges" aria-hidden="true" viewBox="0 0 16 16" style="background:${bg}">${dots}</svg>`;
}
const safe = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
