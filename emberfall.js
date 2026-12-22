/* Emberfall. Each frame is a pure function of the sample broadcast time.
   Draw the same run in the tour, clip previews and the exported highlight. */
const Emberfall=(()=>{
  'use strict';
  const W=432,H=216, floor=166, pi=Math.PI;
  const {sin,cos,round,abs,pow}=Math;
  const cap=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>{const n=cap(x);return n*n*(3-2*n)};
  const frac=x=>x-Math.floor(x);
  const rand=x=>frac(sin(41.731*x+2.1)*31947.18);
  function draw(canvas,scene,t){
    const g=canvas.getContext('2d');
    g.imageSmoothingEnabled=false;
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))};
    const line=(x,y,a,b,c,w=1)=>{
      const n=Math.max(abs(round(x-a)),abs(round(y-b)),1);
      for(let i=0;i<=n;i++)rect(x+(a-x)*i/n,y+(b-y)*i/n,w,w,c);
    };
    const gradient=(a,b,colors)=>{
      const fill=g.createLinearGradient(0,a,0,b);
      colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c));return fill;
    };
    const glow=(x,y,r,c)=>{
      const grad=g.createRadialGradient(x,y,0,x,y,r);
      grad.addColorStop(0,c);grad.addColorStop(1,'transparent');rect(x-r,y-r,r*2,r*2,grad);
    };
    const disc=(x,y,r,c)=>{
      for(let i=-r;i<=r;i++){
        const w=Math.sqrt(r*r-i*i);rect(x-w,y+i,2*w+1,1,c);
      }
    };
    const diamond=(x,y,r,c)=>{
      for(let j=-r;j<=r;j++)rect(x-r+abs(j),y+j,(r-abs(j))*2+1,1,c);
    };
    const star=(x,y,s,c)=>{rect(x-s,y,2*s+1,1,c);rect(x,y-s,1,2*s+1,c)};
    const bridge=scene==='bridge',dusk=scene==='camp',skyX=bridge?246:dusk?300:136;
    rect(0,0,W,H,gradient(0,147,dusk?['#171741','#5b478e','#f69b91']:['#3b3479','#aa62a5','#ff977c','#ffcf88']));
    for(let i=0;i<80;i++){
      const x=rand(i)*W,y=rand(i*20)*62;
      rect(x,y,1,1,'#ffd7de88');if(sin(t*1.5+i)>.94)star(x,y,1,'#ffe9b9');
    }
    glow(skyX,74,78,'#ffcf8099');disc(skyX,74,28,dusk?'#ffeee8':'#ffdf94');
    for(let i=0;i<56;i++){
      let x=(rand(i+400)*580+t*(1+rand(i)*1.2))%580-95,y=31+rand(i+61)*69;
      const w=5+rand(i+3)*44;
      rect(x,y,w,2,'#ffa09285');rect(x+5,y-2,w*.45,2,'#ffbbbb60');
      rect(x+12,y+2,w*.88,1,'#ffd1a160');
    }
    for(let i=0;i<3;i++){
      const color=['#af649c','#7c548f','#53437a'][i];
      for(let x=0;x<W;x+=2){
        const dx=x+(bridge?125:0)+i*98;
        const y=99+17*i+sin(dx/29)*10+sin(dx/19)*7+sin(dx/4.8)*3+rand(dx)*4;
        rect(x,y,2,161-y,color);
      }
    }
    const castle=bridge?105:220;
    function tower(x,y,w,h){
      rect(x,y,w,h,'#43366a');rect(x,y,2,h,'#7d5892');
      rect(x-2,y,w+4,3,'#342c58');
      for(let j=0;j<w+6;j++)rect(x-2+j*.5,y-j-1,w+4-j,1,'#372c5d');
      rect(x+w*.5,y-w-11,1,8,'#2f224e');
      for(let j=0;j<7;j++)rect(x+w*.5+j,y-w-10+sin(t*2+j/2),1,3-j*.28,'#ee777d');
      for(let i=4;i<h-4;i+=7)rect(x+w/2,y+i,2,3,'#ffa460');
    }
    for(let i=0;i<8;i++)tower(castle-30+i*8,90+abs(i-4)*5+rand(i)*9,6+rand(i+1)*5,47);
    tower(castle-3,69,11,69);tower(castle+10,83,8,55);
    rect(0,130,W,65,gradient(130,186,['#7e6097','#3f447b','#202c54']));
    for(let i=0;i<95;i++){
      const y=131+rand(i+3)*47;
      rect(rand(i+20)*W+sin(t+i)*2,y,rand(i)*20,1,i%3?'#b799ed58':'#ffe4b760');
    }
    for(let i=0;i<7;i++){
      const x=frac(1.2+i*.03-t*.014)*508-44, y=57+sin(i*5+t*.7)*7;
      const v=round(1.7*sin(t*5+i));
      line(x-3,y-v,x,y,'#513054');line(x,y,x+3,y-v,'#513054');
    }
    function tree(x,b,h,c){
      rect(x-1,b-h,2,h,c);
      for(let j=0;j<6;j++){
        const w=h*(.055+j*.022);
        for(let i=0;i<7;i++)rect(x-w*i/6,b-h+j*h*.118+i*h*.032,2*w*i/6+1,Math.ceil(h*.035),c);
      }
    }
    for(let i=0;i<40;i++){
      const side=i%2?W:0, dir=i%2?-1:1, x=side+dir*rand(i+1)*80;
      tree(x,164,16+rand(i+2)*48,'#353362');
    }
    if(!bridge&&!dusk){
      // Basalt columns and a curtain of water. The opening is never visible before discovery.
      for(let i=0;i<19;i++){
        let x=262+10*i,y=79-i*3+rand(i)*23;
        rect(x,y,16,168-y,'#272646');rect(x,y,3,162-y,'#514571');
        rect(x-1,y,16,4,'#675987');rect(x-1,y,9,1,'#c48cb0');
        if(i%2===0)tree(x+5,y+2,20+rand(i)*42,'#2c2852');
      }
      const open=smooth((t-19)/2.5);
      if(open>0){
        disc(323,135,24,'#815888');rect(299,135,49,32,'#815888');
        disc(323,135,20,'#17142f');rect(303,135,41,32,'#17142f');
        glow(323,156,33,'#ffb540bb');diamond(323,139,5,'#fff1a0');diamond(323,139,3,'#e97839');
        for(let i=0;i<4;i++)rect(309-i*3,155+i*3,28+i*6,2,'#f9b771');
      }
      const water=gradient(51,166,['#ece9ff','#85caf4','#3460a4','#79c6ea']);
      for(let i=0;i<48;i++){
        const x=276+i*2, y=60+sin(i/9)*3;
        const d=x-323, spread=1-open*.56;
        const dx=323+d*spread+(d<0?-1:1)*open*26;
        rect(dx,y,3,166-y,water);rect(dx,y,2,2,'#ffe4ee');
        const v=frac(t*(.47+rand(i)*.63)+rand(i+4));
        rect(dx,y+(165-y)*v*v,1,6+rand(i)*11,i%2?'#ccf7ff99':'#ffffff69');
        if(i%5===0)rect(dx,y,1,162-y,'#fff6ff48');
        const h=frac(t*.9+i/8);rect(dx+sin(i)*h*10,164-27*h*(1-h),3,2,'#cbffffcc');
      }
      for(let i=0;i<8;i++)rect(267+i*15,58+sin(i)*2,18,2,'#ffefff');
    }
    const stone=bridge?'#514060':'#3d3858';
    rect(0,floor,W,50,bridge?'#201931':'#242039');
    for(let i=0;i<8;i++){
      if(bridge){
        const x=12+i*64;disc(x+20,207,23,'#574467');disc(x+20,208,20,'#453f70');
        rect(x,208,41,12,'#3d3c68');rect(x+4,211,15,1,'#babbff66');
      }
      for(let k=0;k<22;k++){
        const x=k*23-11*(i%2);
        if(i>1&&bridge&&x%64<47)continue;
        rect(x,floor+i*7,22,6,i===0?stone:'#322843');
        rect(x,floor+i*7,21,1,i===0?'#ffbe88':'#58405e');
      }
    }
    for(let i=0;i<72;i++){
      const x=rand(i+9)*W;
      if(!bridge)rect(x,164-rand(i)*3,2,rand(i)*5+2,'#538579');
      rect(x,166,rand(i)*7,1,'#f3b083');
    }
    for(const x of (bridge?[28,399]:[26,244,398])){
      rect(x-3,141,6,25,'#31253e');rect(x-6,139,12,4,'#4c3454');
      rect(x-3,130,6,9,'#ffba4e');rect(x-2,131,4,7,'#fff39d');rect(x-5,128,10,3,'#2e233e');
      glow(x,134,18+sin(t*4+x)*2,'#ffad3c88');
    }
    function actor(x,y,color,running,jump=0){
      const phase=t*12+color, bob=round(running?abs(sin(phase))*2:sin(t*3)*.65);
      y=round(y);x=round(x);
      const red=color===0,c=red?'#df4344':'#4986f0', light=red?'#ff9b53':'#95eaff',shade=red?'#872a50':'#4145a6';
      rect(x-9,floor-2,18,2,'#130e29aa');
      // Separate gait, cloth, head, rim light and planted foot.
      for(let s of [-1,1]){
        const toe=x+s*(jump?6:running?sin(phase)*5:3);
        line(x+s*2,y-9,toe,y-3-(jump?3:running?Math.max(s*cos(phase)*4,0):0),'#171527',3);
        rect(toe,y-2-(jump?3:running?Math.max(s*cos(phase)*4,0):0),5,2,'#241b32');
      }
      y-=bob;
      for(let i=0;i<(running?17:12);i++){
        rect(x-4-i,y-16+i*.47+sin(t*6-i*.5)*1.5,2,8-i*.3,shade);
        rect(x-4-i,y-16+i*.47+sin(t*6-i*.5)*1.5,2,2,c);
      }
      rect(x-5,y-16,11,10,'#2b2549');rect(x-6,y-14,6,8,shade);
      rect(x-5,y-10,11,2,'#9e6c51');rect(x+2,y-10,2,2,'#ffdc83');
      rect(x-7,y-24,14,10,shade);rect(x-5,y-27,10,3,c);rect(x-5,y-25,12,11,c);
      rect(x-3,y-27,8,1,light);rect(x+5,y-25,2,2,light);
      rect(x-1,y-22,9,6,'#18182f');rect(x+1,y-21,1,3,'#fff4bf');rect(x+5,y-21,1,3,'#fff4bf');
      rect(x-7,y-16,14,2,light);rect(x+4,y-13,4,5,c);rect(x+5,y-9,3,3,'#ffc489');
      rect(x-7,y-12,3,5,c);
      if(running&&!jump)for(let i=0;i<6;i++){const u=frac(i/6+t*1.8);rect(x-5-u*19,162-sin(u*pi)*4,2,2,'#ffce9266')}
    }


    if(scene==='vault'){
      vault({t,rect,disc,star,actor,glow,diamond,rand,frac,gradient,smooth,line});
      return;
    }
    if(bridge){
      // Three pulses cross the bridge. The last one passes under the player at 00:17:56.
      const phase=t-1061,win=phase>=16;
      const jumpCenters=[4,9,15],x=68+Math.min(16,Math.max(0,phase))*9+smooth((phase-16.6)/4)*102;
      let height=0;
      for(const center of jumpCenters){
        const u=(phase-center+.7)/1.4;
        if(u>=0&&u<=1)height=4*u*(1-u)*42;
        const px=68+center*9-(phase-center)*81;
        if(px<352&&px>-12){
          for(let i=6;i>=0;i--)rect(px+i*3,155+i,3,11-i,i%2?'#ff966a':'#ff5074');
          glow(px,156,20,'#ff6b3fcc');star(px,158,4,'#ffefae');
        }
      }
      const cy=118+sin(t*2.6)*4;
      if(!win){
        glow(351,cy,43,'#f778674f');
        for(let i=0;i<6;i++){
          const a=t*.95+i*pi/3;diamond(351+cos(a)*31,cy+sin(a)*31,4,'#d79375');
        }
        diamond(351,cy,23,'#281e3c');diamond(351,cy,20,'#966585');
        diamond(351,cy,16,'#3c3150');diamond(351,cy,11,'#ff8960');
        diamond(351,cy,7,'#ffdb82');diamond(351,cy,4,'#fff8dc');
      }else{
        const u=Math.min(1,(phase-16)/1.3);
        for(let i=0;i<55;i++){
          let a=i*4.1;
          const age=phase-16, d=age*(26+rand(i)*44);
          if(age<2.7)star(351+cos(a)*d,cy+sin(a)*d+age*age*15,age<1?2:1,'#ffe69b');
        }
        glow(351,cy,70*(1-u)+6,'#ffdd75cc');
        for(let i=0;i<45;i++)rect(5+rand(i+8)*421+sin(t+i)*8,frac((phase-16)*.26+rand(i))*164,2,3,['#ffb555','#fff6c3','#92e2f4'][i%3]);
        for(let i=0;i<3;i++)star(330+i*12,130+sin(t*3+i)*4,3,'#fff1ad');
      }
      actor(x,floor-height,0,phase>0&&phase<21,height);
      if(phase>24)actor(48+smooth((phase-24)/5)*218,floor,1,phase<29);
    }else if(dusk){
      for(let i=0;i<30;i++){const a=frac(i/30+t*.93);rect(257+sin(i*13+a*5)*11*(1-a),165-22*a,4,5,a<.6?'#ffa53f':'#ffef77')}
      glow(257,156,43,'#fc993577');actor(211,floor,0,false);
    }else{
      const advance=smooth((t-8)/7),enter=smooth((t-16)/5.5);
      const interactive=scene==='runFalls';
      let x=84+advance*98+enter*136+(interactive?57*(1-advance):0);
      if(t<0)x=45+smooth((t+43)/39)*39;
      if(interactive)actor(103+advance*43+enter*135,floor,1,t>8&&t<15||t>16&&t<21.5);
      else if(t>3)actor(-20+smooth((t-3)/4)*74+advance*92+enter*135,floor,1,(t<7||t>8&&t<15||t>16&&t<21.5));
      const leap=t>=12.5&&t<14.5?abs(sin(pi*(t-12.5)))*23:0;
      actor(x,floor-leap,0,(t>8&&t<15)||(t>16&&t<21.5)||t<0,leap);
      if(t>21)for(let i=0;i<7;i++)star(303+rand(i)*40,120+frac(rand(i)+t*.3)*28,1,'#fff0a4');
    }
    for(let i=0;i<44;i++){
      const x=frac(rand(i+33)+t*.012)*W,y=170-frac(rand(i+5)+t*.06)*61;
      rect(x,y,1+(i%2),1+(i%2),'#ffea97b3');
    }
    for(let i=0;i<23;i++){
      const x=rand(i)*W, y=H+12;
      tree(x,y,15+rand(i+14)*18,'#17132c');
    }
    tree(2,211,114,'#1a1733');tree(431,213,100,'#1a1733');
  }
  function shot(seconds){
    return seconds<2000?['bridge',seconds]:seconds<3800?['camp',seconds-2643]:['falls',seconds-4962];
  }
  return {draw,shot,W,H};
})();
if(typeof module!=='undefined')module.exports=Emberfall;

