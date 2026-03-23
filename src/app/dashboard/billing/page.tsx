import { getTodayPayments } from "@/actions/billing";
import { BillingClient } from "@/components/billing/BillingClient";

export const dynamic = "force-dynamic";

export default async function BillingPage() {
  const payments = await getTodayPayments();

  const total = payments.reduce((sum, p) => sum + Number(p.amount), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Billing</h1>
        <div className="text-right">
          <p className="text-xs text-gray-400">Today&apos;s Collection</p>
          <p className="text-2xl font-bold text-green-700">
            ₹{total.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      <BillingClient payments={payments as any} />
    </div>
  );
}
