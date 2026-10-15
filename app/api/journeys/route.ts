import { createJourney } from "@/lib/journey";
import { getJourneyStore, handle } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () =>
    (await getJourneyStore().list()).map((j) => ({ id: j.id, path: j.path, title: j.title, status: j.status, createdAt: j.createdAt })),
  );
}

export async function POST(req: Request) {
  return handle(async () => createJourney(getJourneyStore(), await req.json()));
}
