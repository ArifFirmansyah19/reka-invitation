"use client";

import { useEffect, useRef, useState } from "react";
import gaya from "./PasanganJalan.module.css";

// Dua tokoh berjalan di bawah satu payung. Tiap gambar tokoh berisi tiga lapis:
// badan, kaki depan, kaki belakang. Lapisnya ditekuk sedikit demi sedikit oleh
// kartu grafis, jadi pinggul, rok, rambut, dan lengan ikut bergerak.
const ASET = "/tema/sepayung";
const LEBAR = 860;
const TINGGI = 1040;
const L = 360;
const T = 907;
// Letak tiap tokoh di dalam adegan
const LETAK_WANITA = [180, 128];
const LETAK_PRIA = [312, 128];
// Genggaman dan ujung tongkat, di dalam gambar wanita
const GENGGAM = [250, 230];
const PUNCAK = 24;

// leher, pinggang, batas bawah rok, ayunan rok, tinggi langkah, rambut ikut
const WANITA = [
  [195, 355, 738, 1, 0.8, 0],
  [204, 350, 632, 1.15, 1, 1],
  [181, 440, 790, 0.4, 0.55, 0],
  [178, 440, 750, 1, 0.8, 0],
];

const TITIK = `attribute vec2 p;varying vec2 v;
uniform vec2 letak,adegan;uniform float lapis,jenis,f,kuat;uniform vec4 a,b;uniform vec3 putar;
vec2 rot(vec2 q,vec2 o,float s){vec2 d=q-o;float c=cos(s),n=sin(s);return o+vec2(d.x*c-d.y*n,d.x*n+d.y*c);}
void main(){
 vec2 q=p*vec2(${L}.,${T}.);v=vec2((p.x+lapis)/3.,p.y);
 float s=sin(f)*kuat,c=cos(f)*kuat;
 float turun=6.*s*sin(f),geser=5.*c;
 if(jenis<1.5){
  float kepala=1.-smoothstep(a.y-55.,a.y+25.,q.y);
  q=rot(q,vec2(a.x,a.y),kepala*(.03*sin(f+.7)*kuat+b.w));
  float dada=1.-smoothstep(a.y,a.z,q.y);
  q.x+=(q.x-185.)*.018*s*dada-geser*.45*dada;
  if(jenis<.5){
   float rok=clamp((q.y-a.z)/(a.w-a.z),0.,1.);rok=pow(rok,1.4);
   float x=(q.x-185.)/130.;
   q.x+=rok*b.x*kuat*(13.*sin(f-.75)+5.*sin(2.*f-1.6+x*1.3));
   q.y+=rok*b.x*kuat*(4.*sin(2.*f-.9+x*2.2)+x*4.*sin(f-.5));
   float rambut=b.z*smoothstep(140.,62.,q.x)*smoothstep(130.,300.,q.y)*(1.-smoothstep(345.,420.,q.y));
   q+=rambut*kuat*vec2(9.*sin(f-1.3)-3.,5.*sin(2.*f-1.8));
  }else{
   float kn=smoothstep(268.,304.,q.x)*smoothstep(185.,480.,q.y);
   float kr=smoothstep(128.,92.,q.x)*smoothstep(185.,480.,q.y);
   q+=kn*vec2(7.*sin(f-.35),-13.*sin(f-.35)-4.)*kuat;
   q+=kr*vec2(6.*sin(f-.35),13.*sin(f-.35)-3.)*kuat;
  }
  q+=vec2(geser,turun);
 }else{
  // kaki: sisi 1 yang depan, -1 yang belakang
  float sisi=b.y;float maju=sin(f)*sisi;
  float angkat=max(0.,cos(f)*sisi);angkat*=angkat;
  float k=smoothstep(a.x,850.,q.y);k=a.y+(1.-a.y)*k;
  float naik=((maju-sisi)*17.-angkat*30.)*b.x;
  q.y+=k*naik*kuat+(1.-k)*turun;
  q.x+=(1.-k)*geser+sin(3.1416*k)*angkat*sisi*-5.*kuat;
  q.x+=(q.x-a.z)*.05*(maju-sisi)*k*kuat;
 }
 q+=letak;vec2 g=q/adegan*2.-1.;gl_Position=vec4(g.x,-g.y,0.,1.);}`;
const WARNA = `precision mediump float;varying vec2 v;uniform sampler2D g;void main(){gl_FragColor=texture2D(g,v);}`;
// Payung dan tongkat: gambar utuh yang hanya diputar dan diperbesar
const TITIK_PAYUNG = `attribute vec2 p;varying vec2 v;uniform vec2 poros,pusat,ukuran,adegan;uniform float s;
void main(){v=p;vec2 d=(p-pusat)*ukuran;float c=cos(s),n=sin(s);vec2 q=poros+vec2(d.x*c-d.y*n,d.x*n+d.y*c);vec2 g=q/adegan*2.-1.;gl_Position=vec4(g.x,-g.y,0.,1.);}`;

const muat = (alamat) =>
  new Promise((jadi, gagal) => {
    const g = new Image();
    g.onload = () => jadi(g);
    g.onerror = gagal;
    g.src = alamat;
  });

