"use client";

import { useEffect, useRef, useState } from "react";

// Menghidupkan lukisan cat air. Tiap lukisan punya peta gerak: merah untuk yang
// berayun, hijau untuk riak air, biru untuk cahaya. Gerakannya dihitung kartu
// grafis, jadi lukisannya sendiri yang bergerak dan tidak perlu video.
const TITIK = `attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const WARNA = `precision highp float;
varying vec2 v;uniform sampler2D g,m;uniform float t,buka;uniform vec2 skala,asal;uniform vec3 kertas,kabutw;uniform vec4 kabut;uniform vec3 gaya;uniform int cara;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+13.)*.15;}
void main(){
 vec2 u=(v-.5)*skala*(1./(1.012+.012*sin(t*.16)))+.5;
 vec3 q=texture2D(m,u).rgb;
 float an=n(vec2(t*.22,u.y*1.5))*.6+.4;
 vec2 d=vec2(sin(t*1.05+u.y*7.+u.x*4.)+.4*sin(t*2.3+u.y*19.),.35*sin(t*.9+u.x*9.))*q.r*gaya.x*an;
 float jauh=1./(.12+max(u.y-.55,0.)*2.2);
 d+=vec2((n(vec2(u.x*9.,u.y*42.*jauh*.4)+vec2(t*.25,-t*.55))-.5)+.35*sin(u.y*70.*jauh-t*1.6),(n(vec2(u.x*12.+t*.2,u.y*30.-t*.4))-.5)*.5)*q.g*gaya.y;
 if(cara==7)d+=vec2(n(vec2(u.x*13.,u.y*15.+t*.42))-.5,(n(vec2(u.x*11.+5.,u.y*13.+t*.5))-.5)*.8)*.03*q.b;
 if(cara==8)d+=vec2(sin(t*.55+floor(u.x*3.)*2.)*.0022,sin(t*.95+u.x*5.)*.0036)*q.b;
 vec2 w=u+d;
 if(cara==5)w.x+=(1.-smoothstep(.34,.42,u.y))*sin(t*.05)*.012;
 vec3 c=texture2D(g,w).rgb;
 float terang=dot(c,vec3(.3,.5,.2));
 float rj=min(jauh,2.2);float kilat=smoothstep(.30,.72,fb(vec2(u.x*30.+t*.22,u.y*105.*rj-t*.55))*fb(vec2(u.x*17.-t*.3,u.y*62.*rj+t*.35))*1.9);
 c+=q.g*kilat*gaya.z*vec3(1.,.97,.9)*(.25+terang*.5);
 if(cara==1){vec2 s=u-vec2(.95,-.12);float a=atan(s.x,s.y);float r=smoothstep(.45,.85,n(vec2(a*13.+t*.05,t*.07)))*smoothstep(1.35,.2,length(s));c+=r*vec3(.17,.14,.05);
  for(int i=0;i<9;i++){float k=float(i);vec2 b=vec2(fract(h(vec2(k,3.))+.05*sin(t*.3+k)),fract(h(vec2(k,9.))-t*(.012+.004*k)));float z=length((u-b)*vec2(.5625,1.));c+=smoothstep(.007,0.,z)*.5*(.5+.5*sin(t*1.3+k*2.))*vec3(1.,.95,.7);}}
 if(cara==2){for(int i=0;i<13;i++){float k=float(i);vec2 b=vec2(h(vec2(k,1.)),.42+.5*h(vec2(k,5.)))+vec2(sin(t*.31+k*1.7),cos(t*.23+k*2.3))*.045;float z=length((u-b)*vec2(.5625,1.));float y=pow(.5+.5*sin(t*(.7+.1*k)+k*3.),3.);c+=(smoothstep(.03,0.,z)*.22+smoothstep(.006,0.,z)*.8)*y*vec3(1.,.86,.42);}}
 if(cara==3){vec2 s=(u-vec2(.6955,.514))*vec2(.5625,1.);float a=atan(s.y,-s.x),z=length(s);float b=.42*sin(t*.42);c+=smoothstep(.09,0.,abs(a-b))*smoothstep(.55,.0,z)*step(u.x,.69)*.2*vec3(1.,.93,.72);c+=smoothstep(.02,0.,z)*(.35+.25*sin(t*2.))*vec3(1.,.9,.65);}
 if(cara==4){float b=n(u*vec2(120.,210.)+floor(t*1.3)*7.);float b2=n(u*vec2(120.,210.)+(floor(t*1.3)+1.)*7.);float k=mix(b,b2,fract(t*1.3));c+=q.b*smoothstep(.74,.95,k)*smoothstep(.45,.85,terang)*.75*vec3(1.,.92,.68);float sapu=smoothstep(.09,0.,abs(u.x*.8+u.y*.35-fract(t*.09)*2.2+.3));c+=q.b*sapu*.2*vec3(1.,.93,.7);}
 if(cara==6)c+=q.b*(.10+.22*n(vec2(floor(u.x*26.)*3.7,t*1.7)))*vec3(1.,.8,.42);
 if(cara==5)c+=q.b*smoothstep(.6,.9,n(u*vec2(16.,26.)+vec2(sin(t*.4),t*.3)))*.05;
 if(cara==0||cara==3)c+=q.b*(.05+.05*sin(t*.5))*vec3(1.,.85,.6);
 float pita=smoothstep(kabut.y,0.,abs(u.y-kabut.x));
 float kb=fb(vec2(u.x*2.4-t*kabut.w,u.y*7.+t*kabut.w*.4));
 c=mix(c,kabutw,clamp(pita*smoothstep(.34,.8,kb)*kabut.z,0.,1.));
 float jr=length((u-asal)*vec2(.62,1.));
 float s=buka*2.05-jr-fb(u*6.)*.42-n(u*42.)*.05;
 float a=smoothstep(0.,.16,s);
 float tepi=smoothstep(0.,.05,s)*(1.-smoothstep(.05,.2,s));
 c=mix(kertas,c,a)-tepi*vec3(.05,.07,.06)*(1.-step(.999,buka));
 gl_FragColor=vec4(c,1.);}`;

const muat = (alamat) =>
  new Promise((jadi, gagal) => {
    const g = new Image();
    g.onload = () => jadi(g);
    g.onerror = gagal;
    g.src = alamat;
  });
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

function susun(gl) {
  const buat = (jenis, isi) => {
    const s = gl.createShader(jenis);
    gl.shaderSource(s, isi);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, buat(gl.VERTEX_SHADER, TITIK));
  gl.attachShader(p, buat(gl.FRAGMENT_SHADER, WARNA));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("program");
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const l = gl.getAttribLocation(p, "p");
  gl.enableVertexAttribArray(l);
  gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  return (nama) => gl.getUniformLocation(p, nama);
}
function tempel(gl, unit, gambar) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, gambar);
  for (const k of ["TEXTURE_WRAP_S", "TEXTURE_WRAP_T"])
    gl.texParameteri(gl.TEXTURE_2D, gl[k], gl.CLAMP_TO_EDGE);
  for (const k of ["TEXTURE_MIN_FILTER", "TEXTURE_MAG_FILTER"])
    gl.texParameteri(gl.TEXTURE_2D, gl[k], gl.LINEAR);
}

// langsung: lukisannya sudah utuh sejak awal, tanpa cat yang mengembang.
// saatSiap dipanggil begitu lukisannya mulai muncul, atau saat gagal dan
// diganti gambar biasa.
// lain: gambar adegan yang ditunggu sebentar supaya munculnya bersamaan.
export default function KanvasLukis({
  id,
  kertas,
  gerak,
  lain,
  langsung,
  saatSiap,
}) {
  const kanvas = useRef(null);
  const siap = useRef(saatSiap);
  const [diam, setDiam] = useState(false);

  useEffect(() => {
    siap.current = saatSiap;
  });

  useEffect(() => {
    const c = kanvas.current;
    if (!c) return;
    let bingkai = 0;
    let mati = false;
    let gl;
    const batal = () => {
      if (mati) return;
      setDiam(true);
      siap.current?.();
    };
    const lepas = [];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const tunda = setTimeout(batal);
      return () => clearTimeout(tunda);
    }
    (async () => {
      try {
        const alamat = `/tema/lukis/${id}`;
        const [g, m] = await Promise.all([
          muat(`${alamat}.webp`),
          muat(`${alamat}-peta.webp`),
          Promise.race([
            Promise.allSettled((lain ?? []).map(muat)),
            new Promise((r) => setTimeout(r, 4000)),
          ]),
        ]);
        if (mati) return;
        gl = c.getContext("webgl", { alpha: false, antialias: false });
        if (!gl) throw new Error("webgl");
        const u = susun(gl);
        tempel(gl, 0, g);
        tempel(gl, 1, m);
        gl.uniform1i(u("g"), 0);
        gl.uniform1i(u("m"), 1);
        gl.uniform3fv(u("kertas"), rgb(kertas));
        gl.uniform3fv(u("kabutw"), rgb(gerak.warnaKabut ?? "#FBF7EE"));
        gl.uniform4fv(u("kabut"), gerak.kabut ?? [0, 0.01, 0, 0]);
        gl.uniform3fv(u("gaya"), gerak.gaya ?? [0.004, 0.006, 0.3]);
        gl.uniform2fv(u("asal"), gerak.asal ?? [0.5, 1]);
        gl.uniform1i(u("cara"), gerak.cara ?? 0);
        const [ut, ub, us] = ["t", "buka", "skala"].map(u);

        const ukur = () => {
          const r = Math.min(devicePixelRatio || 1, 2);
          const l = Math.max(1, c.clientWidth);
          const t = Math.max(1, c.clientHeight);
          c.width = Math.round(l * r);
          c.height = Math.round(t * r);
          gl.viewport(0, 0, c.width, c.height);
          const rasio = l / t / (9 / 16);
          gl.uniform2f(us, Math.min(1, rasio), Math.min(1, 1 / rasio));
        };
        const pantau = new ResizeObserver(ukur);
        pantau.observe(c);
        lepas.push(() => pantau.disconnect());
        let terlihat = true;
        const mata = new IntersectionObserver(([e]) => {
          terlihat = e.isIntersecting;
        });
        mata.observe(c);
        lepas.push(() => mata.disconnect());
        c.addEventListener("webglcontextlost", batal);
        lepas.push(() => c.removeEventListener("webglcontextlost", batal));

        ukur();
        let waktu = 0;
        let tampil = false;
        let lalu = performance.now();
        const lama = gerak.lama ?? 3.2;
        // Sekitar 30 gambar per detik, cukup halus dan hemat baterai
        const gambar = (kini) => {
          bingkai = requestAnimationFrame(gambar);
          const beda = kini - lalu;
          if (beda < 30) return;
          lalu = kini;
          if (!terlihat || document.hidden) return;
          waktu += Math.min(beda, 100) / 1000;
          const k = langsung ? 1 : Math.min(1, waktu / lama);
          gl.uniform1f(ut, waktu);
          gl.uniform1f(ub, 1 - Math.pow(1 - k, 2.2));
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          // Kanvas baru ditampilkan setelah terisi, supaya tidak hitam sekejap
          if (!tampil) {
            tampil = true;
            c.style.opacity = 1;
            siap.current?.();
          }
        };
        bingkai = requestAnimationFrame(gambar);
      } catch {
        batal();
      }
    })();
    return () => {
      mati = true;
      cancelAnimationFrame(bingkai);
      lepas.forEach((f) => f());
      // Browser hanya mengizinkan beberapa kanvas sekaligus
      setTimeout(() => {
        if (!c.isConnected)
          gl?.getExtension("WEBGL_lose_context")?.loseContext();
      }, 0);
    };
  }, [id, kertas, gerak, lain, langsung]);

  if (diam)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/tema/lukis/${id}.webp`}
        alt=""
        className="absolute inset-0 size-full object-cover"
      />
    );
  return (
    <canvas
      ref={kanvas}
      aria-hidden="true"
      className="absolute inset-0 size-full"
      style={{ opacity: 0 }}
    />
  );
}
