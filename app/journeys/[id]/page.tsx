import Link from "next/link";
import { notFound } from "next/navigation";
import { pathById, setupSummary } from "@/lib/paths";
import { getJourneyStore } from "@/lib/server";
import { spriteFor } from "@/lib/town";

export const dynamic = "force-dynamic";

export default async function JourneyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const j = /^[a-zA-Z0-9-]+$/.test(id) ? await getJourneyStore().get(id) : null;
  if (!j) notFound();
  const p = pathById(j.path)!;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <section className="panel space-y-4">
        <Link href="/" className="text-sm text-[#6b5a44] hover:text-[var(--berry)]">← Back to town</Link>
        <div className="flex items-center gap-4">
          <img src={spriteFor(j.id)} alt="" className="h-16 w-auto shrink-0 animate-bob" />
          <div className="min-w-0">
            <p className="learn-kicker">{p.name} · {p.building}</p>
            <h1 className="learn-h1 break-words text-2xl">{j.title}</h1>
          </div>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          {setupSummary(j.setup).map(([k, val]) => (
            <div key={k} className="contents">
              <dt className="text-[#6b5a44]">{k}</dt>
              <dd className="whitespace-pre-wrap break-words">{val}</dd>
            </div>
          ))}
        </dl>
      </section>
      <aside className="space-y-4 self-start">
        <section className="learn-card">
          <span className="learn-card-art">
            <img src="/art/scene-garden.webp" alt="A lesson quest at the Toad's Garden: learners cross stepping stones while a toad reads" />
            <span className="learn-card-title"><b>Lesson quests</b><span>Coming next</span></span>
          </span>
          <span className="block space-y-2 p-4">
            <span className="flex items-center gap-2">
              <img src={p.guide.sprite} alt="" className="h-10 w-auto" />
              <span className="panel-title">Next: {p.guide.name} drafts a plan</span>
            </span>
            <span className="block text-sm text-[#4a3b2a]">
              Your setup is saved. Lesson planning isn't built yet. When it is, {p.guide.name} will propose a plan here for you to approve before any lesson starts.
            </span>
            <span className="pill pill-queued">Set up</span>
          </span>
        </section>
      </aside>
    </div>
  );
}
