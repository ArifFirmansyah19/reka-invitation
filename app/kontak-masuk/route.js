// Kontak yang dibagikan dari aplikasi Kontak HP ditangkap public/sw.js, jadi
// biasanya tidak pernah sampai ke sini. Kalau sampai, isinya tidak dibaca.
const pindah = (tujuan) => (request) =>
  Response.redirect(new URL(tujuan, request.url), 303);

export const POST = pindah("/user/blast?kontak=ulangi");
export const GET = pindah("/user/blast");
