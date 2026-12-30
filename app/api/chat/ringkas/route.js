import { ambilRingkasChat } from "@/lib/chat";

export async function GET(request) {
  const chat = await ambilRingkasChat(
    request.nextUrl.searchParams.get("admin") === "1",
  );
  return Response.json({ baru: chat?.baru ?? 0 });
}
