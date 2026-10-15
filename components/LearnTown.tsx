"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BUILDING, GUIDES, KID_SPRITES, route, spot, type Guide, type Learner, type Place, type Pt } from "@/lib/town";
import type { LearnPathId } from "@/lib/types";

// Characters walk the painted roads by waypoint and act
// out what they do. Saved learners walk in from the gate to their path's building;
// with none saved yet, two visiting students wander so the town isn't empty.

const SPEED = 9; // percent of the map per second
const PAUSE_MS = 2600;
const VISITS: Place[][] = [
  ["gate", "general", "homeschooling", "green", "tutoring", "gate"],
  ["tutoring", "green", "general", "gate", "homeschooling", "green"],
];

interface Walker { pos: Pt; path: Pt[]; facing: 1 | -1; waitUntil: number; stop: number }

const reduceMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function step(pos: Pt, path: Pt[], dist: number): { pos: Pt; path: Pt[]; dx: number } {
  let [x, y] = pos;
  let rest = path;
  let dx = 0;
  while (dist > 0 && rest.length) {
    const [tx, ty] = rest[0];
    const d = Math.hypot(tx - x, ty - y);
    dx = tx - x || dx;
    if (d <= dist) {
      x = tx; y = ty; dist -= d; rest = rest.slice(1);
    } else {
      x += ((tx - x) / d) * dist; y += ((ty - y) / d) * dist; dist = 0;
    }
  }
  return { pos: [x, y], path: rest, dx };
}

