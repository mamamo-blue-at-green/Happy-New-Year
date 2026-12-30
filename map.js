// The valley map: ground, buildings and everything that moves on it.
const PLACE = { mail:[.23,.43], garden:[.73,.54], night:[.25,.73], mid:[.5,.17] };
const NAMES = { mail:'Mailbox', garden:'Garden', night:'Night Sky', mid:'Midnight' };
const X = k => Math.round(PLACE[k][0]*W), Y = k => Math.round(PLACE[k][1]*H);
const horizon = () => Math.round(H*.22);
let ground;
const P = PLACE;

function path(c){const pts=[[.5,.215],[.6,.31],[.4,.38],[.3,.47],[.5,.53],[.66,.6],[.52,.68],[.34,.77],[.46,.86],[.56,1.02]];
 const line=[];for(let i=0;i<pts.length-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],d=pts[i+1],e=pts[Math.min(pts.length-1,i+2)];
  for(let t=0;t<1;t+=.04){const f=k=>.5*(2*b[k]+(d[k]-a[k])*t+(2*a[k]-5*b[k]+4*d[k]-e[k])*t*t+(3*b[k]-a[k]-3*d[k]+e[k])*t*t*t);line.push([f(0)*W,f(1)*H,3+i*.55])}}
 for(const[x,y,r]of line)disc(c,x|0,y|0,r+1.5|0,3,'#8a7a55');
 for(const[x,y,r]of line)disc(c,x|0,y|0,r|0,2,'#d3ac7c');
 for(const[x,y,r]of line)if(rnd()<.5)R(c,x+(rnd()-.5)*r*1.5,y,2,1,rnd()<.5?'#bf9468':'#e3c394')}

function round(c,x,y,r,leaf,hi,sw){R(c,x-2,y-4,5,9,'#7a5240');R(c,x-1,y-4,1,9,'#96684d');
 disc(c,x+sw,y-r-2,r+1,r,K);disc(c,x+sw,y-r-2,r,r-1,leaf);disc(c,x+sw-3,y-r-5,r>>1,r>>2,hi);
 for(let i=0;i<9;i++)R(c,x+sw+((i*13)%(r*2-4))-r+2,y-r*2+2+((i*7)%(r+2)),1,1,i%2?hi:'#ffd0dc')}
function pine(c,x,y,h,sw){R(c,x-1,y-3,3,6,'#6b4a3d');for(let i=0;i<4;i++){const w=4+i*3,yy=y-h+i*(h/5);for(let j=0;j<7;j++){const ww=Math.round(w*j/6)+1,s=i<2?sw:0;R(c,x-ww-1+s,yy+j,ww*2+3,1,K);R(c,x-ww+s,yy+j,ww*2+1,1,j>4?'#4c7a63':'#67977a')}}}

function cottage(c,x,y){R(c,x-17,y-16,34,20,K);R(c,x-16,y-15,32,18,'#e9cfae');for(let i=-12;i<16;i+=6)R(c,x+i,y-15,1,18,'#d6b690');
 R(c,x+7,y-34,6,12,K);R(c,x+8,y-33,4,11,'#b8837a');
 for(let j=0;j<15;j++){const w=8+j;R(c,x-w-1,y-30+j,w*2+2,1,K);R(c,x-w,y-30+j,w*2,1,j%4==3?'#a55a72':'#cc7c90')}
 R(c,x-23,y-15,46,2,K);R(c,x-4,y-9,9,13,K);R(c,x-3,y-8,7,12,'#8c5e4c');R(c,x+1,y-3,1,2,'#f4d58a');
 for(const d of[-13,8]){R(c,x+d,y-10,7,7,K);R(c,x+d+1,y-9,5,5,'#ffd98a');R(c,x+d+3,y-9,1,5,'#b98a55');R(c,x+d,y-3,7,2,'#7ea568');R(c,x+d+1,y-4,1,1,'#f08fae');R(c,x+d+5,y-4,1,1,'#f08fae')}}

