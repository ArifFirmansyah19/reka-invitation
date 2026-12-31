// Bank, dompet digital, dan cara kirim uang lain yang bisa dipilih untuk hadiah
// di undangan. Logonya diatur pemilik di Pengaturan, dengan id di sini sebagai
// kuncinya. pola mengenali nama yang ditulis sendiri.
const DAFTAR = [
  ["utama", "bca", "Bank BCA", /\bbca\b|central asia/i, "#1263AE", "#062A50"],
  ["utama", "mandiri", "Bank Mandiri", /mandiri/i, "#0B4C8C", "#03203F"],
  [
    "utama",
    "bri",
    "Bank BRI",
    /\bbri\b|rakyat indonesia/i,
    "#0D5AA0",
    "#042748",
  ],
  [
    "utama",
    "bni",
    "Bank BNI",
    /\bbni\b|negara indonesia/i,
    "#0B7285",
    "#04323C",
  ],
  ["utama", "btn", "Bank BTN", /\bbtn\b/i, "#1A4F9C", "#081F45"],
  ["utama", "cimb", "CIMB Niaga", /cimb/i, "#94191F", "#3E080B"],
  ["utama", "permata", "Bank Permata", /permata/i, "#2C7A4B", "#0F3520"],
  ["utama", "danamon", "Bank Danamon", /danamon/i, "#B4581A", "#4C2308"],
  ["umum", "mega", "Bank Mega", /\bmega\b/i, "#1F5FA8", "#0B223C"],
  ["umum", "ocbc", "OCBC", /ocbc|nisp/i, "#C4161C", "#47080A"],
  ["umum", "maybank", "Maybank", /maybank/i, "#8A6A00", "#322600"],
  ["umum", "panin", "Panin Bank", /panin/i, "#17539E", "#081E39"],
  ["umum", "uob", "UOB", /\buob\b/i, "#1B4E9B", "#0A1C38"],
  ["umum", "smbc", "SMBC Indonesia", /smbc|\bbtpn\b/i, "#14553F", "#071F17"],
  ["umum", "hsbc", "HSBC", /hsbc/i, "#A8101A", "#3C0609"],
  ["umum", "dbs", "DBS", /\bdbs\b|digibank/i, "#B3121B", "#40060A"],
  ["umum", "sinarmas", "Bank Sinarmas", /sinar ?mas/i, "#B3222B", "#400C0F"],
  ["umum", "kb", "KB Bank", /\bkb\b|bukopin/i, "#7A6226", "#2C230E"],
  ["umum", "hana", "Hana Bank", /\bhana\b/i, "#0B7F78", "#042E2B"],
  ["umum", "shinhan", "Shinhan Bank", /shinhan/i, "#1546A0", "#08193A"],
  [
    "umum",
    "woori",
    "Bank Woori Saudara",
    /woori|\bbws\b/i,
    "#0F5FA6",
    "#05223C",
  ],
  ["umum", "jtrust", "J Trust Bank", /j ?trust/i, "#0C5C8F", "#042133"],
  ["umum", "mayapada", "Bank Mayapada", /mayapada/i, "#17457F", "#08192E"],
  ["umum", "artha", "Bank Artha Graha", /artha ?graha/i, "#7D6230", "#2D2311"],
  ["umum", "mestika", "Bank Mestika", /mestika/i, "#1F4F8F", "#0B1C33"],
  ["umum", "victoria", "Bank Victoria", /victoria/i, "#A81C3B", "#3C0A15"],
  ["umum", "nobu", "Nobu Bank", /nobu/i, "#B0151D", "#3F080A"],
  ["umum", "mnc", "MNC Bank", /\bmnc\b|motion ?bank/i, "#1D3F7C", "#0A172D"],
  ["umum", "maspion", "Bank Maspion", /maspion/i, "#9B1C25", "#380A0D"],
  ["umum", "ina", "Bank INA", /\bbank ina\b|^ina$/i, "#1C3F86", "#0A1730"],
  ["umum", "ganesha", "Bank Ganesha", /ganesha/i, "#5A5F66", "#202225"],
  ["umum", "sampoerna", "Bank Sampoerna", /sampoerna/i, "#9C1F2B", "#380B0F"],
  [
    "umum",
    "taspen",
    "Bank Mandiri Taspen",
    /taspen|mantap/i,
    "#0B4C8C",
    "#041B32",
  ],
  [
    "daerah",
    "jakarta",
    "Bank Jakarta",
    /bank jakarta|\bdki\b/i,
    "#B83A1C",
    "#42150A",
  ],
  ["daerah", "bjb", "Bank BJB", /\bbjb\b|jabar/i, "#1D5B8C", "#0A2132"],
  [
    "daerah",
    "jateng",
    "Bank Jateng",
    /jateng|jawa tengah/i,
    "#1C3E8A",
    "#0A1632",
  ],
  ["daerah", "jatim", "Bank Jatim", /jatim|jawa timur/i, "#A8202A", "#3C0C0F"],
  [
    "daerah",
    "diy",
    "Bank BPD DIY",
    /\bdiy\b|yogya|jogja/i,
    "#2B2F86",
    "#0F1130",
  ],
  ["daerah", "banten", "Bank Banten", /banten/i, "#175E9C", "#082238"],
  ["daerah", "aceh", "Bank Aceh", /\baceh\b/i, "#1C7A47", "#0A3620"],
  [
    "daerah",
    "sumut",
    "Bank Sumut",
    /sumut|sumatera utara/i,
    "#A85A16",
    "#3C2008",
  ],
  ["daerah", "nagari", "Bank Nagari", /nagari/i, "#27348B", "#0E1332"],
  ["daerah", "riau", "BRK Syariah", /\bbrk\b|riau/i, "#0F7A52", "#052C1E"],
  ["daerah", "jambi", "Bank Jambi", /jambi/i, "#9A1F2C", "#370B10"],
  [
    "daerah",
    "sumsel",
    "Bank Sumsel Babel",
    /sumsel|babel|sumatera selatan/i,
    "#0D6E9E",
    "#052839",
  ],
  ["daerah", "bengkulu", "Bank Bengkulu", /bengkulu/i, "#1E5C8F", "#0B2133"],
  ["daerah", "lampung", "Bank Lampung", /lampung/i, "#2D4A9A", "#101B37"],
  [
    "daerah",
    "kalbar",
    "Bank Kalbar",
    /kalbar|kalimantan barat/i,
    "#0F7280",
    "#05292E",
  ],
  [
    "daerah",
    "kalsel",
    "Bank Kalsel",
    /kalsel|kalimantan selatan/i,
    "#4A5FA5",
    "#1B223B",
  ],
  [
    "daerah",
    "kalteng",
    "Bank Kalteng",
    /kalteng|kalimantan tengah/i,
    "#18724A",
    "#09291B",
  ],
  ["daerah", "kaltim", "Bankaltimtara", /kaltim/i, "#1F6FA8", "#0B283C"],
  ["daerah", "bali", "Bank BPD Bali", /\bbali\b/i, "#1D4F91", "#0A1C34"],
  ["daerah", "ntb", "Bank NTB Syariah", /\bntb\b/i, "#1A6F54", "#09281E"],
  ["daerah", "ntt", "Bank NTT", /\bntt\b/i, "#1F6C9F", "#0B2739"],
  ["daerah", "sulselbar", "Bank Sulselbar", /sulsel/i, "#3E7A1C", "#162C0A"],
  [
    "daerah",
    "sulteng",
    "Bank Sulteng",
    /sulteng|sulawesi tengah/i,
    "#1B5E9B",
    "#0A2238",
  ],
  [
    "daerah",
    "sultra",
    "Bank Sultra",
    /sultra|sulawesi tenggara/i,
    "#3D5470",
    "#161E28",
  ],
  ["daerah", "sulutgo", "Bank SulutGo", /sulut|\bbsg\b/i, "#A81E22", "#3C0B0C"],
  [
    "daerah",
    "maluku",
    "Bank Maluku Malut",
    /maluku|malut/i,
    "#4B2F86",
    "#1B1130",
  ],
  ["daerah", "papua", "Bank Papua", /papua/i, "#1F3E8C", "#0B1632"],
  ["utama", "bsi", "BSI", /\bbsi\b|syariah indonesia/i, "#0A837C", "#043C39"],
  ["syariah", "muamalat", "Bank Muamalat", /muamalat/i, "#5B2A83", "#210F2F"],
  [
    "syariah",
    "bcasyariah",
    "BCA Syariah",
    /bca ?syariah/i,
    "#0B7C93",
    "#042D35",
  ],
  [
    "syariah",
    "bsn",
    "Bank Syariah Nasional",
    /\bbsn\b|syariah nasional|btn syariah/i,
    "#0D5F46",
    "#052219",
  ],
  [
    "syariah",
    "megasyariah",
    "Bank Mega Syariah",
    /mega ?syariah/i,
    "#8C4A12",
    "#321B06",
  ],
  [
    "syariah",
    "btpnsyariah",
    "BTPN Syariah",
    /btpn ?syariah/i,
    "#B0481A",
    "#3F1A09",
  ],
  ["syariah", "aladin", "Bank Aladin Syariah", /aladin/i, "#2A22A6", "#0F0C3C"],
  ["digital", "jago", "Bank Jago", /\bjago\b/i, "#A9680F", "#472A05"],
  ["digital", "seabank", "SeaBank", /sea ?bank/i, "#B34A1C", "#4A1C08"],
  [
    "digital",
    "blu",
    "blu by BCA Digital",
    /\bblu\b|bca ?digital/i,
    "#0A7F9B",
    "#042E38",
  ],
  ["digital", "jenius", "Jenius", /jenius/i, "#0C6FA8", "#04283C"],
  [
    "digital",
    "neo",
    "Bank Neo Commerce",
    /\bneo\b|\bbnc\b/i,
    "#6F5A12",
    "#282006",
  ],
  ["digital", "allo", "Allo Bank", /\ballo\b/i, "#A5670A", "#3B2504"],
  ["digital", "raya", "Bank Raya", /bank ?raya/i, "#B1541B", "#401E0A"],
  ["digital", "line", "LINE Bank", /\bline\b/i, "#0B7F3E", "#042E16"],
  ["digital", "superbank", "Superbank", /super ?bank/i, "#4C7A0B", "#1B2C04"],
  ["digital", "krom", "Krom Bank", /krom/i, "#5A2FB5", "#201141"],
  ["digital", "saqu", "Bank Saqu", /saqu/i, "#B0461F", "#3F190B"],
  ["digital", "hibank", "hibank", /hi ?bank/i, "#0E6E77", "#05282B"],
  ["dompet", "dana", "DANA", /\bdana\b/i, "#1277CC", "#06345E"],
  ["dompet", "gopay", "GoPay", /go-?pay/i, "#0A89A6", "#043B48"],
  ["dompet", "ovo", "OVO", /\bovo\b/i, "#573093", "#23123F"],
  ["dompet", "shopeepay", "ShopeePay", /shopee/i, "#C2411F", "#521808"],
  ["dompet", "linkaja", "LinkAja", /link ?aja/i, "#B8211B", "#4B0A08"],
  ["dompet", "astrapay", "AstraPay", /astra ?pay/i, "#174F9E", "#081C39"],
  ["dompet", "isaku", "i.saku", /i\.?saku/i, "#1F5DAA", "#0B213D"],
  ["dompet", "sakuku", "Sakuku", /sakuku/i, "#0F62AC", "#05233E"],
  ["dompet", "doku", "DOKU", /doku/i, "#B5181F", "#41090B"],
  ["lain", "flip", "Flip", /\bflip\b/i, "#C04A24", "#451B0D"],
  ["lain", "paypal", "PayPal", /pay ?pal/i, "#1B3F8B", "#0A1732"],
  ["lain", "wise", "Wise", /\bwise\b/i, "#2C6A12", "#102606"],
  ["lain", "westernunion", "Western Union", /western/i, "#6B5A00", "#272000"],
  ["lain", "pos", "Pos Indonesia", /\bpos\b|wesel/i, "#B8491A", "#421A09"],
];

