// Bentuk Oyen dan teman-temannya. Semuanya 3D sungguhan: digambar kartu grafis
// langsung dari rumus (raymarching), jadi tidak perlu file model atau paket
// tambahan. Oyen dan pitbul memakai tubuh yang sama, bedanya di #define.

export const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

const TUBUH = `
uniform vec3 uHadap;   // putar badan, miring depan, miring samping
uniform vec3 uKepala;  // menoleh, menunduk, memiringkan kepala
uniform vec3 uKanan;   // arah tangan di kanan layar
uniform vec3 uKiri;    // arah tangan di kiri layar
uniform vec4 uKaki;    // ayun dan angkat kaki kiri, lalu kanan
uniform vec4 uMuka;    // kedip, senang, mulut terbuka, telinga
uniform float uGepeng;
uniform float uEkor;
uniform float uWaktu;
uniform float uBendera;
uniform vec4 uRasa;     // alis (marah atau sedih), kaget, mata hati, geli
uniform vec3 uGaya;    // topi pantai, kacamata, kacamatanya naik ke dahi
uniform sampler2D uLogo;
uniform float uLebar;   // lebar mulut mengikuti huruf hidup

mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float elips(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float batang(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(ra,rb,h);}

vec3 keBadan(vec3 p){
  p.y/=uGepeng; p.xz*=sqrt(uGepeng);
  p.xz=rot(-uHadap.x)*p.xz;
  p.yz=rot(uHadap.y)*p.yz;
  p.xy=rot(uHadap.z)*p.xy;
  return p;
}
vec3 keKepala(vec3 p){
  p-=vec3(0.,1.24,.02);
  p.xz=rot(-uKepala.x)*p.xz;
  p.yz=rot(uKepala.y)*p.yz;
  p.xy=rot(uKepala.z)*p.xy;
  return p-vec3(0.,.12,0.);
}
const vec3 BAHU=vec3(.27,.78,.04);

float telinga(vec3 h){
  h.x=abs(h.x);
#ifdef ANJING
  vec3 z=h-vec3(.42,.3,-.02);z.z*=1.5;
  float d=batang(z,vec3(0.),vec3(.16,.16,0.),.15,.1);
  return smin(d,batang(z,vec3(.16,.16,0.),vec3(.3+.1*uMuka.w,-.04,.1),.1,.07),.05)/1.5;
#endif
  vec3 q=h-vec3(.36,.34,-.02);
  q.xy=rot(-.42-uMuka.w)*q.xy;
  q.z*=1.55;
  return batang(q,vec3(0.),vec3(0.,.34,0.),.21,.045)/1.55;
}
float bulu(vec3 p,vec3 h){
  float d=elips(p-vec3(0.,.52,0.),vec3(.36,.42,.31));
  vec3 kl=vec3(-.17,.075+uKaki.y,.07+uKaki.x),kr=vec3(.17,.075+uKaki.w,.07+uKaki.z);
  d=smin(d,batang(p,vec3(-.16,.3,.0),kl-vec3(0.,0.,.05),.14,.1),.1);
  d=smin(d,batang(p,vec3(.16,.3,.0),kr-vec3(0.,0.,.05),.14,.1),.1);
  d=smin(d,elips(p-kl,vec3(.13,.085,.18)),.06);
  d=smin(d,elips(p-kr,vec3(.13,.085,.18)),.06);
  vec3 tl=vec3(-BAHU.x,BAHU.yz)+uKiri*.36,tr=BAHU+uKanan*.36;
  d=smin(d,batang(p,vec3(-BAHU.x,BAHU.yz),tl,.085,.1),.07);
  d=smin(d,batang(p,BAHU,tr,.085,.1),.07);
  float s=uEkor;
  vec3 e1=vec3(.24+.1*s,.3,-.42),e2=vec3(.5+.12*s,.52,-.46),e3=vec3(.52+.3*s,.86,-.4);
#ifdef ANJING
  d=smin(d,elips(p-vec3(0.,.72,.02),vec3(.42,.27,.33)),.1);
  d=smin(d,batang(p,vec3(0.,.3,-.24),vec3(.2+.14*s,.55,-.5),.075,.035),.06);
#else
  d=smin(d,batang(p,vec3(0.,.28,-.24),e1,.09,.085),.08);
  d=smin(d,batang(p,e1,e2,.085,.085),.05);
  d=smin(d,batang(p,e2,e3,.085,.095),.05);
#endif
  float k=elips(h,vec3(.63,.52,.5));
  vec3 a=vec3(abs(h.x),h.yz);
  k=smin(k,length(a-vec3(.3,-.17,.14))-.29,.16);
  k=smin(k,telinga(h),.07);
#ifdef ANJING
  k=smin(k,elips(h-vec3(0.,-.19,.48),vec3(.27,.17,.2)),.08);
  k=smin(k,elips(a-vec3(.13,-.23,.6),vec3(.13,.1,.09)),.05);
#else
  k=smin(k,elips(a-vec3(.075,-.17,.47),vec3(.115,.085,.085)),.05);
#endif
  return smin(d,k,.05);
}
vec2 satu(vec2 a,vec2 b){return a.x<b.x?a:b;}
// Bendera dipegang tangan kiri. Hasilnya letak di kainnya, -1 sampai 1.
const vec2 KAIN=vec2(.25,.2);
vec3 diBendera(vec3 p){
  vec3 g=p-(vec3(-BAHU.x,BAHU.yz)+uKiri*.38);
  return g-vec3(-KAIN.x*uBendera,.92*uBendera-KAIN.y,.03*sin(g.x*10.+uWaktu*5.));
}
vec3 keTopi(vec3 h){
  h-=vec3(0.,.4,-.03);
  h.xy=rot(.1)*h.xy;h.yz=rot(-.13)*h.yz;
  return h/max(uGaya.x,.01);
}
vec3 keLensa(vec3 h){
  vec3 a=vec3(abs(h.x),h.yz)-vec3(.225,.005+.29*uGaya.z,.485-.12*uGaya.z);
  a.yz=rot(-.62*uGaya.z)*a.yz;
  return a/max(uGaya.y,.01);
}
vec2 peta(vec3 w){
  vec3 p=keBadan(w),h=keKepala(p);
  vec2 r=vec2(bulu(p,h),1.);
  // Syal kecil dengan simpul di depan
  vec3 s=p-vec3(0.,.87,.03);
  float t=length(vec2(length(s.xz*vec2(1.,1.12))-.25,s.y))-.075;
#ifdef ANJING
  // Kalung berduri
  t=length(vec2(length(s.xz*vec2(1.,1.12))-.31,s.y))-.06;
  float su=atan(s.x,s.z);float se=(fract(su*1.2732)-.5)/1.2732;
  t=min(t,length(vec3(se*.4,s.y,length(s.xz*vec2(1.,1.12))-.38))-.045);
  r=satu(r,vec2(t,3.));
  r=satu(r,vec2(elips(h-vec3(0.,-.07,.7),vec3(.095,.062,.05)),2.));
  r.x*=.8;
  return r;
#endif
  vec3 b=vec3(abs(p.x),p.yz)-vec3(.115,.83,.335);
  b.xy=rot(.35)*b.xy;
  t=smin(t,elips(b,vec3(.115,.075,.05)),.03);
  t=min(t,length(p-vec3(0.,.835,.37))-.052);
  r=satu(r,vec2(t,3.));
  r=satu(r,vec2(elips(h-vec3(0.,-.105,.545),vec3(.05,.034,.032)),2.));
  if(uBendera>.01){
    vec3 g=p-(vec3(-BAHU.x,BAHU.yz)+uKiri*.38);
    float tg=.92*uBendera;
    r=satu(r,vec2(batang(g,vec3(0.,-.1,0.),vec3(0.,tg,0.),.018,.018),4.));
    vec3 q=abs(diBendera(p))-vec3(KAIN-.012,.006)*uBendera;
    r=satu(r,vec2((length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-.012)*.8,5.));
  }
  if(uGaya.x>.02){
    vec3 q=keTopi(h);
    float tp=min(elips(q,vec3(.64,.034,.6)),max(elips(q-vec3(0.,.02,0.),vec3(.34,.33,.33)),-q.y));
    r=satu(r,vec2(tp*uGaya.x*.8,7.));
  }
  if(uGaya.y>.02){
    vec3 q=keLensa(h);
    float ln=elips(q,vec3(.165,.13,.04));
    ln=min(ln,batang(vec3(max(q.x+.225,0.)-.225,q.yz),vec3(-.225,.035,.02),vec3(-.12,.035,.015),.018,.018));
    ln=min(ln,batang(q,vec3(.14,.03,-.01),vec3(.4,.05,-.42),.018,.016));
    r=satu(r,vec2(ln*uGaya.y*.8,6.));
  }
  r.x*=.86;
  return r;
}
vec3 normal(vec3 p){
  vec2 e=vec2(.0016,-.0016);
  return normalize(e.xyy*peta(p+e.xyy).x+e.yyx*peta(p+e.yyx).x+e.yxy*peta(p+e.yxy).x+e.xxx*peta(p+e.xxx).x);
}
float garis(float d,float w){return 1.-smoothstep(w-.008,w+.008,d);}

float hati(vec2 p){
  p.x=abs(p.x);
  if(p.x+p.y>1.)return length(p-vec2(.25,.75))-.3536;
  vec2 b=p-.5*max(p.x+p.y,0.);
  return sqrt(min(dot(p-vec2(0.,1.),p-vec2(0.,1.)),dot(b,b)))*sign(p.x-p.y);
}
vec3 warnaBulu(vec3 p,vec3 h,inout float kilap){
  vec3 oren=vec3(.98,.56,.18),tua=vec3(.82,.36,.07),putih=vec3(1.,.95,.88);
#ifdef ANJING
  oren=vec3(.5,.54,.62);tua=vec3(.33,.36,.43);putih=vec3(.96,.95,.93);
#endif
  vec3 c=oren;
  vec3 a=vec3(abs(h.x),h.yz);
  bool kepala=h.y>-.44&&length(h)<.86;
  if(kepala){
    // Tiga garis di dahi, dua di tiap pipi
    float g=max(garis(a.x-.0,.03)*smoothstep(.16,.22,h.y),garis(abs(a.x-.13+.1*(h.y-.3)),.026)*smoothstep(.2,.26,h.y));
    g*=smoothstep(-.1,.1,h.z)*(1.-smoothstep(.46,.52,h.y));
    float pipi=garis(abs(h.y+.02+.16*(a.x-.5)),.022)+garis(abs(h.y+.14+.05*(a.x-.5)),.022);
    g=max(g,pipi*smoothstep(.5,.545,a.x)*step(-.2,h.z));
#ifdef ANJING
    g=1.-smoothstep(.17,.2,length((h.xy-vec2(-.26,.03))*vec2(1.,.85)));
    g*=step(.1,h.z);
#endif
    c=mix(c,tua,clamp(g,0.,1.)*.85);
    // Moncong dan dagu putih
    float m=length((a.xy-vec2(.07,-.2))/vec2(.24,.17));
#ifdef ANJING
    m=min(length((a.xy-vec2(.08,-.24))/vec2(.3,.2)),length((a.xy-vec2(0.,.2))/vec2(.075,.3)));
#endif
    c=mix(c,putih,(1.-smoothstep(.82,1.02,m))*step(.1,h.z));
    // Dalam telinga
    vec3 q=vec3(a.x,h.yz)-vec3(.36,.34,-.02);q.xy=rot(-.42-uMuka.w)*q.xy;
    float t=1.-smoothstep(.09,.12,abs(q.x)+max(q.y-.1,0.)*.34);
    c=mix(c,vec3(1.,.66,.62),t*step(.04,q.y)*smoothstep(.0,.05,h.z+.02));
    // Rona pipi
    float r=length((a.xy-vec2(.37,-.13))/vec2(1.25,1.));
    c=mix(c,vec3(1.,.5,.46),(1.-smoothstep(.03,.105,r))*.62*step(.1,h.z)*RONA);
    if(h.z>.1){
      // Mata besar mengilap. Kedip menutupnya, senang mengubahnya jadi lengkung.
      vec2 m2=a.xy-vec2(.235,-.005);
      float buka=max(1.-uMuka.x,.04),kg=uRasa.y;
      float tutup=clamp(uMuka.y+uRasa.w,0.,1.);
      vec2 uk=vec2(.098,.125*buka)*(1.+kg*.22);
      float bola=(1.-smoothstep(.95,1.04,length(m2/uk)))*(1.-tutup)*(1.-uRasa.z);
      vec3 hitam=vec3(.09,.045,.04);
      vec3 iris=mix(hitam,vec3(.42,.2,.08),smoothstep(-.02,-.1,m2.y)*.8);
      // Kaget: putih matanya terlihat dan bola matanya mengecil
      float biji=1.-smoothstep(.95,1.06,length(m2/(uk*mix(1.,.42,kg))));
      c=mix(c,mix(vec3(1.),iris,biji),bola);
      vec2 kc=vec2(h.x-sign(h.x)*.235,h.y+.005)*(1.+kg*.9);
      float k1=1.-smoothstep(.03,.037,length(kc-vec2(.03,.048)));
      float k2=1.-smoothstep(.014,.02,length(kc-vec2(-.034,-.045)));
      c=mix(c,vec3(1.),max(k1,k2)*bola*step(uMuka.x,.5));
      kilap=max(kilap,bola);
      // Senang: lengkung ke atas. Geli: mata terpejam rapat seperti > <
      vec2 lk=m2+vec2(0.,.045);
      float senyum=garis(abs(length(lk)-.092),.021)*step(0.,lk.y)*uMuka.y*(1.-uRasa.w);
      float rapat=garis(abs(m2.x*-.62+.03-abs(m2.y))*.85,.019)*step(abs(m2.x),.085)*uRasa.w;
      c=mix(c,hitam,max(senyum,rapat));
      // Jatuh hati
      float ht=1.-smoothstep(-.02,.03,hati(vec2(kc.x,m2.y)*7.2/(1.+.12*sin(uWaktu*9.))+vec2(0.,.52)));
      c=mix(c,vec3(.93,.1,.27),ht*uRasa.z);
      kilap=max(kilap,ht*uRasa.z);
      // Alis: miring ke dalam saat marah, ke luar saat sedih
      float al=smoothstep(.04,.3,abs(uRasa.x));
      float ay=m2.y-.185-kg*.05-uRasa.x*.55*(a.x-.235);
      c=mix(c,vec3(.32,.13,.05)*ALIS,garis(abs(ay),.02)*step(abs(a.x-.225),.08)*al);
      // Mulut kecil berbentuk w, atau terbuka saat bicara
      vec2 mm=vec2(a.x-.052,h.y+.175);
      float w=garis(abs(length(mm)-.052),.0105)*step(mm.y,0.);
      w=max(w,garis(a.x,.0095)*step(-.175,h.y)*step(h.y,-.115));
      c=mix(c,vec3(.36,.14,.1),w*step(.3,h.z));
      float bk=uMuka.z;
      if(bk>.02){
        vec2 lb=vec2((.05+.03*smoothstep(.75,1.,bk))*uLebar,.01+.062*bk);
        vec2 mo=vec2(h.x,h.y+MULUT+.055*bk);
        float isi=(1.-smoothstep(.9,1.04,length(mo/lb)))*step(.3,h.z);
        vec3 dalam=mix(vec3(.5,.07,.1),vec3(1.,.48,.5),smoothstep(-.1,-.62,mo.y/lb.y));
#ifdef ANJING
        dalam=mix(dalam,vec3(1.),step(.25,mo.y/lb.y)*step(.3,abs(fract(h.x*17.)-.5)*2.));
#endif
        c=mix(c,dalam,isi);
      }
    }
  }else{
    // Perut putih, belang di samping, sepatu putih, ujung ekor putih
    float perut=length((p.xy-vec2(0.,.5))/vec2(.235,.31));
    float g=BELANG*garis(abs(fract((p.y-.1)*6.2)-.5),.17)*smoothstep(.2,.3,abs(p.x)+max(-p.z,0.));
    c=mix(c,tua,g*.75*step(.22,p.y));
    c=mix(c,putih,(1.-smoothstep(.9,1.05,perut))*step(0.,p.z));
    c=mix(c,putih,1.-smoothstep(.1,.13,p.y));
    c=mix(c,putih,smoothstep(.78,.82,p.y)*step(p.z,-.2)*step(.3,p.x));
  }
  // Tangan putih, juga saat terangkat di samping kepala
  vec3 tl=vec3(-BAHU.x,BAHU.yz)+uKiri*.36,tr=BAHU+uKanan*.36;
  c=mix(c,putih,1.-smoothstep(.115,.145,min(length(p-tl),length(p-tr))));
  return c;
}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-uLayar)/uLayar.y;
  vec3 ro=vec3(0.,1.28,6.6),rd=normalize(vec3(uv*vec2(.226),-1.));
  rd.yz=rot(.035)*rd.yz;
  float t=5.2;vec2 r;bool kena=false;float dekat=9.,td=6.;
  for(int i=0;i<60;i++){
    vec3 p=ro+rd*t;
    r=peta(p);
    if(r.x/t<dekat){dekat=r.x/t;td=t;}
    if(r.x<.0016){kena=true;break;}
    t+=r.x;
    if(t>8.2)break;
  }
  float tepi=kena?1.:1.-smoothstep(0.,1.6*.452/uLayar.y,dekat);
  if(tepi<.01){gl_FragColor=vec4(0.);return;}
  if(!kena){t=td;r=peta(ro+rd*t);}
  vec3 w=ro+rd*t,n=normal(w);
  vec3 p=keBadan(w),h=keKepala(p);
  float kilap=0.;vec3 c;
  if(r.y<1.5)c=warnaBulu(p,h,kilap);
  else if(r.y<2.5){c=HIDUNG;kilap=.6;}
#ifdef ANJING
  else if(r.y<3.5){float j=length(vec2(p.x,p.z-.03));c=mix(vec3(.16,.07,.08),vec3(.9,.9,.93),smoothstep(.365,.385,j));kilap=.7;}
#else
  else if(r.y<3.5)c=vec3(.72,.06,.23);
#endif
  else if(r.y<4.5)c=vec3(.98,.93,.84);
  else if(r.y<5.5){
    // Logo Reka di kain krem
    vec2 u=diBendera(p).xy/(.15*max(uBendera,.01));
    vec4 lg=texture2D(uLogo,clamp(u*.5+.5,0.,1.));
    c=mix(vec3(1.,.96,.9),lg.rgb,lg.a*step(max(abs(u.x),abs(u.y)),1.));
  }else if(r.y<6.5){
    vec3 q=keLensa(h);
    float l=length(q.xy/vec2(.165,.13));
    c=mix(vec3(.07,.05,.09),vec3(.42,.12,.26),smoothstep(.02,-.12,q.y));
    // Pantulan miring di kaca
    c=mix(c,vec3(.95),garis(abs(q.x+q.y*.7+.05),.016)*.75);
    c=mix(c,vec3(.72,.06,.23),max(smoothstep(.84,.88,l),step(.1,-q.z)));
    kilap=1.;
  }else{
    vec3 q=keTopi(h);
    float an=.5+.5*sin(atan(q.x,q.z)*46.)*sin(length(q.xz)*70.+q.y*60.);
    c=mix(vec3(.9,.7,.38),vec3(1.,.86,.56),an);
    c=mix(c,vec3(.72,.06,.23),step(.035,q.y)*step(q.y,.12));
  }
  vec3 L=normalize(vec3(-.45,.85,.75));
  float dif=clamp(dot(n,L)*.5+.5,0.,1.);dif*=dif;
  float ao=clamp(.45+.55*peta(w+n*.13).x/.112,0.,1.)*clamp(.6+.4*peta(w+n*.3).x/.258,0.,1.);
  float atas=.5+.5*n.y;
  float sisi=pow(1.-max(dot(n,-rd),0.),3.);
  c=pow(c,vec3(2.2));
  vec3 o=c*(vec3(1.25,1.16,1.05)*dif*1.05+mix(vec3(.42,.3,.3),vec3(.5,.52,.6),atas)*.55)*ao;
  o+=c*vec3(1.,.55,.4)*sisi*.55;
  o+=vec3(1.,.95,.9)*sisi*.07*ao;
  float sp=pow(max(dot(reflect(rd,n),L),0.),mix(14.,70.,kilap));
  o+=sp*mix(.035,.5,kilap);
  o=pow(clamp(o,0.,1.),vec3(1./2.2));
  gl_FragColor=vec4(o*tepi,tepi);
}`;

