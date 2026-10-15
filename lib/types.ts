import { z } from "zod";

// A journey is one learner on one path, set up by a parent. Nothing here calls a model yet.

export const LEARN_PATHS = ["homeschooling", "general", "tutoring"] as const;
export type LearnPathId = (typeof LEARN_PATHS)[number];

export const AGE_BANDS = ["early", "elementary", "middle", "high", "adult"] as const;
export type AgeBand = (typeof AGE_BANDS)[number];

export const AGE_BAND_LABEL: Record<AgeBand, string> = {
  early: "Ages 5 to 7",
  elementary: "Ages 8 to 10",
  middle: "Ages 11 to 13",
  high: "Ages 14 to 18",
  adult: "Adult",
};

export const GRADES = ["K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "College", "Adult"] as const;

export const STYLES = ["reading", "practice", "quizzes", "projects", "stories"] as const;
export type LearningStyle = (typeof STYLES)[number];

export const LEVELS = ["new", "some", "comfortable"] as const;
export const TONES = ["playful", "plain", "rigorous"] as const;

const name = z.string().trim().min(1, "Add the learner's name").max(60);
const shortText = z.string().trim().max(200);
const longText = z.string().trim().max(2000);

export const homeschoolingSetup = z.object({
  path: z.literal("homeschooling"),
  learnerName: name,
  grade: z.enum(GRADES),
  subjects: z.array(z.string().trim().min(1).max(60)).min(1, "Pick at least one subject").max(12),
  daysPerWeek: z.number().int().min(1).max(7),
  minutesPerDay: z.number().int().min(10).max(480),
  standards: shortText.default(""), // e.g. a state's standards or a named curriculum
  notes: longText.default(""),
});

// The most customizable path: any topic, any learner, tuned pace and style.
export const generalSetup = z.object({
  path: z.literal("general"),
  learnerName: name,
  ageBand: z.enum(AGE_BANDS),
  topic: z.string().trim().min(1, "Name a topic").max(120),
  goal: longText.default(""),
  level: z.enum(LEVELS),
  styles: z.array(z.enum(STYLES)).min(1, "Pick at least one way to learn"),
  tone: z.enum(TONES),
  sessionsPerWeek: z.number().int().min(1).max(14),
  minutesPerSession: z.number().int().min(5).max(240),
});

export const tutoringSetup = z.object({
  path: z.literal("tutoring"),
  learnerName: name,
  grade: z.enum(GRADES),
  subject: z.string().trim().min(1, "Name the subject").max(60),
  topic: z.string().trim().min(1, "Name the topic").max(120),
  struggle: longText.default(""), // what is going wrong, in the learner's or parent's words
  deadline: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date like 2026-12-01")]).default(""), // test or due date
});

export const journeySetup = z.discriminatedUnion("path", [homeschoolingSetup, generalSetup, tutoringSetup]);

export type HomeschoolingSetup = z.infer<typeof homeschoolingSetup>;
export type GeneralSetup = z.infer<typeof generalSetup>;
export type TutoringSetup = z.infer<typeof tutoringSetup>;
export type JourneySetup = z.infer<typeof journeySetup>;
export type JourneySetupInput = z.input<typeof journeySetup>;

// "setup" is the only state this slice creates. Planning, lessons and progress come next.
export type JourneyStatus = "setup" | "planned" | "active" | "paused" | "complete";

export interface Journey {
  id: string;
  path: LearnPathId;
  title: string;
  status: JourneyStatus;
  createdAt: string;
  setup: JourneySetup;
}
