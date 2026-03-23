import { NextRequest, NextResponse } from "next/server";
import { completeEntry } from "@/actions/queue";

export async function POST(req: NextRequest) {
  try {
    const { entryId } = await req.json();
    if (!entryId) return NextResponse.json({ error: "entryId required" }, { status: 400 });
    await completeEntry(entryId);
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
