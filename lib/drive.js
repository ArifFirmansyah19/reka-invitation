// Menyimpan foto ke Google Drive milik orang yang sedang memakai RekaBooth.
// Semuanya dari browser langsung ke Google. Izinnya hanya untuk file buatan
// Reka, jadi isi Drive yang lain tidak terlihat. Tidak ada kunci yang disimpan.

const IZIN = "https://www.googleapis.com/auth/drive.file";
const API = "https://www.googleapis.com/drive/v3/files";
const UNGGAH = "https://www.googleapis.com/upload/drive/v3/files";
const JENIS_FOLDER = "application/vnd.google-apps.folder";

let janjiGoogle = null;
let tiket = null;

// Dimuat sebelum tombolnya ditekan, supaya jendela Google tidak diblokir browser
export function siapkanGoogle() {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  janjiGoogle ??= new Promise((selesai, gagal) => {
    const skrip = document.createElement("script");
    skrip.src = "https://accounts.google.com/gsi/client";
    skrip.async = true;
    skrip.onload = selesai;
    skrip.onerror = () => {
      janjiGoogle = null;
      skrip.remove();
      gagal(
        new Error("Google belum bisa dibuka. Cek internet, lalu coba lagi."),
      );
    };
    document.head.append(skrip);
  });
  return janjiGoogle;
}

const masihBerlaku = () => tiket && tiket.sampai > Date.now();

function mintaIzin(clientId) {
  return new Promise((selesai, gagal) => {
    window.google.accounts.oauth2
      .initTokenClient({
        client_id: clientId,
        scope: IZIN,
        callback: (jawab) => {
          if (
            jawab.error ||
            !window.google.accounts.oauth2.hasGrantedAllScopes(jawab, IZIN)
          )
            return gagal(new Error("Izin Google Drive belum diberikan."));
          tiket = {
            token: jawab.access_token,
            sampai: Date.now() + (Number(jawab.expires_in) - 60) * 1000,
          };
          selesai();
        },
        error_callback: (galat) =>
          gagal(
            new Error(
              galat.type === "popup_failed_to_open"
                ? "Jendela Google diblokir browser. Izinkan pop-up untuk web ini."
                : "Jendela Google ditutup sebelum selesai.",
            ),
          ),
      })
      .requestAccessToken();
  });
}

async function tanya(url, opsi) {
  let res;
  try {
    res = await fetch(url, {
      ...opsi,
      headers: { ...opsi?.headers, Authorization: `Bearer ${tiket.token}` },
    });
  } catch {
    throw new Error("Belum tersimpan. Cek internet, lalu coba lagi.");
  }
  if (res.ok) return res.json();
  const isi = await res.json().catch(() => null);
  const sebab = isi?.error?.errors?.[0]?.reason;
  if (res.status === 401) tiket = null;
  throw new Error(
    res.status === 401
      ? "Izin Google sudah habis. Tekan simpan sekali lagi."
      : sebab === "accessNotConfigured"
        ? "Google Drive API belum dinyalakan di Google Cloud."
        : sebab === "storageQuotaExceeded"
          ? "Google Drive-nya penuh."
          : "Google Drive menolak foto ini. Coba lagi.",
  );
}

const kutip = (teks) => teks.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
const cari = async (q) => {
  const isian = new URLSearchParams({
    q,
    fields: "files(id,name)",
    pageSize: 1000,
  });
  return (await tanya(`${API}?${isian}`)).files;
};

async function ambilFolder(nama) {
  const [ada] = await cari(
    `name = '${kutip(nama)}' and mimeType = '${JENIS_FOLDER}' and trashed = false`,
  );
  if (ada) return ada.id;
  const baru = await tanya(`${API}?fields=id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: nama, mimeType: JENIS_FOLDER }),
  });
  return baru.id;
}

// "Meja 5", lalu "Meja 5 (2)" kalau namanya sudah dipakai di folder itu
export function namaBebas(nama, terpakai) {
  let hasil = `${nama}.jpg`;
  for (let n = 2; terpakai.includes(hasil); n++) hasil = `${nama} (${n}).jpg`;
  return hasil;
}

export const rapikanNama = (teks) =>
  teks
    .replace(/[\\/:*?"<>|]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);

// Hasilnya { nama, folder } dengan folder berupa alamat folder di Drive
export async function simpanKeDrive({ clientId, acara, nama, foto }) {
  if (!masihBerlaku()) await mintaIzin(clientId);
  const folder = await ambilFolder(acara);
  const isi = await cari(`'${folder}' in parents and trashed = false`);
  const berkas = namaBebas(
    nama,
    isi.map((f) => f.name),
  );
  const batas = `reka-${crypto.randomUUID()}`;
  const keterangan = JSON.stringify({ name: berkas, parents: [folder] });
  await tanya(`${UNGGAH}?uploadType=multipart&fields=id`, {
    method: "POST",
    headers: { "Content-Type": `multipart/related; boundary=${batas}` },
    body: new Blob([
      `--${batas}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${keterangan}\r\n--${batas}\r\nContent-Type: image/jpeg\r\n\r\n`,
      foto,
      `\r\n--${batas}--`,
    ]),
  });
  return {
    nama: berkas,
    folder: `https://drive.google.com/drive/folders/${folder}`,
  };
}
