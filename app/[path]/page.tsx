import Link from "next/link";
import { notFound } from "next/navigation";
import { SetupForm } from "@/components/SetupForm";
import { pathById } from "@/lib/paths";

export default async function PathSetup({ params }: { params: Promise<{ path: string }> }) {
  const p = pathById((await params).path);
  if (!p) notFound();

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      <aside className="space-y-4 self-start">
        <Link href="/" className="learn-back">← Back to town</Link>
        <section className="learn-card">
          <span className="learn-card-art">
            {p.art && <img src={p.art} alt={p.artLabel} />}
            <span className="learn-card-title"><b>{p.building}</b><span>{p.motto}</span></span>
          </span>
          <span className="block space-y-2 p-4">
            <h1 className="learn-h1 text-2xl">{p.name}</h1>
            <p className="text-sm font-semibold text-[var(--berry)]">{p.tagline}</p>
            <p className="text-sm text-[#4a3b2a]">{p.description}</p>
          </span>
        </section>
        <section className="panel flex items-center gap-3">
          <img src={p.guide.sprite} alt="" className="h-16 w-auto shrink-0 animate-bob" />
          <p className="text-sm">
            <span className="font-display font-bold tracking-wider">{p.guide.name}</span> {p.guide.title} will draft the plan from what you fill in here.
          </p>
        </section>
      </aside>
      <section className="panel">
        <h2 className="panel-title">Tell {p.guide.name} about your learner</h2>
        <SetupForm path={p.id} />
      </section>
    </div>
  );
}