export function LearnTown({ learners, highlight, onHighlight }: {
  learners: Learner[];
  highlight: LearnPathId | null;
  onHighlight: (p: LearnPathId | null) => void;
}) {
  const walkers = useRef<Record<string, Walker>>({});
  const frame = useRef<number | null>(null);
  const [, setTick] = useState(0);
  const visitors = learners.length === 0;

  useEffect(() => {
    const jump = reduceMotion();
    const now = performance.now();
    for (const l of learners) {
      if (walkers.current[l.id]) continue;
      const home = spot(l.path, l.slot);
      // Stagger arrivals so they don't walk in as one clump.
      walkers.current[l.id] = jump
        ? { pos: home, path: [], facing: 1, waitUntil: 0, stop: 0 }
        : { pos: spot("gate"), path: route("gate", l.path, l.slot), facing: 1, waitUntil: now + l.slot * 900, stop: 0 };
    }
    if (visitors && !jump) {
      VISITS.forEach((v, i) => {
        const id = `visitor-${i}`;
        if (!walkers.current[id]) walkers.current[id] = { pos: spot(v[0]), path: route(v[0], v[1], i), facing: 1, waitUntil: now + i * 1500, stop: 1 };
      });
    }

    if (frame.current == null && !jump) {
      let last = performance.now();
      const tick = (t: number) => {
        const dist = (SPEED * Math.min(t - last, 100)) / 1000;
        last = t;
        let moving = false;
        for (const [id, w] of Object.entries(walkers.current)) {
          const visit = id.startsWith("visitor-") ? VISITS[Number(id.slice(8))] : null;
          if (t < w.waitUntil) { moving = true; continue; }
          if (w.path.length) {
            const r = step(w.pos, w.path, dist);
            w.pos = r.pos; w.path = r.path;
            if (r.dx) w.facing = r.dx < 0 ? -1 : 1;
            if (!w.path.length && visit) w.waitUntil = t + PAUSE_MS;
            moving = true;
          } else if (visit) {
            const from = visit[w.stop % visit.length];
            w.stop = (w.stop + 1) % visit.length;
            w.path = route(from, visit[w.stop], Number(id.slice(8)));
            moving = true;
          }
        }
        setTick((n) => n + 1);
        frame.current = moving ? requestAnimationFrame(tick) : null;
      };
      frame.current = requestAnimationFrame(tick);
    }
    setTick((n) => n + 1); // draw everyone at their start even before the first frame
  }, [learners, visitors]);

  useEffect(() => () => {
    if (frame.current != null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }, []);

  const people = visitors
    ? VISITS.map((_, i) => ({ id: `visitor-${i}`, sprite: KID_SPRITES[i * 5 + 2], name: "", label: "Visiting student" }))
    : learners.map((l) => ({ id: l.id, sprite: l.sprite, name: l.name, label: l.label }));

  return (
    <section aria-label="Learn town" className="lt-town">
      <img src="/art/town.webp" alt="The Learn town: the Forest Classroom, the Learning Academy and the Observatory" className="block aspect-[981/660] w-full object-cover" />
      <div className="lt-plaque" aria-hidden>
        <span className="lt-plaque-title">The Grove</span>
        <span className="lt-plaque-sub">Pick a building to begin</span>
      </div>

      <span className="lt-firefly" style={{ left: "77%", top: "86%" }} aria-hidden><img src="/art/wisp.webp" alt="" /></span>
      <span className="lt-bird" aria-hidden><img src="/art/bird.webp" alt="" /></span>

      {(Object.keys(BUILDING) as LearnPathId[]).map((p) => {
        const [x, y] = BUILDING[p].sign;
        return (
          <Link
            key={p}
            href={`/${p}`}
            className={`lt-sign ${highlight === p ? "lt-sign-on" : ""}`}
            style={{ left: `${x}%`, top: `${y}%` }}
            onMouseEnter={() => onHighlight(p)}
            onMouseLeave={() => onHighlight(null)}
            onFocus={() => onHighlight(p)}
            onBlur={() => onHighlight(null)}
            aria-label={`${BUILDING[p].name}: open this path`}
          />
        );
      })}

      {GUIDES.map((g) => <GuideSprite key={g.path} g={g} on={highlight === g.path} />)}

      {people.map((p) => {
        const w = walkers.current[p.id];
        if (!w) return null;
        const walking = w.path.length > 0 && performance.now() >= w.waitUntil;
        const [x, y] = w.pos;
        return (
          <span key={p.id} className="lt-agent" style={{ left: `${x}%`, top: `${y}%`, zIndex: Math.round(y) + 10 }} title={p.label}>
            <span className={`lt-body ${walking ? "lt-walking" : "lt-idle"}`}>
              <img src={p.sprite} alt="" className="lt-kid" style={{ transform: `scaleX(${w.facing})` }} />
            </span>
            {p.name && <span className="lt-name">{p.name}</span>}
            <span className="sr-only">{p.label}</span>
          </span>
        );
      })}
    </section>
  );
}

function GuideSprite({ g, on }: { g: Guide; on: boolean }) {
  const [x, y] = g.at;
  const align = x > 72 ? "lt-bubble-right" : x < 28 ? "lt-bubble-left" : "";
  return (
    <span className="lt-agent lt-guide" style={{ left: `${x}%`, top: `${y}%`, zIndex: Math.round(y) + 10 }}>
      {on && <span className={`lt-bubble ${align}`}>{g.line}</span>}
      <span className={`lt-body lt-scene-${g.scene}`}>
        <Prop scene={g.scene} />
        <img src={g.sprite} alt="" className={`lt-guide-img ${on ? "lt-guide-on" : ""}`} />
      </span>
      <span className="lt-name lt-name-guide">{g.name}<span className="lt-role"> {g.species}</span></span>
    </span>
  );
}

// Small props that act out what each guide does. Purely visual.
function Prop({ scene }: { scene: Guide["scene"] }) {
  switch (scene) {
    case "reading":
      return (
        <span className="lt-prop lt-book" aria-hidden>
          <span className="lt-page" />
          <span className="lt-note lt-note-1">✦</span>
          <span className="lt-note lt-note-2">A</span>
          <span className="lt-note lt-note-3">✦</span>
        </span>
      );
    case "teaching":
      return (
        <span className="lt-prop lt-board" aria-hidden>
          <i /><i /><i />
        </span>
      );
    case "stargazing":
      return (
        <span className="lt-prop lt-study" aria-hidden>
          <span className="lt-beam" />
          <span className="lt-note lt-note-1">★</span>
          <span className="lt-note lt-note-2">✦</span>
          <span className="lt-note lt-note-3">☾</span>
        </span>
      );
  }
}