const KEPALA = `
precision highp float;
uniform vec2 uLayar;
`;

export const FRAG_KUCING = `${KEPALA}
#define RONA 1.
#define BELANG 1.
#define ALIS 1.
#define MULUT .185
#define HIDUNG vec3(.93,.38,.4)
${TUBUH}`;

export const FRAG_ANJING = `${KEPALA}
#define ANJING
#define RONA 0.
#define BELANG 0.
#define ALIS .45
#define MULUT .24
#define HIDUNG vec3(.12,.1,.12)
${TUBUH}`;

// Lebah dan kupu-kupu: bentuknya sederhana, jadi rumusnya sendiri
const SERANGGA = (peta, warna) => `${KEPALA}
uniform vec3 uHadap;
uniform float uWaktu;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float elips(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float batang(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(ra,rb,h);}
vec2 satu(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec3 putar(vec3 p){p.xy=rot(uHadap.z)*p.xy;p.yz=rot(uHadap.y)*p.yz;p.xz=rot(-uHadap.x)*p.xz;return p;}
${peta}
vec3 normal(vec3 p){
  vec2 e=vec2(.002,-.002);
  return normalize(e.xyy*peta(p+e.xyy).x+e.yyx*peta(p+e.yyx).x+e.yxy*peta(p+e.yxy).x+e.xxx*peta(p+e.xxx).x);
}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-uLayar)/uLayar.y;
  vec3 ro=vec3(0.,0.,5.),rd=normalize(vec3(uv*.205,-1.));
  float t=3.8,dekat=9.,td=5.;vec2 r;bool kena=false;
  for(int i=0;i<46;i++){
    r=peta(ro+rd*t);
    if(r.x/t<dekat){dekat=r.x/t;td=t;}
    if(r.x<.002){kena=true;break;}
    t+=r.x*.8;
    if(t>6.3)break;
  }
  float tepi=kena?1.:1.-smoothstep(0.,.65/uLayar.y,dekat);
  if(tepi<.01){gl_FragColor=vec4(0.);return;}
  if(!kena){t=td;r=peta(ro+rd*t);}
  vec3 w=ro+rd*t,n=normal(w),p=putar(w);
  float bening=1.;
  vec3 c=vec3(1.);
  ${warna}
  vec3 L=normalize(vec3(-.45,.85,.75));
  float dif=clamp(dot(n,L)*.5+.5,0.,1.);
  float sisi=pow(1.-max(dot(n,-rd),0.),3.);
  c=pow(c,vec3(2.2));
  c=c*(dif*dif*1.15+.38)+vec3(1.)*sisi*.12;
  c+=pow(max(dot(reflect(rd,n),L),0.),30.)*.25;
  c=pow(clamp(c,0.,1.),vec3(1./2.2));
  gl_FragColor=vec4(c,1.)*tepi*bening;
}`;

