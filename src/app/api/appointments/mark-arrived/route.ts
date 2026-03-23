import { NextRequest, NextResponse } from "next/server";
import { markArrived } from "@/actions/appointments";

export async function POST(req: NextRequest) {
  try {
    const { appointmentId, patientId } = await req.json();
    if (!appointmentId || !patientId) {
      return NextResponse.json({ error: "appointmentId and patientId required" }, { status: 400 });
    }
    const entry = await markArrived(appointmentId, patientId);
    return NextResponse.json({ entry });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
