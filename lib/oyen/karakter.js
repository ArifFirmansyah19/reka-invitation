import {
  FRAG_ANJING,
  FRAG_KUCING,
  FRAG_KUPU,
  FRAG_LEBAH,
  VERT,
} from "./bentuk";
import { DASAR, POSE } from "./gerak";

const FRAG = {
  kucing: FRAG_KUCING,
  anjing: FRAG_ANJING,
  lebah: FRAG_LEBAH,
  kupu: FRAG_KUPU,
};
const NAMA = {
  hadap: "uHadap",
  kepala: "uKepala",
  kanan: "uKanan",
  kiri: "uKiri",
  kaki: "uKaki",
  muka: "uMuka",
  rasa: "uRasa",
  gepeng: "uGepeng",
  ekor: "uEkor",
  bendera: "uBendera",
  lebar: "uLebar",
};
// Pegas tiap bagian: kekuatan dan redaman. Kepala dan ekor lebih lentur, jadi
// geraknya menyusul badannya. Muka langsung, supaya mulutnya pas dengan suara.
const PEGAS = {
  hadap: [170, 22],
  kepala: [130, 15],
  kanan: [260, 21],
  kiri: [260, 21],
  kaki: [620, 42],
  muka: [900, 58],
  rasa: [420, 40],
  gepeng: [420, 26],
  ekor: [70, 8],
  bendera: [150, 17],
  lebar: [900, 58],
};
const KUNCI = Object.keys(DASAR);
const LANGKAH = 1 / 120;
// Menoleh ke arah kursor hanya kalau sedang berdiri
const SIBUK = new Set(["jalan", "lari", "kejar", "jatuh", "geli", "buru"]);

// Menggambar satu tokoh di kanvas. Mengembalikan null kalau perangkatnya tidak
// punya WebGL.
export function buatKarakter(kanvas, jenis = "kucing") {
  const gl = kanvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;
  const rakit = (macam, isi) => {
    const s = gl.createShader(macam);
    gl.shaderSource(s, isi);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, rakit(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, rakit(gl.FRAGMENT_SHADER, FRAG[jenis]));
  gl.bindAttribLocation(prog, 0, "a");
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const alamat = Object.fromEntries(
    [...Object.values(NAMA), "uLayar", "uWaktu"].map((n) => [
      n,
      gl.getUniformLocation(prog, n),
    ]),
  );

  const larik = (v) => (Array.isArray(v) ? [...v] : [v]);
  const kini = Object.fromEntries(KUNCI.map((k) => [k, larik(DASAR[k])]));
  const laju = Object.fromEntries(
    KUNCI.map((k) => [k, larik(DASAR[k]).map(() => 0)]),
  );
  let pose = { nama: "diam", ke: 1, mulai: 0 };
  let sela = null;
  let mulut = [0, 1];
  let lirik = [0, 0];
  let lalu = 0;
  let bingkai = 0;
  let kedip = 2;
  let lambat = 0;

  const sikap = (t) => {
    if (sela && t > sela.akhir) sela = null;
    const p = sela ?? pose;
    const s = { ...DASAR, ...POSE[p.nama](Math.max(0, t - p.mulai), p.ke) };
    s.muka = [...s.muka];
    s.kepala = [...s.kepala];
    if (t > kedip) {
      if (t < kedip + 0.13) s.muka[0] = 1;
      else kedip = t + 1.6 + Math.random() * 2.8;
    }
    if (mulut[0] > 0 && !sela) {
      // Mulut mengikuti huruf yang sedang diucapkan, kepalanya ikut mengangguk
      s.muka[2] = mulut[0];
      s.muka[1] *= 0.6;
      s.lebar = mulut[1];
      s.kepala[1] += (mulut[0] - 0.35) * 0.09;
    }
    if (!SIBUK.has(p.nama)) {
      s.kepala[0] += lirik[0] * 0.42;
      s.kepala[1] += lirik[1] * 0.26;
    }
    return s;
  };

  const gambar = (ms) => {
    bingkai = requestAnimationFrame(gambar);
    const t = ms / 1000;
    const dt = Math.min(0.1, t - lalu || 0.016);
    // Di perangkat yang berat, gambarnya diperkecil supaya tetap lancar
    lambat = dt > 0.04 ? lambat + 1 : Math.max(0, lambat - 0.5);
    if (lambat > 14 && kanvas.width > 150) {
      kanvas.width = Math.round(kanvas.width * 0.74);
      kanvas.height = Math.round(kanvas.height * 0.74);
      lambat = -40;
    }
    lalu = t;
    const tuju = sikap(t);
    for (const k of KUNCI) {
      const [kuat, redam] = PEGAS[k];
      const b = larik(tuju[k]);
      for (let sisa = dt; sisa > 0; sisa -= LANGKAH) {
        const h = Math.min(sisa, LANGKAH);
        for (let i = 0; i < b.length; i++) {
          laju[k][i] += ((b[i] - kini[k][i]) * kuat - laju[k][i] * redam) * h;
          kini[k][i] += laju[k][i] * h;
        }
      }
    }
    gl.viewport(0, 0, kanvas.width, kanvas.height);
    gl.uniform2f(alamat.uLayar, kanvas.width, kanvas.height);
    gl.uniform1f(alamat.uWaktu, t % 100);
    for (const k of KUNCI)
      if (alamat[NAMA[k]])
        gl[`uniform${kini[k].length}f`](alamat[NAMA[k]], ...kini[k]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  bingkai = requestAnimationFrame(gambar);

  return {
    pose(nama, ke = pose.ke) {
      if (nama === pose.nama && ke === pose.ke) return;
      pose = { nama, ke, mulai: lalu };
    },
    // Pose sementara, lalu kembali ke yang sedang dilakukan
    sela(nama, detik) {
      sela = { nama, ke: pose.ke, mulai: lalu, akhir: lalu + detik };
    },
    mulut(buka, lebar = 1) {
      mulut = [buka, lebar];
    },
    // x dan y dari -1 sampai 1, dihitung dari kepalanya
    lirik(x, y) {
      lirik = [x, y];
    },
    selesai() {
      cancelAnimationFrame(bingkai);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
