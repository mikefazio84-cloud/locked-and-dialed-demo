// Render the vault with Emberfall's original characters, scale and gait.
function vault({t,rect,disc,star,actor,glow,diamond,rand,frac,gradient,smooth,line}){
  const {sin,cos,abs}=Math, gold='#ffd870';
  rect(0,0,432,216,gradient(0,175,['#100e29','#322660','#12618a','#68bdc6']));
  for(let i=0;i<120;i++){
    const x=rand(i)*432,y=rand(i+6)*162;
    rect(x,y,1,1,'#a0f1fe');if(sin(t+i)>.96)star(x,y,1,'#fff3b1');
  }
  // Glass windows, a distant skyline, hanging banners and illuminated columns.
  const q=t>=40;
  glow(270,91,106,q?'#ffcc77aa':'#41edff7f');
  for(let i=0;i<38;i++){
    const x=i*12,y=100+rand(i+6)*51;
    rect(x,y,13,170-y,'#2d3360');for(let j=0;j<5;j++)rect(x+2,y+4+j*6,2,2,'#ffc47f');
    for(let k=0;k<16;k++)rect(x+k*.4,y+k-16,k*.8,1,'#323064');
  }
  for(let i=0;i<5;i++){
    const x=54+108*i;
    for(let k=0;k<108;k++){
      const h=82-Math.sqrt(54**2-(k-54)**2);
      rect(x-54+k,0,1,h,'#211b40');rect(x-54+k,h,1,4,'#574f85');
      rect(x-54+k,h+5,1,2,'#ab92b2');
    }
    for(let y=35;y<155;y+=28)diamond(x,y,3,'#ffcf8577');
    rect(x,29,1,125,'#fde1b344');
    const a=x-55;
    rect(a-8,62,18,104,'#251e44');rect(a-6,68,4,94,'#534379');
    rect(a+8,78,2,86,'#a68599');
    for(const y of [61,67,141,151,158]){
      rect(a-11,y,24,6,'#191738');rect(a-10,y,22,2,'#71608a');rect(a-9,y,19,1,gold);
    }
    if(i!==2&&i!==3){
      rect(a-10,13,21,81,'#87365a');
      for(let k=0;k<11;k++)rect(a-10+k,94+k,21-2*k,1,'#87365a');
      diamond(a,70,8,gold);diamond(a,70,6,'#a73e55');star(a,70,3,gold);
    }
    for(let k=0;k<7;k++)rect(x-54+k*16,149,4,16,'#493864');
    rect(x-54,147,108,3,'#574378');rect(x-54,147,108,1,'#ab9cbb');
  }
  rect(0,166,432,50,gradient(166,216,['#463e65','#0c0e27']));
  for(let i=0;i<210;i++)rect(rand(i)*432,166+rand(i+35)*51,rand(i+17)*22,1,i%3?'#1a153f88':'#907c9a77');
  rect(0,166,432,2,'#e5af77');
  for(let x of [39,375]){
    rect(x-4,133,8,33,'#1b1833');rect(x-8,132,16,4,'#ef9d50');
    for(let i=0;i<27;i++){
      const k=frac(i*.88+t*1.1);rect(x+sin(i*2+k*3)*5*(1-k),131-k*16,3,3,i%2?gold:'#ff7a38');
    }
    glow(x,125,29,'#ff8327aa');
  }
  for(let i=0;i<4;i++){
    rect(251+i*3,161-i*4,41-i*6,5,'#36264e');rect(251+i*3,161-i*4,41-i*6,1,gold);
  }
  const x=129+smooth(t/8)*58+smooth((t-12)/6)*45+smooth((t-23)/6)*23;
  const guide=103+smooth(t/11)*39+smooth((t-21)/10)*55+smooth((t-34)/6)*104;
  actor(x,166,0,t<8||t>12&&t<18||t>23&&t<29);
  actor(guide,166,1,t<11||t>21&&t<31||t>34&&t<40);

  if(t<20){
    rect(258,135,28,14,'#4b2546');rect(258,137,28,3,gold);rect(261,130,22,6,'#8f4744');rect(270,138,4,5,gold);
    glow(272,135,22+9*sin(t*1.7),'#ffab3fc4');
  }else{
    const f=smooth((t-36)/4), cx=272+29*f, cy=112+sin(t*2)*3+(23-sin(t*2)*3)*f-35*sin(f*Math.PI);
    glow(cx,cy,q?57:44,'#ffad3faa');
    for(let i=0;i<22;i++){
      let u=frac(i/22+t*.24), a=i*14, r=(q?75:35)*u;
      star(cx+cos(a)*r,cy+sin(a)*r,u>.7?1:2,i%2?gold:'#fff9c5');
    }
    for(let i=-10;i<=10;i++){
      const h=5+abs((abs(i)%10)-5)*1.6;
      rect(cx+i,cy-h,1,h,'#ffbf36');rect(cx+i,cy-h,1,2,'#fffab2');
    }
    rect(cx-10,cy-2,21,2,'#fff099');diamond(cx,cy-5,2,'#fc5171');
    if(q)for(let i=0;i<90;i++){
      const u=frac(i/90+(t-40)*.16);
      rect(rand(i)*432+sin(i+u*5)*25,u*199,2,3,['#fc748f',gold,'#57f2e8'][i%3]);
    }
  }
  for(let i=0;i<50;i++)rect(frac(rand(i)+t*.009)*432,185-frac(rand(i+5)+t*.09)*120,2,2,i%2?'#fff392aa':'#fee08c66');
  for(let i=0;i<35;i++){
    const h=rand(i)*18;rect(i*13,216-h,16,h,'#0d0b24');
  }
}
// The vista is the demo's original still, with separate animated birds and motes.
function drawRun(canvas,t){
  const i=Story.chapter(t),local=t-Story.chapters[i][0];
  canvas.style.visibility=i===0?'hidden':'visible';
  if(i===1||i===2&&local<3)return Emberfall.draw(canvas,'runFalls',1.5+local+(i===2?20:0));
  if(i>=2)return Emberfall.draw(canvas,'vault',t-Story.chapters[2][0]);
}
function vista(canvas,t){
  const c=canvas.getContext('2d');c.clearRect(0,0,432,216);
  c.fillStyle='#261636';
  for(let i=0;i<6;i++){
    const x=Math.round((t*6+i*10+163)%440), y=Math.round(56+i%3*6+3*Math.sin(t+i));
    for(let j=-3;j<=3;j++)c.fillRect(x+j,Math.round(y+Math.abs(j)*Math.sin(t*5+i)*.7),1,1);
  }
  for(let i=0;i<66;i++){
    const a=t*.7+i*9,x=~~((i*127+t*4)%433),y=~~(204-((i*41+t*7)%96)+6*Math.sin(a));
    c.fillStyle='rgba(255,233,125,'+(.45+.42*Math.sin(a))+')';c.fillRect(x,y,2,2);
    if(Math.sin(a)>.89)c.fillRect(x+1,y-1,1,4);
  }
  c.fillStyle='#bceeff80';
  for(let i=0;i<38;i++)c.fillRect(~~(267+i%12),~~(131+((t*20+i*11)%34)),1,3);
}
// Pixel webcam. Head, eyelids, mouth, mic, studio LEDs and levels animate independently.
function webcam(canvas,t,talking){
  const c=canvas.getContext('2d'),s=Math.sin;
  function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
  function path(d,col){const a=d.split(' ').map(Number);for(let i=0;i<a.length;i+=4)r(...a.slice(i,i+4),col)}
  const ink='#161129',pink='#f56ac6',violet='#9f83ff',skin='#ffae79',dark='#bd5960';
  const grad=c.createLinearGradient(0,0,105,75);
  grad.addColorStop(0,'#583a95');grad.addColorStop(.5,'#2c214f');grad.addColorStop(1,'#923679');r(0,0,108,76,grad);
  for(let x=0;x<110;x+=6)r(x,0,2,76,'#170e3c42');
  path('0 7 33 2 0 10 23 1 0 32 32 3 4 23 12 9 17 20 4 12 22 17 4 15 81 43 27 4 89 32 8 11',ink);
  path('3 10 29 1 7 17 6 6 5 19 10 3 17 22 3 9 91 30 4 5',violet);
  for(let i=0;i<9;i++)r(82+i*3,10+Math.abs(i-4)*3,3,3,pink);
  path('28 25 45 45 23 36 55 40 17 57 63 19',ink);
  path('24 39 2 23 71 33 3 22 76 45 2 17',violet);
  path('30 62 44 14 37 58 30 16 25 67 57 10','#6f50c7');
  path('37 62 9 5 46 67 12 9 58 61 10 6 65 68 5 8','#392e73');
  path('28 66 10 2 29 64 7 3 70 62 6 5 76 67 4 9',violet);
  c.save();c.translate(0,Math.round(1.1*s(t*3)));
  path('43 51 15 12 47 60 9 5',dark);
  path('33 18 34 32 37 47 25 8 41 54 17 4 30 21 40 19 38 14 25 4',ink);
  path('35 28 26 19 38 44 22 9 41 51 15 5 58 35 8 11',dark);
  path('36 29 20 17 39 44 18 7 41 50 13 3 55 32 4 9 33 39 4 4',skin);
  path('36 40 4 3 51 41 6 2','#f78972');
  path('32 22 33 6 34 26 11 5 31 27 8 6 53 26 11 4 57 30 7 6 59 35 4 9 38 17 23 6 42 13 14 4 28 24 5 4 30 19 7 4 48 26 5 3',ink);
  path('32 21 11 2 37 18 9 2 45 16 10 2 42 24 6 2 56 21 7 2','#58314e');
  path('32 21 5 1 41 17 6 1 39 24 5 1 55 16 5 2','#aa526a');
  path('36 32 5 2 47 31 8 2',ink);
  for(let x of [37,48]){
    const blink=t%4.2>4.06;
    r(x,35,5,blink?1:5,ink);if(!blink)r(x,35,2,2,'#fff8ce');
  }
  r(42,41,3,2,dark);
  const m=talking?Math.round(2+2*s(t*19)):0;
  r(42,46,8,m+1,ink);r(49,45,2,2,ink);if(m>2){r(43,46,6,1,'#fff');r(44,46+m,4,1,pink)}
  path('31 21 3 18 34 15 4 8 37 12 8 4 43 10 15 4 56 12 8 4 63 15 4 8 66 21 4 20 61 30 11 18 64 48 6 3',ink);
  path('32 21 2 10 35 16 2 5 38 13 6 2 44 11 12 2 57 13 6 2 64 17 2 6 67 23 2 8 63 32 8 14',violet);
  path('65 34 6 11 61 35 2 9','#493977');r(67,35,2,8,pink);
  c.restore();
  path('0 66 25 5 12 61 14 6 21 55 11 10 25 46 13 15 28 44 7 2',ink);
  path('25 49 2 9 27 46 8 2 8 66 12 1','#9e88c6');r(30,52,5,2,violet);
  for(let i=0;i<6;i++){let h=talking?Math.round(6+4*s(11*t+i*5)):2;r(86+i*3,69-h,2,h,'#7af2c1')}
}
