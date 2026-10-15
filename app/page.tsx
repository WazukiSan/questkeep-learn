import Link from "next/link";
import { LearnLanding } from "@/components/LearnLanding";
import { pathById } from "@/lib/paths";
import { getJourneyStore } from "@/lib/server";
import { learnersFrom } from "@/lib/town";

export const dynamic = "force-dynamic";

export default async function LearnHome() {
  const journeys = await getJourneyStore().list();
  const learners = learnersFrom(journeys.map((j) => ({ ...j, learnerName: j.setup.learnerName })));

  return (
    <div className="space-y-6">
      <LearnLanding learners={learners} />

      <section className="panel">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="panel-title">Your learners' journeys</h2>
          <span className="text-xs text-[#6b5a44]">{journeys.length} total</span>
        </div>
        {journeys.length === 0 ? (
          <p className="text-sm text-[#6b5a44]">No journeys yet. Choose a path above to set one up. Each learner you add walks into town and waits at their building.</p>
        ) : (
          <ul className="space-y-2">
            {journeys.map((j) => (
              <li key={j.id}>
                <Link href={`/journeys/${j.id}`} className="flex items-center justify-between gap-3 rounded-lg border border-[#d9c39c] bg-[#fffaf0] px-3 py-2.5 transition hover:border-[var(--berry)]">
                  <span className="min-w-0">
                    <span className="block break-words text-sm font-semibold text-[var(--ink)]">{j.title}</span>
                    <span className="text-xs text-[#6b5a44]">{pathById(j.path)?.building} · {new Date(j.createdAt).toLocaleDateString()}</span>
                  </span>
                  <span className="pill pill-queued">Set up</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
