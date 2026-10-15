"use client";

import Link from "next/link";
import { useState } from "react";
import { LearnTown } from "@/components/LearnTown";
import { PATHS } from "@/lib/paths";
import type { Learner } from "@/lib/town";
import type { LearnPathId } from "@/lib/types";

// The town and the path cards share one highlight: pointing at either lights up the
// building's sign, the card, and has that path's guide speak.
export function LearnLanding({ learners }: { learners: Learner[] }) {
  const [on, setOn] = useState<LearnPathId | null>(null);

  return (
    <div className="space-y-6">
      <LearnTown learners={learners} highlight={on} onHighlight={setOn} />

      <section id="paths" aria-labelledby="paths-title" className="scroll-mt-4 space-y-3">
        <div>
          <h1 id="paths-title" className="font-display text-2xl font-bold tracking-wide text-[var(--cream)] sm:text-3xl">Choose a path</h1>
          <p className="text-sm text-[var(--cream-2)]">A guide from the town sets up lessons for your learner, and you approve every plan before it starts.</p>
        </div>
        <ul className="grid gap-4 md:grid-cols-3">
          {PATHS.map((p) => (
            <li key={p.id} className="flex">
              <Link
                href={`/${p.id}`}
                className="learn-card group"
                data-on={on === p.id}
                onMouseEnter={() => setOn(p.id)}
                onMouseLeave={() => setOn(null)}
                onFocus={() => setOn(p.id)}
                onBlur={() => setOn(null)}
              >
                <span className="learn-card-art">
                  {p.art && <img src={p.art} alt={p.artLabel} />}
                  <span className="learn-card-title"><b>{p.building}</b><span>{p.motto}</span></span>
                </span>
                <span className="flex flex-1 flex-col gap-3 p-4">
                  <span>
                    <span className="block font-display text-xl font-bold tracking-wide">{p.name}</span>
                    <span className="block text-sm font-semibold text-[var(--berry)]">{p.tagline}</span>
                  </span>
                  <span className="text-sm text-[#4a3b2a]">{p.description}</span>
                  <ul className="space-y-1 text-xs text-[#5b4a35]">
                    {p.highlights.map((h) => (
                      <li key={h} className="flex gap-2"><span className="text-[var(--berry)]" aria-hidden>◆</span>{h}</li>
                    ))}
                  </ul>
                  <span className="mt-auto flex items-center gap-2 pt-1 text-xs text-[#5b4a35]">
                    <img src={p.guide.sprite} alt="" className="h-9 w-auto" />
                    <span>Your guide: <b className="font-display tracking-wider text-[var(--ink)]">{p.guide.name}</b> {p.guide.title}</span>
                  </span>
                  <span className="btn-primary w-full">{p.cta}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
