import { describe, expect, it } from "vitest";
import { GUIDES, KID_SPRITES, learnersFrom, route, spot, spriteFor } from "./town";
import { LEARN_PATHS } from "./types";

const j = (id: string, path: (typeof LEARN_PATHS)[number], createdAt: string) => ({ id, path, title: `${id} title`, createdAt, learnerName: id });

describe("learn town", () => {
  it("routes every walk through the green and ends at the destination", () => {
    for (const to of LEARN_PATHS) {
      const r = route("gate", to, 2);
      expect(r).toContainEqual(spot("green"));
      expect(r.at(-1)).toEqual(spot(to, 2));
    }
    expect(route("general", "general", 1)).toEqual([spot("general", 1)]);
  });

  it("has one guide per path and keeps every point on the map", () => {
    expect(GUIDES.map((g) => g.path)).toEqual([...LEARN_PATHS]);
    const pts = [...GUIDES.map((g) => g.at), ...LEARN_PATHS.flatMap((p) => route("gate", p, 0))];
    for (const [x, y] of pts) {
      expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(100);
      expect(y).toBeGreaterThan(0); expect(y).toBeLessThan(100);
    }
  });

  it("turns journeys into learners with stable sprites and separate slots", () => {
    const learners = learnersFrom([
      j("a", "general", "2026-10-15T10:00:00Z"),
      j("b", "general", "2026-10-15T11:00:00Z"),
      j("c", "tutoring", "2026-10-15T09:00:00Z"),
    ]);
    expect(learners.map((l) => [l.id, l.slot])).toEqual([["b", 0], ["a", 1], ["c", 0]]);
    expect(KID_SPRITES).toContain(learners[0].sprite);
    expect(spriteFor("a")).toBe(spriteFor("a"));
  });

  it("shows at most five learners at one building", () => {
    const many = Array.from({ length: 8 }, (_, i) => j(`k${i}`, "homeschooling", `2026-10-15T0${i}:00:00Z`));
    expect(learnersFrom(many)).toHaveLength(5);
  });
});
