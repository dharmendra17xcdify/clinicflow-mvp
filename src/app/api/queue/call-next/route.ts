import { NextResponse } from "next/server";
import { callNext } from "@/actions/queue";

export async function POST() {
  try {
    const entry = await callNext();
    if (!entry) {
      return NextResponse.json({ message: "No waiting patients" }, { status: 200 });
    }
    return NextResponse.json({ entry });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
