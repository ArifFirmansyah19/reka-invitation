// Ornamen tema Kayon: gunungan wayang, bingkai gebyok, dan kain truntum.
function kv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]}
const G=(x,y0,y1)=>{const g=x.createLinearGradient(0,y0,0,y1);['#FBE9B8','#D9AC55','#F6DC9A','#B9852F','#EFCF87'].forEach((c,i)=>g.addColorStop(i/4,c));return g};
function lung(x,l,tebal,arah=1,ulir=2.1){ // satu sulur melengkung ke kanan lalu menggulung, dengan daun
  x.lineCap='round';const P=[];
  for(let i=0;i<=26;i++){const t=i/26;P.push([l*.62*Math.sin(t*1.5),-l*.5*t+l*.12*Math.sin(t*3)])}
  const [ax,ay]=P.at(-1),r0=l*.24;for(let i=0;i<=44;i++){const t=i/44,a=-1.9+arah*t*6.283*ulir/2,r=r0*(1-t*.86);P.push([ax+Math.cos(a)*r+l*.07,ay+Math.sin(a)*r+r0*.93])}
  for(let i=1;i<P.length;i++){x.lineWidth=tebal*(1-.72*i/P.length);x.beginPath();x.moveTo(...P[i-1]);x.lineTo(...P[i]);x.stroke()}
  for(const [i,s,p] of [[7,1,.24],[13,-1,.26],[19,1,.22],[25,-1,.2],[33,-1,.17],[41,-1,.13]]){const [a,b]=P[i],[c,d]=P[i+1],q=Math.atan2(d-b,c-a)+s*.95;x.save();x.translate(a,b);x.rotate(q+1.571);const w=l*p;x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-w*.42,-w*.35,-w*.3,-w*.85,0,-w);x.bezierCurveTo(w*.34,-w*.8,w*.36,-w*.3,0,0);x.fill();x.restore()}
  x.beginPath();x.arc(...P.at(-1),tebal*.95,0,7);x.fill()}
const dua=(x,f)=>{f(1);x.save();x.scale(-1,1);f(-1);x.restore()};

