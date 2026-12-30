import { ambilKontak } from "@/lib/katalog";

// Logo bank dan perubahan daftarnya, untuk pemilih bank di formulir undangan
export async function GET() {
  const { logo, bank } = await ambilKontak();
  return Response.json(
    { logo, ...bank },
    {
      headers: { "Cache-Control": "public, max-age=300" },
    },
  );
}
