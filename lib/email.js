// Pemeriksa tulisan email, dipakai di browser dan di server. Apakah domainnya
// benar-benar menerima email diperiksa di server, lihat lib/cekEmail.js.
const LAYANAN = [
  "gmail.com",
  "yahoo.com",
  "yahoo.co.id",
  "hotmail.com",
  "outlook.com",
  "outlook.co.id",
  "icloud.com",
];
// Layanan lain yang namanya mirip, jadi tidak dianggap salah ketik
const MIRIP = ["ymail.com", "mail.com", "email.com"];
const AKHIRAN = {
  con: "com",
  cmo: "com",
  ocm: "com",
  vom: "com",
  xom: "com",
  cim: "com",
  cpm: "com",
  comm: "com",
  coom: "com",
  nte: "net",
  ner: "net",
  ogr: "org",
};

// Beda satu huruf: kurang, lebih, tertukar, atau salah tekan
function bedaSatu(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) {
    const [panjang, pendek] = a.length > b.length ? [a, b] : [b, a];
    return panjang.slice(i + 1) === pendek.slice(i);
  }
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] &&
      a[i + 1] === b[i] &&
      a.slice(i + 2) === b.slice(i + 2))
  );
}

function domainBenar(domain) {
  if (LAYANAN.includes(domain) || MIRIP.includes(domain)) return domain;
  if (/^g(oogle)?mail\./.test(domain) && domain !== "googlemail.com")
    return "gmail.com";
  const dekat = LAYANAN.find((l) => bedaSatu(domain, l));
  if (dekat) return dekat;
  const akhir = domain.split(".").at(-1);
  return Object.hasOwn(AKHIRAN, akhir)
    ? domain.slice(0, -akhir.length) + AKHIRAN[akhir]
    : domain;
}

const NAMA = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/;
const DOMAIN =
  /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+([a-z]{2,24}|xn--[a-z0-9-]+)$/;

// null kalau tulisannya benar. Kalau salah: { galat, saran }, saran berisi
// alamat yang mungkin dimaksud.
export function salahEmail(nilai) {
  const email = nilai.trim().toLowerCase();
  const pisah = email.lastIndexOf("@");
  const nama = email.slice(0, pisah);
  const domain = email.slice(pisah + 1);
  if (pisah < 1 || !domain.includes("."))
    return { galat: "Tulis email lengkap, misalnya nama@gmail.com." };
  if (nama.length > 64 || !NAMA.test(nama) || !DOMAIN.test(domain))
    return {
      galat:
        "Penulisan emailnya belum benar. Tanpa spasi, misalnya nama@gmail.com.",
    };
  const benar = domainBenar(domain);
  if (benar !== domain)
    return {
      galat: `Maksudnya ${nama}@${benar}?`,
      saran: `${nama}@${benar}`,
    };
  // Aturan Google: 6 sampai 30 huruf atau angka, titik tidak dihitung
  if (domain === "gmail.com") {
    const inti = nama.split("+")[0].replaceAll(".", "");
    if (!/^[a-z0-9]{6,30}$/.test(inti))
      return {
        galat:
          inti.length < 6
            ? "Alamat Gmail paling sedikit 6 huruf atau angka. Cek lagi, ya."
            : "Alamat Gmail hanya berisi huruf, angka, dan titik. Cek lagi, ya.",
      };
  }
  return null;
}
