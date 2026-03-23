import { cn } from "@/lib/utils";
import type { QueueStatus } from "@/types/queue";

const STATUS_STYLES: Record<QueueStatus, string> = {
  waiting:         "bg-yellow-100 text-yellow-800",
  called:          "bg-blue-100 text-blue-800",
  in_consultation: "bg-indigo-100 text-indigo-800",
  hold:            "bg-orange-100 text-orange-800",
  completed:       "bg-green-100 text-green-800",
  cancelled:       "bg-gray-100 text-gray-500",
  skipped:         "bg-red-100 text-red-700",
};

const STATUS_LABELS: Record<QueueStatus, string> = {
  waiting:         "Waiting",
  called:          "Called",
  in_consultation: "With Doctor",
  hold:            "On Hold",
  completed:       "Done",
  cancelled:       "Cancelled",
  skipped:         "Skipped",
};

export function StatusBadge({ status }: { status: QueueStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        STATUS_STYLES[status]
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
