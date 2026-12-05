import { NextResponse } from "next/server";
import { checkOllamaHealth } from "@/lib/ollama-client";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  const health = await checkOllamaHealth();

  return NextResponse.json(health, {
    status: 200,
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