function gunungan(){const [c,x]=kv(900,1360);x.translate(450,1330);
  const badan=(k=1)=>{const p=new Path2D();const q=(a,b)=>[a*k,b*k+(k-1)*-0+ (1-k)*-560];const m=(f,...v)=>{const o=[];for(let i=0;i<v.length;i+=2)o.push(...q(v[i],v[i+1]));p[f](...o)};
    m('moveTo',0,-1310);m('bezierCurveTo',22,-1180,120,-1080,232,-930);m('bezierCurveTo',350,-770,430,-650,418,-500);m('bezierCurveTo',408,-390,320,-330,262,-262);m('bezierCurveTo',240,-236,232,-210,232,-180);m('lineTo',232,0);m('lineTo',-232,0);m('lineTo',-232,-180);
    m('bezierCurveTo',-232,-210,-240,-236,-262,-262);m('bezierCurveTo',-320,-330,-408,-390,-418,-500);m('bezierCurveTo',-430,-650,-350,-770,-232,-930);m('bezierCurveTo',-120,-1080,-22,-1180,0,-1310);p.closePath();return p};
  const e=G(x,-1310,0);x.save();x.shadowColor='rgba(20,5,0,.55)';x.shadowBlur=34;x.shadowOffsetY=10;x.fillStyle=e;x.fill(badan());x.restore();
  const m=x.createLinearGradient(0,-1300,0,0);m.addColorStop(0,'#8E2A1B');m.addColorStop(.45,'#6A1A14');m.addColorStop(.8,'#3F1410');m.addColorStop(1,'#2A0D0A');x.fillStyle=m;x.fill(badan(.955));
  // titik tatahan mengikuti tepi
  x.save();x.setLineDash([.1,15]);x.lineCap='round';x.lineWidth=7;x.strokeStyle='#4A150F';x.stroke(badan(.978));x.setLineDash([]);x.lineWidth=3;x.strokeStyle=e;x.stroke(badan(.925));x.setLineDash([.1,11]);x.lineWidth=4;x.stroke(badan(.9));x.restore();
  x.save();x.clip(badan(.885));x.fillStyle=x.strokeStyle=e;
  // awan dan cahaya di puncak
  // batang pohon hayat
  const bt=new Path2D();bt.moveTo(-26,-330);bt.bezierCurveTo(-14,-520,-13,-800,-3,-1130);bt.lineTo(3,-1130);bt.bezierCurveTo(13,-800,14,-520,26,-330);bt.closePath();x.fill(bt);
  x.strokeStyle='#5A1812';x.lineWidth=2.4;for(let i=0;i<17;i++){const y=-370-i*42,l=15-i*.7;x.beginPath();x.moveTo(-l,y);x.quadraticCurveTo(0,y+13,l,y);x.stroke()}x.strokeStyle=e;
  dua(x,()=>{[[-420,330,13,.62],[-520,345,12,.3],[-622,320,11,.2],[-722,285,10,.12],[-815,240,9,.05],[-900,195,8,-.02],[-975,152,7,-.08],[-1040,112,6,-.12]].forEach(([y,l,t,r])=>{x.save();x.translate(6,y);x.rotate(r);lung(x,l,t);x.restore()});
    [[-470,190,7,1.12],[-575,170,7,.95],[-680,150,6,.9],[-780,120,5,.85],[-868,96,5,.8]].forEach(([y,l,t,r])=>{x.save();x.translate(10,y);x.rotate(r);lung(x,l,t,1,1.7);x.restore()})});
  // buah dan burung
  dua(x,()=>{x.save();x.translate(150,-452);x.scale(1.15,1.15);x.beginPath();x.moveTo(-58,8);x.bezierCurveTo(-30,26,16,26,34,-6);x.bezierCurveTo(40,-26,58,-32,72,-20);x.lineTo(60,-14);x.bezierCurveTo(54,14,24,44,-14,34);x.bezierCurveTo(-42,28,-78,42,-104,30);x.bezierCurveTo(-84,26,-70,18,-58,8);x.fill();x.beginPath();x.moveTo(-24,14);x.bezierCurveTo(-52,-12,-60,-34,-50,-54);x.bezierCurveTo(-30,-44,2,-24,10,10);x.fill();x.strokeStyle='#5A1812';x.lineWidth=2;for(let i=0;i<4;i++){x.beginPath();x.moveTo(-14+i*3,8);x.quadraticCurveTo(-30+i*4,-14,-44+i*9,-42+i*5);x.stroke()}x.fillStyle='#5A1812';x.beginPath();x.arc(54,-19,3,0,7);x.fill();x.restore();x.fillStyle=x.strokeStyle=e});
  // pendapa dengan atap joglo dan tangga
  x.save();x.translate(0,-2);const atap=(l,y,h,p)=>{x.beginPath();x.moveTo(-l,y);x.quadraticCurveTo(-l*.72,y-h*.35,-p,y-h);x.lineTo(p,y-h);x.quadraticCurveTo(l*.72,y-h*.35,l,y);x.closePath();x.fill()};
  atap(212,-238,46,128);atap(120,-292,70,46);x.fillRect(-50,-372,100,8);dua(x,()=>{x.beginPath();x.moveTo(40,-368);x.quadraticCurveTo(66,-372,64,-396);x.quadraticCurveTo(52,-384,36,-380);x.fill();x.beginPath();x.moveTo(200,-240);x.quadraticCurveTo(228,-242,226,-266);x.quadraticCurveTo(212,-254,190,-250);x.fill()});
  x.fillStyle='#4A150F';for(let i=-9;i<10;i++){x.fillRect(i*19-1,-272,2,32);}for(let i=-5;i<6;i++)x.fillRect(i*15-1,-344,2,46);x.fillStyle=e;
  dua(x,()=>{for(const a of [96,168]){x.fillRect(a,-232,17,150);x.fillRect(a-5,-232,27,9);x.fillRect(a-5,-92,27,10)}});
  // pintu
  x.beginPath();x.roundRect(-62,-214,124,132,[62,62,0,0]);x.fill();x.fillStyle='#4A150F';x.beginPath();x.roundRect(-52,-204,104,122,[52,52,0,0]);x.fill();x.fillStyle=e;x.fillRect(-2,-204,4,122);dua(x,()=>{for(let i=0;i<4;i++){x.save();x.translate(26,-176+i*27);x.rotate(.785);x.fillRect(-7,-7,14,14);x.restore()}});
  for(let i=0;i<5;i++)x.fillRect(-(78+i*14),-78+i*15,(78+i*14)*2,8);
  dua(x,()=>{x.save();x.translate(176,-6);x.rotate(-.1);lung(x,120,7,1,1.8);x.restore()});x.restore();
  x.restore();
  // rongga tembus supaya cahaya lewat
  x.globalCompositeOperation='destination-out';dua(x,()=>{for(const [a,b,r] of [[330,-560,9],[300,-486,7],[352,-640,7],[270,-770,7],[205,-880,6],[150,-972,5],[340,-470,6],[96,-1050,4]]){x.beginPath();x.arc(a,b,r,0,7);x.fill()}});
  return c}

