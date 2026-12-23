// Seni bingkai RekaBooth, semuanya digambar dari kode. Satuan: lebar 310.
const S=4,W=310;
let bibit=1;const acak=()=>{bibit=(bibit*16807)%2147483647;return bibit/2147483647};
const rr=(a,b)=>a+(b-a)*acak();
function kanvas(t){const c=document.createElement('canvas');c.width=W*S;c.height=t*S;const x=c.getContext('2d');x.scale(S,S);return [c,x]}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const campur=(a,b,t)=>{a=hex(a);b=hex(b);return `rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')})`};
function bising(c,kuat,warna=false){const x=c.getContext('2d');const d=x.getImageData(0,0,c.width,c.height),p=d.data;for(let i=0;i<p.length;i+=4){const n=(Math.random()-.5)*kuat;p[i]+=n;p[i+1]+=n;p[i+2]+=n}x.putImageData(d,0,0)}
function awan(c,skala,kuat,kx=1,ky=1){ // noda halus: gambar noise kecil lalu dibesarkan
  const x=c.getContext('2d');const k=document.createElement('canvas');k.width=Math.max(2,c.width/skala/kx|0);k.height=Math.max(2,c.height/skala/ky|0);
  const y=k.getContext('2d'),d=y.createImageData(k.width,k.height);for(let i=0;i<d.data.length;i+=4){const v=acak()>.5?255:0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=acak()*255*kuat}
  y.putImageData(d,0,0);x.save();x.setTransform(1,0,0,1,0,0);x.imageSmoothingQuality='high';x.globalCompositeOperation='soft-light';x.drawImage(k,0,0,c.width,c.height);x.restore()}
