import path from "node:path";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { FileJourneyStore, type JourneyStore } from "./store";

let store: JourneyStore | undefined;

export function getJourneyStore(): JourneyStore {
  if (!store) {
    const base = process.env.LEARN_DATA_DIR || path.join(process.cwd(), ".data");
    store = new FileJourneyStore(path.join(base, "journeys"));
  }
  return store;
}

export async function handle(fn: () => Promise<unknown>) {
  try {
    return NextResponse.json(await fn());
  } catch (e: any) {
    if (e instanceof ZodError) {
      return NextResponse.json({ error: e.issues.map((i) => i.message).join(". ") }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: e.message ?? "Unexpected error" }, { status: 500 });
  }
}
