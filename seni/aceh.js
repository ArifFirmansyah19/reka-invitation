// Gambar tema undangan Seulanga (Rumoh Aceh). Memakai fungsi dari kayon.js,
// bingkai.js, dan jawa.js. Hasilnya digelapkan sebelum disimpan ke public.
// Gambar tema Seulanga (adat Aceh): Rumoh Aceh, pinto Aceh, dan bunga antik.
const GD=['#F1DDB4','#D9BC88','#A98655','#6B4A2E','#3A2419'];
const SEPIA=['#5A2E2A','#96605A','#CBA095','#EBD3C6'],TUA=['#3A1616','#6E2E2E','#A65C55','#D9A79B'],GADING=['#9C7A57','#D3B68E','#F0DFC0','#FFF6E2'],DPAKU=['#2E2B1E','#4A4632','#6F6A4C','#A7A07A'];
// Motif pinto Aceh: dua sulur berhadapan mengapit kuncup
const pinto=(x,a,b,s,w)=>{x.save();x.translate(a,b);x.scale(s,s);x.fillStyle=x.strokeStyle=w;x.lineCap='round';for(const q of[-1,1]){x.save();x.scale(q,1);x.lineWidth=2.6;x.beginPath();x.moveTo(3,20);x.bezierCurveTo(26,18,34,2,24,-10);x.bezierCurveTo(16,-19,6,-10,13,-3);x.stroke();x.beginPath();x.moveTo(24,10);x.bezierCurveTo(40,12,50,2,60,-4);x.bezierCurveTo(52,10,40,20,22,17);x.fill();x.beginPath();x.moveTo(5,-14);x.bezierCurveTo(14,-20,14,-32,6,-38);x.bezierCurveTo(8,-28,4,-22,5,-14);x.fill();x.restore()}x.beginPath();x.moveTo(0,-46);x.bezierCurveTo(-8,-30,-7,-14,0,-6);x.bezierCurveTo(7,-14,8,-30,0,-46);x.fill();x.beginPath();x.moveTo(0,2);x.lineTo(5,10);x.lineTo(0,30);x.lineTo(-5,10);x.closePath();x.fill();x.restore()};
const arsir=(x,p,a,b,l,t,jarak,w,sudut=.7,tebal=.5)=>{x.save();x.clip(p);x.strokeStyle=w;x.lineWidth=tebal;const d=Math.hypot(l,t);x.translate(a+l/2,b+t/2);x.rotate(sudut);for(let y=-d;y<d;y+=jarak){x.beginPath();x.moveTo(-d,y+rr(-.3,.3));x.lineTo(d,y+rr(-.3,.3));x.stroke()}x.restore()};
const wadah=(...q)=>{const p=new Path2D();q.forEach((v,i)=>i?p.lineTo(...v):p.moveTo(...v));p.closePath();return p};
// Seulanga (kenanga): enam helai panjang yang menjuntai
function seulanga(x,cx,cy,R,put=0,w=['#8B7A35','#CDBB62','#F0E3A0','#FFF9D6']){x.save();x.translate(cx,cy);x.rotate(put);for(let i=0;i<6;i++){x.save();x.rotate(i*1.047+rr(-.12,.12));const l=R*.17,k=rr(-.18,.18)*R,p=new Path2D();p.moveTo(0,0);p.bezierCurveTo(-l*1.3,-R*.35,-l+k,-R*.75,k,-R);p.bezierCurveTo(l*1.2+k,-R*.7,l*1.3,-R*.3,0,0);const g=x.createLinearGradient(0,0,0,-R);g.addColorStop(0,w[0]);g.addColorStop(.35,w[1]);g.addColorStop(1,w[2]);x.save();x.shadowColor='rgba(15,6,2,.5)';x.shadowBlur=R*.12*K;x.shadowOffsetY=R*.05*K;x.fillStyle=g;x.fill(p);x.restore();x.strokeStyle=w[3];x.globalAlpha=.6;x.lineWidth=R*.014;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(k*.3,-R*.5,k,-R*.94);x.stroke();x.restore()}x.fillStyle='#7A5A20';x.beginPath();x.arc(0,0,R*.1,0,7);x.fill();x.restore()}
const juntai=(x,a,b,p,w)=>{x.strokeStyle='#4A4632';x.lineWidth=.8;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+rr(-6,6),b+p*.5,a+rr(-3,3),b+p);x.stroke();for(let i=0;i<p*1.5;i++){const t=acak(),r=(1-t*.7)*5;x.fillStyle=w[acak()*w.length|0];x.beginPath();x.ellipse(a+rr(-r,r),b+t*p,rr(1.2,2.2),rr(1.4,2.8),rr(0,3),0,7);x.fill()}};
const paku=(x,a,b,p,r,w=DPAKU)=>{x.save();x.translate(a,b);x.rotate(r);x.strokeStyle=w[1];x.lineWidth=1.1;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(p*.1,-p*.55,0,-p);x.stroke();for(let i=1;i<18;i++){const t=i/18,l=p*.24*Math.sin(t*2.7+.35);for(const s of[-1,1]){x.fillStyle=w[1+(i+(s>0?1:0))%3];x.save();x.translate(p*.1*2*t*(1-t),-p*t);x.rotate(s*(1.15-t*.35));x.beginPath();x.ellipse(0,-l/2,l*.13+.5,l/2,0,0,7);x.fill();x.restore()}}x.restore()};