function vinyet(x,t,a){const g=x.createRadialGradient(W/2,t/2,t*.2,W/2,t/2,t*.62);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${a})`);x.fillStyle=g;x.fillRect(0,0,W,t)}
const bay=(x,f)=>{x.save();x.shadowColor='rgba(20,0,5,.45)';x.shadowBlur=3*S;x.shadowOffsetY=1.4*S;x.shadowOffsetX=.6*S;f();x.restore()};

function kelopak(x,R,l,g1,g2,g3,tepi){ // satu kelopak menghadap ke atas dari titik 0,0
  const b=()=>rr(-.05,.05)*R;
  const p=new Path2D();p.moveTo(-l*.22,0);
  p.bezierCurveTo(-l*1.05,-R*.32,-l*1.02+b(),-R*.92,-l*.38,-R*.98+b());
  p.bezierCurveTo(-l*.12,-R*1.04,l*.1,-R*.93+b(),l*.36,-R*1.0+b());
  p.bezierCurveTo(l*1.04+b(),-R*.9,l*1.05,-R*.3,l*.22,0);p.closePath();
  const g=x.createRadialGradient(0,0,R*.12,0,-R*.1,R*1.02);g.addColorStop(0,g1);g.addColorStop(.62,g2);g.addColorStop(1,g3);
  x.save();x.shadowColor='rgba(25,0,8,.42)';x.shadowBlur=R*.1*S;x.shadowOffsetY=R*.05*S;x.fillStyle=g;x.fill(p);x.restore();
  x.save();x.clip(p);x.globalAlpha=.16;x.strokeStyle=g1;x.lineWidth=R*.012;for(let i=-4;i<=4;i++){x.beginPath();x.moveTo(i*l*.04,0);x.quadraticCurveTo(i*l*.2,-R*.5,i*l*.2+b(),-R);x.stroke()}x.restore();
  x.strokeStyle=tepi;x.lineWidth=R*.022;x.globalAlpha=.55;x.stroke(p);x.globalAlpha=1}
function mawar(x,cx,cy,R,w){ // w: [gelap, tengah, terang, tepi]
  x.save();x.translate(cx,cy);x.rotate(rr(0,6.28));
  const baris=[[7,1,.56],[6,.86,.52],[6,.72,.48],[5,.58,.42],[5,.45,.36],[4,.33,.28],[3,.22,.2]];
  baris.forEach(([n,j,l],k)=>{const a0=k*.7+rr(0,.4);for(let i=0;i<n;i++){x.save();x.rotate(a0+i*6.283/n+rr(-.09,.09));const t=k/6;
    kelopak(x,R*j,R*l,w[0],campur(w[0],w[1],.75),campur(w[1],w[2],1-t*.75),w[3]);x.restore()}});
  x.strokeStyle=w[0];x.lineWidth=R*.03;x.lineCap='round';x.beginPath();for(let a=0;a<9;a+=.2){const r=R*.012*a;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.stroke();
  x.restore()}
function anemon(x,cx,cy,R,w,inti='#2A1712'){x.save();x.translate(cx,cy);x.rotate(rr(0,6.28));
  [[8,1,.4],[7,.84,.36]].forEach(([n,j,l],k)=>{for(let i=0;i<n;i++){x.save();x.rotate(k*.4+i*6.283/n+rr(-.06,.06));kelopak(x,R*j,R*l,w[0],w[1],w[2],w[3]);x.restore()}});
  x.fillStyle=inti;x.beginPath();x.arc(0,0,R*.13,0,7);x.fill();
  for(let i=0;i<34;i++){const a=i*2.4,r=R*rr(.17,.29);x.strokeStyle=inti;x.lineWidth=R*.01;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*r,Math.sin(a)*r);x.stroke();x.fillStyle=i%3?inti:'#C99A4A';x.beginPath();x.arc(Math.cos(a)*r,Math.sin(a)*r,R*.024,0,7);x.fill()}
  x.restore()}
function daun(x,cx,cy,p,arah,w){x.save();x.translate(cx,cy);x.rotate(arah);const l=p*.27;
  const d=new Path2D();d.moveTo(0,0);d.bezierCurveTo(-l*1.3,-p*.3,-l*.9,-p*.75,0,-p);d.bezierCurveTo(l*.9,-p*.75,l*1.3,-p*.3,0,0);
  const g=x.createLinearGradient(-l,0,l,0);g.addColorStop(0,w[0]);g.addColorStop(.49,w[1]);g.addColorStop(.51,w[2]);g.addColorStop(1,w[1]);
  x.save();x.shadowColor='rgba(0,0,0,.4)';x.shadowBlur=2*S;x.shadowOffsetY=S;x.fillStyle=g;x.fill(d);x.restore();
  x.strokeStyle=w[3];x.lineWidth=p*.014;x.globalAlpha=.7;x.beginPath();x.moveTo(0,0);x.lineTo(0,-p*.96);x.stroke();x.lineWidth=p*.008;for(let i=1;i<6;i++){const y=-p*i/6.5;x.beginPath();x.moveTo(0,y);x.lineTo(-l*.62,y-p*.1);x.moveTo(0,y);x.lineTo(l*.62,y-p*.1);x.stroke()}
  x.restore()}
function ranting(x,cx,cy,p,arah,warna,buah){x.save();x.translate(cx,cy);x.rotate(arah);x.strokeStyle=warna;x.lineWidth=.7;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(p*.12,-p*.5,0,-p);x.stroke();
  for(let i=2;i<9;i++){const y=-p*i/8.4,s=i%2?1:-1,bx=p*.06*Math.sin(i/8.4*3.14);x.beginPath();x.moveTo(bx,y);x.quadraticCurveTo(bx+s*p*.08,y-p*.02,bx+s*p*.13,y-p*.09);x.stroke();x.fillStyle=buah;x.beginPath();x.arc(bx+s*p*.13,y-p*.09,p*.022+.5,0,7);x.fill()}
  x.restore()}
const HIJAU=['#24382A','#35513B','#4C6B4D','#8FA98A'],ZAITUN=['#4B4A2A','#6A683C','#8A8752','#C4BF8C'];
const MERAH=['#4A0310','#8E0F22','#C62A3A','#E8707A'],JAMBU=['#A8465C','#DD8A98','#F6C3C8','#FFE6E6'],KREM=['#C9A98A','#EFDCC6','#FFF8EC','#FFFFFF'],MARUN=['#25030A','#5A0A18','#8E1C2C','#C25560'];

function lekuk(x,skala){ // sulur emas satu sudut, ujungnya di 0,0
  const g=(f)=>{x.beginPath();f();x.stroke()};
  const spiral=(cx,cy,r,a0,arah)=>g(()=>{for(let i=0;i<=50;i++){const t=i/50,a=a0+arah*t*8.2,q=r*(1-t*.88);x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}});
  x.save();x.scale(skala,skala);x.lineCap='round';
  x.lineWidth=1.5;g(()=>{x.moveTo(4,96);x.bezierCurveTo(4,40,40,4,96,4)});
  spiral(40,40,15,2.4,1);spiral(78,17,10,3.0,1);spiral(17,78,10,1.7,-1);
  x.lineWidth=1;spiral(60,33,7,2,1);spiral(33,60,7,2.7,-1);
  for(const [a,b,r] of [[22,22,-.785],[60,9,-.2],[9,60,-1.37],[92,9,.2],[9,92,-1.77]]){x.save();x.translate(a,b);x.rotate(r);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-5,-6,-4,-13,0,-17);x.bezierCurveTo(4,-13,5,-6,0,0);x.fill();x.restore()}
  for(const [a,b] of [[50,50],[104,5],[5,104],[70,28],[28,70]]){x.beginPath();x.arc(a,b,1.7,0,7);x.fill()}
  x.restore()}
const cermin=(x,f)=>{f();x.save();x.translate(W,0);x.scale(-1,1);f();x.restore()};
const emas=(x,t)=>{const g=x.createLinearGradient(0,0,W,t);['#F7E3AE','#C99A45','#F3D995','#B98533','#EED08A'].forEach((c,i)=>g.addColorStop(i/4,c));return g};

const SENI={
malam:{t:860,kertas(c,x,t){const g=x.createLinearGradient(0,0,0,t);g.addColorStop(0,'#0E2140');g.addColorStop(1,'#1B3A63');x.fillStyle=g;x.fillRect(0,0,W,t);
   for(let i=0;i<230;i++){x.fillStyle=`rgba(247,231,190,${rr(.12,.75)})`;x.beginPath();x.arc(rr(0,W),rr(0,t),rr(.25,.8),0,7);x.fill()}awan(c,160,.25);bising(c,7)},
  hiasan(c,x,t){x.strokeStyle=x.fillStyle='#F2DDA6';x.lineWidth=.9;x.lineCap='round';
   const bintang=(a,b,r)=>{x.beginPath();for(let i=0;i<8;i++){const q=i%2?r*.2:r,s=i*.785-1.57;x.lineTo(a+Math.cos(s)*q,b+Math.sin(s)*q)}x.closePath();x.fill()};
   const rasi=(p)=>{x.save();x.globalAlpha=.75;x.setLineDash([.1,3]);x.beginPath();p.forEach(q=>x.lineTo(q[0],q[1]));x.stroke();x.restore();p.forEach(([a,b,r])=>bintang(a,b,r))};
   rasi([[18,716,4],[36,704,2.6],[52,722,3.4],[44,748,2.4],[22,756,5]]);rasi([[292,704,3],[274,716,4.6],[284,742,2.6],[264,756,3],[290,774,4.4]]);
   x.lineWidth=1.3;x.beginPath();x.arc(46,812,15,0,7);x.stroke();x.beginPath();x.arc(65,812,15,0,7);x.stroke();bintang(65,794,4);
   x.save();x.translate(258,812);x.beginPath();x.arc(0,0,17,.9,5.4);x.arc(7.5,0,13.2,5.0,1.25,true);x.closePath();x.fill();x.restore();bintang(272,806,5);bintang(280,822,2.6);
   bintang(155,17,7);x.lineWidth=.8;for(const s of [-1,1]){x.beginPath();x.moveTo(155+s*14,17);x.lineTo(155+s*118,17);x.stroke();bintang(155+s*126,17,3)}}},
sah:{t:880,kertas(c,x,t){const g=x.createLinearGradient(0,0,W*.7,t);[['#F3F6FF',0],['#CFDcff',.2],['#6E95FF',.52],['#1B4DF0',.8],['#0A2FC4',1]].forEach(([w,s])=>g.addColorStop(s,w));x.fillStyle=g;x.fillRect(0,0,W,t);bising(c,20)},
  hiasan(c,x,t){x.fillStyle='#0E35D6';let a=205;bibit=77;while(a<288){const l=[.8,1.3,2,2.8][acak()*4|0];x.fillRect(a,24,l,15);a+=l+[.9,1.5,2.2][acak()*3|0]}
   x.save();x.translate(32,31);for(let i=0;i<4;i++){x.rotate(.785);x.fillRect(-1.5,-9,3,18)}x.restore();x.fillRect(50,30.2,146,1.5);
   // gelembung chat kecil dan stiker lingkaran
   x.save();x.translate(270,775);x.rotate(.2);x.fillStyle='#DFFF3D';x.beginPath();for(let i=0;i<36;i++){const r=i%2?31:26,s=i*.1745;x.lineTo(Math.cos(s)*r,Math.sin(s)*r)}x.closePath();x.shadowColor='rgba(0,0,40,.35)';x.shadowBlur=14;x.fill();x.shadowBlur=0;
   x.strokeStyle='#0A2FC4';x.lineWidth=4;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(-11,1);x.lineTo(-3,9);x.lineTo(12,-8);x.stroke();x.restore()}},
kayu:{t:850,kertas(c,x,t){x.fillStyle='#4A2A1B';x.fillRect(0,0,W,t);
   const papan=[0,62,128,186,250,310];for(let k=0;k<5;k++){const a=papan[k],l=papan[k+1]-a;x.save();x.beginPath();x.rect(a,0,l,t);x.clip();x.fillStyle=['#4B2A1A','#3E2114','#54301E','#442517','#4E2C1B'][k];x.fillRect(a,0,l,t);
     const mx=a+l*rr(.3,.7),my=rr(.2,.8)*t,f=rr(1,3);
     for(let i=0;i<150;i++){const b=a-10+(l+20)*i/150+rr(-.5,.5);x.strokeStyle=acak()>.45?`rgba(18,7,3,${rr(.08,.42)})`:`rgba(190,125,80,${rr(.04,.2)})`;x.lineWidth=rr(.2,1);x.beginPath();
       for(let y=-5;y<t+10;y+=9){const d=(y-my)/42,p=(b-mx)/l;x.lineTo(b+Math.sin(y/90+f)*2.4+Math.sign(p||1)*11*Math.exp(-d*d)*Math.exp(-Math.abs(p)*3),y)}x.stroke()}
     x.fillStyle='rgba(15,5,2,.55)';x.beginPath();x.ellipse(mx,my,3.4,9,0,0,7);x.fill();x.restore();
     x.fillStyle='rgba(8,2,0,.75)';x.fillRect(a-.7,0,1.4,t);x.fillStyle='rgba(220,160,110,.16)';x.fillRect(a+.9,0,.6,t)}
   awan(c,120,.35);vinyet(x,t,.5);bising(c,5)},
  hiasan(c,x,t){x.strokeStyle=x.fillStyle='#F6E8D2';x.lineCap='round';const hias=(y,s)=>{x.save();x.translate(155,y);x.scale(s,s);cerminT(x,()=>{x.lineWidth=1.1;x.beginPath();x.moveTo(4,0);x.bezierCurveTo(16,-15,33,-8,28,1);x.bezierCurveTo(24,8,14,3,19,-2);x.stroke();x.beginPath();x.moveTo(26,4);x.bezierCurveTo(38,9,44,-3,56,0);x.lineTo(124,0);x.stroke();x.beginPath();x.arc(127,0,1.8,0,7);x.fill()});x.save();x.rotate(.785);x.fillRect(-2.6,-2.6,5.2,5.2);x.restore();x.restore()};
   hias(824,1)}},
mawar:{t:610,kertas(c,x,t){x.fillStyle='#7A1524';x.fillRect(0,0,W,t);
   // damask timbul
   for(let r=0;r*58<t+60;r++)for(let k=-1;k<6;k++){const a=k*62+(r%2?31:0),b=r*58;for(const [d,w] of [[1.1,'rgba(40,0,8,.5)'],[-.8,'rgba(255,170,170,.2)'],[0,'rgba(130,25,42,1)']]){x.save();x.translate(a+d,b+d);x.strokeStyle=x.fillStyle=w;x.lineWidth=1.7;x.lineCap='round';
      for(const s of [1,-1]){x.save();x.scale(s,1);x.beginPath();x.moveTo(0,24);x.bezierCurveTo(20,16,22,-2,9,-4);x.bezierCurveTo(1,-4,3,7,9,5);x.stroke();x.beginPath();x.moveTo(0,8);x.bezierCurveTo(8,-6,9,-16,0,-26);x.stroke();x.beginPath();x.ellipse(16,17,2.5,6,.8,0,7);x.fill();x.restore()}x.restore()}}
   awan(c,130,.3);vinyet(x,t,.42);bising(c,5)},
  hiasan(c,x,t){bibit=11;const sudut=()=>{for(const [a,b,p,r] of [[24,540,62,-.1],[40,560,60,.55],[70,582,52,1.0],[8,520,56,.25],[92,600,44,1.25],[20,560,70,.3]])daun(x,a,b,p,r,HIJAU);
     ranting(x,44,540,66,.5,'#D9A9A0','#F0C8BE');ranting(x,20,520,60,.12,'#D9A9A0','#F0C8BE');ranting(x,86,588,50,1.05,'#D9A9A0','#F0C8BE');
     mawar(x,22,520,20,JAMBU);mawar(x,64,574,20,JAMBU);mawar(x,24,570,37,MERAH);mawar(x,94,602,17,MERAH);mawar(x,4,536,14,KREM)};
   x.strokeStyle='#E7C58B';x.lineWidth=.8;x.strokeRect(8,8,W-16,t-16);cermin(x,sudut)}},
sketsa:{t:610,kertas(c,x,t){x.fillStyle='#F3DFDA';x.fillRect(0,0,W,t);awan(c,200,.18);bising(c,8)},
  hiasan(c,x,t){const T='#8C3A45',I='#F8EAE5';
   const bunga=(a,b,R,put)=>{x.save();x.translate(a,b);x.rotate(put);x.strokeStyle=T;x.fillStyle=I;x.lineJoin='round';
     for(const [n,j,l,o] of [[6,1,.5,0],[5,.7,.42,.5],[4,.42,.3,.2]])for(let i=0;i<n;i++){x.save();x.rotate(o+i*6.283/n);const q=R*j,w=R*l;x.beginPath();x.moveTo(-w*.2,0);x.bezierCurveTo(-w*1.1,-q*.35,-w*1.05,-q*.95,-w*.3,-q*.96);x.quadraticCurveTo(0,-q*1.1,w*.34,-q*.95);x.bezierCurveTo(w*1.05,-q*.92,w*1.1,-q*.35,w*.2,0);x.fill();x.lineWidth=.8;x.stroke();
        x.lineWidth=.35;for(let k=-3;k<=3;k++){x.beginPath();x.moveTo(k*w*.07,-q*.12);x.quadraticCurveTo(k*w*.24,-q*.4,k*w*.24,-q*(.62+.05*((k+3)%2)));x.stroke()}x.restore()}
     x.fillStyle=T;for(let i=0;i<12;i++){const s=i*2.4,r=R*.035*Math.sqrt(i)*1.1;x.beginPath();x.arc(Math.cos(s)*r,Math.sin(s)*r,R*.024,0,7);x.fill()}x.restore()};
   const dn=(a,b,p,r)=>{x.save();x.translate(a,b);x.rotate(r);x.strokeStyle=T;x.fillStyle=I;x.lineWidth=.75;const l=p*.27;x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-l*1.3,-p*.3,-l,-p*.7,0,-p);x.bezierCurveTo(l,-p*.7,l*1.3,-p*.3,0,0);x.fill();x.stroke();x.lineWidth=.4;x.beginPath();x.moveTo(0,0);x.lineTo(0,-p*.94);x.stroke();for(let i=1;i<9;i++){const y=-p*i/10;const e=l*.9*Math.sin(i/10*3.14);x.beginPath();x.moveTo(0,y);x.quadraticCurveTo(e*.5,y-p*.03,e*.62,y-p*.07);x.moveTo(0,y);x.quadraticCurveTo(-e*.5,y-p*.03,-e*.62,y-p*.07);x.stroke()}x.restore()};
   const kun=(a,b,p,r)=>{x.save();x.translate(a,b);x.rotate(r);x.strokeStyle=T;x.fillStyle=I;x.lineWidth=.75;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(p*.1,-p*.4,0,-p*.72);x.stroke();for(const s of [-1,1]){x.beginPath();x.moveTo(0,-p*.7);x.bezierCurveTo(s*p*.2,-p*.75,s*p*.16,-p,0,-p*1.05);x.bezierCurveTo(-s*p*.04,-p*.9,-s*p*.02,-p*.8,0,-p*.7);x.fill();x.stroke()}x.restore()};
   // kanan bawah besar
   [[250,600,78,-.75],[296,520,70,-.35],[232,606,60,-1.25],[300,560,60,.1],[268,560,66,-.2]].forEach(q=>dn(...q));kun(282,520,62,-.12);kun(228,590,52,-.85);bunga(272,566,38,.3);bunga(304,524,21,1);bunga(232,602,20,.1);
   // kiri atas
   [[52,8,64,1.95],[10,52,62,2.75],[60,2,50,1.5],[4,90,46,3.0]].forEach(q=>dn(...q));kun(20,70,56,2.95);kun(70,16,50,1.75);bunga(28,30,32,.8);bunga(76,4,17,.4);bunga(2,82,18,1.2);
   // kiri bawah kecil dan kanan atas
   dn(2,560,54,.35);dn(20,612,56,.6);kun(6,580,52,.15);bunga(4,606,24,.5);dn(308,40,50,-2.5);dn(284,2,44,-1.9);bunga(306,8,22,.9)}},
beludru:{t:870,kertas(c,x,t){x.fillStyle='#4A0A18';x.fillRect(0,0,W,t);awan(c,90,.5);awan(c,30,.28,1,3);vinyet(x,t,.5);bising(c,7)},
  hiasan(c,x,t){bibit=29;const E=emas(x,t);
   for(const [a,b,p,r] of [[60,40,58,2.3],[96,30,50,2.0],[30,66,60,2.8],[250,40,58,-2.3],[214,30,50,-2.0],[282,66,60,-2.8],[130,22,44,1.8],[180,22,44,-1.8],[8,90,54,3.0],[302,90,54,-3.0]])daun(x,a,b,p,r,ZAITUN);
   ranting(x,20,80,72,2.95,'#D8B98A','#F2E2C2');ranting(x,290,80,72,-2.95,'#D8B98A','#F2E2C2');ranting(x,112,34,52,2.3,'#D8B98A','#F2E2C2');ranting(x,198,34,52,-2.3,'#D8B98A','#F2E2C2');
   anemon(x,104,16,24,KREM);anemon(x,212,18,25,KREM);mawar(x,158,10,24,MARUN);mawar(x,8,58,24,KREM);mawar(x,304,60,25,KREM);
   anemon(x,54,30,37,MARUN,'#E3B65C');anemon(x,262,30,36,MARUN,'#E3B65C');mawar(x,20,10,22,JAMBU);mawar(x,296,8,20,JAMBU);mawar(x,84,44,13,JAMBU);mawar(x,232,46,13,JAMBU);
   for(const [a,b,p,r] of [[14,830,56,.3],[34,852,56,.75],[60,872,44,1.1],[4,800,46,.1]]) {daun(x,a,b,p,r,ZAITUN)}
   anemon(x,10,846,34,KREM);mawar(x,50,866,19,MARUN);mawar(x,4,806,14,JAMBU);
   for(const [a,b,p,r] of [[296,830,56,-.3],[276,852,56,-.75],[250,872,44,-1.1]])daun(x,a,b,p,r,ZAITUN);
   mawar(x,300,848,30,KREM);anemon(x,262,868,20,MARUN,'#E3B65C');mawar(x,308,810,14,JAMBU);
   x.fillStyle=E;for(const [a,b,r] of [[56,762,5],[250,758,6],[262,772,2.6],[46,776,2.6]]){x.beginPath();for(let i=0;i<8;i++){const q=i%2?r*.2:r,s=i*.785-1.57;x.lineTo(a+Math.cos(s)*q,b+Math.sin(s)*q)}x.fill()}}},
gonjong:{t:880,kertas(c,x,t){x.fillStyle='#4C0F0D';x.fillRect(0,0,W,t);
   x.fillStyle='rgba(226,170,80,.13)';for(let y=0;y<t;y+=15)for(let a=(y/15%2)*7.5;a<W;a+=15){x.save();x.translate(a,y);x.rotate(.785);x.fillRect(-1.5,-1.5,3,3);x.restore()}
   awan(c,130,.35);vinyet(x,t,.4);bising(c,5)},
  hiasan(c,x,t){const E=emas(x,t);x.fillStyle=x.strokeStyle=E;
   // tepi atas songket
   const songket=(y,arah)=>{x.save();x.translate(0,y);x.scale(1,arah);x.fillStyle=E;x.fillRect(0,0,W,2.5);x.fillRect(0,5,W,.9);const n=14,l=W/n;for(let i=0;i<n;i++){x.save();x.translate((i+.5)*l,8);x.beginPath();x.moveTo(-l*.46,0);x.lineTo(0,23);x.lineTo(l*.46,0);x.closePath();x.fill();x.fillStyle='#4C0F0D';x.beginPath();x.moveTo(-l*.25,2.6);x.lineTo(0,15.5);x.lineTo(l*.25,2.6);x.closePath();x.fill();x.fillStyle=E;x.beginPath();x.moveTo(0,3);x.lineTo(2.2,6.5);x.lineTo(0,10);x.lineTo(-2.2,6.5);x.closePath();x.fill();x.restore();x.save();x.translate(i*l,8+20);x.rotate(.785);x.fillRect(-1.5,-1.5,3,3);x.restore()}x.restore()};
   songket(6,1);songket(t-6,-1);
   // rumah gadang
   const rumah=(ox,oy,s)=>{x.save();x.translate(ox,oy);x.scale(s,s);x.fillStyle=E;
     const atap=(p,l,h)=>{x.beginPath();x.moveTo(p-l,-h);x.bezierCurveTo(p-l*.8,-h*.32,p-l*.4,-h*.14,p,-h*.14);x.bezierCurveTo(p+l*.4,-h*.14,p+l*.8,-h*.32,p+l,-h);x.bezierCurveTo(p+l*.93,-h*.35,p+l*.74,0,p+l*.7,h*.24);x.lineTo(p-l*.7,h*.24);x.bezierCurveTo(p-l*.74,0,p-l*.93,-h*.35,p-l,-h);x.closePath();x.fill();
       x.strokeStyle='#4C0F0D';x.lineWidth=.7;for(let i=1;i<4;i++){x.beginPath();x.moveTo(p-l*(.88-i*.03),-h*.36+i*h*.14);x.quadraticCurveTo(p,h*(-.06+i*.07),p+l*(.88-i*.03),-h*.36+i*h*.14);x.stroke()}
       for(const q of [-1,1]){x.fillStyle=E;x.fillRect(p+q*l-.5,-h-9,1,10);x.beginPath();x.arc(p+q*l,-h-4,1.7,0,7);x.arc(p+q*l,-h-8,1.1,0,7);x.fill()}};
     atap(0,62,44);atap(0,38,66-10);x.fillStyle=E;x.fillRect(-44,10,88,26);x.fillStyle='#4C0F0D';for(let i=0;i<7;i++){x.beginPath();x.roundRect(-39+i*11.6,15,7.4,13,[3.7,3.7,0,0]);x.fill()}x.fillRect(-44,31,88,1.2);
     x.fillStyle=E;for(let i=0;i<8;i++)x.fillRect(-43+i*12,36,2.6,10);x.restore()};
   rumah(48,812,.72);rumah(262,812,.72);
   x.strokeStyle=E;x.lineWidth=.9;for(const s of [-1,1]){x.beginPath();x.moveTo(155+s*10,826);x.lineTo(155+s*44,826);x.stroke()}x.save();x.translate(155,826);x.rotate(.785);x.fillStyle=E;x.fillRect(-3,-3,6,6);x.restore()}},
gunungan:{t:880,kertas(c,x,t){x.fillStyle='#4A2A20';x.fillRect(0,0,W,t);
   x.strokeStyle='rgba(235,190,130,.13)';x.lineWidth=.9; // kawung
   for(let r=-1;r*22<t+22;r++)for(let k=-1;k<16;k++)for(let q=0;q<4;q++){x.save();x.translate(k*22,r*22);x.rotate(q*1.571+.785);x.beginPath();x.ellipse(0,-7.6,4,7,0,0,7);x.stroke();x.restore()}
   awan(c,140,.32);vinyet(x,t,.42);bising(c,5)},
  hiasan(c,x,t){const E=emas(x,t);x.fillStyle=x.strokeStyle=E;cermin(x,()=>{x.save();x.translate(7,7);lekuk(x,.78);x.restore()});
   const gun=(ox,oy,s,put)=>{x.save();x.translate(ox,oy);x.rotate(put);x.scale(s,s);
     const badan=()=>{x.beginPath();x.moveTo(0,-172);x.bezierCurveTo(7,-140,46,-104,52,-62);x.bezierCurveTo(55,-38,40,-26,34,-20);x.lineTo(30,0);x.lineTo(-30,0);x.lineTo(-34,-20);x.bezierCurveTo(-40,-26,-55,-38,-52,-62);x.bezierCurveTo(-46,-104,-7,-140,0,-172);x.closePath()};
     x.save();x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=20;badan();x.fillStyle='#7A2618';x.fill();x.restore();x.strokeStyle=E;x.fillStyle=E;x.lineWidth=3;badan();x.stroke();x.save();x.scale(.9,.93);x.translate(0,-4);x.lineWidth=.9;badan();x.stroke();x.restore();
     x.lineCap='round';x.lineWidth=2.6;x.beginPath();x.moveTo(0,-30);x.lineTo(0,-150);x.stroke();
     for(const q of [-1,1]){x.save();x.scale(q,1);for(let i=0;i<7;i++){const y=-50-i*14,l=34-i*4;x.lineWidth=1.5;x.beginPath();x.moveTo(0,y+6);x.bezierCurveTo(l*.5,y+8,l,y-2,l*.86,y-9);x.bezierCurveTo(l*.7,y-15,l*.45,y-8,l*.6,y-4);x.stroke();x.beginPath();x.ellipse(l*.45,y-1,2,4.4,1,0,7);x.fill();x.beginPath();x.arc(l*.92,y+1,1.5,0,7);x.fill()}
       x.lineWidth=1.6;x.beginPath();x.moveTo(6,-4);x.lineTo(6,-22);x.quadraticCurveTo(12,-34,20,-22);x.lineTo(20,-4);x.stroke();x.beginPath();x.moveTo(24,-8);x.bezierCurveTo(36,-14,40,-40,44,-56);x.stroke();x.restore()}
     x.fillRect(-26,-3,52,1.6);x.beginPath();x.moveTo(-16,-26);x.lineTo(0,-40);x.lineTo(16,-26);x.closePath();x.fill();x.restore()};
   gun(20,884,.84,.08);gun(290,884,.84,-.08);
   x.strokeStyle=E;x.lineWidth=.9;x.fillStyle=E;for(const s of [-1,1]){x.beginPath();x.moveTo(155+s*9,846);x.bezierCurveTo(155+s*20,838,155+s*24,854,155+s*36,846);x.stroke();x.beginPath();x.arc(155+s*39,846,1.6,0,7);x.fill()}x.save();x.translate(155,846);x.rotate(.785);x.fillRect(-2.8,-2.8,5.6,5.6);x.restore()}}
};
function cerminT(x,f){f();x.save();x.scale(-1,1);f();x.restore()}
function buat(id){bibit=id.length*991+7;const s=SENI[id];const [a,x]=kanvas(s.t);s.kertas(a,x,s.t);const [b,y]=kanvas(s.t);s.hiasan(b,y,s.t);return [a,b]}
