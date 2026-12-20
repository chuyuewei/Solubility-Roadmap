# Solubility Development Roadmap

A source-controlled, static roadmap workspace for planning the Solubility Roblox game. It is read-only in the browser; edit roadmap content in TypeScript and redeploy. This is a project tool, not an authentication boundary: Netlify serves a public website unless access is separately restricted.

## Run and build

- Node.js 22
- `npm install`
- `npm run dev`
- `npm run build` (TypeScript check + Vite production bundle)
- Netlify build command: `npm run build`
- Netlify publish directory: `dist`

No backend, database, account system, or API keys are used. Do not put credentials or sensitive data in frontend source. `noindex` headers reduce search indexing; they do not protect access.

## Editing roadmap content

- Project settings: `src/config/project.ts`
- Stages: `src/data/stages/` (one module per stage)
- Main sequence and hierarchy: `src/data/roadmap.ts`
- Milestones: `src/data/milestones/index.ts`
- Shared node types: `src/types/roadmap.ts`

IDs are stable references: do not derive them from array positions or reuse an existing ID. Dependencies and milestone scopes should refer to existing IDs. Parent progress is calculated from unique leaf tasks. Keep unresolved design decisions explicitly undecided and use placeholder assets while prototyping. Optional asset metadata models acquisition separately from license verification; always verify third-party terms.

## Status and priority

Statuses: `not_started`, `in_progress`, `review`, `testing`, `completed`, `blocked`, `on_hold`.

Priorities: `P0`, `P1`, `P2`, `P3`.

## Deployment and repository hygiene

`netlify.toml` sets Node 22, publishes `dist`, and adds security/privacy headers. `node_modules` and build output are ignored; the lockfile should be committed so cloud builds remain reproducible. Website version and game version are separate; the UI’s displayed version is the game version.

See [PROJECT_BRIEF.md](./PROJECT_BRIEF.md) for product constraints and acceptance criteria.
