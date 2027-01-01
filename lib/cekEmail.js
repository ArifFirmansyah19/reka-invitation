import "server-only";

import { Resolver } from "node:dns/promises";
import { salahEmail } from "./email";

const TIDAK_ADA = ["ENOTFOUND", "ENODATA"];

// false hanya kalau sudah pasti domainnya tidak menerima email. Kalau
// pemeriksaannya sendiri gagal, orangnya tidak dihalangi.
async function menerimaEmail(domain) {
  const dns = new Resolver({ timeout: 1500, tries: 2 });
  try {
    const mx = await dns.resolveMx(domain);
    return mx.some((m) => m.exchange && m.exchange !== ".");
  } catch (e) {
    if (e.code === "ENOTFOUND") return false;
    if (e.code !== "ENODATA") return true;
  }
  // Tanpa MX, email masih boleh dikirim ke alamat servernya langsung
  try {
    return (await dns.resolve4(domain)).length > 0;
  } catch (e) {
    return !TIDAK_ADA.includes(e.code);
  }
}

// Kalimat salahnya, atau "" kalau emailnya bisa dipakai
export async function cekEmail(email) {
  const salah = salahEmail(email);
  if (salah)
    return salah.saran
      ? `Emailnya sepertinya salah ketik. ${salah.galat}`
      : salah.galat;
  const domain = email.split("@").at(-1);
  return (await menerimaEmail(domain))
    ? ""
    : `Alamat ${domain} tidak bisa menerima email. Cek lagi tulisannya.`;
}
