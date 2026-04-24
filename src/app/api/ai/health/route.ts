import { NextRequest } from "next/server";
import { ollamaPing } from "@/lib/ollama";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const baseUrl = req.nextUrl.searchParams.get("baseUrl") ?? undefined;
  const models = await ollamaPing(baseUrl);
  if (!models) {
    return Response.json(
      { ok: false, models: [], error: "ollama unreachable" },
      { status: 200 }, // 200 with ok=false is easier to consume on the UI
    );
  }
  return Response.json({ ok: true, models });
}
