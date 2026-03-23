import { NextRequest, NextResponse } from "next/server";
import { findOrCreatePatient } from "@/actions/patients";
import { addToQueue } from "@/actions/queue";
import { addPatientSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = addPatientSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const { phone, full_name, gender, source } = parsed.data;

    const patient = await findOrCreatePatient({ phone, full_name, gender });
    const entry = await addToQueue({ patientId: patient.id, source });

    return NextResponse.json({ patient, entry });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
