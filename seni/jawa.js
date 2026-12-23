// Gambar tema undangan Regol dan Taman Sari. Memakai sulur dari kayon.js serta
// Bunga lili diambil dari bingkai2.js.
// bunga dan daun dari bingkai.js. Satuan: bidang 540 x 960, diperbesar 2 kali.
const K=2;function bid(w,h){const c=document.createElement('canvas');c.width=w*K;c.height=h*K;const x=c.getContext('2d');x.scale(K,K);return [c,x]}
const em=(x,a,b,c,d)=>{const g=x.createLinearGradient(a,b,c,d);['#DDAC4C','#F9E3A6','#C48A2C','#F6DA92','#DDAC4C'].forEach((w,i)=>g.addColorStop(i/4,w));return g};
// Ukiran timbul: bayangan di bawah, kilau di atas, lalu emasnya
const timbul=(x,w,f,d=1.6)=>{for(const [q,v] of[[d,'rgba(0,0,0,.6)'],[-d*.5,'rgba(255,246,214,.75)'],[0,w]]){x.save();x.translate(q*.5,q);x.fillStyle=x.strokeStyle=v;f();x.restore()}};
const kisi=(x,a,b,l,t,r=0)=>{const p=new Path2D();p.roundRect(a,b,l,t,r);return p};
const urat=(x,p,a,b,l,t,n,w1,w2)=>{x.save();x.clip(p);for(let i=0;i<n;i++){const q=a+rr(0,l),f=rr(0,6);x.strokeStyle=acak()>.5?w1:w2;x.lineWidth=rr(.3,1.1);x.beginPath();for(let y=b;y<=b+t;y+=14)x.lineTo(q+Math.sin(y/60+f)*1.8,y);x.stroke()}x.restore()};
function panel(x,a,b,l,t,terang,gelap,dasar,r=0){const p=kisi(x,a,b,l,t,r);x.save();x.fillStyle=dasar;x.fill(p);x.clip(p);const s=5;x.lineWidth=s;x.strokeStyle=gelap;x.beginPath();x.moveTo(a,b+t);x.lineTo(a,b);x.lineTo(a+l,b);x.stroke();x.strokeStyle=terang;x.beginPath();x.moveTo(a+l,b);x.lineTo(a+l,b+t);x.lineTo(a,b+t);x.stroke();x.restore()}
const sulur=(x,a,b,l,t,r,arah=1,u=1.9)=>{x.save();x.translate(a,b);x.rotate(r);lung(x,l,t,arah,u);x.restore()};
const cerm=(x,w,f)=>{f();x.save();x.translate(w,0);x.scale(-1,1);f();x.restore()};
const R0={x:135,l:270,atas:195,pintu:330,bawah:792};

