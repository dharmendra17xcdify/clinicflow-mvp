"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { QueueEntryWithPatient } from "@/types/queue";

interface QueueTableProps {
  entries: QueueEntryWithPatient[];
  clinicSlug: string;
}

export function QueueTable({ entries, clinicSlug }: QueueTableProps) {
  const router = useRouter();

  async function action(url: string, body: object) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error ?? "Action failed");
    } else {
      router.refresh();
    }
  }

  const active = entries.filter(
    (e) => !["completed", "cancelled", "skipped"].includes(e.status)
  );
  const done = entries.filter((e) =>
    ["completed", "cancelled", "skipped"].includes(e.status)
  );

  function renderRow(entry: QueueEntryWithPatient) {
    const trackUrl = `${process.env.NEXT_PUBLIC_APP_URL}/track/${clinicSlug}/${entry.token_display}`;

    return (
      <tr key={entry.id} className="border-b border-gray-100 hover:bg-gray-50">
        <td className="px-4 py-3 font-mono text-sm font-semibold text-indigo-700">
          {entry.token_display}
        </td>
        <td className="px-4 py-3 text-sm text-gray-900">{entry.patients.full_name}</td>
        <td className="px-4 py-3 text-sm text-gray-500">{entry.patients.phone}</td>
        <td className="px-4 py-3">
          <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${
            entry.source === "walk_in"
              ? "bg-gray-100 text-gray-600"
              : "bg-blue-50 text-blue-700"
          }`}>
            {entry.source === "walk_in" ? "Walk-in" : "Appt"}
          </span>
        </td>
        <td className="px-4 py-3">
          <StatusBadge status={entry.status as any} />
        </td>
        <td className="px-4 py-3">
          <div className="flex flex-wrap gap-1">
            {entry.status === "waiting" && (
              <>
                <ActionBtn
                  label="Call"
                  color="blue"
                  onClick={() => action("/api/queue/call-next", {})}
                />
                <ActionBtn
                  label="Hold"
                  color="orange"
                  onClick={() => action("/api/queue/hold", { entryId: entry.id, action: "hold" })}
                />
                <ActionBtn
                  label="Skip"
                  color="red"
                  onClick={() => action("/api/queue/complete", { entryId: entry.id })}
                />
              </>
            )}
            {entry.status === "called" && (
              <ActionBtn
                label="Complete"
                color="green"
                onClick={() => action("/api/queue/complete", { entryId: entry.id })}
              />
            )}
            {entry.status === "in_consultation" && (
              <ActionBtn
                label="Done"
                color="green"
                onClick={() => action("/api/queue/complete", { entryId: entry.id })}
              />
            )}
            {entry.status === "hold" && (
              <ActionBtn
                label="Resume"
                color="blue"
                onClick={() => action("/api/queue/hold", { entryId: entry.id, action: "resume" })}
              />
            )}
            <ActionBtn
              label="Track"
              color="gray"
              onClick={() => {
                navigator.clipboard.writeText(trackUrl);
                toast.success("Tracking link copied!");
              }}
            />
          </div>
        </td>
      </tr>
    );
  }

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-gray-800">Active Queue ({active.length})</h2>
        </div>
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-xs font-medium text-gray-500 uppercase">
            <tr>
              <th className="px-4 py-3">Token</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {active.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-400">
                  No active patients
                </td>
              </tr>
            ) : (
              active.map(renderRow)
            )}
          </tbody>
        </table>
      </div>

      {done.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white opacity-70">
          <div className="border-b border-gray-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-gray-500">Completed ({done.length})</h2>
          </div>
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-xs font-medium text-gray-500 uppercase">
              <tr>
                <th className="px-4 py-3">Token</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {done.map(renderRow)}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ActionBtn({
  label,
  color,
  onClick,
}: {
  label: string;
  color: "blue" | "green" | "orange" | "red" | "gray";
  onClick: () => void;
}) {
  const colors = {
    blue:   "bg-blue-50 text-blue-700 hover:bg-blue-100",
    green:  "bg-green-50 text-green-700 hover:bg-green-100",
    orange: "bg-orange-50 text-orange-700 hover:bg-orange-100",
    red:    "bg-red-50 text-red-700 hover:bg-red-100",
    gray:   "bg-gray-100 text-gray-600 hover:bg-gray-200",
  };
  return (
    <button
      onClick={onClick}
      className={`rounded px-2 py-1 text-xs font-medium ${colors[color]}`}
    >
      {label}
    </button>
  );
}