export const KELOMPOK_BANK = [
  ["utama", "Bank besar"],
  ["dompet", "Dompet digital"],
  ["digital", "Bank digital"],
  ["umum", "Bank umum lainnya"],
  ["syariah", "Bank syariah"],
  ["daerah", "Bank daerah"],
  ["lain", "Lainnya"],
];

export const BANK = DAFTAR.map(([jenis, id, nama, pola, terang, gelap]) => ({
  id,
  nama,
  pola,
  terang,
  gelap,
  jenis,
  ...(jenis === "dompet" && { dompet: true }),
}));

// Nama yang memuat nama bank lain diperiksa lebih dulu, misalnya BCA Syariah
const DULUAN = [
  "taspen",
  "bcasyariah",
  "megasyariah",
  "btpnsyariah",
  "bsn",
  "blu",
];
const URUT = [
  ...DULUAN.map((id) => BANK.find((b) => b.id === id)),
  ...BANK.filter((b) => !DULUAN.includes(b.id)),
];
// Logo dicari dari nama yang ditambahkan pemilik dulu, baru dari daftar di atas.
// Kunci logo untuk bank tambahan adalah namanya dengan huruf kecil.
export const logoBank = (logo, nama = "") =>
  logo?.[nama.trim().toLowerCase()] ?? logo?.[cariBank(nama)?.id];

