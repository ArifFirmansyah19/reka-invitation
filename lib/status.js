export const statusUndangan = (u) =>
  u.status === "aktif" && Date.parse(u.berakhir_pada) < Date.now()
    ? "habis"
    : u.status;