const JAWA={
// Tembok regol: lubangnya di R0, diisi daun pintu atau foto dari belakang
tembok(){const W0=540,H0=960,[c,x]=bid(W0,H0);bibit=71;const {x:rx,l:rl,atas,pintu,bawah}=R0,cx=270,r=rl/2;
  let g=x.createLinearGradient(0,0,0,H0);g.addColorStop(0,'#0C241E');g.addColorStop(.35,'#1D4A3C');g.addColorStop(.8,'#14372D');g.addColorStop(1,'#0A1F19');x.fillStyle=g;x.fillRect(0,0,W0,H0);
  // papan tembok
  for(const a of[8,90,410,496-0]){}
  cerm(x,W0,()=>{panel(x,-6,150,44,610,'rgba(120,190,160,.28)','rgba(0,0,0,.5)','rgba(8,30,24,.55)',3)});
  urat(x,kisi(x,0,0,W0,H0),0,0,W0,H0,260,'rgba(0,0,0,.13)','rgba(170,230,200,.05)');
  g=x.createRadialGradient(cx,430,120,cx,430,520);g.addColorStop(0,'rgba(255,222,150,.26)');g.addColorStop(1,'rgba(0,0,0,.42)');x.fillStyle=g;x.fillRect(0,0,W0,H0);
  // tiang ukir
  cerm(x,W0,()=>{const a=44,l=46;x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=26;x.shadowOffsetX=6;const q=x.createLinearGradient(a,0,a+l,0);['#0B231C','#245645','#2F6A56','#1A4435','#091D17'].forEach((w,i)=>q.addColorStop(i/4,w));x.fillStyle=q;x.fillRect(a,150,l,650);x.restore();
    const e=em(x,a,150,a+l,800);timbul(x,e,()=>{for(const [y,t,o] of[[150,10,8],[163,4,4],[176,3,1],[772,3,1],[780,5,4],[788,14,9]])x.fillRect(a-o,y,l+2*o,t)});
    timbul(x,e,()=>{for(let i=0;i<9;i++){const y=214+i*63;x.save();x.translate(a+l/2,y);x.rotate(.785);x.lineWidth=1.7;x.strokeRect(-9.5,-9.5,19,19);x.fillRect(-4,-4,8,8);x.restore();for(const s of[-1,1]){x.save();x.translate(a+l/2,y+31);x.scale(s,1);x.beginPath();x.moveTo(0,11);x.bezierCurveTo(12,9,17,-1,11,-9);x.bezierCurveTo(9,-1,5,2,0,3);x.fill();x.beginPath();x.moveTo(0,1);x.bezierCurveTo(5,-3,5,-9,0,-14);x.fill();x.restore()}}},1.3)});
  // mahkota di atas: papan ukir dengan lengkung
  const mk=()=>{x.beginPath();x.moveTo(22,150);x.lineTo(22,122);x.bezierCurveTo(80,118,96,92,150,86);x.bezierCurveTo(198,80,226,60,270,18);x.bezierCurveTo(314,60,342,80,390,86);x.bezierCurveTo(444,92,460,118,518,122);x.lineTo(518,150);x.closePath()};
  x.save();x.shadowColor='rgba(0,0,0,.65)';x.shadowBlur=30;x.shadowOffsetY=12;g=x.createLinearGradient(0,18,0,150);g.addColorStop(0,'#2C6350');g.addColorStop(1,'#0E2C23');x.fillStyle=g;mk();x.fill();x.restore();const e=em(x,40,18,500,150);x.lineWidth=2.6;timbul(x,e,()=>{mk();x.stroke()},1.3);
  timbul(x,e,()=>cerm(x,W0,()=>{for(const [a,b,l,t,q] of[[252,124,84,4,-.12],[196,134,74,3.6,.1],[142,140,62,3.2,.2],[92,143,50,2.8,.26]]){x.save();x.translate(a,b);x.scale(-1,1);x.rotate(q);lung(x,l,t,1,1.9);x.restore()}}),1.4);
  timbul(x,e,()=>{x.beginPath();x.moveTo(270,40);x.bezierCurveTo(250,68,250,96,270,118);x.bezierCurveTo(290,96,290,68,270,40);x.fill()});x.fillStyle='#8E1626';x.beginPath();x.moveTo(270,60);x.bezierCurveTo(260,76,260,90,270,102);x.bezierCurveTo(280,90,280,76,270,60);x.fill();
  // lengkung batu
  const leng=(o)=>{x.beginPath();x.moveTo(rx-o,bawah);x.lineTo(rx-o,pintu);x.arc(cx,pintu,r+o,Math.PI,0);x.lineTo(rx+rl+o,bawah)};
  x.save();x.shadowColor='rgba(0,0,0,.75)';x.shadowBlur=34;x.lineWidth=40;x.strokeStyle='#4E5A55';leng(20);x.stroke();x.restore();
  for(const [o,w,v] of[[35,9,'#2E3834'],[27,8,'#7F8C85'],[20,7,'#55625C'],[13,6,'#99A59D'],[7,5,'#3C4742'],[2,4,'#1B2420']]){x.lineWidth=w;x.strokeStyle=v;leng(o);x.stroke()}
  x.lineWidth=1;x.strokeStyle='rgba(240,250,240,.45)';leng(30);x.stroke();leng(15.5);x.stroke();x.lineWidth=2.4;timbul(x,em(x,rx,atas,rx+rl,bawah),()=>{leng(4);x.stroke()},1);
  // batu kunci
  x.save();x.translate(cx,atas-22);x.fillStyle='#7F8C85';x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=14;x.beginPath();x.moveTo(-19,-22);x.lineTo(19,-22);x.lineTo(13,26);x.lineTo(-13,26);x.closePath();x.fill();x.restore();timbul(x,em(x,250,150,290,200),()=>{kilauE(x,cx,atas-22,11)},1.2);
  // lantai dan tangga
  g=x.createLinearGradient(0,790,0,960);g.addColorStop(0,'#3A4A43');g.addColorStop(.5,'#1C2C26');g.addColorStop(1,'#0B1713');x.fillStyle=g;x.fillRect(0,790,W0,170);for(const [y,o] of[[792,110],[822,62],[856,14]]){x.save();x.shadowColor='rgba(0,0,0,.7)';x.shadowBlur=20;x.shadowOffsetY=8;const q=x.createLinearGradient(0,y,0,y+36);q.addColorStop(0,'#8D9A92');q.addColorStop(.16,'#69766F');q.addColorStop(.2,'#46534C');q.addColorStop(1,'#26312C');x.fillStyle=q;x.fillRect(o,y,W0-2*o,36);x.restore()}
  g=x.createLinearGradient(0,840,0,960);g.addColorStop(0,'rgba(9,27,21,0)');g.addColorStop(.7,'rgba(9,27,21,.94)');g.addColorStop(1,'#091B15');x.fillStyle=g;x.fillRect(0,830,W0,130);
  // lubang pintu
  x.save();x.globalCompositeOperation='destination-out';x.fillStyle='#000';x.beginPath();x.moveTo(rx,bawah);x.lineTo(rx,pintu);x.arc(cx,pintu,r,Math.PI,0);x.lineTo(rx+rl,bawah);x.closePath();x.fill();x.restore();
  // terawangan emas di atas pintu
  x.save();x.beginPath();x.arc(cx,pintu,r,Math.PI,0);x.closePath();x.clip();const E=em(x,rx,atas,rx+rl,pintu);
  timbul(x,E,()=>{x.lineWidth=3;x.beginPath();x.arc(cx,pintu,r-3,Math.PI,0);x.stroke();x.lineWidth=2;x.beginPath();x.arc(cx,pintu,42,Math.PI,0);x.stroke();x.beginPath();x.arc(cx,pintu,36,Math.PI,0);x.stroke();for(let i=0;i<7;i++){const a=Math.PI+i*Math.PI/6;x.lineWidth=2.4;x.beginPath();x.moveTo(cx+Math.cos(a)*42,pintu+Math.sin(a)*42);x.lineTo(cx+Math.cos(a)*r,pintu+Math.sin(a)*r);x.stroke()}
    for(let i=0;i<6;i++){const a=Math.PI+(i+.5)*Math.PI/6;for(const s of[-1,1]){x.save();x.translate(cx+Math.cos(a)*48,pintu+Math.sin(a)*48);x.rotate(a+1.5708);x.scale(s,1);lung(x,58,2.9,1,1.7);x.restore()}x.save();x.translate(cx+Math.cos(a)*106,pintu+Math.sin(a)*106);x.rotate(a+1.5708);x.beginPath();x.moveTo(0,8);x.bezierCurveTo(-9,0,-7,-13,0,-20);x.bezierCurveTo(7,-13,9,0,0,8);x.fill();x.restore()}
    for(let i=0;i<5;i++){const a=Math.PI+(i+.5)*Math.PI/5;x.save();x.translate(cx,pintu);x.rotate(a+1.5708);x.beginPath();x.moveTo(0,-6);x.bezierCurveTo(-8,-16,-5,-28,0,-34);x.bezierCurveTo(5,-28,8,-16,0,-6);x.fill();x.restore()}},1.2);x.restore();
  timbul(x,em(x,rx,320,rx+rl,340),()=>{x.fillRect(rx-2,pintu-7,rl+4,11)},1.4);
  return c},

// Bunga merah yang merambat di lengkung, digambar terpisah supaya di depan pintu
rambat(){const [c,x]=bid(540,960);bibit=97;const {pintu}=R0,cx=270;
  const D=['#0E2A1C','#1F4B30','#3B7148','#8FBF8C'];const jal=[];for(let i=0;i<=15;i++){const a=Math.PI*(1-.02)+i*.082;jal.push([cx+Math.cos(a)*158,pintu+Math.sin(a)*158])}for(let i=1;i<15;i++)jal.unshift([cx-158+rr(-7,7),pintu+i*28]);
  const gam=(sisi)=>{const n=jal.length;jal.forEach(([a,b],i)=>{for(let k=0;k<3;k++)daun(x,a+rr(-9,9),b+rr(-9,9),rr(17,29),rr(0,6.28),D)});jal.forEach(([a,b],i)=>{const q=rr(0,1);if(q<.62)mawar(x,a+rr(-8,8),b+rr(-7,7),rr(9,16.5),q<.44?['#4A0310','#A10F24','#D93345','#FF8A8A']:['#7A1026','#C93A52','#F08A92','#FFD9D6']);else if(q<.85)mawar(x,a+rr(-10,10),b+rr(-8,8),rr(5.5,8),['#B4551C','#E9973F','#FBD08A','#FFF0CC'])})};
  gam();x.save();x.translate(540,0);x.scale(-1,1);gam();x.restore();
  // rumpun di kaki pintu
  const kaki=()=>{for(let i=0;i<15;i++)daun(x,rr(58,140),rr(790,842),rr(26,46),rr(-.9,.9),D);for(const [a,b,r,m] of[[84,800,20,0],[118,812,23,1],[62,826,17,1],[96,838,21,0],[136,836,16,2],[70,782,12,2],[112,782,14,0]])mawar(x,a,b,r,[['#4A0310','#A10F24','#D93345','#FF8A8A'],['#7A1026','#C93A52','#F08A92','#FFD9D6'],['#B4551C','#E9973F','#FBD08A','#FFF0CC']][m])};
  cerm(x,540,kaki);return c},

// Satu daun pintu, engselnya di kiri. Yang kanan tinggal dicerminkan.
pintu(){const L=135,T=462,[c,x]=bid(L,T);bibit=33;let g=x.createLinearGradient(0,0,L,0);g.addColorStop(0,'#0F2E25');g.addColorStop(.5,'#1E4F40');g.addColorStop(1,'#173F33');x.fillStyle=g;x.fillRect(0,0,L,T);urat(x,kisi(x,0,0,L,T),0,0,L,T,90,'rgba(0,0,0,.2)','rgba(150,220,190,.08)');
  const t='rgba(120,190,160,.4)',d='rgba(0,0,0,.6)';panel(x,13,14,L-26,58,t,d,'#143A2F',2);panel(x,13,84,L-26,236,t,d,'#143A2F',2);panel(x,13,332,L-26,116,t,d,'#143A2F',2);const E=em(x,0,0,L,T);x.lineWidth=1.3;timbul(x,E,()=>{x.strokeRect(18.5,19.5,L-37,47);x.strokeRect(18.5,89.5,L-37,225);x.strokeRect(18.5,337.5,L-37,105)},.9);
  timbul(x,E,()=>{x.save();x.translate(L/2,43);for(const s of[-1,1]){x.save();x.scale(s,1);x.rotate(.12);x.translate(2,9);lung(x,47,2.4,1,1.8);x.restore()}x.rotate(.785);x.fillRect(-4.5,-4.5,9,9);x.restore()},1.1);
  // gunungan ukir di panel tengah
  x.save();x.translate(L/2,304);const bd=(k)=>{x.beginPath();x.moveTo(0,-206*k);x.bezierCurveTo(4*k,-176*k,38*k,-140*k,42*k,-86*k);x.bezierCurveTo(44*k,-52*k,30*k,-42*k,27*k,-30*k);x.lineTo(25*k,-4);x.lineTo(-25*k,-4);x.lineTo(-27*k,-30*k);x.bezierCurveTo(-30*k,-42*k,-44*k,-52*k,-42*k,-86*k);x.bezierCurveTo(-38*k,-140*k,-4*k,-176*k,0,-206*k);x.closePath()};
  bd(1);x.fillStyle='#0C2A21';x.fill();x.lineWidth=2;timbul(x,E,()=>{bd(1);x.stroke()},1);x.save();bd(.95);x.clip();timbul(x,E,()=>{x.lineCap='round';x.lineWidth=2.6;x.beginPath();x.moveTo(0,-34);x.lineTo(0,-184);x.stroke();for(const s of[-1,1]){x.save();x.scale(s,1);[[-44,40],[-66,42],[-88,38],[-110,31],[-131,23],[-150,15]].forEach(([y,l],i)=>{x.save();x.translate(1,y);x.rotate(.62-i*.05);lung(x,l,2.1,1,1.9);x.restore()});x.restore()}x.beginPath();x.moveTo(-18,-26);x.lineTo(0,-42);x.lineTo(18,-26);x.closePath();x.fill();for(const a of[-14,-5,5,14])x.fillRect(a-1.4,-26,2.8,20);x.fillRect(-20,-8,40,2.6)},1);x.restore();x.restore();
  timbul(x,E,()=>{x.save();x.translate(L/2,390);for(const s of[-1,1])for(const v of[-1,1]){x.save();x.scale(s,v);x.translate(2,-3);lung(x,46,2.3,1,1.8);x.restore()}x.rotate(.785);x.fillRect(-5,-5,10,10);x.restore()},1.1);
  // gelang pintu
  x.save();x.translate(L-13,206);x.shadowColor='rgba(0,0,0,.7)';x.shadowBlur=8;x.fillStyle=em(x,-8,-8,8,8);x.beginPath();x.arc(0,0,7,0,7);x.fill();x.lineWidth=2.6;x.strokeStyle=em(x,-10,0,10,26);x.beginPath();x.arc(0,13,9.5,0,7);x.stroke();x.restore();
  g=x.createLinearGradient(L-9,0,L,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');x.fillStyle=g;x.fillRect(L-9,0,9,T);return c},

// Bingkai lengkung emas untuk foto mempelai. Lubangnya 60,40 sampai 340,520.
lengkung(){const [c,x]=bid(400,560);bibit=12;const D=['#0E2A1C','#1F4B30','#3B7148','#8FBF8C'];const p=(o)=>{x.beginPath();x.moveTo(60-o,522+o);x.lineTo(60-o,180);x.arc(200,180,140+o,Math.PI,0);x.lineTo(340+o,522+o);x.closePath()};
  x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=30;x.shadowOffsetY=10;x.lineWidth=26;x.strokeStyle='#1D4A3C';p(13);x.stroke();x.restore();const E=em(x,40,20,360,540);x.lineWidth=2.4;timbul(x,E,()=>{p(25);x.stroke();p(3);x.stroke()},1.1);
  timbul(x,E,()=>{for(let i=0;i<=16;i++){const a=Math.PI+i*Math.PI/16;x.save();x.translate(200+Math.cos(a)*153.5,180+Math.sin(a)*153.5);x.rotate(a+1.5708);x.beginPath();x.moveTo(0,7);x.bezierCurveTo(-7,0,-5,-6,0,-9);x.bezierCurveTo(5,-6,7,0,0,7);x.fill();x.restore()}for(const a of[46.5,353.5])for(let y=208;y<530;y+=25){x.save();x.translate(a,y);x.rotate(.785);x.fillRect(-4,-4,8,8);x.restore();x.beginPath();x.arc(a,y+12.5,1.6,0,7);x.fill()}for(let a=70;a<335;a+=26){x.save();x.translate(a+5,535.5);x.rotate(.785);x.fillRect(-4,-4,8,8);x.restore()}},1);
  const M=[['#4A0310','#A10F24','#D93345','#FF8A8A'],['#7A1026','#C93A52','#F08A92','#FFD9D6'],['#B4551C','#E9973F','#FBD08A','#FFF0CC']];
  for(let i=0;i<13;i++)daun(x,rr(18,110),rr(490,548),rr(26,46),rr(-1,1.1),D);for(const [a,b,r,m] of[[44,512,21,0],[82,530,18,1],[24,538,15,1],[58,546,13,2],[30,484,12,2],[108,544,11,0]])mawar(x,a,b,r,M[m]);
  for(let i=0;i<11;i++)daun(x,rr(292,372),rr(60,120),rr(24,40),rr(-3.6,-.8),D);for(const [a,b,r,m] of[[330,84,19,0],[306,60,14,1],[356,112,14,1],[348,70,10,2],[368,142,9,0]])mawar(x,a,b,r,M[m]);return c}
};
function kilauE(x,a,b,r){x.beginPath();for(let i=0;i<8;i++){const q=i%2?r*.42:r,s=i*.785-1.57;x.lineTo(a+Math.cos(s)*q,b+Math.sin(s)*q)}x.closePath();x.fill()}
const garis=(x,...p)=>{x.beginPath();p.forEach(q=>x.lineTo(...q));x.stroke()};
// Taman Sari: taman Jawa lawas seperti kertas dinding, dibuat berlapis supaya
// tiap lapisnya bisa bergerak sendiri.
const WT={langit:['#F3E6D0','#EBD9BE'],kabut:'#C9CDB8'};
// Rimbun daun dari ratusan sapuan kecil. w dari gelap ke terang, cahaya dari kiri atas.
function rimbun(x,cx,cy,rx,ry,n,w,u=5){const d=[];for(let i=0;i<n;i++){const a=rr(0,6.283),q=Math.sqrt(acak());d.push([Math.cos(a)*q,Math.sin(a)*q])}
  d.sort((p,q)=>(q[1]+q[0]*.4)-(p[1]+p[0]*.4));for(const [p,q] of d){let t=.52-(q*.42+p*.25)+rr(-.2,.2);t=Math.max(0,Math.min(.999,t));x.fillStyle=w[t*w.length|0];x.save();x.translate(cx+p*rx,cy+q*ry);x.rotate(rr(-1.2,1.2)+p*.8);x.globalAlpha=rr(.72,1);x.beginPath();x.ellipse(0,0,u*rr(.7,1.25),u*rr(.32,.55),0,0,7);x.fill();x.restore()}}
function awanDaun(x,cx,cy,R,n,w,u,pipih=.52){const b=[];for(let i=0;i<n;i++){const a=rr(0,6.283),q=Math.sqrt(acak());b.push([cx+Math.cos(a)*q*R,cy+Math.sin(a)*q*R*pipih,R*rr(.3,.46)])}b.sort((p,q)=>q[1]-p[1]);for(const [a,c,r] of b)rimbun(x,a,c,r,r*.6,Math.round(r*r*.42/u*1.8),w,u)}
const batang2=(x,p,w1,w2,t0,t1)=>{x.lineCap='round';for(let k=0;k<2;k++){for(let i=1;i<p.length;i++){const t=i/p.length,l=t0+(t1-t0)*t;x.strokeStyle=k?w2:w1;x.lineWidth=k?l*.32:l;x.beginPath();x.moveTo(p[i-1][0]-(k?l*.22:0),p[i-1][1]);x.lineTo(p[i][0]-(k?l*.22:0),p[i][1]);x.stroke()}}};
function nyiur(x,a,b,h,cond,w,s=1){const p=[];for(let i=0;i<=20;i++){const t=i/20;p.push([a+cond*t*t,b-h*t])}batang2(x,p,w[0],w[2],7*s,4*s);x.strokeStyle=w[1];x.lineWidth=.8;for(let i=1;i<20;i++){x.beginPath();x.moveTo(p[i][0]-3*s,p[i][1]+1);x.lineTo(p[i][0]+3*s,p[i][1]-1);x.stroke()}
  const [px,py]=p.at(-1);for(let i=0;i<11;i++){const q=-2.95+i*.275+rr(-.08,.08),l=62*s*rr(.85,1.1);const tx=px+Math.cos(q)*l,ty=py+Math.sin(q)*l*.62+l*.34;const mx=px+Math.cos(q)*l*.55,my=py+Math.sin(q)*l*.75-6*s;x.strokeStyle=w[1];x.lineWidth=1.3*s;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(mx,my,tx,ty);x.stroke();
    for(let k=2;k<26;k++){const t=k/26,u=(1-t)*(1-t)*px+2*(1-t)*t*mx+t*t*tx,v=(1-t)*(1-t)*py+2*(1-t)*t*my+t*t*ty,dl=17*s*Math.sin(t*2.6+.35);for(const z of[-1,1]){x.strokeStyle=w[(k+i+(z>0?1:0))%3+ (z<0?1:0)>3?3:(k+i)%3+(z<0?1:0)];x.lineWidth=1.25*s;x.beginPath();x.moveTo(u,v);x.quadraticCurveTo(u+z*dl*.4,v+dl*.25,u+z*dl*.55+Math.cos(q)*5,v+dl*.95);x.stroke()}}}
  x.fillStyle='#B07A3C';for(const [c,d] of[[-4,5],[4,6],[0,9]]){x.beginPath();x.arc(px+c*s,py+d*s,3.4*s,0,7);x.fill()}}
// Daun lebar bergaris tulang, untuk semak depan
function talas(x,a,b,p,r,w){x.save();x.translate(a,b);x.rotate(r);const l=p*.42;const d=new Path2D();d.moveTo(0,0);d.bezierCurveTo(-l*1.1,-p*.05,-l*1.15,-p*.6,0,-p);d.bezierCurveTo(l*1.15,-p*.6,l*1.1,-p*.05,0,0);const g=x.createLinearGradient(-l,-p*.4,l,-p*.4);g.addColorStop(0,w[2]);g.addColorStop(.49,w[1]);g.addColorStop(.51,w[0]);g.addColorStop(1,w[1]);x.save();x.shadowColor='rgba(40,40,20,.35)';x.shadowBlur=8;x.fillStyle=g;x.fill(d);x.restore();x.strokeStyle=w[3];x.globalAlpha=.75;x.lineWidth=p*.013;x.beginPath();x.moveTo(0,0);x.lineTo(0,-p*.95);x.stroke();x.lineWidth=p*.007;for(let i=1;i<8;i++)for(const s of[-1,1]){x.beginPath();x.moveTo(0,-p*i/9);x.quadraticCurveTo(s*l*.5,-p*(i/9+.05),s*l*.74*Math.sin(i/9*2.6+.4),-p*(i/9+.13));x.stroke()}x.restore()}
const pisang=(x,a,b,p,r,w)=>{x.save();x.translate(a,b);x.rotate(r);const l=p*.15;x.fillStyle=w[1];x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-l*1.4,-p*.3,-l*1.2,-p*.8,p*.05,-p);x.bezierCurveTo(l*1.5,-p*.75,l*1.3,-p*.3,0,0);x.fill();x.strokeStyle=w[2];x.lineWidth=.7;for(let i=2;i<22;i++)for(const s of[-1,1]){const y=-p*i/23;x.beginPath();x.moveTo(p*.05*i/23,y);x.lineTo(s*l*1.05*Math.sin(i/23*2.7+.2),y-p*.05);x.stroke()}x.strokeStyle=w[3];x.lineWidth=1.8;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(0,-p*.5,p*.05,-p);x.stroke();x.restore()};
const PUDAR=['#8FA08B','#A3B09B','#B7C0AA','#CBD0BA'],SAGE=['#3E5E54','#557467','#76917D','#A3B596'],HUTAN=['#1F3F38','#2F574B','#4F7763','#86A184'],SEMAK=['#24473A','#386350','#5F8567','#B9CB9C'];
const PINK=['#9C3F5C','#D97F96','#F6C6CB','#FFF0EC'],UNGUT=['#5A2A4E','#955782','#CFA0BE','#F3DCE6'],PUTIH=['#C6A98C','#F0DFC8','#FFFAF0','#FFFFFF'];

Object.assign(JAWA,{
latar(){const [c,x]=bid(540,960);bibit=19;let g=x.createLinearGradient(0,0,0,960);g.addColorStop(0,'#F4E9D6');g.addColorStop(.45,'#F0DCC2');g.addColorStop(.62,'#E3CFAE');g.addColorStop(1,'#B9B58C');x.fillStyle=g;x.fillRect(0,0,540,960);
  g=x.createRadialGradient(270,470,20,270,470,330);g.addColorStop(0,'rgba(255,236,196,.95)');g.addColorStop(1,'rgba(255,236,196,0)');x.fillStyle=g;x.fillRect(0,0,540,960);
  // gunung
  for(const [w,p] of[['rgba(158,176,170,.55)',[[0,470],[70,420],[150,330],[178,322],[250,392],[330,440],[540,470]]],['rgba(140,162,150,.55)',[[0,505],[120,480],[250,470],[340,430],[420,372],[446,370],[500,420],[540,440]]]]){x.fillStyle=w;x.beginPath();x.moveTo(0,620);p.forEach(q=>x.lineTo(...q));x.lineTo(540,620);x.closePath();x.fill()}
  x.save();x.globalAlpha=.8;for(const [a,b,R,n] of[[30,500,70,9],[120,520,60,8],[430,505,66,9],[515,490,70,9],[330,525,46,6],[215,528,42,6]])awanDaun(x,a,b,R,n,PUDAR,3.4,.5);x.restore();
  x.save();x.globalAlpha=.75;nyiur(x,96,560,190,-26,PUDAR,.8);nyiur(x,150,560,150,18,PUDAR,.66);nyiur(x,452,560,205,22,PUDAR,.84);nyiur(x,402,560,150,-14,PUDAR,.62);x.restore();
  // kabut dan rumput
  g=x.createLinearGradient(0,470,0,640);g.addColorStop(0,'rgba(245,230,204,0)');g.addColorStop(.6,'rgba(245,230,204,.78)');g.addColorStop(1,'rgba(214,205,160,.5)');x.fillStyle=g;x.fillRect(0,470,540,170);
  g=x.createLinearGradient(0,600,0,960);g.addColorStop(0,'#CFC99B');g.addColorStop(1,'#7F8F66');x.fillStyle=g;x.fillRect(0,604,540,356);for(let i=0;i<2600;i++){const y=604+Math.pow(acak(),.8)*356,h=3+(y-604)*.035;x.strokeStyle=['rgba(80,105,70,.4)','rgba(235,228,180,.45)','rgba(120,140,90,.45)'][i%3];x.lineWidth=.8;const a=rr(0,540);x.beginPath();x.moveTo(a,y);x.lineTo(a+rr(-2,2),y-h);x.stroke()}
  // burung
  x.strokeStyle='#6F7F78';x.lineWidth=1.3;for(const [a,b,s] of[[300,250,9],[326,236,7],[346,258,6],[210,300,6]]){x.beginPath();x.moveTo(a-s,b-s*.3);x.quadraticCurveTo(a-s*.4,b-s*.8,a,b);x.quadraticCurveTo(a+s*.4,b-s*.8,a+s,b-s*.3);x.stroke()}
  // tenunan kertas
  for(let y=0;y<960;y+=2.4){x.fillStyle=`rgba(120,90,50,${rr(.012,.045)})`;x.fillRect(0,y,540,.8)}for(let a=0;a<540;a+=2.4){x.fillStyle=`rgba(255,250,235,${rr(.01,.05)})`;x.fillRect(a,0,.8,960)}return c},

joglo(){const [c,x]=bid(540,460);bibit=8;x.translate(270,0);
  const kayu=(y0,y1)=>{const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#C99A5E');g.addColorStop(.5,'#A06E3B');g.addColorStop(1,'#7A4D26');return g};
  // atap bertingkat
  const atap=(p,m)=>{const q=()=>{x.beginPath();p.forEach((v,i)=>i?(v.length>2?x.quadraticCurveTo(...v):x.lineTo(...v)):x.moveTo(...v));x.closePath()};x.save();x.shadowColor='rgba(60,35,10,.5)';x.shadowBlur=20;x.shadowOffsetY=8;q();const ys=p.flatMap(v=>v.length>2?[v[3]]:[v[1]]);x.fillStyle=(()=>{const g=x.createLinearGradient(0,Math.min(...ys),0,Math.max(...ys));m.forEach((w,i)=>g.addColorStop(i/(m.length-1),w));return g})();x.fill();x.restore();x.save();q();x.clip();const a=Math.min(...ys),b=Math.max(...ys);for(let y=a;y<b;y+=5.5){x.strokeStyle='rgba(70,35,15,.34)';x.lineWidth=1;x.beginPath();x.moveTo(-260,y);x.lineTo(260,y);x.stroke();for(let k=-260;k<260;k+=7){x.strokeStyle=acak()>.5?'rgba(70,35,15,.24)':'rgba(255,225,170,.3)';x.beginPath();x.moveTo(k+(y/5.5%2)*3.5,y);x.lineTo(k+(y/5.5%2)*3.5+k*.012,y+5.5);x.stroke()}}x.restore();x.strokeStyle='#F1D59A';x.lineWidth=2;q();x.stroke()};
  // ruang dalam yang hangat
  let g=x.createRadialGradient(0,300,10,0,300,190);g.addColorStop(0,'#FFE7AE');g.addColorStop(.6,'#D79A55');g.addColorStop(1,'#7E4E29');x.fillStyle=g;x.fillRect(-196,232,392,140);
  // gebyok belakang
  for(const a of[-118,-62,62,118]){x.fillStyle='#8A5930';x.fillRect(a-24,252,48,118);x.strokeStyle='#E7BE77';x.lineWidth=1.2;x.strokeRect(a-19,258,38,106);x.save();x.translate(a,311);x.rotate(.785);x.strokeRect(-9,-9,18,18);x.fillStyle='#E7BE77';x.fillRect(-4,-4,8,8);x.restore()}
  x.fillStyle='#FFF0C8';x.beginPath();x.moveTo(-32,370);x.lineTo(-32,284);x.arc(0,284,32,Math.PI,0);x.lineTo(32,370);x.fill();x.strokeStyle='#E7BE77';x.lineWidth=2.4;x.stroke();
  for(const s of[-1,1]){x.save();x.scale(s,1);for(const a of[44,96,150,192]){const q=x.createLinearGradient(a-5,0,a+5,0);q.addColorStop(0,'#5B3718');q.addColorStop(.4,'#C08A4C');q.addColorStop(1,'#6A421F');x.fillStyle=q;x.fillRect(a-5,228,10,146);x.fillStyle='#EBC783';x.fillRect(a-7.5,232,15,4);x.fillRect(a-7.5,362,15,5)}x.restore()}
  // selendang dan lampu
  x.fillStyle='rgba(178,58,72,.85)';for(let i=-3;i<3;i++){const a=i*50+25;x.beginPath();x.moveTo(a-25,236);x.quadraticCurveTo(a,264,a+25,236);x.quadraticCurveTo(a,252,a-25,236);x.fill()}
  atap([[-232,244],[-176,214,-150,178],[150,178],[176,214,232,244]],['#B9844C','#8F5A2E']);
  atap([[-158,182],[-112,152,-92,112],[92,112],[112,152,158,182]],['#C08B52','#96602F']);
  atap([[-98,116],[-66,84,-50,36],[50,36],[66,84,98,116]],['#CC9A5F','#9C6533']);
  x.fillStyle='#EBC783';x.fillRect(-56,30,112,7);for(const s of[-1,1]){x.save();x.scale(s,1);x.beginPath();x.moveTo(50,34);x.quadraticCurveTo(76,30,76,6);x.quadraticCurveTo(62,20,44,22);x.fill();x.beginPath();x.moveTo(222,244);x.quadraticCurveTo(250,242,250,220);x.quadraticCurveTo(238,232,218,234);x.fill();x.restore()}x.save();x.translate(0,20);x.beginPath();x.moveTo(0,-20);x.bezierCurveTo(-12,-6,-10,6,0,12);x.bezierCurveTo(10,6,12,-6,0,-20);x.fill();x.restore();
  // umpak dan tangga
  for(const [y,l,w] of[[370,214,'#D9C3A0'],[384,150,'#CDB692'],[400,112,'#BFA781'],[418,84,'#B1976F']]){g=x.createLinearGradient(0,y,0,y+18);g.addColorStop(0,w);g.addColorStop(1,'#8A7350');x.fillStyle=g;x.fillRect(-l,y,l*2,18);x.fillStyle='rgba(255,248,225,.6)';x.fillRect(-l,y,l*2,2)}return c},

// Beringin di kiri dengan akar gantung. Yang kanan dicerminkan.
beringin(){const [c,x]=bid(420,860);bibit=57;const p=(...q)=>q;
  for(const [a,l] of[[52,34],[84,22],[24,24],[112,14]]){const t=[];for(let i=0;i<=22;i++){const u=i/22;t.push([a+Math.sin(u*5+a)*9-u*18,850-u*560])}batang2(x,t,'#4A4A3A','#9A9474',l,l*.5)}
  x.lineCap='round';for(let i=0;i<16;i++){const a=rr(-10,120);x.strokeStyle='rgba(50,48,34,.55)';x.lineWidth=rr(1,2.6);x.beginPath();x.moveTo(a,860);x.bezierCurveTo(a+rr(-14,14),700,a+rr(-14,14),520,a+rr(-20,20),320);x.stroke()}
  for(const q of[[[60,430],[130,360],[220,300]],[[50,360],[110,260],[170,170]],[[80,470],[180,430],[270,390]]]){batang2(x,q,'#4A4A3A','#9A9474',15,6)}
  const akar=(n,y)=>{for(let i=0;i<n;i++){const a=rr(70,330),l=rr(60,210);x.strokeStyle=['rgba(74,86,70,.8)','rgba(120,132,104,.8)'][i%2];x.lineWidth=rr(.7,1.6);x.beginPath();x.moveTo(a,y(a));x.quadraticCurveTo(a+rr(-6,6),y(a)+l*.5,a+rr(-4,4),y(a)+l);x.stroke();for(let k=0;k<3;k++){x.fillStyle=SAGE[2];x.beginPath();x.ellipse(a+rr(-4,4),y(a)+l*rr(.3,1),1.2,3.4,rr(-.6,.6),0,7);x.fill()}}};
  akar(46,a=>300+a*.28);awanDaun(x,60,120,130,17,HUTAN,6.4,.72);awanDaun(x,190,110,120,14,SAGE,6,.6);awanDaun(x,250,240,112,12,SAGE,6,.5);awanDaun(x,60,260,120,13,HUTAN,6.4,.56);awanDaun(x,270,372,74,8,HUTAN,5.6,.44);awanDaun(x,330,190,60,7,['#557467','#76917D','#A3B596','#CFD8B4'],5.2,.5);return c},

// Semak dan bunga di tepi bawah layar
semak(){const [c,x]=bid(540,360);bibit=83;const D=SEMAK;const sisi=()=>{for(const [a,b,p,r] of[[10,360,250,-.12],[46,372,220,.22],[-6,350,200,.42],[86,380,176,.5]])pisang(x,a,b,p,r,['#2B5243','#4A7560','#86A783','#D5DEB0']);
    for(const [a,b,p,r] of[[30,360,108,-.5],[72,366,116,.1],[118,370,104,.42],[8,330,92,.1],[156,372,84,.62],[104,372,78,-.35]])talas(x,a,b,p,r,D);for(let i=0;i<20;i++)daun(x,rr(0,190),rr(290,362),rr(26,46),rr(-.9,1),['#24473A','#3F6C55','#6C9271','#C3D3A2']);
    ranting(x,60,250,96,.18,'#7D7A5A','#E9A6A9');ranting(x,128,290,86,.55,'#7D7A5A','#E9A6A9');ranting(x,18,220,86,-.05,'#7D7A5A','#C99BC0');
    lili(x,58,268,40,PINK,.2);lili(x,120,306,36,['#A85A3A','#EBA077','#FBDCC0','#FFF3E4'],.9);anemon(x,24,310,33,UNGUT,'#E3B65C');lili(x,20,238,28,UNGUT,.6);anemon(x,86,330,30,PUTIH);mawar(x,152,334,23,PINK);anemon(x,186,350,20,PINK,'#7A3A2A');mawar(x,54,348,19,['#A85A3A','#EBA077','#FBDCC0','#FFF3E4'])};
  sisi();x.save();x.translate(540,0);x.scale(-1,1);sisi();x.restore();for(let i=0;i<26;i++)daun(x,rr(180,360),rr(342,366),rr(18,32),rr(-.9,.9),['#24473A','#3F6C55','#6C9271','#C3D3A2']);for(const [a,b,r,w] of[[222,350,13,PUTIH],[318,350,13,PINK],[270,356,15,UNGUT],[246,360,9,PINK],[296,360,9,PUTIH]])anemon(x,a,b,r,w);return c},

// Kijang kencana bergaya wayang, menghadap ke kanan
kijang(){const [c,x]=bid(330,400);const E=em(x,20,20,300,390),M='#7C2A1E';x.lineJoin=x.lineCap='round';
  const badan=()=>{x.beginPath();x.moveTo(70,196);x.bezierCurveTo(96,172,150,186,190,176);x.bezierCurveTo(210,168,214,132,222,108);x.bezierCurveTo(226,92,240,84,254,88);x.bezierCurveTo(272,92,292,104,306,116);x.bezierCurveTo(312,122,306,130,296,129);x.bezierCurveTo(280,128,270,128,262,134);x.bezierCurveTo(252,160,248,200,232,226);x.bezierCurveTo(226,240,222,250,220,262);
    // kaki depan
    x.lineTo(226,304);x.lineTo(222,346);x.lineTo(234,372);x.lineTo(216,372);x.lineTo(208,346);x.lineTo(208,304);x.lineTo(200,266);x.lineTo(194,266);x.bezierCurveTo(196,284,184,300,172,312);x.lineTo(182,344);x.lineTo(196,366);x.lineTo(178,370);x.lineTo(166,346);x.lineTo(154,308);x.bezierCurveTo(160,290,166,274,164,258);
    x.bezierCurveTo(144,262,124,260,110,256);x.bezierCurveTo(112,276,106,290,100,302);x.lineTo(108,342);x.lineTo(120,368);x.lineTo(101,371);x.lineTo(92,344);x.lineTo(80,300);x.bezierCurveTo(82,286,80,276,76,266);x.bezierCurveTo(74,284,62,296,56,306);x.lineTo(58,344);x.lineTo(66,370);x.lineTo(47,370);x.lineTo(42,344);x.lineTo(36,302);x.bezierCurveTo(46,282,46,250,50,230);x.bezierCurveTo(52,214,58,204,70,196);x.closePath()};
  // ekor dan tanduk
  const tepi=(f,l=7)=>{x.strokeStyle=E;x.lineWidth=l;f();x.stroke()};
  x.save();x.shadowColor='rgba(50,25,10,.45)';x.shadowBlur=18;x.shadowOffsetY=6;badan();x.lineWidth=9;x.strokeStyle='#DDAC4C';x.stroke();x.restore();x.save();x.translate(62,206);x.scale(-1,1);x.fillStyle=x.strokeStyle='#DDAC4C';x.rotate(-.5);lung(x,86,7,1,1.9);x.restore();
  const tanduk=()=>{for(const [k,q] of[[0,-.1],[14,.18]]){x.save();x.translate(240+k,92);x.rotate(q);x.strokeStyle='#DDAC4C';x.lineWidth=6;x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-8,-26,-14,-44,-4,-76);x.stroke();x.lineWidth=4.4;for(const [y,l] of[[-26,17],[-44,20],[-60,15]]){x.beginPath();x.moveTo(-9,y);x.quadraticCurveTo(4,y-4,l,y-l*.9);x.stroke()}x.beginPath();x.arc(-4,-79,3.4,0,7);x.fillStyle='#DDAC4C';x.fill();x.restore()}};tanduk();
  // telinga
  x.fillStyle='#DDAC4C';x.beginPath();x.moveTo(230,104);x.bezierCurveTo(206,100,194,86,190,72);x.bezierCurveTo(210,72,230,82,240,96);x.fill();
  const g=x.createLinearGradient(40,120,230,380);g.addColorStop(0,'#A23A26');g.addColorStop(.5,M);g.addColorStop(1,'#4A1712');badan();x.fillStyle=g;x.fill();x.strokeStyle='#F2D189';x.lineWidth=1.6;x.stroke();
  x.save();badan();x.clip();x.strokeStyle=x.fillStyle='#EBC374';
  // tatahan: sulur di badan, titik di sepanjang tepi
  x.save();x.translate(92,246);x.rotate(-.1);lung(x,84,4,1,1.9);x.restore();x.save();x.translate(212,246);x.scale(-1,1);x.rotate(.35);lung(x,64,3.6,1,1.9);x.restore();x.save();x.translate(212,214);x.rotate(-1.05);lung(x,66,3.2,1,1.7);x.restore();
  x.setLineDash([.1,6.4]);x.lineWidth=2.6;badan();x.save();x.translate(0,0);x.lineWidth=2.4;x.restore();x.setLineDash([]);
  // kalung dan pelana
  for(const [k,l] of[[0,5],[9,2.4]]){x.lineWidth=l;x.beginPath();x.moveTo(206+k*.2,158+k);x.quadraticCurveTo(232,176+k,254,166+k);x.stroke()}for(let i=0;i<6;i++){x.beginPath();x.arc(211+i*8,177+Math.sin(i/5*3.1)*6,2.4,0,7);x.fill()}
  x.lineWidth=2;x.fillStyle='#1F4B40';x.beginPath();x.moveTo(112,178);x.lineTo(164,178);x.bezierCurveTo(166,204,156,224,138,236);x.bezierCurveTo(120,224,110,204,112,178);x.fill();x.stroke();x.fillStyle='#EBC374';kilauE(x,138,200,11);
  for(const [a,b] of[[216,322],[168,330],[94,326],[46,326]]){x.fillRect(a-14,b,30,4);x.fillRect(a-14,b+8,30,2)}x.restore();
  // mata, mulut, mahkota
  x.fillStyle='#FFF6DC';x.beginPath();x.moveTo(252,106);x.quadraticCurveTo(264,98,276,110);x.quadraticCurveTo(264,113,252,106);x.fill();x.fillStyle='#1B0B08';x.beginPath();x.arc(265,106.5,3.2,0,7);x.fill();x.strokeStyle='#F2D189';x.lineWidth=1.5;x.beginPath();x.moveTo(302,122);x.quadraticCurveTo(290,122,282,118);x.stroke();
  timbul(x,'#EBC374',()=>{x.beginPath();x.moveTo(228,100);x.quadraticCurveTo(246,84,268,92);x.lineTo(266,82);x.quadraticCurveTo(258,84,256,72);x.quadraticCurveTo(250,82,244,80);x.quadraticCurveTo(236,84,230,78);x.closePath();x.fill()},1);return c}
});