const ACEH={
latar(){const [c,x]=bid(540,960);bibit=15;x.fillStyle='#2D1B14';x.fillRect(0,0,540,960);for(let i=0;i<5200;i++){x.strokeStyle=acak()>.5?'rgba(0,0,0,.2)':'rgba(214,170,120,.055)';x.lineWidth=rr(.4,1.5);const a=rr(0,540),b=rr(0,960),l=rr(4,20),s=rr(-.5,.3);x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+l*.5,b+rr(-3,3),a+Math.cos(s)*l,b+Math.sin(s)*l);x.stroke()}
  for(let r=0;r<7;r++)for(let k=0;k<4;k++)pinto(x,k*170+(r%2?85:10),90+r*118,.62,'rgba(205,165,110,.17)');
  let g=x.createRadialGradient(270,470,60,270,470,560);g.addColorStop(0,'rgba(224,170,105,.32)');g.addColorStop(.6,'rgba(60,30,18,.05)');g.addColorStop(1,'rgba(8,3,1,.62)');x.fillStyle=g;x.fillRect(0,0,540,960);return c},
// Pagar ukir di bawah rumah
pagar(){const [c,x]=bid(540,190);const w='#8E6A44';x.fillStyle=x.strokeStyle=w;x.globalAlpha=.9;for(let i=0;i<9;i++){const a=i*60+30;x.save();x.translate(a,0);x.beginPath();x.moveTo(0,8);x.bezierCurveTo(-6,22,-17,26,-15,40);x.lineTo(15,40);x.bezierCurveTo(17,26,6,22,0,8);x.fill();x.restore();pinto(x,a,116,.5,w);x.lineWidth=2;x.strokeRect(a-27,72,54,82)}x.fillRect(0,40,540,7);x.fillRect(0,54,540,3);x.fillRect(0,164,540,7);for(let i=0;i<68;i++){x.beginPath();x.arc(i*8+4,64,1.8,0,7);x.fill();x.beginPath();x.moveTo(i*8,176);x.lineTo(i*8+4,186);x.lineTo(i*8+8,176);x.fill()}return c},
rumoh(){const [c,x]=bid(540,560);bibit=27;x.translate(270,0);const T='#3B2417';x.lineJoin='round';
  const isi=(p,a,b,t=1.2)=>{const g=x.createLinearGradient(0,a[1],0,b[1]);g.addColorStop(0,a[0]);g.addColorStop(1,b[0]);x.fillStyle=g;x.fill(p);x.strokeStyle=T;x.lineWidth=t;x.stroke(p)};
  const papan=(a,b,l,t,w1='#D9BC88',w2='#A98655',h=true)=>{const p=wadah([a,b],[a+l,b],[a+l,b+t],[a,b+t]);isi(p,[w1,b],[w2,b+t]);if(h)arsir(x,p,a,b,l,t,2.6,'rgba(59,36,23,.28)',l>t?.02:1.55)};
  // bayangan kolong
  let g=x.createLinearGradient(0,360,0,520);g.addColorStop(0,'rgba(12,5,2,.88)');g.addColorStop(1,'rgba(12,5,2,.2)');x.fillStyle=g;x.fillRect(-196,372,392,140);
  // tiang belakang, tiang depan, umpak
  for(const a of[-132,-46,46,132])papan(a-6,374,12,120,'#8A6842','#5A3E27');
  // atap rumbia: papan tepi lebar menukik
  const at=wadah([0,18],[-26,40],[-246,250],[-226,268],[0,64],[226,268],[246,250],[26,40]);
  const dalam=wadah([0,60],[-206,250],[206,250]);isi(dalam,['#6B4A2E',60],['#4A3020',250]);
  // tulak angen: segitiga ukir berlapis
  const E=GD;for(const [k,y0] of[[1,0],[.74,0],[.48,0]]){const p=wadah([0,250-172*k],[-184*k,250],[184*k,250]);x.save();x.lineWidth=3.2;x.strokeStyle='#C9A36B';x.stroke(p);x.lineWidth=.8;x.strokeStyle=T;x.stroke(p);x.restore()}
  x.save();x.clip(wadah([0,82],[-180,248],[180,248]));pinto(x,0,196,1.05,E[0]);for(const s of[-1,1]){pinto(x,s*66,226,.62,E[1]);pinto(x,s*116,238,.42,E[1]);x.save();x.translate(s*34,150);x.rotate(s*.72);pinto(x,0,0,.42,E[1]);x.restore();x.save();x.translate(s*88,192);x.rotate(s*.72);pinto(x,0,0,.4,E[1]);x.restore()}pinto(x,0,122,.44,E[1]);x.restore();
  isi(at,[E[0],18],[E[2],268],1.6);arsir(x,at,-246,18,492,250,3.4,'rgba(59,36,23,.34)',.76);x.save();x.clip(at);for(const s of[-1,1])for(let i=0;i<19;i++){x.save();x.translate(s*(14+i*12),47+i*11.4);x.rotate(s*.76);x.fillStyle=T;x.globalAlpha=.75;x.beginPath();x.arc(0,-2,3.4,0,7);x.fill();x.fillStyle=E[0];x.globalAlpha=1;x.beginPath();x.arc(0,-2,1.5,0,7);x.fill();x.restore()}x.restore();
  // gerigi papan tepi
  x.fillStyle='#C9A36B';x.strokeStyle=T;x.lineWidth=.8;for(const s of[-1,1])for(let i=0;i<24;i++){const t=i/24,a=s*(4+t*222),b=66+t*203;x.beginPath();x.moveTo(a,b);x.lineTo(a+s*9.4,b+8.6);x.lineTo(a+s*1,b+11);x.closePath();x.fill();x.stroke()}
  // puncak
  x.save();x.translate(0,26);isi(wadah([0,-26],[-9,0],[0,14],[9,0]),[E[0],-26],[E[2],14]);x.restore();
  // dinding
  papan(-198,250,396,16,'#F1DDB4','#C9A36B');papan(-186,266,372,82,'#D2B380','#A07D4E');papan(-204,346,408,15,'#F1DDB4','#B8925C');papan(-196,361,392,11,'#A98655','#6B4A2E');
  for(let i=0;i<33;i++){x.fillStyle=T;x.save();x.translate(-190+i*11.9,258);x.rotate(.785);x.fillRect(-2.4,-2.4,4.8,4.8);x.restore();x.beginPath();x.arc(-190+i*11.9,353.5,2.1,0,7);x.fill()}
  // panel ukir dan jendela
  for(const s of[-1,1])for(const a of[62,108,154]){papan(s*a-19,274,38,66,'#6B4A2E','#4A3020',false);x.strokeStyle=E[1];x.lineWidth=1;x.strokeRect(s*a-16,277,32,60);if(a===108){g=x.createLinearGradient(0,277,0,337);g.addColorStop(0,'#FFDf9A');g.addColorStop(1,'#D98F3F');x.fillStyle=g;x.fillRect(s*a-13,280,26,54);x.fillStyle=T;for(let i=0;i<4;i++)x.fillRect(s*a-9+i*5.4,280,1.8,54);x.fillRect(s*a-13,306,26,2)}else pinto(x,s*a,313,.36,E[0])}
  // pintu
  papan(-27,268,54,80,'#F1DDB4','#C9A36B',false);g=x.createRadialGradient(0,318,4,0,318,46);g.addColorStop(0,'#FFF0C0');g.addColorStop(1,'#E09A45');x.fillStyle=g;x.beginPath();x.moveTo(-19,348);x.lineTo(-19,292);x.quadraticCurveTo(-19,276,0,273);x.quadraticCurveTo(19,276,19,292);x.lineTo(19,348);x.fill();x.strokeStyle=T;x.lineWidth=1.2;x.stroke();
  for(const a of[-188,-94,94,188]){papan(a-9,360,18,142,'#F1DDB4','#9A784B');papan(a-14,500,28,12,'#C9B08A','#8A6F4C');papan(a-12,360,24,8,'#F1DDB4','#C9A36B',false)}
  // palang dan tangga
  papan(-206,404,412,7,'#B8925C','#8A6842');for(let i=0;i<9;i++){const t=i/8,l=28+t*17;papan(-l,372+i*17,l*2,7,'#F1DDB4','#B8925C',false)}for(const s of[-1,1]){const p=wadah([s*25,364],[s*32,364],[s*52,516],[s*43,516]);isi(p,[E[0],364],[E[2],516]);x.fillStyle=E[0]}
  // tanah
  g=x.createRadialGradient(0,520,10,0,520,250);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');x.globalCompositeOperation='destination-over';x.save();x.scale(1,.12);x.fillStyle=g;x.fillRect(-270,4000,540,700);x.restore();return c},
// Rangkaian bunga: sudut atas menjuntai, bawah penuh
bunga(bagian){const [c,x]=bid(540,bagian==='atas'?330:960);bibit=63;
  const atas=()=>{for(const [a,b,p,r] of[[60,40,130,2.5],[110,10,130,2.1],[20,90,130,2.9],[150,0,100,1.8],[0,150,110,3.0]])paku(x,a,b,p,r);for(const [a,b,p] of[[40,120,170],[78,90,120],[126,54,96],[14,160,120],[168,26,62]])juntai(x,a,b,p,['#7A3A3A','#A65C55','#C98A80']);
    for(let i=0;i<16;i++)daun(x,rr(-6,170),rr(-6,130)*(1-i/40),rr(30,54),rr(1.6,3.4),DPAKU);
    mawar(x,46,44,50,SEPIA);mawar(x,118,18,34,TUA);mawar(x,14,112,34,TUA);seulanga(x,92,82,34,.4);seulanga(x,160,22,28,1.1);anemon(x,54,128,25,GADING,'#6B4A2E');mawar(x,0,20,30,GADING);mawar(x,176,-2,20,SEPIA);seulanga(x,18,166,24,.2);for(const [a,b] of[[132,58],[146,50],[84,120],[30,146],[190,24]])kamboja2(x,a,b,9)};
  const bawah=()=>{for(const [a,b,p,r] of[[60,930,170,.35],[110,960,160,.75],[16,880,170,.1],[160,970,120,1.0],[0,820,130,.15]])paku(x,a,b,p,r);for(let i=0;i<24;i++)daun(x,rr(-6,230),rr(870,966),rr(34,60),rr(-.5,1.2),DPAKU);
    ranting(x,96,880,110,.4,'#6F6A4C','#D9BC88');ranting(x,30,830,110,.1,'#6F6A4C','#C98A80');mawar(x,58,904,56,SEPIA);mawar(x,142,930,42,TUA);mawar(x,10,844,38,TUA);seulanga(x,104,852,38,.3);seulanga(x,196,922,32,.9);anemon(x,30,786,25,GADING,'#6B4A2E');mawar(x,2,936,34,GADING);mawar(x,212,956,30,SEPIA);anemon(x,100,958,28,GADING,'#6B4A2E');seulanga(x,56,826,26,.7);mawar(x,252,966,20,TUA);for(const [a,b] of[[150,874],[166,866],[76,792],[232,926],[180,890]])kamboja2(x,a,b,10)};
  if(bagian==='atas')cerm(x,540,atas);else cerm(x,540,bawah);return c},
atas:()=>ACEH.bunga('atas'),bawah(){const [c,x]=bid(540,340);x.drawImage(ACEH.bunga('bawah'),0,620*K,540*K,340*K,0,0,540,340);return c},
// Sudut kiri saja, daun dan bunganya terpisah supaya berayun sendiri-sendiri
atas_daun(){const [c,x]=bid(300,330);bibit=63;for(const [a,b,p,r] of[[60,40,130,2.5],[110,10,130,2.1],[20,90,130,2.9],[150,0,100,1.8],[0,150,110,3.0]])paku(x,a,b,p,r);for(const [a,b,p] of[[40,120,170],[78,90,120],[126,54,96],[14,160,120],[168,26,62]])juntai(x,a,b,p,['#7A3A3A','#A65C55','#C98A80']);
    for(let i=0;i<16;i++)daun(x,rr(-6,170),rr(-6,130)*(1-i/40),rr(30,54),rr(1.6,3.4),DPAKU);
     return c},
atas_bunga(){const [c,x]=bid(300,330);bibit=163;mawar(x,46,44,50,SEPIA);mawar(x,118,18,34,TUA);mawar(x,14,112,34,TUA);seulanga(x,92,82,34,.4);seulanga(x,160,22,28,1.1);anemon(x,54,128,25,GADING,'#6B4A2E');mawar(x,0,20,30,GADING);mawar(x,176,-2,20,SEPIA);seulanga(x,18,166,24,.2);for(const [a,b] of[[132,58],[146,50],[84,120],[30,146],[190,24]])kamboja2(x,a,b,9);return c},
bawah_daun(){const [c,x]=bid(300,340);bibit=73;x.translate(0,-620);for(const [a,b,p,r] of[[60,930,170,.35],[110,960,160,.75],[16,880,170,.1],[160,970,120,1.0],[0,820,130,.15]])paku(x,a,b,p,r);for(let i=0;i<24;i++)daun(x,rr(-6,230),rr(870,966),rr(34,60),rr(-.5,1.2),DPAKU);
    ranting(x,96,880,110,.4,'#6F6A4C','#D9BC88');ranting(x,30,830,110,.1,'#6F6A4C','#C98A80'); return c},
bawah_bunga(){const [c,x]=bid(300,340);bibit=173;x.translate(0,-620);mawar(x,58,904,56,SEPIA);mawar(x,142,930,42,TUA);mawar(x,10,844,38,TUA);seulanga(x,104,852,38,.3);seulanga(x,196,922,32,.9);anemon(x,30,786,25,GADING,'#6B4A2E');mawar(x,2,936,34,GADING);mawar(x,212,956,30,SEPIA);anemon(x,100,958,28,GADING,'#6B4A2E');seulanga(x,56,826,26,.7);mawar(x,252,966,20,TUA);for(const [a,b] of[[150,874],[166,866],[76,792],[232,926],[180,890]])kamboja2(x,a,b,10);return c},
// Karangan yang melingkari hitung mundur: pusat 180,180 dan jari-jari 130
karangan(lapis){const [c,x]=bid(360,360),d=Math.PI/180,di=(t,r=130)=>[180+Math.cos(t*d)*r,180+Math.sin(t*d)*r];
  if(lapis==='daun'){bibit=91;for(const [t,s,p] of[[92,-1,62],[104,-1,70],[208,1,66],[196,1,72],[222,1,50],[300,-1,44],[337,1,44]]){const [a,b]=di(t);paku(x,a,b,p,(t+(s>0?180:0))*d+(s>0?.12:-.12))}
    for(let i=0;i<30;i++){const t=rr(100,205),[a,b]=di(t,rr(122,138));daun(x,a,b,rr(20,36),(t+90)*d+rr(-1.5,1.5)+(acak()<.25?Math.PI:0),DPAKU)}
    for(let i=0;i<11;i++){const t=rr(298,338),[a,b]=di(t,rr(124,136));daun(x,a,b,rr(15,26),(t+90)*d+rr(-1.6,1.6),DPAKU)}
    for(const [t,p,k] of[[118,66,.5],[180,44,-.4],[318,44,.2]]){const [a,b]=di(t,136);ranting(x,a,b,p,(t+90)*d+k,'#6F6A4C','#D9BC88')}}
  else{bibit=191;const m=(t,R,w,r=130)=>{const [a,b]=di(t,r);mawar(x,a,b,R,w)},u=(t,R,p,r=130)=>{const [a,b]=di(t,r);seulanga(x,a,b,R,p)};
    m(172,19,GADING);m(131,18,GADING);u(190,20,.3,134);u(112,21,.9,133);m(151,32,SEPIA,133);m(173,17,TUA,146);m(129,19,TUA,146);u(160,20,.2,104);u(140,17,.8,106);
    {const [a,b]=di(203,132);anemon(x,a,b,11,GADING,'#6B4A2E')}{const [a,b]=di(98,132);anemon(x,a,b,10,GADING,'#6B4A2E')}
    m(318,17,SEPIA,131);u(304,16,.4,131);m(331,11,TUA,133);u(341,12,1.1,130);
    for(const [t,r] of[[183,112],[121,110],[213,130],[89,130],[311,146],[325,114],[295,130]]){const [a,b]=di(t,r);kamboja2(x,a,b,5.5)}}
  return c},
karangan_daun:()=>ACEH.karangan('daun'),karangan_bunga:()=>ACEH.karangan('bunga'),
// Pekarangan: jalan batu dari tangga ke arah tamu, lampu taman, dan rumput.
// Tangganya ada di 320,0
halaman(){const W=640,H=600,[c,x]=bid(W,H);bibit=311;const hw=y=>34+y/H*215;
  let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#3A2618');g.addColorStop(.35,'#2A1A11');g.addColorStop(1,'#1C110B');x.fillStyle=g;x.fillRect(0,0,W,H);
  // tanah berumput
  for(let i=0;i<2600;i++){const y=H*Math.pow(acak(),.8),a=rr(0,W),k=.35+y/H*1.3;x.strokeStyle=['#4A452C','#38351F','#5C5638','#2B2817'][i%4];x.globalAlpha=.5;x.lineWidth=.7*k+.2;x.beginPath();x.moveTo(a,y);x.quadraticCurveTo(a+rr(-2,2)*k,y-4*k,a+rr(-5,5)*k,y-rr(5,10)*k);x.stroke()}x.globalAlpha=1;
  // jalan batu dalam perspektif
  const N=12,yy=n=>H*1.04*Math.pow(n/N,1.75);x.fillStyle='#1E130C';x.beginPath();x.moveTo(320-hw(0)-3,0);x.lineTo(320+hw(0)+3,0);x.lineTo(320+hw(H)+10,H);x.lineTo(320-hw(H)-10,H);x.fill();
  for(let n=0;n<N;n++){const a=yy(n),b=yy(n+1),q=3+(n%2),c1=(b-a)*.06+.4;let u=-1;for(let k=0;k<q;k++){const l=2/q*(k<q-1?rr(.88,1.12):1),v=k===q-1?1:Math.min(1,u+l),t=rr(.82,1.15),e=(b-a)*.05/hw(b)+.008;
      const p=wadah([320+(u+e)*hw(a+c1),a+c1],[320+(v-e)*hw(a+c1),a+c1],[320+(v-e)*hw(b-c1),b-c1],[320+(u+e)*hw(b-c1),b-c1]);const s=(1-a/H*.62)*t;g=x.createLinearGradient(0,a,0,b);const w=(m)=>`rgb(${118*s*m|0},${88*s*m|0},${62*s*m|0})`;g.addColorStop(0,w(1.06));g.addColorStop(1,w(.78));x.fillStyle=g;x.fill(p);x.strokeStyle='rgba(255,226,178,.16)';x.lineWidth=.8;x.stroke(p);
      x.save();x.clip(p);for(let i=0;i<14+n*5;i++){x.fillStyle=acak()>.5?'rgba(0,0,0,.12)':'rgba(255,230,190,.07)';x.beginPath();x.ellipse(320+rr(u,v)*hw(b),rr(a,b),rr(1,4+n),rr(.5,1.5+n*.3),0,0,7);x.fill()}x.restore();
      if(n>4&&k===(q>>1)&&q===3){x.save();x.globalAlpha=.34;x.translate(320+(u+v)/2*hw((a+b)/2),(a+b)/2);x.scale((b-a)/95*1.25,(b-a)/95*.82);pinto(x,0,6,1,'#1A0F09');x.translate(0,-1.4);x.globalAlpha=.16;pinto(x,0,6,1,'#F0D7A6');x.restore()}u=v}}
  // cahaya dari pintu jatuh ke jalan
  g=x.createRadialGradient(320,-20,10,320,40,300);g.addColorStop(0,'rgba(255,196,116,.5)');g.addColorStop(.45,'rgba(236,158,78,.17)');g.addColorStop(1,'rgba(236,158,78,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
  // rumput tepi, bunga kecil, dan lampu, dari yang jauh ke yang dekat
  const lampu=(a,b,k)=>{x.save();x.translate(a,b);let r=x.createRadialGradient(0,-46*k,1,0,-46*k,96*k);r.addColorStop(0,'rgba(255,204,122,.62)');r.addColorStop(.3,'rgba(250,170,84,.24)');r.addColorStop(1,'rgba(250,170,84,0)');x.fillStyle=r;x.fillRect(-100*k,-150*k,200*k,200*k);
    r=x.createRadialGradient(0,2,1,0,2,60*k);r.addColorStop(0,'rgba(255,196,110,.34)');r.addColorStop(1,'rgba(255,196,110,0)');x.save();x.scale(1,.32);x.fillStyle=r;x.fillRect(-60*k,-60*k,120*k,120*k);x.restore();
    x.scale(k,k);const E=['#C9A36B','#7A5A34','#3A2415'];const kt=(p,w)=>{x.fillStyle=w;x.fill(p);x.strokeStyle='#241509';x.lineWidth=1;x.stroke(p)};
    kt(wadah([-9,0],[9,0],[6,-6],[-6,-6]),E[1]);kt(wadah([-2.6,-6],[2.6,-6],[2.6,-30],[-2.6,-30]),E[1]);kt(wadah([-11,-30],[11,-30],[9,-35],[-9,-35]),E[0]);
    r=x.createLinearGradient(0,-60,0,-35);r.addColorStop(0,'#FFF3C9');r.addColorStop(1,'#F2A64E');kt(wadah([-8,-35],[8,-35],[10.500,-58],[-10.500,-58]),r);x.strokeStyle='#5A3C1E';x.lineWidth=1.3;for(const q of[-3,3]){x.beginPath();x.moveTo(q,-35);x.lineTo(q*1.3,-58);x.stroke()}
    const at=new Path2D('M-15-57C-9-61-5-66 0-79 5-66 9-61 15-57z');kt(at,E[0]);x.beginPath();x.arc(0,-80,2.2,0,7);x.fillStyle=E[0];x.fill();x.restore()};
  for(const y of[26,60,104,158,222,300,392,500]){const k=.3+y/H*1.25;for(const s of[-1,1]){for(let i=0;i<5;i++)daun(x,320+s*(hw(y)+rr(2,26)*k),y+rr(-6,8)*k,rr(16,30)*k,s*rr(-.5,.9),DPAKU);if(y%4===0)kamboja2(x,320+s*(hw(y)+rr(8,20)*k),y-rr(4,12)*k,4.6*k);else seulanga(x,320+s*(hw(y)+rr(10,22)*k),y-rr(4,12)*k,8.500*k,rr(0,1))}}
  for(const [y,k] of[[34,.42],[112,.72],[236,1.12],[420,1.6]])for(const s of[-1,1])lampu(320+s*(hw(y)+15*k),y,k);
  // meredup ke tepi supaya menyatu
  g=x.createRadialGradient(320,120,150,320,230,430);g.addColorStop(0,'rgba(20,11,7,0)');g.addColorStop(1,'rgba(20,11,7,.8)');x.fillStyle=g;x.fillRect(0,0,W,H);return c},
// Ukiran samar di belakang nama pada sampul: Pinto Aceh besar dan sulurnya
samar(){const W=600,H=560,[c,y]=bid(W,H);y.fillStyle=y.strokeStyle='#F0D9A6';y.lineCap=y.lineJoin='round';
  const bz=(p,t)=>{const u=1-t;return [0,1].map(k=>u*u*u*p[k]+3*u*u*t*p[k+2]+3*u*t*t*p[k+4]+t*t*t*p[k+6])};
  const garisan=(P,a,b)=>{for(let n=1;n<P.length;n++){y.lineWidth=a+(b-a)*n/P.length;y.beginPath();y.moveTo(...P[n-1]);y.lineTo(...P[n]);y.stroke()}};
  const ikal=(a,b,arah,r,put,t0=3)=>{const cx=a-Math.cos(arah)*r,cy=b-Math.sin(arah)*r,P=[];for(let n=0;n<=70;n++){const t=n/70,k=r*Math.pow(1-t*.84,1.05),q=arah+put*t*8.7;P.push([cx+Math.cos(q)*k,cy+Math.sin(q)*k])}garisan(P,t0,1.2);y.beginPath();y.arc(...P.at(-1),r*.16+.8,0,7);y.fill()};
  const helai=(a,b,p,r,k=1)=>{y.save();y.translate(a,b);y.rotate(r);y.scale(1,k);y.beginPath();y.moveTo(0,0);y.bezierCurveTo(p*.2,-p*.34,p*.66,-p*.3,p,-p*.02);y.bezierCurveTo(p*.6,p*.02,p*.3,p*.1,0,0);y.fill();y.restore()};
  const sulurA=(S,ik,dn)=>{garisan(S.flatMap(q=>Array.from({length:36},(_,n)=>bz(q,n/35))),5,1.6);ik.forEach(v=>ikal(...v));dn.forEach(v=>helai(...v))};
  pinto(y,300,285,2.7,'#F0D9A6');
  for(const s of[-1,1]){y.save();y.translate(300,280);y.scale(s,1);
    sulurA([[60,66,120,112,168,78,196,32],[196,32,222,-14,262,-10,290,22]],[[196,32,.5,34,-1,3.6],[128,88,1.3,22,1,3],[262,0,-1.4,19,1,2.6]],[[92,82,34,.8],[104,90,36,-.9,-1],[166,72,42,.3],[184,50,28,1.2],[212,8,34,-1.1,-1],[234,-6,36,.5],[276,8,28,-.7,-1]]);
    sulurA([[34,-92,60,-150,120,-168,158,-128],[158,-128,186,-98,226,-104,250,-140]],[[158,-128,.9,27,1,3.2],[84,-146,-2,19,-1,2.8],[250,-140,-.6,16,1,2.4]],[[50,-120,30,-.2],[62,-134,34,-2.4],[112,-158,36,-.9,-1],[136,-150,30,.7],[190,-106,30,.9],[214,-108,32,-1,-1]]);
    sulurA([[20,112,48,176,108,190,150,156],[150,156,182,130,220,140,238,176]],[[150,156,-.8,27,-1,3.2],[74,170,1.8,20,1,2.8],[238,176,.6,15,-1,2.4]],[[34,138,30,.3,-1],[52,160,32,2.4],[102,180,34,1,1],[130,172,28,-.6,-1],[180,138,30,-.9,-1],[206,142,30,.8]]);
    y.restore()}
  pinto(y,300,66,.9,'#F0D9A6');pinto(y,300,476,.9,'#F0D9A6');return c},
// Pembatas halaman: Pinto Aceh di tengah, sulur ukir ke kiri dan kanan
batas_ukir(){const [c,x]=bid(540,190),[m,y]=bid(540,190);y.fillStyle=y.strokeStyle='#fff';y.lineCap=y.lineJoin='round';
  const bz=(p,t)=>{const u=1-t;return [0,1].map(k=>u*u*u*p[k]+3*u*u*t*p[k+2]+3*u*t*t*p[k+4]+t*t*t*p[k+6])};
  const garisan=(P,a,b)=>{for(let n=1;n<P.length;n++){y.lineWidth=a+(b-a)*n/P.length;y.beginPath();y.moveTo(...P[n-1]);y.lineTo(...P[n]);y.stroke()}};
  const ikal=(a,b,arah,r,put,t0=2.2,ulir=1.35)=>{const cx=a-Math.cos(arah)*r,cy=b-Math.sin(arah)*r,P=[];for(let n=0;n<=60;n++){const t=n/60,k=r*Math.pow(1-t*.84,1.05),q=arah+put*t*6.283*ulir;P.push([cx+Math.cos(q)*k,cy+Math.sin(q)*k])}garisan(P,t0,.9);y.beginPath();y.arc(...P.at(-1),r*.17+.7,0,7);y.fill()};
  const helai=(a,b,p,r,k=1)=>{y.save();y.translate(a,b);y.rotate(r);y.scale(1,k);y.beginPath();y.moveTo(0,0);y.bezierCurveTo(p*.2,-p*.34,p*.66,-p*.3,p,-p*.02);y.bezierCurveTo(p*.6,p*.02,p*.3,p*.1,0,0);y.fill();y.restore()};
  for(const s of[-1,1]){y.save();y.translate(270,100);y.scale(s,1);
    const S=[[44,30,84,50,112,36,132,10],[132,10,150,-14,182,-16,204,2],[204,2,216,12,234,12,246,0]],P=S.flatMap(q=>Array.from({length:30},(_,n)=>bz(q,n/29)));garisan(P,3.6,1);
    ikal(132,10,.5,17,-1,2.8);ikal(92,41,1.2,11,1,2.2);ikal(176,-12,-1.5,10,1,2,1.3);ikal(204,2,.4,8.5,-1,1.8,1.2);ikal(246,0,.3,5,-1,1.4,1.1);
    helai(62,37,20,.75);helai(74,42,22,-.95,-1);helai(112,33,26,.35);helai(122,24,17,1.1);helai(143,-3,22,-1.15,-1);helai(158,-11,24,-.45,-1);helai(152,-9,17,1.25);helai(190,-9,20,-.35,-1);helai(198,-3,15,1.2);helai(216,9,18,.55);helai(228,10,14,-.6,-1);helai(240,6,12,.5);
    for(const [a,b,k] of[[255,-4,1.6],[261,-6,1.1]]){y.beginPath();y.arc(a,b,k,0,7);y.fill()}
    y.restore()}
  // lengkung pintu berlapis dua dengan Pinto Aceh di dalamnya
  const pn=(o)=>{const p=new Path2D(),q=(a,b)=>[270+a*o,96+b*o];p.moveTo(...q(-46,44));p.bezierCurveTo(...q(-54,16),...q(-48,-22),...q(-26,-38));p.bezierCurveTo(...q(-12,-48),...q(-4,-56),...q(0,-74));p.bezierCurveTo(...q(4,-56),...q(12,-48),...q(26,-38));p.bezierCurveTo(...q(48,-22),...q(54,16),...q(46,44));return p};
  y.lineWidth=3;y.stroke(pn(1));y.lineWidth=1;y.stroke(pn(.87));
  pinto(y,270,100,.74,'#fff');for(const s of[-1,1]){y.beginPath();y.arc(270+s*46,142,4,0,7);y.fill()}
  // timbul: bayangan, kilau, lalu emas
  const warna=(w)=>{const [d,z]=bid(540,190);z.drawImage(m,0,0,540,190);z.globalCompositeOperation='source-in';z.fillStyle=w;z.fillRect(0,0,540,190);return d};
  const E=x.createLinearGradient(20,0,520,120);['#8F6A38','#E9CC8E','#B98D4C','#F7E3B2','#B98D4C','#F3DBA4','#A97E42','#E9CC8E','#8F6A38'].forEach((w,n)=>E.addColorStop(n/8,w));
  x.save();x.shadowColor='rgba(0,0,0,.7)';x.shadowBlur=8;x.shadowOffsetY=6;x.drawImage(warna('#3A2412'),.5,1.5,540,190);x.restore();x.drawImage(warna('#FFF4D2'),-.5,-.7,540,190);x.drawImage(warna(E),0,0,540,190);return c},
batas_bunga(){const [c,x]=bid(540,190);bibit=57;for(const s of[-1,1]){x.save();x.translate(270,0);x.scale(s,1);
    for(const [a,b,p,r] of[[52,142,64,1.35],[40,148,46,1.75]])paku(x,a,b,p,r);for(let i=0;i<7;i++)daun(x,rr(26,72),rr(138,150),rr(20,32),rr(.6,2.1),DPAKU);
    seulanga(x,64,140,17,.5);mawar(x,40,146,15,TUA);kamboja2(x,82,146,5);kamboja2(x,54,158,5);x.restore()}
  daun(x,262,150,28,-2.2,DPAKU);daun(x,278,150,28,2.2,DPAKU);mawar(x,270,148,21,SEPIA);seulanga(x,250,160,13,.2);seulanga(x,290,160,13,.9);return c},
// Tangkai kecil di bawah lingkaran jam, menit, dan detik
tangkai(){const [c,x]=bid(140,60);bibit=97;for(const s of[-1,1]){daun(x,70+s*6,28,32,s*1.45,DPAKU);daun(x,70+s*8,30,25,s*2.0,DPAKU);daun(x,70+s*6,26,22,s*.95,DPAKU);kamboja2(x,70+s*24,27,5)}mawar(x,70,28,14,SEPIA);seulanga(x,53,33,11,.3);seulanga(x,87,33,11,.9);return c},
// Bingkai foto berbentuk pintu Aceh. Lubangnya 52,52 sampai 348,520.
pintu(){const [c,x]=bid(400,580);const j=(o)=>{const p=new Path2D();p.moveTo(56-o,524+o);p.lineTo(56-o,170);p.bezierCurveTo(56-o,110-o*.6,120-o*.3,104-o,150-o*.2,84-o);p.bezierCurveTo(176,66-o,190,56-o,200,36-o*1.3);p.bezierCurveTo(210,56-o,224,66-o,250+o*.2,84-o);p.bezierCurveTo(280+o*.3,104-o,344+o,110-o*.6,344+o,170);p.lineTo(344+o,524+o);p.closePath();return p};
  x.save();x.shadowColor='rgba(0,0,0,.65)';x.shadowBlur=30;x.shadowOffsetY=12;x.lineWidth=30;x.strokeStyle='#4A2E1E';x.stroke(j(13));x.restore();const E=em(x,40,20,360,560);x.lineWidth=2.6;timbul(x,E,()=>{x.stroke(j(26));x.stroke(j(2))},1.1);
  timbul(x,'#D9B46F',()=>{for(const a of[42.5,357.5])for(let y=196;y<530;y+=33){x.save();x.translate(a,y);x.rotate(.785);x.fillRect(-4.6,-4.6,9.2,9.2);x.restore();for(const s of[-1,1]){x.beginPath();x.ellipse(a,y+16.5+s*4,2,4,0,0,7);x.fill()}}for(let a=74;a<340;a+=36)pinto(x,a+9,538,.19,'#D9B46F')},1);
  timbul(x,'#D9B46F',()=>pinto(x,200,22,.42,'#D9B46F'),1);return c}
};
function kamboja2(x,a,b,R){x.save();x.translate(a,b);x.rotate(rr(0,6));for(let i=0;i<5;i++){x.save();x.rotate(i*1.2566);x.fillStyle='#F3E4C6';x.shadowColor='rgba(15,6,2,.5)';x.shadowBlur=4;x.beginPath();x.ellipse(0,-R*.55,R*.36,R*.52,0,0,7);x.fill();x.restore()}x.fillStyle='#B8843C';x.beginPath();x.arc(0,0,R*.2,0,7);x.fill();x.restore()}
const lapis=()=>0;Object.assign(JAWA,Object.fromEntries(Object.entries(ACEH).map(([k,f])=>['aceh_'+k,f])));