function gebyok(){const W0=900,H0=1240;const [c,x]=kv(W0,H0);const cx=450;
  const lubang=()=>{const p=new Path2D();p.moveTo(130,1130);p.lineTo(130,470);p.bezierCurveTo(130,430,170,420,180,385);p.bezierCurveTo(192,335,250,330,276,296);p.bezierCurveTo(310,250,390,262,450,196);p.bezierCurveTo(510,262,590,250,624,296);p.bezierCurveTo(650,330,708,335,720,385);p.bezierCurveTo(730,420,770,430,770,470);p.lineTo(770,1130);p.closePath();return p};
  const luar=()=>{const p=new Path2D();p.moveTo(24,1216);p.lineTo(24,1160);p.lineTo(46,1160);p.lineTo(46,330);p.lineTo(24,330);p.lineTo(24,268);p.bezierCurveTo(90,262,110,206,176,196);p.bezierCurveTo(246,186,270,150,300,120);p.bezierCurveTo(340,82,400,92,450,20);p.bezierCurveTo(500,92,560,82,600,120);p.bezierCurveTo(630,150,654,186,724,196);p.bezierCurveTo(790,206,810,262,876,268);p.lineTo(876,330);p.lineTo(854,330);p.lineTo(854,1160);p.lineTo(876,1160);p.lineTo(876,1216);p.closePath();return p};
  const kayu=x.createLinearGradient(0,0,0,H0);kayu.addColorStop(0,'#7A4422');kayu.addColorStop(.5,'#54290F');kayu.addColorStop(1,'#3A1A09');
  x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=36;x.shadowOffsetY=12;x.fillStyle=kayu;x.fill(luar());x.restore();
  x.save();x.clip(luar());for(let i=0;i<900;i+=3){x.strokeStyle=Math.random()>.5?'rgba(20,6,0,.22)':'rgba(220,150,90,.09)';x.lineWidth=1+Math.random()*2;x.beginPath();for(let y=0;y<=H0;y+=40)x.lineTo(i+Math.sin(y/170+i/50)*7,y);x.stroke()}x.restore();
  const e=G(x,20,H0);
  const ukir=(f)=>{for(const [d,w] of [[4,'rgba(15,4,0,.75)'],[-2,'rgba(255,236,190,.55)'],[0,e]]){x.save();x.translate(d*.6,d);x.fillStyle=x.strokeStyle=w;f();x.restore()}};
  x.lineWidth=5;x.strokeStyle=e;x.stroke(luar());
  // ukiran mahkota
  ukir(()=>{x.save();x.translate(cx,0);dua(x,()=>{for(const [a,b,l,t,r] of [[30,132,158,9,1.28],[142,204,140,8.5,1.22],[246,262,128,8,1.36]]){x.save();x.translate(a,b);x.rotate(r);lung(x,l,t,-1,1.9);x.restore()}});
     x.beginPath();x.moveTo(0,64);x.bezierCurveTo(-40,112,-32,152,0,186);x.bezierCurveTo(32,152,40,112,0,64);x.fill();x.restore()});
  x.fillStyle='#54290F';x.beginPath();x.moveTo(cx,96);x.bezierCurveTo(cx-20,124,cx-16,144,cx,162);x.bezierCurveTo(cx+16,144,cx+20,124,cx,96);x.fill();
  // tiang
  for(const a of [88,812]){ukir(()=>{x.save();x.translate(a,0);for(let i=0;i<9;i++){const y=478+i*74;x.save();x.translate(0,y);x.rotate(.785);x.lineWidth=5;x.strokeRect(-15,-15,30,30);x.fillRect(-6,-6,12,12);x.restore();x.beginPath();x.arc(0,y+37,5,0,7);x.fill()}x.fillRect(-36,352,72,8);x.fillRect(-30,368,60,5);x.fillRect(-36,1132,72,8);
     for(const s of [-1,1]){x.beginPath();x.moveTo(0,440);x.bezierCurveTo(s*30,430,s*32,396,s*8,384);x.bezierCurveTo(s*16,404,s*8,422,0,440);x.fill()}x.beginPath();x.moveTo(0,436);x.quadraticCurveTo(-11,404,0,380);x.quadraticCurveTo(11,404,0,436);x.fill();x.restore()})}
  // ambang bawah
  ukir(()=>{x.save();x.translate(cx,1174);const daunan=(a,p)=>{for(let k=0;k<4;k++){x.save();x.translate(a,0);x.rotate(k*1.571+.785);x.beginPath();x.moveTo(0,-3);x.bezierCurveTo(-p*.5,-p*.4,-p*.3,-p*.95,0,-p);x.bezierCurveTo(p*.3,-p*.95,p*.5,-p*.4,0,-3);x.fill();x.restore()}};daunan(0,30);dua(x,()=>{for(let i=1;i<6;i++){daunan(i*66,24);x.beginPath();x.arc(i*66-33,0,4.5,0,7);x.fill()}});x.restore()});
  x.globalCompositeOperation='destination-out';x.fill(lubang());x.globalCompositeOperation='source-over';
  // bibir bingkai
  x.save();x.clip(luar());x.lineWidth=12;x.strokeStyle='#2A1006';x.stroke(lubang());x.lineWidth=5;x.strokeStyle=e;x.stroke(lubang());x.restore();
  return c}

