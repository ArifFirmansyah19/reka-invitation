// Seni bingkai RekaBooth bagian dua, digambar dari kode. Memakai alat gambar
// di bingkai.js (mawar, anemon, daun, awan, dan lain-lain). Satuan: lebar 310.
const kotak=(x,a,b,l,t,r=0)=>{x.beginPath();x.roundRect(a,b,l,t,r)};
const garis=(x,...p)=>{x.beginPath();p.forEach(q=>x.lineTo(...q));x.stroke()};
const kilau=(x,a,b,r,n=8,d=.2)=>{x.beginPath();for(let i=0;i<n;i++){const q=i%2?r*d:r,s=i*6.2832/n-1.5708;x.lineTo(a+Math.cos(s)*q,b+Math.sin(s)*q)}x.closePath();x.fill()};
const bintang5=(x,a,b,r)=>kilau(x,a,b,r,10,.42);
const tulis=(x,s,font,a,b,w,rata='center',lebar)=>{x.font=font;x.fillStyle=w;x.textAlign=rata;x.textBaseline='middle';x.fillText(s,a,b,lebar)};
function batang(x,a,b,l,t,w){x.fillStyle=w;let p=a;while(p<a+l-3){const q=[.8,1.2,1.9,2.7][acak()*4|0];x.fillRect(p,b,q,t);p+=q+[.9,1.4,2.1][acak()*3|0]}}
// Kertas berlubang: diisi penuh, lalu lubang foto dihapus supaya fotonya terlihat
function lubangi(x,jalur){x.save();x.globalCompositeOperation='destination-out';jalur.forEach(j=>{j();x.fillStyle='#000';x.fill()});x.restore()}
function gerigi(x,a,b,l,t,r,arah=1){ // tepi bergelombang mengelilingi kotak
  const nx=Math.round(l/(r*2)),ny=Math.round(t/(r*2)),rx=l/nx/2,ry=t/ny/2;x.beginPath();x.moveTo(a,b);
  for(let i=0;i<nx;i++)x.ellipse(a+rx*(2*i+1),b,rx,rx*.8,0,Math.PI,0,arah<0);
  for(let i=0;i<ny;i++)x.ellipse(a+l,b+ry*(2*i+1),rx*.8,ry,0,-Math.PI/2,Math.PI/2,arah<0);
  for(let i=nx-1;i>=0;i--)x.ellipse(a+rx*(2*i+1),b+t,rx,rx*.8,0,0,Math.PI,arah<0);
  for(let i=ny-1;i>=0;i--)x.ellipse(a,b+ry*(2*i+1),rx*.8,ry,0,Math.PI/2,Math.PI*1.5,arah<0);x.closePath()}
function lili(x,cx,cy,R,w,put=0){x.save();x.translate(cx,cy);x.rotate(put);
  for(let k=0;k<2;k++)for(let i=0;i<3;i++){x.save();x.rotate(k*1.047+i*2.094);const l=R*(k?.33:.25),p=new Path2D();p.moveTo(0,0);p.bezierCurveTo(-l*1.2,-R*.35,-l*1.1,-R*.75,rr(-.06,.06)*R,-R);p.bezierCurveTo(l*1.1,-R*.75,l*1.2,-R*.35,0,0);
    const g=x.createLinearGradient(0,0,0,-R);g.addColorStop(0,w[0]);g.addColorStop(.45,w[1]);g.addColorStop(1,w[2]);x.save();x.shadowColor='rgba(20,0,5,.45)';x.shadowBlur=R*.12*S;x.shadowOffsetY=R*.05*S;x.fillStyle=g;x.fill(p);x.restore();
    x.save();x.clip(p);x.strokeStyle=w[3];x.globalAlpha=.5;x.lineWidth=R*.05;garis(x,[0,0],[0,-R*.9]);x.lineWidth=R*.012;x.globalAlpha=.35;for(const q of[-3,-2,-1,1,2,3]){x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(q*l*.32,-R*.5,q*l*.08,-R);x.stroke()}
    x.globalAlpha=.7;x.fillStyle=w[0];for(let j=0;j<9;j++){x.beginPath();x.arc(rr(-.5,.5)*l,-R*rr(.18,.5),R*.014,0,7);x.fill()}x.restore();x.restore()}
  x.lineCap='round';for(let i=0;i<6;i++){const a=i*1.047+.3,q=R*rr(.42,.52),u=Math.cos(a)*q,v=Math.sin(a)*q;x.strokeStyle=w[3];x.lineWidth=R*.022;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(u*.4,v*.7,u,v);x.stroke();x.save();x.translate(u,v);x.rotate(a+1.2);x.fillStyle='#7A3413';x.beginPath();x.ellipse(0,0,R*.075,R*.028,0,0,7);x.fill();x.restore()}x.restore()}
function kamboja(x,cx,cy,R,put=0,w=['#F4B63C','#FFF3D2','#FFFFFF','#E3CBA0']){x.save();x.translate(cx,cy);x.rotate(put);for(let i=0;i<5;i++){x.save();x.rotate(i*1.2566);const p=new Path2D();p.moveTo(0,0);p.bezierCurveTo(-R*.62,-R*.3,-R*.55,-R*.98,-R*.02,-R);p.bezierCurveTo(R*.42,-R*.98,R*.42,-R*.4,0,0);const g=x.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,w[0]);g.addColorStop(.42,w[1]);g.addColorStop(1,w[2]);x.save();x.shadowColor='rgba(30,10,0,.4)';x.shadowBlur=R*.14*S;x.shadowOffsetY=R*.05*S;x.fillStyle=g;x.fill(p);x.restore();x.strokeStyle=w[3];x.lineWidth=R*.02;x.stroke(p);x.restore()}x.restore()}
// Sutra: lipatan kain dihitung per titik dari gelombang yang saling menarik
function sutra(c,w,{a=0,f=1,halus=1}={}){const x=c.getContext('2d'),L=c.width,T=c.height,d=x.createImageData(L,T),p=d.data,C=w.map(hex),n=C.length-1;
  for(let j=0;j<T;j++)for(let i=0;i<L;i++){const u=i/L,v=j/L;const q=u*Math.cos(a)+v*Math.sin(a),s=-u*Math.sin(a)+v*Math.cos(a);
    const h=Math.sin(s*7*f+1.6*Math.sin(q*2.3+s*1.7)+.9*Math.sin(q*4.1-s*2.2));const k=Math.sin(s*15*f+2.2*Math.sin(q*1.9+1)+h*1.4);
    let z=.5+.34*h+.16*k*halus;z=Math.max(0,Math.min(.9999,z))*n;const e=z|0,g=z-e,o=(j*L+i)*4;for(let m=0;m<3;m++)p[o+m]=C[e][m]+(C[e+1][m]-C[e][m])*g;p[o+3]=255}
  x.putImageData(d,0,0)}