function program(gl, titik, warna) {
  const p = gl.createProgram();
  for (const [jenis, isi] of [
    [gl.VERTEX_SHADER, titik],
    [gl.FRAGMENT_SHADER, warna],
  ]) {
    const s = gl.createShader(jenis);
    gl.shaderSource(s, isi);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, "p");
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("program");
  const ingat = {};
  return {
    p,
    u: (n) => (ingat[n] ??= gl.getUniformLocation(p, n)),
  };
}

function kisi(gl) {
  const [kolom, baris] = [22, 48];
  const isi = [];
  for (let y = 0; y < baris; y++)
    for (let x = 0; x < kolom; x++) {
      const [x0, x1, y0, y1] = [
        x / kolom,
        (x + 1) / kolom,
        y / baris,
        (y + 1) / baris,
      ];
      isi.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1);
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(isi), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return isi.length / 2;
}

function tekstur(gl, gambar) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  if (gambar)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, gambar);
  else
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([2, 52, 163, 255]),
    );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  // Versi kecilnya disiapkan supaya garisnya halus saat tampil kecil
  const dua =
    typeof WebGL2RenderingContext !== "undefined" &&
    gl instanceof WebGL2RenderingContext;
  if (dua && gambar) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    dua && gambar ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
  );
  return t;
}

const lenting = (x) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
};

const berkas = ({ wanita, pria }) => [
  `${ASET}/wanita-${wanita}.webp`,
  `${ASET}/pria-${pria}.webp`,
  `${ASET}/payung.webp`,
];

// Gambar diam: dipakai di katalog, dan sebagai cadangan
function Diam({ tokoh }) {
  const [wanita, pria, payung] = berkas(tokoh);
  const orang = (gambar, kelas) =>
    [2, 1, 0].map((lapis) => (
      <span
        key={`${kelas}${lapis}`}
        className={`${gaya.lapis} ${gaya[kelas]}`}
        style={{
          backgroundImage: `url("${gambar}")`,
          backgroundPosition: `${lapis * 50}% 0`,
        }}
      />
    ));
  return (
    <>
      <span
        className={gaya.payung}
        style={{ backgroundImage: `url("${payung}")` }}
      />
      {orang(pria, "pria")}
      <span className={gaya.tongkat} />
      {orang(wanita, "wanita")}
    </>
  );
}

