import { NextRequest, NextResponse } from "next/server";
import { createAppointment } from "@/actions/appointments";
import { appointmentSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = appointmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    const appt = await createAppointment({
      patientId: parsed.data.patient_id,
      appointmentDate: parsed.data.appointment_date,
      slotTime: parsed.data.slot_time,
      notes: parsed.data.notes,
    });
    return NextResponse.json(appt);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
