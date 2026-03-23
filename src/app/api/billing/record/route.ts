import { NextRequest, NextResponse } from "next/server";
import { findOrCreatePatient } from "@/actions/patients";
import { recordPayment } from "@/actions/billing";

export async function POST(req: NextRequest) {
  try {
    const { phone, full_name, amount, mode } = await req.json();

    if (!phone || !full_name || !amount || !mode) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const patient = await findOrCreatePatient({ phone, full_name });
    const payment = await recordPayment({ patientId: patient.id, amount, mode });

    return NextResponse.json({ payment });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
