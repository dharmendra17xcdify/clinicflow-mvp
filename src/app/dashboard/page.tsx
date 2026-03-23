import { getSessionUser } from "@/lib/auth";
import { getTodayQueue, computeQueueStats } from "@/lib/queue";
import { StatCard } from "@/components/shared/StatCard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getSessionUser();
  const queue = await getTodayQueue(session.clinicId);
  const stats = computeQueueStats(queue);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-gray-900">Today&apos;s Overview</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard title="Total Tokens" value={stats.total} />
        <StatCard title="Waiting" value={stats.waiting} />
        <StatCard title="Completed" value={stats.completed} />
        <StatCard
          title="Currently Serving"
          value={stats.currentlyServing ?? "—"}
          subtitle={stats.avgWaitMinutes > 0 ? `Avg ${stats.avgWaitMinutes} min/patient` : undefined}
        />
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-5">
        <h2 className="mb-3 text-sm font-medium text-gray-700">Queue Status</h2>
        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
          <span>Waiting: <strong>{stats.waiting}</strong></span>
          <span>Completed: <strong>{stats.completed}</strong></span>
          <span>Skipped: <strong>{stats.skipped}</strong></span>
        </div>
      </div>
    </div>
  );
}
