import { UUID } from "@/lib/isian";
import { tokenSaya } from "@/lib/pengguna";
import { unduhInvoice } from "@/lib/supabase";

// PDF invoice, sama persis dengan yang dikirim ke email. Database hanya memberi
// invoice milik yang sedang masuk.
export async function GET(_, { params }) {
  const { id } = await params;
  const res = UUID.test(id) && (await unduhInvoice(id, await tokenSaya()));
  if (!res) return new Response("Invoice tidak ditemukan", { status: 404 });
  return new Response(res.body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition":
        res.headers.get("content-disposition") ?? "attachment",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
