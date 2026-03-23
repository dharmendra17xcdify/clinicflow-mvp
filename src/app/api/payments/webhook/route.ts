import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createServiceClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET!;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("hex");

  if (expected !== signature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(body);

  if (event.event === "payment_link.paid") {
    const payment = event.payload.payment.entity;
    const supabase = createServiceClient();

    await supabase.from("payments").insert({
      clinic_id: payment.notes?.clinic_id ?? "",
      patient_id: payment.notes?.patient_id ?? "",
      queue_entry_id: payment.notes?.queue_entry_id ?? null,
      amount: payment.amount / 100,
      mode: "online",
      status: "paid",
      razorpay_payment_id: payment.id,
    });
  }

  return NextResponse.json({ received: true });
}
