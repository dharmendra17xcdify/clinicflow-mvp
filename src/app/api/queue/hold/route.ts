import { NextRequest, NextResponse } from "next/server";
import { holdEntry, resumeEntry } from "@/actions/queue";

export async function POST(req: NextRequest) {
  try {
    const { entryId, action } = await req.json();
    if (!entryId) return NextResponse.json({ error: "entryId required" }, { status: 400 });

    if (action === "resume") {
      await resumeEntry(entryId);
    } else {
      await holdEntry(entryId);
    }
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
