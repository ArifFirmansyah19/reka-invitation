// Mengirim notifikasi ke HP lewat layanan push browser (RFC 8291 dan 8292).
// Isinya disandikan, jadi Google dan Apple tidak bisa membacanya.
const teks = (s: string) => new TextEncoder().encode(s);
export const b64 = (d: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(d as ArrayBuffer)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
export const dariB64 = (s: string) =>
  Uint8Array.from(atob(s.replaceAll("-", "+").replaceAll("_", "/")), (c) =>
    c.charCodeAt(0),
  );
const gabung = (...d: Uint8Array[]) => {
  const hasil = new Uint8Array(d.reduce((n, x) => n + x.length, 0));
  let i = 0;
  for (const x of d) {
    hasil.set(x, i);
    i += x.length;
  }
  return hasil;
};
const EC = { name: "ECDH", namedCurve: "P-256" };
const TT = { name: "ECDSA", namedCurve: "P-256" };

export async function buatKunci() {
  const k = await crypto.subtle.generateKey(TT, true, ["sign", "verify"]);
  return {
    umum: b64(await crypto.subtle.exportKey("raw", k.publicKey)),
    rahasia: JSON.stringify(await crypto.subtle.exportKey("jwk", k.privateKey)),
  };
}

async function hkdf(
  garam: Uint8Array,
  bahan: Uint8Array,
  info: Uint8Array,
  n: number,
) {
  const k = await crypto.subtle.importKey("raw", bahan, "HKDF", false, [
    "deriveBits",
  ]);
  return new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: "HKDF", hash: "SHA-256", salt: garam, info },
      k,
      n * 8,
    ),
  );
}

export async function sandikan(isi: string, p256dh: string, auth: string) {
  const penerima = dariB64(p256dh);
  const pasangan = await crypto.subtle.generateKey(EC, true, ["deriveBits"]);
  const pengirim = new Uint8Array(
    await crypto.subtle.exportKey("raw", pasangan.publicKey),
  );
  const bersama = new Uint8Array(
    await crypto.subtle.deriveBits(
      {
        name: "ECDH",
        public: await crypto.subtle.importKey("raw", penerima, EC, false, []),
      },
      pasangan.privateKey,
      256,
    ),
  );
  const bahan = await hkdf(
    dariB64(auth),
    bersama,
    gabung(teks("WebPush: info\0"), penerima, pengirim),
    32,
  );
  const garam = crypto.getRandomValues(new Uint8Array(16));
  const kunci = await hkdf(
    garam,
    bahan,
    teks("Content-Encoding: aes128gcm\0"),
    16,
  );
  const nonce = await hkdf(garam, bahan, teks("Content-Encoding: nonce\0"), 12);
  const aes = await crypto.subtle.importKey("raw", kunci, "AES-GCM", false, [
    "encrypt",
  ]);
  const sandi = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: nonce },
      aes,
      gabung(teks(isi), new Uint8Array([2])),
    ),
  );
  return gabung(
    garam,
    new Uint8Array([0, 0, 16, 0, pengirim.length]),
    pengirim,
    sandi,
  );
}

export async function tandaTangan(
  alamat: string,
  kunci: { push_umum: string; push_rahasia: string },
  situs: string,
) {
  const k = await crypto.subtle.importKey(
    "jwk",
    JSON.parse(kunci.push_rahasia),
    TT,
    false,
    ["sign"],
  );
  const bagian = (o: unknown) => b64(teks(JSON.stringify(o)));
  const badan = `${bagian({ typ: "JWT", alg: "ES256" })}.${bagian({
    aud: new URL(alamat).origin,
    exp: Math.floor(Date.now() / 1000) + 12 * 3600,
    sub: situs,
  })}`;
  const cap = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    k,
    teks(badan),
  );
  return `vapid t=${badan}.${b64(cap)}, k=${kunci.push_umum}`;
}
