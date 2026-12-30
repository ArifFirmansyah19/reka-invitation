// Formulir dari situs lain tidak bisa mengirim JSON, jadi selain itu ditolak
export async function bacaJson(request) {
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return {};
  const isi = await request.json().catch(() => null);
  return isi && typeof isi === "object" ? isi : {};
}
