# Questkeep Learn

A storybook town where guides plan lessons for learners. Parents and learners pick one of three paths:

- **Homeschooling**: a full term across several subjects, planned with HEARTH the Owl at the Forest Classroom.
- **General Education**: any topic for any age, the most customizable path, with ROWAN the Stag at the Learning Academy.
- **Tutoring**: help with one subject and one topic, counting down to a test, with ORIN the Heron at the Observatory.

Questkeep Learn is a separate product from Questkeep (the AI agent guild for real work). It started inside the Questkeep repo and moved here with a fresh history. Nothing in this repo depends on Questkeep.

**Status:** the landing town, the three setup forms and saved journeys work locally. Lesson planning isn't built yet, so nothing calls a model and running the app costs nothing.

## Run it

```bash
npm install
cp .env.example .env.local   # optional; defaults need no key
npm run dev                  # http://localhost:3000
npm test
npm run typecheck
```

Journeys are saved as JSON files in `.data/journeys/` (gitignored).

## What's here

| Path | What it is |
|---|---|
| `app/page.tsx` | Landing: the animated town, the three path cards, saved journeys |
| `app/[path]/page.tsx` | Setup form for `homeschooling`, `general` or `tutoring` |
| `app/journeys/[id]/page.tsx` | A saved journey and the "next: your guide drafts a plan" card |
| `app/api/journeys/route.ts` | `GET` lists journeys, `POST` creates one |
| `app/layout.tsx`, `app/globals.css` | Shell with the sidebar from the reference art, and the forest storybook theme |
| `components/` | `LearnTown` (animated town), `LearnLanding`, `LearnNav`, `SetupForm` |
| `lib/types.ts` | `Journey` and the zod-validated setup for each path |
| `lib/paths.ts` | Path copy, guides, art, titles and summaries |
| `lib/store.ts`, `lib/journey.ts`, `lib/server.ts` | File store, journey creation, API helpers |
| `lib/town.ts` | Town geometry: roads, gathering spots, guides, learner sprites |
| `lib/provider.ts`, `lib/pricing.ts` | Model providers (mock, Ollama, Anthropic) and prices, ready for lesson planning |
| `public/art/` | Art cut from the master reference: town, scenes, learners, teacher creatures, compass |

## Look and animation

All art comes from one master reference image of a forest storybook town. The town on the landing page moves: learners walk the painted roads by waypoint, and the guides act out their work (the owl reads aloud, the stag writes on a chalkboard, the heron studies the stars). Each saved journey is a learner who walks in from the bridge to their path's building. Until anyone is saved, two visiting students wander between the buildings. The painted signs are links, and pointing at a sign or a path card lights up both and makes that path's guide speak. Reduced-motion settings turn the motion off.

## Models and cost

Nothing calls a model yet. When lesson planning lands, `LEARN_PROVIDER` picks who answers:

| Provider | Cost | Notes |
|---|---|---|
| `mock` (default) | $0 | Built-in placeholder replies for development and tests |
| `ollama` | $0 per run | A model on your own computer through [Ollama](https://ollama.com). The default `qwen2.5:3b` (~2 GB) fits a 4 GB laptop GPU. Setup is in `.env.example`. |
| `anthropic` | Billed per token | Best quality. A lesson on `claude-haiku-5-5` costs about a tenth of a cent at the prices in `lib/pricing.ts`. |

Consumer ChatGPT or Claude subscriptions can't be used as an API by apps like this. Free hosted API tiers are a poor fit for children's data, because some allow training on what users send. The plan is to keep most of Learn model-free (setup, schedules, progress, cached lessons) and use a model only to draft plans and lessons.

## Next

- Plan step: the guide drafts a term, course or tutoring plan from the setup, and the parent approves it before any lesson starts.
- Lessons and a progress log, with a lesson cache keyed by topic, level and age.
- Library, Journal, Friends and Settings (shown as "Soon" in the sidebar).