export const FRAG_LEBAH = SERANGGA(
  `
vec2 peta(vec3 w){
  vec3 p=putar(w);
  vec2 r=vec2(elips(p-vec3(-.1,-.08,0.),vec3(.44,.34,.33)),1.);
  r=satu(r,vec2(length(p-vec3(.36,.02,0.))-.25,2.));
  r=satu(r,vec2(batang(p,vec3(-.5,-.1,0.),vec3(-.68,-.13,0.),.05,.008),3.));
  vec3 a=vec3(p.xy,abs(p.z));
  r=satu(r,vec2(batang(a,vec3(.42,.22,.07),vec3(.56,.44,.13),.02,.02),3.));
  vec3 s=a-vec3(-.02,.22,.06);
  s.yz=rot(-.75+.55*sin(uWaktu*62.))*s.yz;
  r=satu(r,vec2(elips(s-vec3(-.08,.3,0.),vec3(.19,.32,.03)),4.));
  return r;
}`,
  `if(r.y<1.5)c=mix(vec3(1.,.77,.12),vec3(.16,.1,.07),smoothstep(-.12,.12,sin(p.x*15.+.7)));
  else if(r.y<2.5){
    c=vec3(1.,.77,.12);
    vec3 a=vec3(p.xy,abs(p.z));
    c=mix(c,vec3(.1,.06,.06),1.-smoothstep(.062,.072,length((a-vec3(.53,.07,.12))*vec3(1.,.8,1.))));
    c=mix(c,vec3(1.),1.-smoothstep(.018,.026,length(a-vec3(.57,.1,.12))));
    // Alis galak
    c=mix(c,vec3(.12,.07,.05),(1.-smoothstep(.014,.022,abs(a.y-.17-(a.z-.11)*.7)))*step(abs(a.z-.12),.075)*step(.4,p.x));
  }
  else if(r.y<3.5)c=vec3(.14,.09,.07);
  else{c=vec3(.86,.95,1.);bening=.72;}`,
);

