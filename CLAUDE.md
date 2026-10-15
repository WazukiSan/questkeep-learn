# Questkeep Learn

This repo is **Questkeep Learn**, the teaching product: Homeschooling, General Education and Tutoring in a forest storybook town. It isn't Questkeep, the AI agent guild, which lives in its own repo (github.com/WazukiSan/questkeep). Don't bring code, art or docs over from Questkeep.

Read `README.md` first. It covers the layout, the art and the model and cost plan.

- Cast: HEARTH the Owl (Homeschooling, Forest Classroom), ROWAN the Stag (General Education, Learning Academy), ORIN the Heron (Tutoring, Observatory). Art comes only from the master reference in `public/art/`.
- Settings use the `LEARN_` prefix (`LEARN_PROVIDER`, `LEARN_MODEL`, `LEARN_DATA_DIR`). Never commit `.env.local` or keys.
- Keep model calls optional and cheap: default to `mock`, support `ollama` for free local runs, and show the cost of anything billed.
- The parent approves every plan before a learner sees it.
- Run `npm test` and `npm run typecheck` before committing. Work on a branch and keep commits reviewable.
