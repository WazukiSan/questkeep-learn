import type { JourneySetup, LearnPathId } from "./types";

// Copy and art for the three landing choices. Each path lives in one building of the
// Learn town; art is cut from the master reference in /public/art/learn.

export interface LearnPath {
  id: LearnPathId;
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  guide: { name: string; title: string; sprite: string };
  building: string;
  motto: string;
  art: string | null;
  artLabel: string;
  cta: string;
}

export const PATHS: LearnPath[] = [
  {
    id: "homeschooling",
    name: "Homeschooling",
    tagline: "A full term, planned with you",
    description: "Set the grade, subjects and weekly rhythm. HEARTH drafts a term plan and daily lessons you approve before your learner sees them.",
    highlights: ["Several subjects at once", "Weekly schedule you control", "Follow a standard or curriculum if you have one"],
    guide: { name: "HEARTH", title: "the Owl", sprite: "/art/owl.webp" },
    building: "The Forest Classroom",
    motto: "Stories · Nature · Imagination",
    art: "/art/scene-classroom.webp",
    artLabel: "The Forest Classroom, a treehouse school where an owl reads to learners",
    cta: "Plan a term",
  },
  {
    id: "general",
    name: "General Education",
    tagline: "Any topic, shaped to the learner",
    description: "The most customizable path. Pick a topic, an age, a pace and the ways your learner likes to learn, and tune any of it later.",
    highlights: ["Any topic, any age", "Reading, practice, quizzes, projects or stories", "Playful, plain or rigorous tone"],
    guide: { name: "ROWAN", title: "the Stag", sprite: "/art/deer.webp" },
    building: "The Learning Academy",
    motto: "Lessons · Projects · Grow",
    art: "/art/scene-academy.webp",
    artLabel: "The Learning Academy, a red-roofed school among blossoming trees",
    cta: "Start a learning quest",
  },
  {
    id: "tutoring",
    name: "Tutoring",
    tagline: "Help with one subject, right now",
    description: "Name the subject, the topic and what's tripping things up. ORIN targets that gap and builds toward a test or due date.",
    highlights: ["One subject, one topic", "Starts from what's hard", "Counts down to a test date"],
    guide: { name: "ORIN", title: "the Heron", sprite: "/art/heron.webp" },
    building: "The Observatory",
    motto: "Discover · Build · Dream",
    art: "/art/scene-observatory.webp",
    artLabel: "The Observatory, a telescope tower under the night sky",
    cta: "Find a tutor",
  },
];

export function pathById(id: string): LearnPath | undefined {
  return PATHS.find((p) => p.id === id);
}

export function journeyTitle(s: JourneySetup): string {
  switch (s.path) {
    case "homeschooling":
      return `${s.learnerName}'s Grade ${s.grade} term`;
    case "general":
      return `${s.learnerName} learns ${s.topic}`;
    case "tutoring":
      return `${s.learnerName}: ${s.subject}, ${s.topic}`;
  }
}

// One-line facts shown on the journey page and journey list.
export function setupSummary(s: JourneySetup): [string, string][] {
  switch (s.path) {
    case "homeschooling":
      return [
        ["Grade", s.grade],
        ["Subjects", s.subjects.join(", ")],
        ["Schedule", `${s.daysPerWeek} days a week, ${s.minutesPerDay} minutes a day`],
        ...(s.standards ? [["Standards", s.standards] as [string, string]] : []),
        ...(s.notes ? [["Notes", s.notes] as [string, string]] : []),
      ];
    case "general":
      return [
        ["Topic", s.topic],
        ...(s.goal ? [["Goal", s.goal] as [string, string]] : []),
        ["Level", { new: "Brand new", some: "Knows a little", comfortable: "Comfortable" }[s.level]],
        ["Ways to learn", s.styles.join(", ")],
        ["Tone", s.tone],
        ["Pace", `${s.sessionsPerWeek} sessions a week, ${s.minutesPerSession} minutes each`],
      ];
    case "tutoring":
      return [
        ["Grade", s.grade],
        ["Subject", s.subject],
        ["Topic", s.topic],
        ...(s.struggle ? [["What's hard", s.struggle] as [string, string]] : []),
        ...(s.deadline ? [["Test or due date", s.deadline] as [string, string]] : []),
      ];
  }
}
