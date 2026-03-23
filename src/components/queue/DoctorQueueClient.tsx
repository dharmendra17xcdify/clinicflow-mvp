"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { User, ChevronRight, CheckCircle } from "lucide-react";
import type { QueueEntryWithPatient } from "@/types/queue";

interface Props {
  current: QueueEntryWithPatient | null;
  next: QueueEntryWithPatient | null;
  waitingCount: number;
}

export function DoctorQueueClient({ current, next, waitingCount }: Props) {
  const router = useRouter();

  async function callNext() {
    const res = await fetch("/api/queue/call-next", { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Failed to call next");
    } else if (!data.entry) {
      toast.info("No waiting patients");
    } else {
      toast.success(`Called ${data.entry.token_display}`);
      router.refresh();
    }
  }

  async function complete(entryId: string) {
    const res = await fetch("/api/queue/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entryId }),
    });
    if (!res.ok) {
      toast.error("Failed to complete");
    } else {
      toast.success("Patient marked done");
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-gray-900">Doctor View</h1>

      {/* Current patient */}
      <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-6">
        <p className="text-xs font-medium uppercase tracking-wide text-indigo-500">
          Current Patient
        </p>
        {current ? (
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100">
                <User className="h-7 w-7 text-indigo-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-indigo-700">{current.token_display}</p>
                <p className="text-base font-medium text-gray-800">
                  {current.patients.full_name}
                </p>
                <p className="text-sm text-gray-500">{current.patients.phone}</p>
              </div>
            </div>
            <button
              onClick={() => complete(current.id)}
              className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-medium text-white hover:bg-green-700"
            >
              <CheckCircle className="h-4 w-4" />
              Mark Done
            </button>
          </div>
        ) : (
          <p className="mt-3 text-sm text-gray-500">No patient currently</p>
        )}
      </div>

      {/* Next patient + call next */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Next Up</p>
            {next ? (
              <div className="mt-1">
                <p className="text-lg font-semibold text-gray-800">{next.token_display}</p>
                <p className="text-sm text-gray-600">{next.patients.full_name}</p>
              </div>
            ) : (
              <p className="mt-1 text-sm text-gray-400">Queue is empty</p>
            )}
          </div>
          <button
            onClick={callNext}
            disabled={!next}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Call Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 border-t border-gray-100 pt-4">
          <p className="text-sm text-gray-500">
            <span className="font-semibold text-gray-800">{waitingCount}</span> patients waiting
          </p>
        </div>
      </div>
    </div>
  );
}
