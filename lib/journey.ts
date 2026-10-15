import { randomUUID } from "node:crypto";
import { journeyTitle } from "./paths";
import type { JourneyStore } from "./store";
import { journeySetup, type Journey } from "./types";

// Creating a journey only validates and stores the learner's setup. It makes no model
// calls, so it costs nothing; planning the first lessons is the next slice.
export async function createJourney(store: JourneyStore, input: unknown, now = new Date()): Promise<Journey> {
  const setup = journeySetup.parse(input);
  return store.save({
    id: randomUUID(),
    path: setup.path,
    title: journeyTitle(setup),
    status: "setup",
    createdAt: now.toISOString(),
    setup,
  });
}