function mailbox(c,x,y,up){R(c,x-2,y,4,13,K);R(c,x-1,y,2,13,'#a8754f');disc(c,x,y+13,6,2,'#00000033');
 R(c,x-10,y-10,20,12,K);R(c,x-9,y-11,18,1,K);R(c,x-9,y-9,18,10,'#8fa8d8');R(c,x-9,y-9,18,2,'#b7c9ee');R(c,x-9,y-7,7,8,'#6d86ba');R(c,x-7,y-5,3,2,'#fff4df');
 if(up){R(c,x+10,y-17,2,13,K);R(c,x+12,y-17,7,5,'#e86f8f')}else{R(c,x+10,y-6,10,2,K);R(c,x+15,y-4,5,4,'#e86f8f')}}

function buildGround(){seed=7;ground=document.createElement('canvas');ground.width=W;ground.height=H;const c=ground.getContext('2d'),h=horizon();
 for(let y=h;y<H;y+=16)for(let x=0;x<W;x+=16){const t=img[rnd()<.75?'grass_a':'grass_b'];if(t.naturalWidth)c.drawImage(t,x,y);else R(c,x,y,16,16,'#86b36f')}
 for(let i=0;i<14;i++)disc(c,rnd()*W|0,h+rnd()*(H-h)|0,14+rnd()*16|0,7,i%2?'#d8f0a81c':'#2e5a5a18');
 R(c,0,h,W,3,'#5f8a66');
 path(c);
 const put=(n,x,y)=>img[n].naturalWidth&&c.drawImage(img[n],Math.round(x),Math.round(y));
 const avoid=(x,y)=>Object.keys(P).some(k=>Math.hypot(x-X(k),y-Y(k))<46);
 for(let i=0;i<34;i++){const x=rnd()*(W-16),y=h+6+rnd()*(H-h-20);if(avoid(x+8,y+8))continue;const n=['flower_white','flower_pink','pebbles','flower_white','flower_pink','mushroom_red'][rnd()*6|0];put(n,x,y)}
 put('stump',W*.04,H*.62);put('rock',W*.88,H*.64);put('bush',W*.01,H*.52);put('bush',W*.86,H*.3);put('bush',W*.44,H*.46);
 // pond
 const px=W*.76|0,py=H*.78|0;disc(c,px,py,37,22,'#8a7a55');disc(c,px,py,35,20,'#d8c296');disc(c,px,py,32,18,'#5f7fc0');disc(c,px,py+2,27,13,'#5271b4');
 for(const[dx,dy]of[[-16,6],[14,-6],[8,9]]){disc(c,px+dx,py+dy,5,2,'#6fa46a');R(c,px+dx,py+dy,4,1,'#5f7fc0');if(dx<10){R(c,px+dx-2,py+dy-2,3,2,'#f4b4c8')}}
 for(let i=0;i<4;i++)R(c,px-38+i*6,py-8,5,9,i%2?'#a8754f':'#b9855c');R(c,px-39,py+1,25,2,K);
 // cottage and garden soil
 cottage(c,W*.2|0,H*.33|0);
 const gx=X('garden'),gy=Y('garden');R(c,gx-32,gy-20,64,38,'#8c6650');for(let j=0;j<4;j++)R(c,gx-30,gy-13+j*10,60,2,'#73503f');
 // night clearing
 const nx=X('night'),ny=Y('night');disc(c,nx,ny+4,28,16,'#9aa7a0');disc(c,nx,ny+4,25,14,'#7e9a82');
 for(let a=0;a<10;a++){const sx=nx+Math.cos(a*.628)*29|0,sy=ny+4+Math.sin(a*.628)*17|0;R(c,sx-3,sy-3,6,6,K);R(c,sx-2,sy-2,4,3,'#c3c3d4')}
 R(c,nx-18,ny+3,18,11,'#c6a3e8');for(let i=0;i<18;i+=6){R(c,nx-18+i,ny+3,3,11,'#fff0d8aa')}
 R(c,nx+9,ny-10,3,17,K);R(c,nx+4,ny+4,2,8,K);R(c,nx+15,ny+4,2,8,K);for(let i=0;i<14;i++){R(c,nx+2+i,ny-7-(i*.7|0),3,5,K);R(c,nx+3+i,ny-6-(i*.7|0),1,3,'#d9b56c')}}

