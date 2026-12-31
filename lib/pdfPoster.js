// PDF siap cetak: satu gambar memenuhi satu halaman, dengan ukuran halaman yang
// sama persis dengan ukuran cetaknya. Hanya di browser.
const TITIK = 72 / 2.54; // titik PDF per cm

async function keJpeg(gambar) {
  const g = await createImageBitmap(gambar);
  const kanvas = document.createElement("canvas");
  kanvas.width = g.width;
  kanvas.height = g.height;
  const ctx = kanvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, g.width, g.height);
  ctx.drawImage(g, 0, 0);
  const blob = await new Promise((r) => kanvas.toBlob(r, "image/jpeg", 0.94));
  if (!blob) throw new Error("Gambar belum jadi.");
  return {
    isi: new Uint8Array(await blob.arrayBuffer()),
    l: g.width,
    t: g.height,
  };
}

// halaman: [{ gambar: Blob, lebar, tinggi }] dalam cm
export async function buatPdfPoster(halaman) {
  const unik = [...new Set(halaman.map((h) => h.gambar))];
  const jpeg = await Promise.all(unik.map(keJpeg));
  const bagian = [];
  const letak = [];
  let panjang = 0;
  const tulis = (x) => {
    const data = typeof x === "string" ? new TextEncoder().encode(x) : x;
    bagian.push(data);
    panjang += data.length;
  };
  const objek = (nomor, ...isi) => {
    letak[nomor] = panjang;
    tulis(`${nomor} 0 obj\n`);
    isi.forEach(tulis);
    tulis("\nendobj\n");
  };
  const nomorGambar = (i) => 3 + i;
  const nomorHalaman = (i) => 3 + unik.length + i * 2;
  tulis("%PDF-1.4\n");
  objek(1, "<</Type/Catalog/Pages 2 0 R>>");
  objek(
    2,
    `<</Type/Pages/Count ${halaman.length}/Kids[${halaman.map((_, i) => `${nomorHalaman(i)} 0 R`).join(" ")}]>>`,
  );
  jpeg.forEach(({ isi, l, t }, i) =>
    objek(
      nomorGambar(i),
      `<</Type/XObject/Subtype/Image/Width ${l}/Height ${t}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${isi.length}>>stream\n`,
      isi,
      "\nendstream",
    ),
  );
  halaman.forEach(({ gambar, lebar, tinggi }, i) => {
    const [l, t] = [lebar, tinggi].map((n) => (n * TITIK).toFixed(2));
    const lukis = `q ${l} 0 0 ${t} 0 0 cm /G Do Q`;
    objek(
      nomorHalaman(i),
      `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${l} ${t}]/Resources<</XObject<</G ${nomorGambar(unik.indexOf(gambar))} 0 R>>>>/Contents ${nomorHalaman(i) + 1} 0 R>>`,
    );
    objek(
      nomorHalaman(i) + 1,
      `<</Length ${lukis.length}>>stream\n${lukis}\nendstream`,
    );
  });
  const awal = panjang;
  tulis(
    `xref\n0 ${letak.length}\n0000000000 65535 f \n${letak
      .slice(1)
      .map((n) => `${String(n).padStart(10, "0")} 00000 n \n`)
      .join(
        "",
      )}trailer\n<</Size ${letak.length}/Root 1 0 R>>\nstartxref\n${awal}\n%%EOF`,
  );
  return new Blob(bagian, { type: "application/pdf" });
}
