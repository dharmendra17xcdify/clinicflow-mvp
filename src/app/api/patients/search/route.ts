import { NextRequest, NextResponse } from "next/server";
import { searchPatientsByPhone } from "@/actions/patients";

export async function GET(req: NextRequest) {
  try {
    const phone = req.nextUrl.searchParams.get("phone") ?? "";
    if (!phone || phone.length < 3) {
      return NextResponse.json([]);
    }
    const patients = await searchPatientsByPhone(phone);
    return NextResponse.json(patients);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
