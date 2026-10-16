# Questkeep Learn art direction

Two master references define the look. Every new image, sprite, scene and UI element must match them. Nothing comes from Questkeep (the agent guild).

- `docs/art-reference/reference-board.png`: the concept board. Town with labeled buildings, the sidebar, learner sprites, teacher creatures, modular environment tiles, and the four scene cards.
- `docs/art-reference/reference-town-map.png`: the same town as a clean map, with no labels, characters or UI. Use it as the base when a background needs no baked-in text or figures.

## Style

- Painted storybook illustration, like a gouache picture book. Fine, hand-textured detail everywhere. Not hard-edged pixel art, not flat vector, not 3D renders.
- Isometric three-quarter view from above, with the town built on stepped cliff tiers joined by stairs, bridges and waterfalls.
- Dense and cozy: every gap is filled with flowers, shrubs, lanterns, crates, fences and garden beds. Tall near-black cypress silhouettes give the scene its rhythm.
- Dusk light: warm lantern and window glow against cool greens and blue water, with a soft violet and mountain sky at the top edge. Night scenes (the Observatory) use deep navy sky, a crescent moon and stars.

## Palette

- Foliage: deep forest green, olive and yellow-green willows, near-black cypress.
- Accents: coral and pink blossom trees, red and orange flowers, red clay roof tiles.
- Stone and paths: cream and sand cobblestone, grey cliff rock, cream plaster walls.
- Water: cobalt and navy blue with green lily pads, white lotus flowers and koi.
- Wood: warm brown boardwalks, ladders, docks and railings.
- Light: honey and amber lanterns and windows.
- Banners: berry red and navy with gold or cream sigils.
- UI theme tokens live in `app/globals.css` under `.learn` and are sampled from these colors.

## Places

- The Forest Classroom (Homeschooling, HEARTH the Owl): a treehouse in a giant tree with decks, ladders, a round glowing window, a chalkboard and bunting. Stories, nature, imagination.
- The Learning Academy (General Education, ROWAN the Stag): a cream stone chapel-like school with red tile roofs, spires, a rose window and banners. Lessons, projects, growth.
- The Observatory (Tutoring, ORIN the Heron): a white domed tower with a brass telescope and a moon emblem on wooden platforms. Discover, build, dream.
- The Toad's Garden: the example lesson quest. Pond, stepping stones, reeds, a waterfall and a stone grotto.
- Shared town pieces: cobblestone roads, stone arch bridges, wooden footbridges, a red and white striped market stall, raised garden beds, lamp posts.

## Characters

- Learners: small chibi children with big heads, rosy cheeks and backpacks, in varied skin tones and hair. Simple outfits in the palette above. Walking poses for the town.
- Teachers: gentle animals in robes, cloaks and satchels, usually holding a book. Owl, fox, heron, stag, toad, badger, a glowing wisp and a small bird. Kind and scholarly, never scary.
- No human adults as teachers. No weapons, combat or dungeons.

## Text and UI

- Labels: serif small caps on cream parchment plaques with a thin gold or brown border. Taglines use three words with middle dots ("Explore · Learn · Create").
- Wordmark: the compass rose emblem, "Questkeep" in a serif, "LEARN" in spaced caps below with small arrow flourishes.
- Sidebar: dark green panel, outlined line icons, the active item framed in gold.

## Known issues

- `public/art/town.webp` was cut from the board, so it has the labels painted in and part of the wordmark cropped at its top left edge. The town geometry in `lib/town.ts` is mapped to this image, so swapping in the clean map means remapping roads, spots and signs.