function bintik(x,t,n,w,a,b){for(let i=0;i<n;i++){x.fillStyle=w[acak()*w.length|0];x.globalAlpha=rr(a,b);x.beginPath();x.arc(rr(0,W),rr(0,t),rr(.15,.6),0,7);x.fill()}x.globalAlpha=1}
const kraft=(c,x,t,w='#D8BF96')=>{x.fillStyle=w;x.fillRect(0,0,W,t);awan(c,150,.28);x.lineWidth=.25;for(let i=0;i<900;i++){x.strokeStyle=acak()>.5?'rgba(90,60,25,.2)':'rgba(255,245,220,.28)';const a=rr(0,W),b=rr(0,t),s=rr(0,6.28),l=rr(1,4);garis(x,[a,b],[a+Math.cos(s)*l,b+Math.sin(s)*l])}bising(c,12)};
const koranKertas=(c,x,t)=>{x.fillStyle='#E9E6DE';x.fillRect(0,0,W,t);awan(c,170,.22);awan(c,30,.1);bising(c,11);vinyet(x,t,.09)};
const paragraf=(x,s,a,b,l,uk,j,maks,w='#1C1A18')=>{x.font=`${uk}px "Liberation Serif"`;x.fillStyle=w;x.textBaseline='alphabetic';x.textAlign='left';const k=s.split(' ');let br=[],y=b,n=0;const tulisBaris=(br,rata)=>{const lebar=br.reduce((m,q)=>m+x.measureText(q).width,0);const sp=rata&&br.length>1?(l-lebar)/(br.length-1):uk*.25;let p=a;br.forEach(q=>{x.fillText(q,p,y);p+=x.measureText(q).width+sp})};
  for(const q of k){if(x.measureText([...br,q].join(' ')).width>l&&br.length){tulisBaris(br,true);y+=j;br=[q];if(++n>=maks)return}else br.push(q)}tulisBaris(br,false)};
const CERITA='Sejak pagi tamu berdatangan membawa doa dan senyum paling lebar. Ada yang datang dari jauh, ada yang cuma jalan kaki dari sebelah rumah, semuanya disambut sama hangatnya. Ibu-ibu sibuk membetulkan kerudung, bapak-bapak sibuk mencari kopi, dan anak-anak sudah dua kali kembali ke meja es krim. Begitu ijab selesai diucapkan, satu ruangan serempak bilang sah. Beberapa tamu mengaku kelilipan, padahal tidak ada angin. Setelah itu acara berjalan seperti seharusnya: makan, bersalaman, lalu berfoto lagi karena yang pertama ada yang merem. Kedua keluarga berterima kasih untuk semua yang hadir dan mendoakan dari jauh. Semoga foto ini jadi pengingat bahwa hari ini kita semua ikut bahagia.';
const TEMBAGA=['#5E2A1C','#9A4B33','#C87A5A','#E9B79B'],MERAHMUDA=['#C2637A','#EBA9B5','#FBDDE0','#FFF3F2'],JINGGA=['#8F2E0C','#DE6A2A','#F7A964','#FFD9A8'],UNGU=['#5A2348','#93466F','#C98BAA','#EFD0DD'];

function gunung(x,ox,oy,s,put,isi,E,E2=E){x.save();x.translate(ox,oy);x.rotate(put);x.scale(s,s);
  const badan=()=>{x.beginPath();x.moveTo(0,-172);x.bezierCurveTo(7,-140,46,-104,52,-62);x.bezierCurveTo(55,-38,40,-26,34,-20);x.lineTo(30,0);x.lineTo(-30,0);x.lineTo(-34,-20);x.bezierCurveTo(-40,-26,-55,-38,-52,-62);x.bezierCurveTo(-46,-104,-7,-140,0,-172);x.closePath()};
  x.save();x.shadowColor='rgba(60,25,10,.4)';x.shadowBlur=16;badan();x.fillStyle=isi;x.fill();x.restore();x.strokeStyle=E;x.fillStyle=E;x.lineWidth=2.4;x.save();x.scale(.92,.95);x.translate(0,-3);badan();x.stroke();x.restore();
  x.lineCap='round';x.lineWidth=2.8;garis(x,[0,-34],[0,-150]);
  for(const q of[-1,1]){x.save();x.scale(q,1);for(let i=0;i<8;i++){const y=-46-i*13,l=36-i*3.9;x.lineWidth=1.7;x.beginPath();x.moveTo(0,y+7);x.bezierCurveTo(l*.5,y+9,l*1.05,y-1,l*.86,y-9);x.bezierCurveTo(l*.7,y-15,l*.42,y-9,l*.58,y-3);x.stroke();x.beginPath();x.ellipse(l*.4,y-1.5,2.2,4.6,1,0,7);x.fill();x.beginPath();x.arc(l*.95,y+2,1.6,0,7);x.fill()}
    x.lineWidth=2;x.beginPath();x.moveTo(7,-6);x.lineTo(7,-22);x.quadraticCurveTo(13,-34,21,-22);x.lineTo(21,-6);x.stroke();x.beginPath();x.arc(14,-16,2,0,7);x.fill();x.restore()}
  x.beginPath();x.moveTo(-18,-28);x.lineTo(0,-42);x.lineTo(18,-28);x.closePath();x.fill();x.fillRect(-27,-5,54,2);x.restore()}

