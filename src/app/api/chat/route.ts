import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { OllamaUnavailableError } from "@/lib/ollama-client";
import { runRagPipeline } from "@/lib/rag-engine";

export const dynamic = "force-dynamic";

const chatRequestSchema = z.object({
  message: z
    .string({ required_error: "กรุณาระบุข้อความคำถาม" })
    .trim()
    .min(1, "กรุณาระบุข้อความคำถามอย่างน้อย 1 ตัวอักษร")
    .max(2000, "ข้อความคำถามต้องไม่เกิน 2,000 ตัวอักษร"),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "รูปแบบข้อมูลคำขอ (JSON) ไม่ถูกต้อง" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const parsed = chatRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "ข้อมูลคำขอไม่ถูกต้อง";
    return NextResponse.json(
      { error: firstIssue },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const result = await runRagPipeline(parsed.data.message);
    return NextResponse.json(result, {
      status: 200,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (error: unknown) {
    if (error instanceof OllamaUnavailableError) {
      return NextResponse.json(
        {
          error: error.message,
          code: error.code,
          setupHint: error.setupHint,
        },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }

    return NextResponse.json(
      {
        error: "เกิดข้อผิดพลาดภายในระบบประมวลผล RAG กรุณาลองใหม่อีกครั้ง",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
