import { promises as fs } from "node:fs";
import path from "node:path";
import type { Journey } from "./types";

export interface JourneyStore {
  list(): Promise<Journey[]>;
  get(id: string): Promise<Journey | null>;
  save(journey: Journey): Promise<Journey>;
}

const newestFirst = (a: Journey, b: Journey) => b.createdAt.localeCompare(a.createdAt);

// One JSON file per journey under its own directory, so the quest store never sees them.
export class FileJourneyStore implements JourneyStore {
  constructor(private dir: string) {}

  private file(id: string) {
    if (!/^[a-zA-Z0-9-]+$/.test(id)) throw new Error("Invalid journey id");
    return path.join(this.dir, `${id}.json`);
  }

  async list(): Promise<Journey[]> {
    await fs.mkdir(this.dir, { recursive: true });
    const names = (await fs.readdir(this.dir)).filter((n) => n.endsWith(".json"));
    const all = await Promise.all(names.map((n) => this.get(n.slice(0, -5))));
    return all.filter((j): j is Journey => j !== null).sort(newestFirst);
  }

  async get(id: string): Promise<Journey | null> {
    try {
      return JSON.parse(await fs.readFile(this.file(id), "utf8")) as Journey;
    } catch (e: any) {
      if (e.code === "ENOENT") return null;
      throw e;
    }
  }

  async save(journey: Journey): Promise<Journey> {
    await fs.mkdir(this.dir, { recursive: true });
    const tmp = `${this.file(journey.id)}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(journey, null, 2));
    await fs.rename(tmp, this.file(journey.id));
    return journey;
  }
}

export class MemoryJourneyStore implements JourneyStore {
  private data = new Map<string, string>();
  async list() {
    return [...this.data.values()].map((s) => JSON.parse(s) as Journey).sort(newestFirst);
  }
  async get(id: string) {
    const s = this.data.get(id);
    return s ? (JSON.parse(s) as Journey) : null;
  }
  async save(journey: Journey) {
    this.data.set(journey.id, JSON.stringify(journey));
    return journey;
  }
}
