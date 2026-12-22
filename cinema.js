'use strict';
// The film, reactions and overlays sample a single playhead. No independent timers.
const Cinema=(()=>{
  let images;
  const prepare=()=>images??=['emberA','emberB','facesRay'].map(name=>{
    const img=new Image();img.src='assets/'+name+'.png';return img;
  });
  const moving=matchMedia('(prefers-reduced-motion: reduce)');
  const {jump,landing}=Direction;
  const scenes=[[0,0],[10,1],[jump.at,2],[jump.at+jump.lift,3],[landing,4],[34,5],[54,6],[74,7]];
  // Expression cuts follow Rayux's words and the discoveries rather than a loop.
  const reactions=[[0,0],[5,1],[10,2],[14,3],[19,4],[landing,5],[29,7],[34,6],[39,2],[44,7],[54,6],[59,3],[65,2],[70,1],[74,6],[79,2],[85,8],[90,5]];
  const smooth=x=>x*x*(3-2*x);
  function tile(c,img,n,grid,w,h,z=1,x=.5,y=.5){
    if(!img.naturalWidth)return;
    const sw=img.naturalWidth/grid,sh=img.naturalHeight/grid;
    const f=Math.min((sw-7)/w,(sh-7)/h)/z;
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    c.drawImage(img,sw*(n%grid)+3.5+(sw-7-w*f)*x,sh*Math.floor(n/grid)+3.5+(sh-7-h*f)*y,w*f,h*f,0,0,w,h);
  }
  function face(el,n){
    if(!images[2].naturalWidth||el.dataset.frame===String(n))return;
    el.dataset.frame=String(n);
    tile(el.getContext('2d'),images[2],n,3,el.width,el.height);
  }
  function landscape(c,n,t,portion){
    const w=c.canvas.width,h=c.canvas.height,p=smooth(portion);
    const z=moving.matches?1:1+.035*p;
    tile(c,images[n<4?0:1],n%4,2,w,h,z,n===0?.78:n===6?.54:.5,n===7?.05:.46);
  }
  function render(canvas,webcam,t,reply){
    const i=scenes.findLastIndex(s=>s[0]<=t),[start,n]=scenes[i];
    const p=Math.min(1,(t-start)/((scenes[i+1]?.[0]??94)-start));
    const c=canvas.getContext('2d',{alpha:false});
    landscape(c,n,t,p);
    face(webcam,reply?2:reactions.findLast(s=>s[0]<=t)[1]);
  }
  function load(redraw){prepare();Promise.all(images.map(img=>img.decode())).then(redraw).catch(()=>{for(const image of images)image.addEventListener('load',redraw,{once:true});redraw()})}
  return {render,load,face};
})();
