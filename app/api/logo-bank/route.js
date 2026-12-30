import { ambilKontak } from "@/lib/katalog";

// Alamat logo bank yang sudah diunggah, untuk pemilih bank di formulir undangan
export async function GET() {
  const { logo } = await ambilKontak();
  return Response.json(logo, {
    headers: { "Cache-Control": "public, max-age=300" },
  });
}