// mekar: detik payungnya terbuka. saatSiap dipanggil begitu gambarnya tampil.
export default function PasanganJalan({ tokoh, hidup, mekar = 2.3, saatSiap }) {
  const kanvas = useRef(null);
  const alat = useRef(null);
  const siap = useRef(saatSiap);
  const [diam, setDiam] = useState(false);
  const { wanita, pria } = tokoh;
  const pilihan = useRef(tokoh);

  useEffect(() => {
    siap.current = saatSiap;
  });

  useEffect(() => {
    if (!hidup) return;
    const c = kanvas.current;
    let mati = false;
    let bingkai = 0;
    let gl;
    const lepas = [];
    const batal = () => {
      if (mati) return;
      setDiam(true);
      siap.current?.();
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const tunda = setTimeout(batal);
      return () => clearTimeout(tunda);
    }
    (async () => {
      try {
        const [gw, gp, gy] = await Promise.all(
          berkas(pilihan.current).map(muat),
        );
        if (mati) return;
        const opsi = { alpha: true, antialias: true, premultipliedAlpha: true };
        gl = c.getContext("webgl2", opsi) ?? c.getContext("webgl", opsi);
        if (!gl) throw new Error("webgl");
        const orang = program(gl, TITIK, WARNA);
        const benda = program(gl, TITIK_PAYUNG, WARNA);
        const banyak = kisi(gl);
        const tw = tekstur(gl, gw);
        const tp = tekstur(gl, gp);
        const ty = tekstur(gl, gy);
        const biru = tekstur(gl);
        const isi = {
          gl,
          wanita: { t: tw, n: pilihan.current.wanita },
          pria: { t: tp, n: pilihan.current.pria },
        };
        alat.current = isi;
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        for (const x of [orang, benda]) {
          gl.useProgram(x.p);
          gl.uniform2f(x.u("adegan"), LEBAR, TINGGI);
          gl.uniform1i(x.u("g"), 0);
        }

        const ukur = () => {
          const r = Math.min(devicePixelRatio || 1, 2.5);
          c.width = Math.max(1, Math.round(c.clientWidth * r));
          c.height = Math.max(1, Math.round(c.clientHeight * r));
          gl.viewport(0, 0, c.width, c.height);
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

        const lukisOrang = (t, letak, f, kuat, jenis, d) => {
          const { u } = orang;
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.uniform2fv(u("letak"), letak);
          gl.uniform1f(u("f"), f);
          gl.uniform1f(u("kuat"), kuat);
          // Kaki yang sedang di depan digambar belakangan
          const urut = Math.sin(f) > 0 ? [2, 1] : [1, 2];
          gl.uniform1f(u("jenis"), 2);
          gl.uniform4f(u("a"), d.atasKaki, d.dasar, 178, 0);
          for (const n of urut) {
            gl.uniform1f(u("lapis"), n);
            gl.uniform4f(u("b"), d.langkah, n === 1 ? 1 : -1, 0, 0);
            gl.drawArrays(gl.TRIANGLES, 0, banyak);
          }
          gl.uniform1f(u("lapis"), 0);
          gl.uniform1f(u("jenis"), jenis);
          gl.uniform4f(u("a"), d.leher, d.bahu, d.pinggang, d.bawah);
          gl.uniform4f(u("b"), d.rok, 0, d.rambut, d.angguk);
          gl.drawArrays(gl.TRIANGLES, 0, banyak);
        };
        const lukisBenda = (t, poros, pusat, ukuran, s) => {
          const { u } = benda;
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.uniform2fv(u("poros"), poros);
          gl.uniform2fv(u("pusat"), pusat);
          gl.uniform2fv(u("ukuran"), ukuran);
          gl.uniform1f(u("s"), s);
          gl.drawArrays(gl.TRIANGLES, 0, banyak);
        };

        let waktu = 0;
        let lalu = performance.now();
        let tampil = false;
        const gambar = (kini) => {
          bingkai = requestAnimationFrame(gambar);
          const beda = kini - lalu;
          if (beda < 15) return;
          lalu = kini;
          if (!terlihat || document.hidden) return;
          waktu += Math.min(beda, 60) / 1000;
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          // Irama langkahnya berbeda: wanita lebih rapat, pria lebih panjang
          const fw = (waktu * Math.PI * 2) / 1.16;
          const fp = (waktu * Math.PI * 2) / 1.3 + 2.2;
          const kuat = 1 - 0.22 * Math.min(1, Math.max(0, waktu - 3) / 1.5);
          const [leher, pinggang, bawah, rok, langkah, rambut] =
            WANITA[isi.wanita.n - 1];
          const s = Math.sin(fw) * kuat;
          // Payung mengikuti genggaman, miringnya sedikit terlambat
          const miring =
            0.028 * Math.sin(fw - 0.6) * kuat + 0.018 * Math.sin(waktu * 0.8);
          const gx = LETAK_WANITA[0] + GENGGAM[0] + 5 * Math.cos(fw) * kuat;
          const gy2 = LETAK_WANITA[1] + GENGGAM[1] + 6 * s * Math.sin(fw);
          const panjang = GENGGAM[1] - PUNCAK;
          const puncak = [
            gx + Math.sin(miring) * panjang,
            gy2 - Math.cos(miring) * panjang,
          ];
          gl.useProgram(benda.p);
          const buka = lenting((waktu - mekar) / 0.7);
          if (waktu > mekar)
            lukisBenda(
              ty,
              puncak,
              [0.5, 0.42],
              [800 * (0.1 + 0.9 * buka), 350 * (0.6 + 0.4 * buka)],
              miring,
            );
          gl.useProgram(orang.p);
          lukisOrang(isi.pria.t, LETAK_PRIA, fp, kuat, 1, {
            atasKaki: 490,
            dasar: 0,
            langkah: 1,
            leher: 188,
            bahu: 172,
            pinggang: 460,
            bawah: 700,
            rok: 0,
            rambut: 0,
            angguk: 0.03 * Math.sin(waktu * 0.9) - 0.01,
          });
          gl.useProgram(benda.p);
          lukisBenda(biru, puncak, [0.5, 0], [11, panjang], miring);
          gl.useProgram(orang.p);
          lukisOrang(isi.wanita.t, LETAK_WANITA, fw, kuat, 0, {
            atasKaki: bawah - 20,
            dasar: 0.55,
            langkah,
            leher,
            bahu: 215,
            pinggang,
            bawah,
            rok,
            rambut,
            angguk: 0.025 * Math.sin(waktu * 0.75 + 1),
          });
          if (!tampil) {
            tampil = true;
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
      alat.current = null;
      cancelAnimationFrame(bingkai);
      lepas.forEach((f) => f());
      setTimeout(() => {
        if (!c.isConnected)
          gl?.getExtension("WEBGL_lose_context")?.loseContext();
      }, 0);
    };
  }, [hidup, mekar]);

  // Ganti tokoh tanpa mengulang pembukaannya
  useEffect(() => {
    pilihan.current = { wanita, pria };
    const isi = alat.current;
    if (!isi) return;
    let batal = false;
    for (const [siapa, n] of [
      ["wanita", wanita],
      ["pria", pria],
    ]) {
      if (isi[siapa].n === n) continue;
      muat(`${ASET}/${siapa}-${n}.webp`).then((g) => {
        if (batal || alat.current !== isi) return;
        const lama = isi[siapa].t;
        isi[siapa] = { t: tekstur(isi.gl, g), n };
        isi.gl.deleteTexture(lama);
      });
    }
    return () => {
      batal = true;
    };
  }, [wanita, pria]);

  return (
    <div aria-hidden="true" className={gaya.adegan}>
      {!hidup || diam ? (
        <Diam tokoh={tokoh} />
      ) : (
        <canvas ref={kanvas} className={gaya.kanvas} />
      )}
    </div>
  );
}