function truntum(){const n=360;const [c,x]=kv(n,n);x.strokeStyle=x.fillStyle='#E9C98F';
  const kembang=(a,b,r,k)=>{x.save();x.translate(a,b);x.globalAlpha=k;for(let i=0;i<8;i++){x.save();x.rotate(i*.785);const p=i%2?r*.72:r;x.beginPath();x.moveTo(0,-r*.2);x.quadraticCurveTo(-r*.15,-p*.6,0,-p);x.quadraticCurveTo(r*.15,-p*.6,0,-r*.2);x.fill();x.restore()}for(let i=0;i<16;i++){const s=i*.3927+.196;x.beginPath();x.arc(Math.cos(s)*r*1.12,Math.sin(s)*r*1.12,r*.045+.5,0,7);x.fill()}x.beginPath();x.arc(0,0,r*.13,0,7);x.fill();x.restore()};
  for(const [a,b] of [[0,0],[n,0],[0,n],[n,n],[n/2,n/2]])kembang(a,b,38,.2);for(const [a,b] of [[n/2,0],[n/2,n],[0,n/2],[n,n/2]])kembang(a,b,26,.15);
  for(const [a,b] of [[90,90],[270,90],[90,270],[270,270]])kembang(a,b,15,.16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)kembang(45+i*90,45+j*90,5,.2);
  return c}
const SEMUA={gunungan,gebyok,truntum};