Object.assign(SENI,{
wayang:{t:620,kertas(c,x,t){x.fillStyle='#EFE5D5';x.fillRect(0,0,W,t);awan(c,150,.3);awan(c,36,.14);
    x.strokeStyle='rgba(168,96,66,.12)';x.lineWidth=.8;for(let r=0;r*20<t+20;r++)for(let k=0;k<17;k++){const a=k*20+(r%2?10:0),b=r*20;x.beginPath();x.arc(a,b,10,3.3,6.1);x.stroke();x.beginPath();x.arc(a,b,6,3.4,6);x.stroke()}bising(c,9)},
  hiasan(c,x,t){bibit=41;const T='#A9573B';
    // payung agung di kanan
    x.save();x.translate(262,606);x.rotate(.07);x.fillStyle=x.strokeStyle=T;x.lineCap='round';x.lineWidth=2.4;garis(x,[0,20],[0,-128]);x.beginPath();x.arc(0,-133,2.8,0,7);x.fill();kilau(x,0,-141,6,8,.3);
    for(const [y,l,h] of[[-104,25,20],[-66,38,28]]){const p=()=>{x.beginPath();x.moveTo(-l,y);x.bezierCurveTo(-l*.8,y-h*.72,-l*.25,y-h*.8,0,y-h);x.bezierCurveTo(l*.25,y-h*.8,l*.8,y-h*.72,l,y);x.closePath()};x.save();x.shadowColor='rgba(60,25,10,.35)';x.shadowBlur=14;p();x.fill();x.restore();x.save();p();x.clip();x.strokeStyle='#EFD2B4';x.lineWidth=.8;for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(0,y-h);x.quadraticCurveTo(i*l*.22,y-h*.7,i*l*.3,y);x.stroke()}x.beginPath();x.moveTo(-l,y-4);x.lineTo(l,y-4);x.stroke();x.restore();for(let i=0;i<=12;i++){const a=-l+i*l/6;x.lineWidth=.9;garis(x,[a,y+1],[a,y+7]);x.beginPath();x.arc(a,y+8.4,1.3,0,7);x.fill()}}x.restore();
    gunung(x,50,612,.86,-.05,T,'#F3DCC0');
    for(const [a,b,p,r,w] of[[2,560,50,.2,ZAITUN],[92,612,46,1.0,ZAITUN],[14,606,50,.6,ZAITUN],[306,556,50,-.15,ZAITUN],[212,614,44,-1.0,ZAITUN],[298,606,46,-.5,ZAITUN]])daun(x,a,b,p,r,w);
    ranting(x,4,552,50,.15,'#B98363','#DDB193');ranting(x,304,540,52,-.12,'#B98363','#DDB193');
    lili(x,16,582,30,['#8E3B30','#C9705E','#EDB5A2','#F6DCCB'],.3);anemon(x,70,612,24,KREM);mawar(x,38,614,18,TEMBAGA);mawar(x,100,618,13,MERAHMUDA);
    lili(x,298,580,28,['#A8583C','#DE9C78','#F6D8C0','#FFF1E2'],-.2);anemon(x,238,614,22,KREM);mawar(x,272,616,18,TEMBAGA);mawar(x,208,618,12,MERAHMUDA)}},

gapura:{t:880,kertas(c,x,t){const g=x.createLinearGradient(0,0,0,t);g.addColorStop(0,'#F7D9A8');g.addColorStop(.55,'#F0A878');g.addColorStop(1,'#C95F4C');x.fillStyle=g;x.fillRect(0,0,W,t);awan(c,180,.3);bising(c,8)},
  hiasan(c,x,t){bibit=17;
    // kain poleng di atas
    x.save();x.shadowColor='rgba(60,20,10,.35)';x.shadowBlur=12;x.fillStyle='#F6F1E8';x.fillRect(0,0,W,40);x.restore();const u=W/31;for(let i=0;i<31;i++)for(let j=0;j<4;j++)if((i+j)%2===0){x.fillStyle=j%2?'#77716C':'#211C1B';x.fillRect(i*u,j*10,u,10)}x.fillStyle='#C8323A';x.fillRect(0,40,W,3.4);x.fillStyle='#E8B84A';x.fillRect(0,43.4,W,1.6);
    // candi bentar, dua belah menghadap ke tengah
    const belah=()=>{const pj=(ofs)=>{x.beginPath();x.moveTo(-6,t+4);x.lineTo(92,t+4);x.lineTo(92,t-20);x.lineTo(84,t-20);x.lineTo(84,t-62);const naik=[[74,18],[62,18],[50,17],[39,15],[28,14],[18,12]];let y=t-62;for(const [l,h] of naik){x.lineTo(l+9,y);x.lineTo(l+11,y-6);x.lineTo(l+3,y-4);x.lineTo(l,y-h);y-=h}x.lineTo(8,y-14);x.lineTo(-6,y-18);x.closePath()};
      x.save();x.shadowColor='rgba(50,10,5,.5)';x.shadowBlur=18;pj();x.fillStyle='#7A2C22';x.fill();x.restore();x.save();pj();x.clip();x.strokeStyle='rgba(255,190,140,.28)';x.lineWidth=.7;for(let y=t;y>t-180;y-=5.2)garis(x,[0,y],[100,y]);
      x.fillStyle='#D9B58C';for(const [y,l] of[[t-22,96],[t-64,90],[t-81,78],[t-99,66],[t-117,54],[t-133,42],[t-148,31]]){x.fillRect(0,y,l,3)}x.fillStyle='#E9CDA6';for(let i=0;i<5;i++){x.save();x.translate(12+i*16,t-42);x.rotate(.785);x.fillRect(-4,-4,8,8);x.fillStyle='#7A2C22';x.fillRect(-1.8,-1.8,3.6,3.6);x.fillStyle='#E9CDA6';x.restore()}x.restore();x.strokeStyle='rgba(70,18,10,.6)';x.lineWidth=.8;pj();x.stroke()};
    cermin(x,belah);
    // penjor
    const penjor=()=>{x.strokeStyle='#8A5A24';x.lineCap='round';x.lineWidth=2;x.beginPath();x.moveTo(10,730);x.bezierCurveTo(4,640,2,520,3,430);x.stroke();x.fillStyle='#E9C765';x.strokeStyle='#B98B2E';x.lineWidth=.5;for(let i=0;i<12;i++){const y=720-i*25;x.save();x.translate(8-i*.45,y);x.rotate(i%2?.9:-.6);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(7,8,1,20);x.quadraticCurveTo(-5,8,0,0);x.fill();x.stroke();x.restore()}};
    for(const [a,b,p,r] of[[60,872,44,.7],[20,866,48,.2],[250,872,44,-.7],[290,866,48,-.2]])daun(x,a,b,p,r,HIJAU);
    kamboja(x,28,858,25,.2);kamboja(x,66,872,18,1);kamboja(x,8,826,16,.6);kamboja(x,284,858,25,.9);kamboja(x,246,872,18,.3);kamboja(x,303,826,16,.1);
    for(const [a,b,p,r] of[[16,52,38,2.4],[44,46,34,1.9],[294,52,38,-2.4],[266,46,34,-1.9]])daun(x,a,b,p,r,HIJAU);kamboja(x,22,46,20,.4);kamboja(x,50,42,13,1.1);kamboja(x,288,46,20,.8);kamboja(x,260,42,13,.2)}},

mutiara:{t:900,kertas(c,x,t){sutra(c,['#B9B4B4','#D6D2D1','#EDEAE8','#FBFAF8'],{a:1.35,f:.62,halus:.5});awan(c,200,.1);bising(c,4)},
  hiasan(c,x,t){bibit=53;const M='#5B0B1A';x.save();x.shadowColor='rgba(40,0,8,.45)';x.shadowBlur=20;x.fillStyle=M;x.beginPath();x.ellipse(155,912,152,176,0,0,7);x.fill();x.restore();x.strokeStyle=emas(x,t);x.lineWidth=1;x.beginPath();x.ellipse(155,912,145,169,0,0,7);x.stroke();
    for(const [a,b,p,r] of[[40,24,56,2.2],[80,20,54,1.8],[126,16,48,2.1],[270,24,56,-2.2],[230,20,54,-1.8],[184,16,48,-2.1],[12,46,44,2.8],[298,46,44,-2.8]])daun(x,a,b,p,r,HIJAU);
    for(const [a,b,p,r] of[[100,30,44,2.4],[210,30,44,-2.4],[20,52,46,2.7],[290,52,46,-2.7],[155,26,34,3.1]])ranting(x,a,b,p,r,'#7C8F6E','#F3D3D8');
    mawar(x,58,14,29,MERAHMUDA);mawar(x,252,14,29,MERAHMUDA);mawar(x,110,8,24,MERAH);mawar(x,200,8,24,MERAH);mawar(x,155,14,27,KREM);mawar(x,18,20,22,MERAH);mawar(x,292,20,22,MERAH);mawar(x,84,36,11,KREM);mawar(x,226,36,11,KREM);
    const s=()=>{for(const [a,b,p,r] of[[18,840,60,.1],[44,872,56,.6],[80,896,44,1.0],[4,800,50,.15]])daun(x,a,b,p,r,HIJAU);ranting(x,30,830,70,.2,'#8E7A86','#C9A5C2');ranting(x,8,800,60,.1,'#8E7A86','#E58A95');
      anemon(x,28,872,37,UNGU);anemon(x,76,892,24,MERAHMUDA);anemon(x,8,822,19,MERAHMUDA);mawar(x,52,840,12,MERAHMUDA);anemon(x,112,900,14,UNGU)};cermin(x,s)}},

taman:{t:570,kertas(c,x,t){x.fillStyle='#F4F3EC';x.fillRect(0,0,W,t);bibit=9;
    // hutan toile bergaris hijau pudar
    const pohon=(a,b,s,w)=>{x.save();x.translate(a,b);x.scale(s,s);x.strokeStyle=x.fillStyle=w;x.lineCap='round';x.lineWidth=2.4;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(-4,-30,1,-58);x.stroke();x.lineWidth=1.2;for(const q of[-1,1]){x.beginPath();x.moveTo(0,-34);x.quadraticCurveTo(q*8,-46,q*20,-54);x.stroke()}
      for(let i=0;i<150;i++){const s=rr(0,6.28),r=Math.sqrt(acak())*31,px=Math.cos(s)*r*1.15,py=-74+Math.sin(s)*r*.9;x.lineWidth=.8;x.beginPath();x.arc(px,py,rr(2,4.2),rr(0,3),rr(3.6,6));x.stroke()}x.restore()};
    const W1='rgba(98,128,104,.34)',W2='rgba(98,128,104,.5)';for(let r=0;r<5;r++){for(let k=0;k<7;k++)pohon(k*52+(r%2?26:0)+rr(-8,8),120+r*118+rr(-10,10),rr(.8,1.15),r%2?W1:W2);x.strokeStyle=W1;x.lineWidth=.6;for(let i=0;i<120;i++){const a=rr(0,W),b=126+r*118+rr(-8,12);garis(x,[a,b],[a+rr(-2,2),b-rr(3,8)])}}awan(c,160,.16);bising(c,6)},
  hiasan(c,x,t){bibit=61;
    // papan nama melengkung di antara dua foto
    const pp=(g)=>{x.beginPath();const a=83+g,b=227-0-g,y0=216+g,y1=355-g;x.moveTo(a,y1);x.lineTo(a,y0+30);x.quadraticCurveTo(a+18,y0+30,a+20,y0+16);x.quadraticCurveTo(a+34,y0,155,y0-6);x.quadraticCurveTo(b-34,y0,b-20,y0+16);x.quadraticCurveTo(b-18,y0+30,b,y0+30);x.lineTo(b,y1);x.closePath()};
    x.save();x.shadowColor='rgba(40,20,20,.4)';x.shadowBlur=18;pp(0);x.fillStyle='#F3E7D8';x.fill();x.restore();x.strokeStyle='#8E3345';x.lineWidth=1.8;pp(3);x.stroke();x.lineWidth=.7;pp(6.5);x.stroke();
    // rumah kebun
    const H='#A33A58';x.save();x.translate(262,532);x.strokeStyle=x.fillStyle=H;x.restore();
    const s1=()=>{for(const [a,b,p,r] of[[12,520,56,.3],[40,556,54,.9],[4,500,50,.1],[74,570,40,1.2]])daun(x,a,b,p,r,HIJAU)};s1();lili(x,30,540,36,JINGGA,.2);lili(x,6,500,24,['#8E0F22','#D23B4A','#F29AA0','#FFD9D6'],.8);mawar(x,72,562,17,JINGGA);mawar(x,12,566,17,MERAH);ranting(x,52,540,54,.7,'#6E8060','#F0B36A');
    for(const [a,b,p,r] of[[298,30,54,-2.7],[268,10,54,-2.0],[304,60,48,-3.0],[236,4,40,-1.7]])daun(x,a,b,p,r,HIJAU);lili(x,284,24,36,['#8E0F22','#D23B4A','#F29AA0','#FFD9D6'],.4);mawar(x,246,8,17,JINGGA);mawar(x,304,62,16,JINGGA);
    for(const [a,b,p,r] of[[302,540,46,-.3],[284,568,44,-1.0]])daun(x,a,b,p,r,HIJAU);mawar(x,298,556,20,MERAH);mawar(x,268,570,12,JINGGA);
    daun(x,6,30,44,2.6,HIJAU);daun(x,30,6,42,1.9,HIJAU);mawar(x,10,10,19,JINGGA)}},

zamrud:{t:600,kertas(c,x,t){sutra(c,['#04262A','#0A3F42','#115C5A','#2A8A80','#0E4C4C'],{a:.42,f:.8,halus:.8});vinyet(x,t,.35);bising(c,4)},
  hiasan(c,x,t){const E=emas(x,t);x.strokeStyle=x.fillStyle=E;x.lineWidth=.8;const s=(y)=>{for(const q of[-1,1]){garis(x,[155+q*12,y],[155+q*78,y]);x.beginPath();x.arc(155+q*82,y,1.4,0,7);x.fill()}kilau(x,155,y,6)};s(22);s(580)}},

gala:{t:870,kertas(c,x,t){kraft(c,x,t,'#CDB48A');x.save();x.shadowColor='rgba(30,15,0,.6)';x.shadowBlur=14;x.fillStyle='#161314';x.beginPath();x.moveTo(9,9);for(let i=0;i<=30;i++)x.lineTo(9+i*292/30,9+rr(-.8,.8));for(let i=0;i<=80;i++)x.lineTo(301+rr(-.8,.8),9+i*(t-18)/80);for(let i=30;i>=0;i--)x.lineTo(9+i*292/30,t-9+rr(-.8,.8));for(let i=80;i>=0;i--)x.lineTo(9+rr(-.8,.8),9+i*(t-18)/80);x.closePath();x.fill();x.clip();bintik(x,t,1700,['#F3E1B8','#FFFFFF','#C9A25A'],.12,.7);x.restore()},
  hiasan(c,x,t){bibit=23;
    // bola disko
    const R=48,cx=262,cy=828;x.save();x.shadowColor='rgba(0,0,0,.7)';x.shadowBlur=26;x.fillStyle='#777';x.beginPath();x.arc(cx,cy,R,0,7);x.fill();x.restore();x.save();x.beginPath();x.arc(cx,cy,R,0,7);x.clip();x.fillStyle='#2C2A2E';x.fillRect(cx-R,cy-R,2*R,2*R);
    const n=17;for(let i=0;i<n;i++){const f=-1.5708+Math.PI*(i+.5)/n,k=Math.max(5,Math.round(Math.cos(f)*n*2));for(let j=0;j<k;j++){const l=6.2832*j/k;if(Math.cos(l)<0)continue;const px=Math.cos(f)*Math.sin(l),py=Math.sin(f),pz=Math.cos(f)*Math.cos(l);const te=Math.max(0,px*-.45+py*-.6+pz*.66);let v=.18+.55*te+rr(-.16,.26)+(te>.9?.35:0);v=Math.max(.08,Math.min(1,v));const h=[235*v+20,226*v+18,215*v+18];const dw=Math.max(.7,R*Math.cos(f)*(6.2832/k)*Math.cos(l)*.86),dh=Math.max(.7,R*Math.cos(f)*(Math.PI/n)*.86);x.fillStyle=`rgb(${h.map(q=>q|0)})`;x.fillRect(cx+px*R-dw/2,cy+py*R-dh/2,dw,dh)}}x.restore();
    x.fillStyle='#FFF7E2';kilau(x,240,802,15,8,.12);kilau(x,286,812,8,8,.12);kilau(x,268,850,9,8,.12);x.fillStyle='#8B8274';x.fillRect(259,774,6,8);x.strokeStyle='#8B8274';x.lineWidth=1;garis(x,[262,774],[262,748]);
    lili(x,44,832,46,['#7C5513','#C99A45','#F3DDA0','#FFF3CF'],.25);lili(x,92,858,26,['#4A0310','#A5162A','#DD5560','#F6B3B0'],.9);lili(x,8,784,22,['#4A0310','#A5162A','#DD5560','#F6B3B0'],.1)}},

koran:{t:900,abu:1,kertas:koranKertas,hiasan(c,x,t){const H='#191716';x.strokeStyle=x.fillStyle=H;
    kilau(x,22,33,8,12,.35);kilau(x,288,33,8,12,.35);
    x.fillRect(12,56,286,2.6);x.fillRect(12,60.4,286,.8);
    
    x.fillRect(12,106,286,.8);x.lineWidth=1;for(const y of[116,331.5,547])x.strokeRect(18,y,274,205.5);
    x.fillRect(12,798,286,.8);const j=(a)=>paragraf(x,a===16?CERITA:CERITA.slice(CERITA.indexOf('Begitu')),a,812,134,7.6,8.9,9);j(16);j(160);x.fillRect(154.7,804,.6,80);x.fillRect(12,889,286,2)}},

edisi:{t:436,abu:1,kertas:koranKertas,hiasan(c,x,t){const H='#191716';x.strokeStyle=x.fillStyle=H;x.lineWidth=.7;
    x.strokeRect(14,8,54,18);tulis(x,'EDISI KHUSUS','bold 6.6px "Liberation Serif"',41,17.3,H);x.strokeRect(242,8,54,18);tulis(x,'HARI BAHAGIA','bold 6.6px "Liberation Serif"',269,17.3,H);
    x.fillRect(14,30,282,1.6);x.fillRect(14,72,282,.7);x.fillRect(14,85,282,.7);
    // bingkai rantai mengelilingi foto besar
    x.lineWidth=.9;kotak(x,17,91,276,180);x.stroke();x.lineWidth=.7;const r=2.5;const cincin=(a,b)=>{x.fillStyle='#E9E6DE';x.beginPath();x.arc(a,b,r+.2,0,7);x.fill();x.stroke();x.fillStyle=H;x.beginPath();x.arc(a,b,.9,0,7);x.fill()};for(let i=0;i<=55;i++){cincin(17+i*276/55,91);cincin(17+i*276/55,271)}for(let i=1;i<36;i++){cincin(17,91+i*5);cincin(293,91+i*5)}
    const bungaTinta=(a,b,R)=>{x.save();x.translate(a,b);x.fillStyle=H;x.beginPath();x.arc(0,0,R*1.06,0,7);x.fill();x.strokeStyle='#E9E6DE';x.lineWidth=.7;for(const [n,q,o] of[[6,.94,0],[5,.66,.4],[4,.4,.2]])for(let i=0;i<n;i++){x.save();x.rotate(o+i*6.283/n);x.beginPath();x.arc(0,-R*q*.52,R*q*.44,2.5,6.9);x.stroke();x.restore()}x.restore()};
    for(const [a,b] of[[17,91],[293,91],[17,271],[293,271]]){for(let i=0;i<5;i++){x.save();x.translate(a,b);x.rotate(i*1.2566);x.fillStyle=H;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(-5,-9,0,-17);x.quadraticCurveTo(5,-9,0,0);x.fill();x.restore()}bungaTinta(a,b,9)}
    x.fillStyle=H;x.fillRect(14,287,282,15);tulis(x,'Foto oleh RekaBooth','8px "Liberation Serif"',290,294.8,'#F3F0E8','right');
    paragraf(x,CERITA,14,316,84,6,7.1,10);x.lineWidth=.7;x.strokeRect(106,310,102,76.5);
    x.strokeStyle=H;x.lineWidth=1.1;x.strokeRect(216,310,80,76.5);x.lineWidth=.5;x.strokeRect(218.4,312.4,75.2,71.7);x.fillStyle=H;x.fillRect(226,328,60,.6);
    // matahari dan hati
    x.save();x.translate(256,350);for(let i=0;i<20;i++){x.rotate(.314159);x.fillRect(-.45,-17,.9,i%2?5:7.5)}x.beginPath();x.moveTo(0,8);x.bezierCurveTo(-13,-1,-8,-11,0,-4.5);x.bezierCurveTo(8,-11,13,-1,0,8);x.fill();x.restore();
    x.fillRect(14,393,282,.7);x.fillRect(14,427,282,1.6)}},

tiket:{t:890,kertas(c,x,t){x.fillStyle='#17120F';x.fillRect(0,0,W,t);const k=document.createElement('canvas');k.width=c.width;k.height=c.height;const y=k.getContext('2d');y.scale(S,S);kraft(k,y,t,'#E4CB9A');x.save();TIKET(x,3,t);x.clip();x.drawImage(k,0,0,W,t);x.restore()},
  hiasan(c,x,t){x.lineJoin='round';x.strokeStyle='#17120F';x.lineWidth=2.6;TIKET(x,8,t);x.stroke();x.strokeStyle='#A8202A';x.lineWidth=1.3;TIKET(x,12.5,t);x.stroke();
    for(const y of[TY[0],TY[1]]){x.setLineDash([7,5]);x.strokeStyle='#A8202A';x.lineWidth=1.5;garis(x,[26,y],[W-26,y]);x.setLineDash([])}
    x.fillStyle='#17120F';for(let i=0;i<9;i++){bintang5(x,59+i*24,34,6.4);bintang5(x,59+i*24,856,6.4)}
    bibit=5;batang(x,66,812,178,28,'#17120F');
    x.save();x.translate(155,71);x.fillStyle='#A8202A';x.restore()}},

pos:{t:810,kertas(c,x,t){kraft(c,x,t,'#DCC7A2')},hiasan(c,x,t){const B='#1D3F7A',M='#C22F3A';
    const L=17,p=26;x.save();x.beginPath();x.rect(0,0,W,t);x.roundRect(L,L,W-2*L,t-2*L,3);x.clip('evenodd');x.fillStyle='#F3E9D6';x.fillRect(0,0,W,t);for(let i=-3;i<(W+t)/p+4;i++){x.fillStyle=i%2?B:M;x.save();x.translate(0,i*p*1.42);x.beginPath();x.moveTo(-4,0);x.lineTo(W+4,-W*.62);x.lineTo(W+4,-W*.62+p*.72);x.lineTo(-4,p*.72);x.closePath();x.fill();x.restore()}x.restore();
    // prangko: kertas krem bergerigi dengan lubang foto
    const foto=[[38,34],[38,226],[38,418]];x.save();x.shadowColor='rgba(60,35,5,.45)';x.shadowBlur=9;x.shadowOffsetY=3;x.fillStyle='#FBF5E6';for(const [a,b] of foto){gerigi(x,a-7,b-7,248,189.5,3.1,-1);x.fill()}x.restore();lubangi(x,foto.map(([a,b])=>()=>kotak(x,a,b,234,175.5)));
    // cap pos
    x.save();x.globalAlpha=.72;x.translate(250,636);x.rotate(-.2);x.strokeStyle=x.fillStyle='#4A4238';x.lineWidth=1.4;x.beginPath();x.arc(0,0,36,0,7);x.stroke();x.lineWidth=.8;x.beginPath();x.arc(0,0,33,0,7);x.stroke();x.beginPath();x.arc(0,0,20,0,7);x.stroke();const s='KIRIMAN BAHAGIA * SAMPAI TUJUAN * ';x.font='bold 7.4px "Liberation Sans"';x.textAlign='center';x.textBaseline='middle';[...s].forEach((h,i)=>{x.save();x.rotate(i*6.2832/s.length);x.fillText(h,0,-26.4);x.restore()});x.beginPath();x.moveTo(0,10);x.bezierCurveTo(-17,-2,-10,-14,0,-6);x.bezierCurveTo(10,-14,17,-2,0,10);x.fill();for(let i=0;i<5;i++){x.lineWidth=1.1;x.beginPath();for(let q=0;q<=66;q+=2)x.lineTo(-40-q,-14+i*7+Math.sin(q/7)*2.2);x.stroke()}x.restore()}},

irama:{t:890,kertas(c,x,t){x.fillStyle='#120709';x.fillRect(0,0,W,t);const k=document.createElement('canvas');k.width=c.width;k.height=c.height;const y=k.getContext('2d');y.scale(S,S);y.fillStyle='#5C0C18';y.fillRect(0,0,W,t);awan(k,120,.45);vinyet(y,t,.5);bising(k,9);x.save();cekung(x,3,t,30);x.clip();x.drawImage(k,0,0,W,t);x.restore()},
  hiasan(c,x,t){const K='#F0E0C4';x.strokeStyle=x.fillStyle=K;x.lineWidth=1;cekung(x,9,t,28);x.stroke();x.lineWidth=.5;cekung(x,12.5,t,27);x.stroke();
    // piringan hitam
    x.save();x.translate(248,70);x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=18;x.fillStyle='#151012';x.beginPath();x.arc(0,0,37,0,7);x.fill();x.shadowBlur=0;x.lineWidth=.35;x.strokeStyle='rgba(255,235,215,.28)';for(let r=15;r<36;r+=1.7){x.beginPath();x.arc(0,0,r,0,7);x.stroke()}x.globalAlpha=.22;x.fillStyle='#FFF';for(const a of[-.9,2.24]){x.beginPath();x.moveTo(0,0);x.arc(0,0,36,a,a+.38);x.fill()}x.globalAlpha=1;x.fillStyle='#D3A552';x.beginPath();x.arc(0,0,12.5,0,7);x.fill();x.fillStyle='#5C0C18';x.beginPath();x.moveTo(0,8);x.bezierCurveTo(-11,0,-7,-9,0,-4);x.bezierCurveTo(7,-9,11,0,0,8);x.fill();x.fillStyle=K;x.beginPath();x.arc(0,0,1.3,0,7);x.fill();x.restore();
    // paranada dan not
    x.strokeStyle='rgba(240,224,196,.55)';x.lineWidth=.6;for(let i=0;i<5;i++){x.beginPath();x.moveTo(24,88+i*4.4);x.bezierCurveTo(80,76+i*4.4,130,104+i*4.4,206,84+i*4.4);x.stroke()}x.fillStyle=x.strokeStyle=K;const not=(a,b,e)=>{x.save();x.translate(a,b);x.rotate(-.35);x.beginPath();x.ellipse(0,0,3.6,2.6,0,0,7);x.fill();x.restore();x.lineWidth=1;garis(x,[a+3.2,b-1],[a+3.2,b-17]);if(e){x.beginPath();x.moveTo(a+3.2,b-17);x.quadraticCurveTo(a+5,b-11,a+9,b-9);x.lineWidth=1.6;x.stroke()}};not(58,96,1);not(92,100,0);not(110,103,0);x.lineWidth=2.2;garis(x,[95,84],[113.6,87]);not(150,101,1);not(184,93,1);
    bibit=8;batang(x,92,833,126,24,K)}},

oval:{t:470,kertas(c,x,t){x.fillStyle='#A5262B';x.fillRect(0,0,W,t);awan(c,140,.3);bising(c,7)},hiasan(c,x,t){const k=document.createElement('canvas');k.width=c.width;k.height=c.height;const y=k.getContext('2d');y.scale(S,S);this.kertas(k,y,t);x.drawImage(k,0,0,W,t);const I='#F9E7D6';
    // garis keriting seperti krim kue
    x.strokeStyle=I;x.lineWidth=3.2;x.lineCap=x.lineJoin='round';const ulir=()=>{x.beginPath();x.moveTo(140,24);x.bezierCurveTo(132,8,112,14,118,26);x.bezierCurveTo(100,10,84,14,80,24);x.bezierCurveTo(66,12,48,14,44,26);x.bezierCurveTo(26,18,10,34,20,48);let b=48;for(let i=0;i<9;i++){x.bezierCurveTo(i%2?26:8,b+12,i%2?28:8,b+32,17,b+42);b+=42}x.stroke()};cermin(x,ulir);
    x.save();x.fillStyle=I;for(const [a,b,r] of[[50,158,9],[68,146,4.5],[260,158,9],[243,146,4.5],[238,372,8],[262,352,4.5],[44,358,8]])kilau(x,a,b,r,8,.13);x.restore();
    // bunga garis di bawah
    const kembang=(a,b,R)=>{x.lineWidth=1.3;for(const [n,q] of[[9,1],[7,.68],[5,.38]])for(let i=0;i<n;i++){const s=i*6.283/n+q*3;x.fillStyle='#A5262B';x.beginPath();x.arc(a+Math.cos(s)*R*q*.62,b+Math.sin(s)*R*q*.62,R*.3,0,7);x.fill();x.stroke()}};x.save();cermin(x,()=>{x.lineWidth=1.3;for(const [r,p] of[[-.9,30],[.5,30]]){x.save();x.translate(56,440);x.rotate(r);x.beginPath();x.moveTo(0,-12);x.quadraticCurveTo(-10,-p*.8,0,-p-6);x.quadraticCurveTo(10,-p*.8,0,-12);x.stroke();x.restore()}kembang(56,440,17)});x.restore();
    lubangi(x,[()=>{x.beginPath();x.ellipse(155,240,118,86,0,0,7)}]);x.strokeStyle=I;x.lineWidth=2;x.beginPath();x.ellipse(155,240,121,89,0,0,7);x.stroke()}},

renda:{t:890,kertas(c,x,t){x.fillStyle='#8E1020';x.fillRect(0,0,W,t)},hiasan(c,x,t){bibit=31;x.fillStyle='#8E1020';x.fillRect(0,0,W,t);
    for(let i=0;i<15000;i++){x.fillStyle=['#5E0612','#C8324A','#E86A78','#A51A2C','#FFB9BE'][acak()*5|0];x.globalAlpha=rr(.15,.75);const q=rr(.3,.85);x.fillRect(rr(0,W),rr(0,t),q,q)}x.globalAlpha=1;
    x.save();x.shadowColor='rgba(40,0,5,.55)';x.shadowBlur=14;x.fillStyle='#FBF1DF';gerigi(x,20,104,270,634,7.5,-1);x.fill();x.restore();
    const o=[203,392.5,582];lubangi(x,o.map(b=>()=>{x.beginPath();x.ellipse(155,b,118,88.5,0,0,7)}));x.strokeStyle='#C89B4A';x.lineWidth=1.2;for(const b of o){x.beginPath();x.ellipse(155,b,121,91.5,0,0,7);x.stroke()}
    x.fillStyle='#8E1020';for(const [a,b] of[[36,298],[274,298],[36,487],[274,487]]){x.save();x.translate(a,b);x.beginPath();x.moveTo(0,8);x.bezierCurveTo(-13,-1,-8,-12,0,-5);x.bezierCurveTo(8,-12,13,-1,0,8);x.fill();x.restore()}
    batang(x,82,692,146,28,'#5E0612');
    // renda di tepi bawah
    x.save();x.fillStyle='#FFF7EA';x.beginPath();x.moveTo(0,t);x.lineTo(0,858);for(let i=0;i<10;i++)x.arc(15.5+i*31,858,15.5,Math.PI,0);x.lineTo(W,t);x.closePath();x.shadowColor='rgba(40,0,5,.5)';x.shadowBlur=8;x.fill();x.restore();x.save();x.globalCompositeOperation='destination-out';x.restore();x.fillStyle='#8E1020';for(let i=0;i<10;i++){const a=15.5+i*31;for(let q=0;q<7;q++){const s=Math.PI+q*Math.PI/6;x.beginPath();x.arc(a+Math.cos(s)*11.3,859+Math.sin(s)*11.3,1.3,0,7);x.fill()}for(let q=0;q<6;q++){x.save();x.translate(a,861);x.rotate(q*1.047);x.beginPath();x.ellipse(0,-4.2,1.5,3,0,0,7);x.fill();x.restore()}x.beginPath();x.arc(a+15.5,866,1.8,0,7);x.arc(a+15.5,876,1.8,0,7);x.fill()}for(let i=0;i<31;i++){x.beginPath();x.arc(5+i*10,882,1.5,0,7);x.fill()}
    // penjepit emas
    x.save();x.translate(56,96);x.rotate(-.12);x.shadowColor='rgba(30,0,0,.6)';x.shadowBlur=12;x.shadowOffsetY=5;const g=x.createLinearGradient(0,-16,0,16);['#FFF0C0','#C08A35','#F2D489','#8A5D1C'].forEach((w,i)=>g.addColorStop(i/3,w));x.fillStyle=g;kotak(x,-34,0,68,15,3);x.fill();x.shadowBlur=0;x.strokeStyle='#A87528';x.lineWidth=4;x.beginPath();x.moveTo(-15,2);x.bezierCurveTo(-22,-30,22,-30,15,2);x.stroke();x.strokeStyle='#F8DF9C';x.lineWidth=1.3;x.stroke();x.fillStyle='rgba(255,250,225,.6)';x.fillRect(-32,2.5,64,1.6);x.restore()}},

hati:{t:850,kertas(c,x,t){x.fillStyle='#FBF7F0';x.fillRect(0,0,W,t)},hiasan(c,x,t){bibit=13;const k=document.createElement('canvas');k.width=c.width;k.height=c.height;const y=k.getContext('2d');y.scale(S,S);y.fillStyle='#FBF7F0';y.fillRect(0,0,W,t);awan(k,24,.1);bising(k,9);x.drawImage(k,0,0,W,t);const M='#9C1F2B';
    x.fillStyle=M;gerigi(x,20,82,270,640,8,-1);x.fill();
    lubangi(x,[0,1,2].map(i=>()=>gerigi(x,46,104+i*203,218,190-12,13.5,1)));
    x.strokeStyle='#FBF7F0';x.lineWidth=1.2;
    x.fillStyle=M;x.strokeStyle=M;kilau(x,36,40,17,8,.13);kilau(x,275,50,20,8,.13);kilau(x,252,24,7,8,.13);kilau(x,60,64,6,8,.13);
    x.fillStyle='#FBF7F0';kilau(x,34,296,8,8,.13);kilau(x,277,500,8,8,.13);
    // deretan hati sambung
    x.lineWidth=1.7;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(-6,838);for(let i=0;i<9;i++){const a=i*36+14,b=824;x.bezierCurveTo(a-4,838,a+4,b+13,a+4,b+12);x.bezierCurveTo(a-14,b,a-8,b-14,a+3,b-5);x.bezierCurveTo(a+13,b-14,a+20,b,a+4,b+12);x.bezierCurveTo(a+12,b+16,a+20,838,a+26,838)}x.stroke()}},

pemutar:{t:760,kertas(c,x,t){const g=x.createLinearGradient(0,0,W,t);g.addColorStop(0,'#F6C9D4');g.addColorStop(.5,'#C9B8EC');g.addColorStop(1,'#9FC4F2');x.fillStyle=g;x.fillRect(0,0,W,t);bising(c,7);x.save();x.shadowColor='rgba(40,20,70,.45)';x.shadowBlur=40;x.shadowOffsetY=20;x.fillStyle='#26222B';kotak(x,14,40,282,706,26);x.fill();x.restore()},
  hiasan(c,x,t){const P='#FFFFFF',A='#8D8697',M='#FF7D9C';
    // hati, garis lagu, tombol
    x.fillStyle=M;x.save();x.translate(266,300);x.beginPath();x.moveTo(0,11);x.bezierCurveTo(-18,-1,-11,-16,0,-7);x.bezierCurveTo(11,-16,18,-1,0,11);x.fill();x.restore();
    x.fillStyle='#4B4553';kotak(x,30,334,250,4.4,2.2);x.fill();x.fillStyle=P;kotak(x,30,334,152,4.4,2.2);x.fill();x.beginPath();x.arc(182,336.2,6,0,7);x.fill();tulis(x,'2.14','600 10px "Liberation Sans"',30,351,A,'left');tulis(x,'Selamanya','600 10px "Liberation Sans"',280,351,A,'right');
    x.fillStyle=P;x.beginPath();x.arc(155,386,25,0,7);x.fill();x.fillStyle='#26222B';kotak(x,145.5,375,6.4,22,1.6);x.fill();kotak(x,158,375,6.4,22,1.6);x.fill();x.fillStyle=P;x.lineJoin='round';for(const q of[-1,1]){x.save();x.translate(155+q*58,386);x.scale(q,1);x.beginPath();x.moveTo(-9,-9);x.lineTo(7,0);x.lineTo(-9,9);x.closePath();x.fill();kotak(x,7.4,-9,3,18,1);x.fill();x.restore()}
    x.strokeStyle=A;x.lineWidth=2;x.lineCap='round';x.save();x.translate(42,386);garis(x,[-8,-6],[-3,-6],[5,6],[10,6]);garis(x,[-8,6],[-3,6],[5,-6],[10,-6]);garis(x,[7,-9],[10,-6],[7,-3]);garis(x,[7,3],[10,6],[7,9]);x.restore();x.save();x.translate(268,386);x.beginPath();x.roundRect(-10,-7,20,14,5);x.stroke();x.fillStyle='#26222B';x.fillRect(-3,-10,7,6);garis(x,[-2,-10],[2,-7],[-2,-4]);x.restore();
    
    const b=[['Tawa sampai pipi pegal','Bareng tamu kesayangan'],['Tambah lagi es krimnya','Versi panjang']];b.forEach(([j,k],i)=>{const y=454+i*146;x.fillStyle='rgba(255,255,255,.08)';kotak(x,26,y,258,136,16);x.save();x.beginPath();x.rect(0,y-4,W,150);kotak(x,26,y,258,136,16);x.roundRect(34,y+8,160,120,10);x.fill('evenodd');x.restore();
      x.fillStyle=M;for(let q=0;q<9;q++){const h=[5,11,17,9,14,20,8,13,6][(q+i*3)%9];kotak(x,204+q*7.6,y+108-h/2,3.4,h,1.7);x.fill()}});
    // gelembung obrolan
    const g=(s,a,b,l,r,w,tw)=>{x.save();x.translate(a,b);x.rotate(r);x.shadowColor='rgba(40,20,70,.35)';x.shadowBlur=12;x.shadowOffsetY=4;x.fillStyle=w;kotak(x,-l/2,-13,l,26,13);x.fill();x.shadowColor='transparent';x.restore()};g('cieee, sah!',232,36,88,.05,'#FFFFFF','#26222B');g('bahagia terus ya',90,38,122,-.05,M,'#3A0716')}}
});
// Kartu galeri HP yang miring. Fotonya di bawah, dilihat lewat lubang kartu.
const KARTU=[{x:98,y:52,l:180,t:206,putar:8},{x:72,y:300,l:180,t:206,putar:-9}];
Object.assign(SENI,{
galeri:{t:640,kertas(c,x,t){x.fillStyle='#2A2422';x.fillRect(0,0,W,t)},hiasan(c,x,t){x.fillStyle='rgba(24,14,12,.42)';x.fillRect(0,0,W,t);const g=x.createLinearGradient(0,500,0,t);g.addColorStop(0,'rgba(20,10,8,0)');g.addColorStop(1,'rgba(20,10,8,.85)');x.fillStyle=g;x.fillRect(0,500,W,140);
  for(const k of KARTU){x.save();x.translate(k.x+k.l/2,k.y+k.t/2);x.rotate(k.putar*Math.PI/180);const a=-k.l/2,b=-k.t/2;x.save();x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=30;x.shadowOffsetY=14;x.fillStyle='#F7F7F9';kotak(x,a-46,b-8,k.l+54,k.t+16,3);x.fill();x.restore();
    x.fillStyle='#E4E4E9';x.beginPath();x.arc(a-24,b+14,13,0,7);x.fill();x.beginPath();x.arc(a-24,b+k.t-14,13,0,7);x.fill();kotak(x,a-37,b+35,26,k.t-70,13);x.fill();x.fillStyle='#8B8B93';kotak(x,a-35,b+k.t-83,22,46,11);x.fill();
    const s=(q,y,w)=>{x.save();x.translate(a-24,y);x.rotate(-Math.PI/2);tulis(x,q,'700 9.5px "Plus Jakarta Sans"',0,.5,w);x.restore()};s('Semua',b+k.t-60,'#FFFFFF');s('Bulan',b+k.t-105,'#4A4A52');s('Tahun',b+57,'#4A4A52');
    x.strokeStyle='#4A4A52';x.lineWidth=1.5;x.lineCap=x.lineJoin='round';const cy=b+k.t-14;garis(x,[a-28,cy-4],[a-20,cy+4]);garis(x,[a-28,cy+4],[a-20,cy-4]);const ay=b+14;garis(x,[a-27,ay+5],[a-27,ay-5],[a-29.5,ay-2.5]);garis(x,[a-27,ay-5],[a-24.5,ay-2.5]);garis(x,[a-21,ay-5],[a-21,ay+5],[a-23.5,ay+2.5]);garis(x,[a-21,ay+5],[a-18.5,ay+2.5]);
    lubangi(x,[()=>kotak(x,a,b,k.l,k.t,0)]);x.restore()}}},
petak:{t:560,kertas(c,x,t){x.fillStyle='#EDEBE8';x.fillRect(0,0,W,t);bising(c,5)},hiasan(c,x,t){x.fillStyle='#7A1A28';x.fillRect(147,540,16,1.6)}},
album:{t:660,kertas(c,x,t){x.fillStyle='#F7F6F3';x.fillRect(0,0,W,t);awan(c,180,.06);bising(c,5)},hiasan(c,x,t){x.fillStyle='#1D1A1A';x.fillRect(16,592,278,.7)}}
});
// Bentuk tiket: sudut melekuk dan dua pasang lubang sobekan di sisi
const TY=[112,752];
function TIKET(x,m,t){const r=20,a=m,b=W-m,c=m,d=t-m,l=11-m*.35>0?11-m*.1:8;x.beginPath();x.moveTo(a+r,c);x.lineTo(b-r,c);x.arc(b,c,r,Math.PI,Math.PI/2,true);for(const y of TY){x.lineTo(b,y-l);x.arc(b,y,l,-Math.PI/2,Math.PI/2,true)}x.lineTo(b,d-r);x.arc(b,d,r,-Math.PI/2,Math.PI,true);x.lineTo(a+r,d);x.arc(a,d,r,0,-Math.PI/2,true);for(const y of[...TY].reverse()){x.lineTo(a,y+l);x.arc(a,y,l,Math.PI/2,-Math.PI/2,true)}x.lineTo(a,c+r);x.arc(a,c,r,Math.PI/2,0,true);x.closePath()}
function cekung(x,m,t,r){const a=m,b=W-m,c=m,d=t-m;x.beginPath();x.moveTo(a+r,c);x.lineTo(b-r,c);x.arc(b,c,r,Math.PI,Math.PI/2,true);x.lineTo(b,d-r);x.arc(b,d,r,-Math.PI/2,Math.PI,true);x.lineTo(a+r,d);x.arc(a,d,r,0,-Math.PI/2,true);x.lineTo(a,c+r);x.arc(a,c,r,Math.PI/2,0,true);x.closePath()}