export const cariBank = (nama = "") =>
  BANK.find((b) => b.nama === nama) ?? URUT.find((b) => b.pola.test(nama));

// Panjang nomor rekening yang lazim. Hanya bank yang panjangnya jelas, yang lain
// tidak diperiksa. Dipakai untuk mengingatkan saja, nomornya tetap diterima.
const PANJANG = {
  bca: [10],
  bcasyariah: [10],
  mandiri: [13],
  bri: [15],
  bni: [10],
  btn: [16],
  bsi: [10],
  cimb: [13, 14],
  danamon: [10],
  ocbc: [12],
  muamalat: [10],
  kb: [10],
  jago: [12],
};
// { pas, teks } untuk ditulis di bawah kolom nomor. null kalau tidak diketahui.
export function cekNomor(namaBank, nomor = "") {
  const bank = cariBank(namaBank);
  if (!bank) return null;
  const angka = nomor.replace(/[\s.-]/g, "");
  if (bank.dompet) {
    if (!angka) return { teks: "Nomor HP yang terdaftar." };
    return /^(08|628|\+628)\d{7,11}$/.test(angka)
      ? { pas: true, teks: "Nomornya sudah pas." }
      : {
          salah: true,
          teks: `Nomor ${bank.nama} biasanya nomor HP, diawali 08. Cek lagi, ya.`,
        };
  }
  const panjang = PANJANG[bank.id];
  if (!panjang) return null;
  const biasa = panjang.join(" atau ");
  if (!angka) return { teks: `Biasanya ${biasa} angka.` };
  if (!/^\d+$/.test(angka))
    return { salah: true, teks: "Nomor rekening biasanya hanya angka." };
  return panjang.includes(angka.length)
    ? { pas: true, teks: `${angka.length} angka, sudah pas.` }
    : {
        salah: true,
        teks: `Yang kamu tulis ${angka.length} angka. Rekening ${bank.nama} biasanya ${biasa} angka. Cek lagi, ya.`,
      };
}
