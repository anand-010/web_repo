# Reusing the installation scenes

Run `npm run render:rooms` from the project root. The same command runs before `npm run dev` and `npm run build`. Only changed images are rebuilt. The renderer works locally with Sharp and does not call an image service.

- The three WebP files in this directory are generated backgrounds. The full prompts are in [the image notes](../../docs/image-prompts.md).
- Keep straight-on switch images in `public/assets/panels`. Use the pattern `sd-model-finish.jpg`, for example `sd-a6a-silver.jpg`. A switch should occupy at least 400 × 400 pixels on white. The renderer trims each finish separately. Supply dark, silver, champagne and bronze, then add the model to the layouts in `src/data/products.ts`.
- For a new room, supply a landscape 1536 × 1024 WebP with a blank graphite faceplate. Add the room to `src/data/rooms.json`. The left and right coordinates each give the horizontal position, top and bottom of the flat face in pixels. Keep the housing and the cast shadow outside the marked area.
- The renderer places the supplied face inside the marked area, transfers lighting and exports WebP images under `public/assets/installations`. These outputs are generated locally and included in the static site export. Check the palest finish for glare and the darkest finish for white borders before publishing.

The Gallery page lets visitors compare switches and download individual room previews. The scenes are digital visualisations of possible installations.