function lamp(x,y,on){R(g,x,y-12,2,13,K);R(g,x-2,y-18,6,7,K);R(g,x-1,y-17,4,5,on>.5?'#ffe39a':'#77708a')}
const lamps=()=>[[W*.66,H*.33,'mail'],[W*.14,H*.49,'mail'],[W*.54,H*.62,'garden'],[W*.93,H*.49,'garden'],[W*.1,H*.82,'night'],[W*.46,H*.69,'night']];

// The New Year's Eve table: twelve round fruits for twelve good months.
function mediaNoche(x, y, t) {
  disc(g, x, y+12, 24, 3, '#00000044');
  R(g,x-20,y+4,3,9,K); R(g,x+18,y+4,3,9,K);
  R(g,x-23,y-2,47,8,K); R(g,x-22,y-1,45,6,'#e86f8f');
  for (let i = 0; i < 45; i += 6) R(g,x-22+i,y-1,3,6,CREAM);
  const fruit = ['#ff9a4a','#e84f5f','#ffd34f','#9a6fd0','#8fd06a','#ff7fa0'];
  for (let i = 0; i < 12; i++) {
    const fx = x - 18 + (i%6)*7 + (i>5 ? 3 : 0), fy = y - (i>5 ? 4 : 9);
    disc(g, fx, fy, 3, 3, K); disc(g, fx, fy, 2, 2, fruit[(i + (i>5))%6]); R(g,fx-1,fy-1,1,1,'#ffffffcc');
  }
  R(g,x+21,y-9,2,7,CREAM); glow(x+22,y-11,8,1,'#ffd36e'); R(g,x+21,y-12+(calm?0:Math.sin(t*9)>0),2,2,'#ffd36e');
}

