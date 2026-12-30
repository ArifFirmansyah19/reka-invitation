import { ambilKutipan } from "@/lib/katalog";

// Pilihan kutipan untuk formulir isian undangan
export async function GET() {
  return Response.json(await ambilKutipan(), {
    headers: { "Cache-Control": "public, max-age=300" },
  });
}
