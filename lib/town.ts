import type { Journey, LearnPathId } from "./types";

// Learn town geometry on /art/town.webp, in percent of the image, plus who
// stands where. Learners are drawn from saved journeys: each one walks in from the
// gate to the building of their path and stays there.

export type Pt = [number, number];
export type Place = LearnPathId | "gate" | "green";

const HUB: Pt = [60, 70];

// Roads from the village green to each building, following the cobblestones.
const ROADS: Record<Exclude<Place, "green">, Pt[]> = {
  homeschooling: [HUB, [52, 64], [45, 56], [37, 50], [30, 46]],
  general: [HUB, [56, 64], [53, 60]],
  tutoring: [HUB, [70, 69], [78, 65], [84, 58]],
  gate: [HUB, [50, 65.5], [38, 58.5], [27, 55.5], [16, 58]],
};

export const BUILDING: Record<LearnPathId, { name: string; sign: Pt }> = {
  homeschooling: { name: "The Forest Classroom", sign: [25, 33.5] },
  general: { name: "The Learning Academy", sign: [67.8, 62] },
  tutoring: { name: "The Observatory", sign: [90.3, 44.5] },
};

// Where learners gather around each building, spread out so name tags don't overlap.
const GATHER: Record<LearnPathId, Pt[]> = {
  homeschooling: [[33, 47], [27, 49], [36, 52], [24, 46], [30, 53]],
  general: [[50, 62], [56, 66], [47, 66], [59, 62], [52, 69]],
  tutoring: [[82, 61], [87, 63], [79, 66], [85, 67], [90, 59]],
};

export function spot(place: Place, slot = 0): Pt {
  if (place === "green") return HUB;
  if (place === "gate") return ROADS.gate[ROADS.gate.length - 1];
  const g = GATHER[place];
  return g[slot % g.length];
}

function roadTo(place: Place, slot: number): Pt[] {
  if (place === "green") return [HUB];
  if (place === "gate") return ROADS.gate;
  return [...ROADS[place], spot(place, slot)];
}

/** Waypoints for walking from one place to another, always by way of the green. */
export function route(from: Place, to: Place, slot = 0): Pt[] {
  if (from === to) return [spot(to, slot)];
  return [...roadTo(from, slot).slice().reverse(), ...roadTo(to, slot).slice(1)];
}

/* ---------- Guides ---------- */

export type GuideScene = "reading" | "teaching" | "stargazing";

export interface Guide {
  path: LearnPathId;
  name: string;
  species: string;
  sprite: string;
  at: Pt;
  scene: GuideScene;
  line: string; // what they say when their path is highlighted
}

export const GUIDES: Guide[] = [
  { path: "homeschooling", name: "HEARTH", species: "Owl", sprite: "/art/owl.webp", at: [39, 39], scene: "reading", line: "Let's plan your term together" },
  { path: "general", name: "ROWAN", species: "Stag", sprite: "/art/deer.webp", at: [61.5, 55], scene: "teaching", line: "Any topic, at your pace" },
  { path: "tutoring", name: "ORIN", species: "Heron", sprite: "/art/heron.webp", at: [80, 52], scene: "stargazing", line: "Tell me what's tricky" },
];

/* ---------- Learners ---------- */

export const KID_SPRITES = Array.from({ length: 10 }, (_, i) => `/art/kid-${i + 1}.webp`);

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** The same journey always gets the same sprite. */
export function spriteFor(id: string): string {
  return KID_SPRITES[hash(id) % KID_SPRITES.length];
}

export interface Learner {
  id: string;
  name: string;
  label: string;
  sprite: string;
  path: LearnPathId;
  slot: number;
}

type JourneyLike = Pick<Journey, "id" | "path" | "title" | "createdAt"> & { learnerName: string };

/** Up to five learners per building, newest first, each with its own gathering slot. */
export function learnersFrom(journeys: JourneyLike[]): Learner[] {
  const used: Record<LearnPathId, number> = { homeschooling: 0, general: 0, tutoring: 0 };
  const out: Learner[] = [];
  for (const j of [...journeys].sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
    const slot = used[j.path]++;
    if (slot >= GATHER[j.path].length) continue;
    out.push({ id: j.id, name: j.learnerName, label: j.title, sprite: spriteFor(j.id), path: j.path, slot });
  }
  return out;
}
