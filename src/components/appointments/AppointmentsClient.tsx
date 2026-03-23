"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { formatTime } from "@/lib/utils";

interface Appointment {
  id: string;
  slot_time: string | null;
  status: string;
  notes: string | null;
  patients: { full_name: string; phone: string };
  patient_id: string;
}

export function AppointmentsClient({ appointments }: { appointments: Appointment[] }) {
  const router = useRouter();

  async function handleArrive(apptId: string, patientId: string) {
    const res = await fetch("/api/queue/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone: "",           // not needed — patient already exists
        full_name: "",
        source: "appointment",
        appointment_id: apptId,
        patient_id: patientId,
      }),
    });

    // Simpler: call markArrived via a dedicated action
    const r2 = await fetch(`/api/appointments/mark-arrived`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointmentId: apptId, patientId }),
    });

    if (!r2.ok) {
      const d = await r2.json();
      toast.error(d.error ?? "Failed");
    } else {
      toast.success("Patient added to queue");
      router.refresh();
    }
  }

  async function handleCancel(apptId: string) {
    const res = await fetch("/api/appointments/cancel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointmentId: apptId }),
    });
    if (!res.ok) toast.error("Cancel failed");
    else { toast.success("Appointment cancelled"); router.refresh(); }
  }

  const STATUS_COLORS: Record<string, string> = {
    booked:    "bg-blue-50 text-blue-700",
    arrived:   "bg-indigo-50 text-indigo-700",
    completed: "bg-green-50 text-green-700",
    cancelled: "bg-gray-100 text-gray-500",
    no_show:   "bg-red-50 text-red-700",
  };

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
      <table className="w-full text-left">
        <thead className="bg-gray-50 text-xs font-medium uppercase text-gray-500">
          <tr>
            <th className="px-4 py-3">Time</th>
            <th className="px-4 py-3">Patient</th>
            <th className="px-4 py-3">Phone</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Notes</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {appointments.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-400">
                No appointments today
              </td>
            </tr>
          ) : (
            appointments.map((appt) => (
              <tr key={appt.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-gray-700">
                  {appt.slot_time ? formatTime(appt.slot_time) : "—"}
                </td>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  {appt.patients.full_name}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">{appt.patients.phone}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[appt.status] ?? ""}`}>
                    {appt.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-400">{appt.notes ?? "—"}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    {appt.status === "booked" && (
                      <>
                        <button
                          onClick={() => handleArrive(appt.id, appt.patient_id)}
                          className="rounded bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                        >
                          Arrived
                        </button>
                        <button
                          onClick={() => handleCancel(appt.id)}
                          className="rounded bg-red-50 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
