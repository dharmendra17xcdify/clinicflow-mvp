import { getTodayAppointments } from "@/actions/appointments";
import { AppointmentsClient } from "@/components/appointments/AppointmentsClient";

export const dynamic = "force-dynamic";

export default async function AppointmentsPage() {
  const appointments = await getTodayAppointments();

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-gray-900">Today&apos;s Appointments</h1>
      <AppointmentsClient appointments={appointments as any} />
    </div>
  );
}
