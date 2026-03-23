import { getSessionUser } from "@/lib/auth";
import { getTodayQueue, getNextWaiting } from "@/lib/queue";
import { DoctorQueueClient } from "@/components/queue/DoctorQueueClient";

export const dynamic = "force-dynamic";

export default async function DoctorQueuePage() {
  const session = await getSessionUser();

  const [queue, nextPatient] = await Promise.all([
    getTodayQueue(session.clinicId),
    getNextWaiting(session.clinicId),
  ]);

  const inConsultation = queue.find((e) => e.status === "in_consultation") ?? null;
  const called = queue.find((e) => e.status === "called") ?? null;
  const current = inConsultation ?? called ?? null;
  const waiting = queue.filter((e) => e.status === "waiting");

  return (
    <DoctorQueueClient
      current={current}
      next={nextPatient}
      waitingCount={waiting.length}
    />
  );
}