export const FRAG_KUPU = SERANGGA(
  `
vec2 peta(vec3 w){
  vec3 p=putar(w);
  vec2 r=vec2(batang(p,vec3(0.,.26,0.),vec3(0.,-.32,0.),.075,.035),1.);
  vec3 a=vec3(abs(p.x),p.yz);
  r=satu(r,vec2(batang(a,vec3(.03,.3,.02),vec3(.17,.56,.08),.013,.024),1.));
  a.xz=rot(.25+.85*(.5+.5*sin(uWaktu*13.)))*a.xz;
  vec3 b=a-vec3(.36,.24,0.);b.xy=rot(.6)*b.xy;
  float s=elips(b,vec3(.4,.25,.03));
  vec3 d=a-vec3(.27,-.2,0.);d.xy=rot(-.55)*d.xy;
  s=min(s,elips(d,vec3(.29,.2,.03)));
  return satu(r,vec2(s*.8,2.));
}`,
  `if(r.y<1.5)c=vec3(.24,.12,.16);
  else{
    vec3 a=vec3(abs(p.x),p.yz);a.xz=rot(.25+.85*(.5+.5*sin(uWaktu*13.)))*a.xz;
    vec3 b=a-vec3(.36,.24,0.);b.xy=rot(.6)*b.xy;
    vec3 d=a-vec3(.27,-.2,0.);d.xy=rot(-.55)*d.xy;
    float e=min(length(b.xy/vec2(.4,.25)),length(d.xy/vec2(.29,.2)));
    c=mix(vec3(1.,.8,.32),vec3(.95,.36,.5),smoothstep(.1,.72,e));
    c=mix(c,vec3(.45,.12,.28),smoothstep(.76,.86,e));
    c=mix(c,vec3(1.),1.-smoothstep(.03,.04,min(length(b.xy-vec2(.22,.02)),length(d.xy-vec2(.15,0.)))));
  }`,
);