// visited: {mail,garden,night}  lit: fade-in level of each place  minute: time on the clock
function drawMap(t, visited, lit, minute, allRead) {
  const h = horizon(), px = W*.76|0, py = H*.78|0, midnight = minute >= 60;
  g.drawImage(ground, 0, 0);
  // night sky and the far town, clipped so nothing spills onto the grass
  g.save(); g.beginPath(); g.rect(0,0,W,h+2); g.clip();
  sky(h); starfield(h*.8, t); moon(W*.84, h*.38, '#1b1d4a'); clouds(h*.6, t);
  ridge(h-6, 24, .031, '#322f66', h+2); ridge(h-1, 9, .052, '#2a3358', h+2);
  town(h, t);
  g.restore();
  // pond, with the fireworks reflected in it
  for (let i = 0; i < 9; i++) R(g, px-24+((i*17+(calm?0:t*5))%48)|0, py-9+(i*7)%19, 4, 1, '#b9ccf4');
  if (flash) for (let i = 0; i < 12; i++) { g.globalAlpha = flash.a; R(g, px-18+(i*23)%36, py-8+(i*5)%18, 5, 1, flash.col); g.globalAlpha = 1; }
  for (let i = 0; i < 90; i++) {
    const x = (i*71)%W, y = h+10+(i*43)%(H-h-10);
    if (Math.hypot(x-px, y-py) < 40) continue;
    R(g, x, y, 1, 3, '#5f9a5c'); R(g, x+sway(t, x*.05), y-2, 1, 2, '#9fd083');
  }
  const gx = X('garden'), gy = Y('garden');
  for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) tulip(g, gx-25+i*8+(j%2)*3, gy-9+j*9, TULIPS[(i+j*2)%5], sway(t, i*.7+j));
  for (let i = -33; i <= 33; i += 11) { R(g,gx+i-1,gy-27,3,9,'#f3e2c6'); R(g,gx+i-1,gy+18,3,9,'#f3e2c6'); }
  R(g,gx-33,gy-24,67,2,'#d8bf9c'); R(g,gx-33,gy+21,23,2,'#d8bf9c'); R(g,gx+11,gy+21,23,2,'#d8bf9c');
  [[.66,.29],[.71,.3],[.19,.52],[.24,.535],[.14,.89],[.2,.905],[.26,.89],[.7,.93],[.76,.92],[.4,.6],[.36,.34],[.91,.6]]
    .forEach(([a,b], i) => tulip(g, a*W|0, b*H|0, TULIPS[i%5], sway(t, i)));
  mailbox(g, X('mail'), Y('mail'), visited.mail);
  [[.02,.29,26],[.96,.27,30],[.87,.245,22],[.03,.41,22],[.99,.42,24]].forEach(([a,b,s], i) => pine(g, a*W|0, b*H|0, s, sway(t, i)));
  round(g, W*.93|0, H*.71|0, 13, '#e79ab5', '#f7c3d4', sway(t,2));
  round(g, W*.04|0, H*.95|0, 17, '#5f9471', '#87b889', sway(t,4));
  round(g, W*.96|0, H*.97|0, 16, '#e79ab5', '#f7c3d4', sway(t,1));
  lamps().forEach(([x,y,k]) => lamp(x|0, y|0, lit[k]));
  if (!calm) for (let i = 0; i < 4; i++) {
    const f = (t*.25+i/4)%1; g.globalAlpha = .4*(1-f);
    disc(g, W*.2+10+Math.sin(f*5)*3|0, H*.33-36-f*24|0, 2+f*3|0, 2+f*2|0, '#efe6f2'); g.globalAlpha = 1;
  }
  // evening tint, then everything that shines
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = .7; R(g,0,h,W,H-h,'#7f78c0');
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  clockTower(X('mid'), h+5, .86, minute, midnight, t);
  mediaNoche(W*.78|0, H*.37|0, t);
  lamps().forEach(([x,y,k]) => glow(x+1, y-15, 18, lit[k], '#ffc870'));
  glow(W*.2-9, H*.33-6, 12, 1, '#ffb860'); glow(W*.2+12, H*.33-6, 12, 1, '#ffb860');
  for (const k in lit) glow(X(k), Y(k), 42, lit[k]*.8, '#ffcf8a');
  lights(W*.02, H*.235, W*.36, H*.255, 8, t); lights(W*.64, H*.255, W*.98, H*.23, 8, t);
  lights(W*.08, H*.295, W*.4, H*.3, 4, t);
  R(g,gx-35,gy-44,2,22,K); R(g,gx+34,gy-44,2,22,K); lights(gx-34, gy-43, gx+34, gy-43, 6, t);
  lights(W*.04, H*.615, W*.4, H*.63, 9, t);
  const bob = i => calm ? 0 : Math.round(Math.sin(t*2.4+i)*2);
  const nx = X('night'), ny = Y('night')-30+bob(2);
  glow(nx, ny, 14, 1, '#fff0a0'); star(g, nx, ny, 6, '#ffe89a');
  if (!visited.mail) smallEnvelope(X('mail'), Y('mail')-24+bob(0));
  if (allRead.garden) for (let i = 0; i < 3; i++) butterfly(gx+Math.sin(t*.8+i*2)*26|0, gy-24+Math.cos(t*1.3+i)*12|0, t+i, TULIPS[i]);
  if (allRead.night) for (let i = 0; i < 5; i++) star(g, W*(.08+.11*i)|0, h*.42+(i%2)*8|0, 2, '#ffe89a');
  fireflies(t, 14, h);
  petalsFall(t, 16);
}
