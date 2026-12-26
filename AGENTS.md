# Highway Rider — Agent & Dev Rules

## Commands
- `npm run dev` — local dev server
- `npm run build` — production build (must pass before any PR)
- `npm test` — unit tests (once configured)

## Folder Ownership
- `src/scene/`, `src/entities/cockpit.ts`, `src/entities/vehicleMesh.ts` -> Graphics Dev
- `src/core/`, `src/data/`, `src/entities/player.ts`, `src/entities/traffic.ts`, `src/audio/` -> Backend/Core Dev
- `src/ui/`, `index.html`, `.github/` -> Lead / UI

## Hard Rules
- Never touch files outside your assigned task's folder.
- Keep `LOW_POWER` mobile fallbacks intact (no mandatory shadows/bloom on touch devices).
- Always dispose Three.js geometries, materials, and textures when rebuilding meshes.
- Do not put game logic or physics inside `src/main.ts` or `src/ui/`.
- Reference `legacy/highway-rider.html` for existing behavior during refactoring; do not edit it.