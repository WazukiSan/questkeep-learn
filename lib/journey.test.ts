import { mkdtemp, readdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createJourney } from "./journey";
import { PATHS, pathById, setupSummary } from "./paths";
import { FileJourneyStore, MemoryJourneyStore } from "./store";
import { LEARN_PATHS } from "./types";

const homeschool = {
  path: "homeschooling",
  learnerName: "Ada",
  grade: "3",
  subjects: ["Math", "Reading"],
  daysPerWeek: 4,
  minutesPerDay: 120,
};
const general = {
  path: "general",
  learnerName: "Sam",
  ageBand: "adult",
  topic: "Astronomy",
  level: "new",
  styles: ["stories", "quizzes"],
  tone: "playful",
  sessionsPerWeek: 3,
  minutesPerSession: 20,
};
const tutoring = {
  path: "tutoring",
  learnerName: "Ben",
  grade: "8",
  subject: "Math",
  topic: "Solving linear equations",
  struggle: "Loses track when there are variables on both sides",
  deadline: "2026-11-20",
};

describe("learn paths", () => {
  it("offers exactly the three landing choices", () => {
    expect(PATHS.map((p) => p.id)).toEqual([...LEARN_PATHS]);
    expect(pathById("general")?.name).toBe("General Education");
    expect(pathById("quests")).toBeUndefined();
  });
});

describe("createJourney", () => {
  it("stores a validated setup for each path with a readable title", async () => {
    const store = new MemoryJourneyStore();
    const now = new Date("2026-10-15T12:00:00Z");
    const a = await createJourney(store, homeschool, now);
    const b = await createJourney(store, general, new Date("2026-10-15T12:01:00Z"));
    const c = await createJourney(store, tutoring, new Date("2026-10-15T12:02:00Z"));

    expect(a).toMatchObject({ path: "homeschooling", status: "setup", title: "Ada's Grade 3 term" });
    expect(a.setup).toMatchObject({ standards: "", notes: "" }); // defaults filled in
    expect(b.title).toBe("Sam learns Astronomy");
    expect(c.title).toBe("Ben: Math, Solving linear equations");
    expect((await store.list()).map((j) => j.id)).toEqual([c.id, b.id, a.id]);
    expect(await store.get(a.id)).toEqual(a);
    expect(setupSummary(c.setup)).toContainEqual(["Test or due date", "2026-11-20"]);
  });

  it("rejects setups that are missing what the path needs", async () => {
    const store = new MemoryJourneyStore();
    await expect(createJourney(store, { ...homeschool, subjects: [] })).rejects.toThrow(/at least one subject/);
    await expect(createJourney(store, { ...general, styles: [] })).rejects.toThrow(/way to learn/);
    await expect(createJourney(store, { ...tutoring, deadline: "next week" })).rejects.toThrow(/date/);
    await expect(createJourney(store, { ...tutoring, path: "quests" })).rejects.toThrow();
    await expect(createJourney(store, { ...general, learnerName: "  " })).rejects.toThrow(/learner's name/);
    expect(await store.list()).toEqual([]);
  });

  it("accepts a tutoring setup with no test date", async () => {
    const j = await createJourney(new MemoryJourneyStore(), { ...tutoring, deadline: "" });
    expect(j.setup.path === "tutoring" && j.setup.deadline).toBe("");
  });
});

describe("FileJourneyStore", () => {
  it("round-trips journeys in its own directory", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "journeys-"));
    try {
      const store = new FileJourneyStore(path.join(dir, "journeys"));
      const j = await createJourney(store, general);
      expect(await store.get(j.id)).toEqual(j);
      expect(await store.list()).toEqual([j]);
      expect(await readdir(dir)).toEqual(["journeys"]);
      await expect(store.get("../escape")).rejects.toThrow(/Invalid journey id/);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
